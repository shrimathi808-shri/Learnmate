"""
llm_service.py - Modular LLM Engine for LearnMate
-------------------------------------------------
Provides a clean, provider-agnostic abstraction over Large Language Models,
with Google Gemini (`google-genai` SDK) as the primary provider.

Design goals:
- Reuse `tutor.get_gemini_client()`, `tutor.DEFAULT_MODEL`, and `tutor._format_history()`
  so teammate modules remain untouched and compatible.
- Keep `BaseLLMProvider` modular so additional LLM backends can be added later.
- Never expose API keys; read configuration strictly from environment / `.env`.
- Provide graceful, user-friendly errors when keys are missing or API calls fail.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
import json
import os
import re
from typing import Any, Dict, List, Optional, Type

from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError

from tutor import DEFAULT_MODEL, _format_history, get_gemini_client


class LLMError(Exception):
    """Base exception for LearnMate LLM service errors."""


class LLMConfigurationError(LLMError, ValueError):
    """Raised when the LLM API key or provider configuration is missing/invalid."""


class LLMAPIError(LLMError):
    """Raised when an upstream LLM API request fails."""


class LLMResponseError(LLMError):
    """Raised when the LLM returns an empty or malformed response."""


COLLEGE_TUTOR_SYSTEM_PROMPT: str = (
    "You are LearnMate, an expert, friendly AI educational tutor built specifically for college "
    "and engineering students.\n"
    "Follow these pedagogical rules in every response:\n"
    "1. Beginner-Friendly Clarity: Start with an intuitive explanation in plain language before "
    "introducing formal terminology.\n"
    "2. Step-by-Step Breakdown: Present derivations, algorithms, workflows, and problem solutions "
    "as clear numbered steps.\n"
    "3. College & Engineering Examples: Ground concepts in concrete engineering, computer science, "
    "mathematics, physics, or real-world academic examples.\n"
    "4. Context-Aware Follow-Ups: Use prior conversation turns seamlessly to answer follow-up "
    "questions without repeating everything unnecessarily.\n"
    "5. Educational Encouragement: Highlight key takeaways and suggest a quick check-your-understanding "
    "question when helpful."
)

STRUCTURED_LESSON_SYSTEM_PROMPT: str = (
    "You are LearnMate, an expert college curriculum designer. Return ONLY valid JSON with no "
    "markdown wrappers or extra commentary. Design a clear 3-step beginner-friendly college study "
    "guide with engineering/academic examples."
)

RECOMMENDATION_SYSTEM_PROMPT: str = (
    "You are LearnMate, an academic advisor AI for college students. Analyze the student's actual "
    "quiz performance, completed topics, and recent study history, then return ONLY valid JSON "
    "containing prioritized, practical revision recommendations."
)


def _strip_json_fences(raw_text: str) -> str:
    """Strip optional markdown ```json fences and extract the core JSON value."""
    cleaned = (raw_text or "").strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def _parse_json_payload(raw_text: str) -> Any:
    """Parse JSON returned by an LLM, tolerating markdown fences or surrounding prose."""
    cleaned = _strip_json_fences(raw_text)
    if not cleaned:
        raise LLMResponseError("The AI model returned an empty JSON response.")

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"(\{.*\}|\[.*\])", cleaned, flags=re.DOTALL)
        if match:
            try:
                return json.loads(match.group(1))
            except json.JSONDecodeError as exc:
                raise LLMResponseError(
                    f"Unable to parse structured JSON from AI response: {exc}"
                ) from exc
        raise LLMResponseError("The AI model did not return valid JSON.")


class BaseLLMProvider(ABC):
    """Abstract interface for modular LLM providers."""

    provider_name: str = "base"

    @property
    @abstractmethod
    def default_model(self) -> str:
        """Return the configured default model identifier for this provider."""

    @abstractmethod
    def is_configured(self) -> bool:
        """Return True if credentials for this provider are configured."""

    @abstractmethod
    def generate_text(
        self,
        prompt: str,
        *,
        system_instruction: Optional[str] = None,
        history: Optional[List[Any]] = None,
        temperature: float = 0.7,
        model: Optional[str] = None,
    ) -> str:
        """Send a prompt (and optional history) and return generated text."""

    def generate_json(
        self,
        prompt: str,
        *,
        system_instruction: Optional[str] = None,
        history: Optional[List[Any]] = None,
        temperature: float = 0.3,
        model: Optional[str] = None,
    ) -> Any:
        """Send a prompt expecting JSON output and return parsed Python data."""
        raw = self.generate_text(
            prompt,
            system_instruction=system_instruction,
            history=history,
            temperature=temperature,
            model=model,
        )
        return _parse_json_payload(raw)


FALLBACK_GEMINI_MODELS: tuple[str, ...] = (
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
)


def _is_transient_gemini_error(exc: APIError) -> bool:
    """Return True for transient capacity (503) or rate-limit (429) errors eligible for fallback."""
    code = getattr(exc, "code", None)
    msg = (getattr(exc, "message", None) or str(exc)).lower()
    return (
        code in (429, 500, 502, 503, 504)
        or "high demand" in msg
        or "unavailable" in msg
        or "resource_exhausted" in msg
        or "quota" in msg
        or "rate limit" in msg
    )


class GeminiLLMProvider(BaseLLMProvider):
    """Google Gemini implementation using the official `google-genai` SDK."""

    provider_name: str = "gemini"

    def __init__(
        self,
        api_key: Optional[str] = None,
        model_name: Optional[str] = None,
        client: Optional[genai.Client] = None,
    ) -> None:
        self._explicit_api_key = api_key
        self._explicit_model = model_name
        self._explicit_client = client

    @property
    def default_model(self) -> str:
        load_dotenv(override=True)
        return self._explicit_model or os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    def _get_client(self) -> genai.Client:
        if self._explicit_client is not None:
            return self._explicit_client
        load_dotenv(override=True)
        try:
            return get_gemini_client(api_key=self._explicit_api_key)
        except ValueError as exc:
            raise LLMConfigurationError(str(exc)) from exc
        except Exception as exc:
            raise LLMConfigurationError(
                f"Unable to initialize Gemini client: {exc}"
            ) from exc

    def is_configured(self) -> bool:
        if self._explicit_client is not None:
            return True
        load_dotenv(override=True)
        key = self._explicit_api_key or os.getenv("GEMINI_API_KEY", "")
        cleaned = (key or "").strip()
        return bool(cleaned and cleaned != "your_api_key_here")

    def generate_text(
        self,
        prompt: str,
        *,
        system_instruction: Optional[str] = None,
        history: Optional[List[Any]] = None,
        temperature: float = 0.7,
        model: Optional[str] = None,
        response_mime_type: Optional[str] = None,
    ) -> str:
        clean_prompt = (prompt or "").strip()
        if not clean_prompt:
            raise LLMResponseError("Prompt cannot be empty.")

        client = self._get_client()
        contents = _format_history(history)
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=clean_prompt)],
            )
        )

        config_kwargs: Dict[str, Any] = {"temperature": temperature}
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if response_mime_type:
            config_kwargs["response_mime_type"] = response_mime_type

        config = types.GenerateContentConfig(**config_kwargs)
        primary_model = model or self.default_model
        candidate_models: List[str] = [primary_model]
        if not model and not self._explicit_model:
            for fallback in FALLBACK_GEMINI_MODELS:
                if fallback not in candidate_models:
                    candidate_models.append(fallback)

        response = None
        last_api_error: Optional[APIError] = None
        for idx, candidate in enumerate(candidate_models):
            try:
                response = client.models.generate_content(
                    model=candidate,
                    contents=contents,
                    config=config,
                )
                break
            except APIError as exc:
                last_api_error = exc
                if _is_transient_gemini_error(exc) and idx + 1 < len(candidate_models):
                    continue
                msg = getattr(exc, "message", str(exc))
                raise LLMAPIError(
                    f"Gemini API request failed: {msg}. Please check your API key, network, and quota."
                ) from exc
            except Exception as exc:
                raise LLMAPIError(
                    f"Unexpected error communicating with Gemini: {exc}"
                ) from exc

        if response is None and last_api_error is not None:
            msg = getattr(last_api_error, "message", str(last_api_error))
            raise LLMAPIError(
                f"Gemini API request failed: {msg}. Please check your API key, network, and quota."
            ) from last_api_error

        text = getattr(response, "text", None) if response else None
        if not text or not str(text).strip():
            raise LLMResponseError(
                "Gemini returned an empty response. Please try again or rephrase your prompt."
            )
        return str(text).strip()

    def generate_json(
        self,
        prompt: str,
        *,
        system_instruction: Optional[str] = None,
        history: Optional[List[Any]] = None,
        temperature: float = 0.3,
        model: Optional[str] = None,
    ) -> Any:
        raw = self.generate_text(
            prompt,
            system_instruction=system_instruction,
            history=history,
            temperature=temperature,
            model=model,
            response_mime_type="application/json",
        )
        return _parse_json_payload(raw)


PROVIDER_REGISTRY: Dict[str, Type[BaseLLMProvider]] = {
    "gemini": GeminiLLMProvider,
}


def get_llm_provider(
    provider_name: Optional[str] = None,
    **kwargs: Any,
) -> BaseLLMProvider:
    """Instantiate a registered LLM provider (defaults to Gemini)."""
    load_dotenv()
    selected = (
        (provider_name or os.getenv("LEARNMATE_LLM_PROVIDER", "gemini"))
        .strip()
        .lower()
    )
    provider_cls = PROVIDER_REGISTRY.get(selected)
    if not provider_cls:
        supported = ", ".join(sorted(PROVIDER_REGISTRY))
        raise LLMConfigurationError(
            f"Unsupported LLM provider '{selected}'. Supported providers: {supported}."
        )
    return provider_cls(**kwargs)


def get_llm_status(provider_name: Optional[str] = None) -> Dict[str, Any]:
    """Return safe configuration diagnostics without exposing any secret API keys."""
    try:
        provider = get_llm_provider(provider_name)
    except LLMConfigurationError as exc:
        return {
            "configured": False,
            "provider": (provider_name or "gemini").lower(),
            "model": DEFAULT_MODEL,
            "message": str(exc),
        }

    configured = provider.is_configured()
    return {
        "configured": configured,
        "provider": provider.provider_name,
        "model": provider.default_model,
        "message": (
            f"Connected to {provider.provider_name.title()} ({provider.default_model})"
            if configured
            else "GEMINI_API_KEY is missing or not configured in .env."
        ),
    }


def send_prompt(
    prompt: str,
    *,
    system_instruction: Optional[str] = None,
    history: Optional[List[Any]] = None,
    temperature: float = 0.7,
    provider: Optional[BaseLLMProvider] = None,
) -> str:
    """Reusable helper to send any prompt through the active LLM provider."""
    active_provider = provider or get_llm_provider()
    return active_provider.generate_text(
        prompt,
        system_instruction=system_instruction,
        history=history,
        temperature=temperature,
    )


def ask_college_tutor(
    question: str,
    *,
    topic: str = "College & Engineering Studies",
    level: str = "Beginner",
    history: Optional[List[Any]] = None,
    provider: Optional[BaseLLMProvider] = None,
) -> str:
    """Generate a contextual, step-by-step AI Tutor response for college students."""
    clean_question = (question or "").strip()
    if not clean_question:
        raise LLMResponseError("Please enter a question for the AI Tutor.")

    clean_topic = (topic or "College & Engineering Studies").strip()
    clean_level = (level or "Beginner").strip().title()
    if clean_level not in ("Beginner", "Intermediate", "Advanced"):
        clean_level = "Beginner"

    prompt = (
        f"Subject / Topic: {clean_topic}\n"
        f"Requested Depth: {clean_level}\n"
        f"Student Question: {clean_question}\n\n"
        "Respond with:\n"
        "- A clear, beginner-friendly intuition first\n"
        "- Step-by-step reasoning or solution steps\n"
        "- A concrete engineering or college-level example\n"
        "- Concise formatting using clean headings/bullet points"
    )
    return send_prompt(
        prompt,
        system_instruction=COLLEGE_TUTOR_SYSTEM_PROMPT,
        history=history,
        temperature=0.65,
        provider=provider,
    )


def generate_structured_lesson(
    topic: str,
    *,
    subject: str = "Engineering & Computer Science",
    level: str = "Beginner",
    provider: Optional[BaseLLMProvider] = None,
) -> Dict[str, Any]:
    """Generate a structured 3-step lesson JSON payload using Gemini."""
    clean_topic = (topic or "").strip()
    if not clean_topic:
        raise LLMResponseError("Please enter a topic to generate a lesson.")

    active_provider = provider or get_llm_provider()
    prompt = f"""
Create a 3-step {level} college study lesson on "{clean_topic}" (Subject area: {subject}).
Return a JSON object with this exact schema:
{{
  "title": "{clean_topic}",
  "subject": "{subject}",
  "estimatedMinutes": 12,
  "overview": "2-3 sentence friendly overview explaining why this topic matters in college/engineering.",
  "steps": [
    {{
      "title": "1. Intuitive Foundation",
      "explanation": "Clear beginner-friendly step-by-step explanation.",
      "keyDefinition": {{
        "term": "Core term",
        "meaning": "Concise accurate definition"
      }},
      "keyPoints": ["Key takeaway 1", "Key takeaway 2", "Key takeaway 3"],
      "example": "Concrete engineering/college example with numbers or code/scenario.",
      "realWorldApplication": "Where engineers or scientists use this in practice."
    }}
  ]
}}
Generate exactly 3 progressive steps inside "steps".
""".strip()

    data = active_provider.generate_json(
        prompt,
        system_instruction=STRUCTURED_LESSON_SYSTEM_PROMPT,
        temperature=0.45,
    )
    if not isinstance(data, dict) or not isinstance(data.get("steps"), list) or not data["steps"]:
        raise LLMResponseError("Generated lesson payload was missing required 'steps'.")

    normalized_steps: List[Dict[str, Any]] = []
    for idx, step in enumerate(data["steps"], start=1):
        if not isinstance(step, dict):
            continue
        key_def = step.get("keyDefinition")
        if not isinstance(key_def, dict):
            key_def = {"term": clean_topic, "meaning": "Core concept definition"}
        normalized_steps.append(
            {
                "title": str(step.get("title") or f"Step {idx}"),
                "explanation": str(step.get("explanation") or ""),
                "keyDefinition": {
                    "term": str(key_def.get("term") or clean_topic),
                    "meaning": str(key_def.get("meaning") or ""),
                },
                "keyPoints": [str(p) for p in (step.get("keyPoints") or []) if str(p).strip()],
                "example": str(step.get("example") or ""),
                "realWorldApplication": str(step.get("realWorldApplication") or ""),
            }
        )

    if not normalized_steps:
        raise LLMResponseError("No valid lesson steps were generated.")

    slug = re.sub(r"[^a-z0-9]+", "-", clean_topic.lower()).strip("-") or "topic"
    return {
        "id": f"ai-{slug}",
        "title": str(data.get("title") or clean_topic),
        "subject": str(data.get("subject") or subject),
        "estimatedMinutes": int(data.get("estimatedMinutes") or 12),
        "isAiGenerated": True,
        "overview": str(data.get("overview") or ""),
        "steps": normalized_steps,
    }


def simplify_lesson_step(
    *,
    topic: str,
    step_title: str,
    explanation: str,
    level: int = 0,
    provider: Optional[BaseLLMProvider] = None,
) -> str:
    """Use Gemini to rewrite a confusing lesson step even more simply."""
    prompt = (
        f"Topic: {topic}\n"
        f"Lesson Step: {step_title}\n"
        f"Current Explanation:\n{explanation}\n\n"
        f"Simplification Attempt #{level + 1}: Explain this step using an ultra-simple "
        "everyday analogy for a college student seeing it for the first time. Keep it to 3-5 clear sentences."
    )
    return send_prompt(
        prompt,
        system_instruction=COLLEGE_TUTOR_SYSTEM_PROMPT,
        temperature=0.75,
        provider=provider,
    )


def generate_step_example(
    *,
    topic: str,
    step_title: str,
    explanation: str,
    count: int = 0,
    provider: Optional[BaseLLMProvider] = None,
) -> str:
    """Use Gemini to generate a fresh engineering or college-level worked example."""
    prompt = (
        f"Topic: {topic}\n"
        f"Lesson Step: {step_title}\n"
        f"Concept Context:\n{explanation}\n\n"
        f"Example #{count + 1}: Provide a brand-new, concrete engineering or college coursework "
        "worked example (step-by-step) illustrating this exact concept."
    )
    return send_prompt(
        prompt,
        system_instruction=COLLEGE_TUTOR_SYSTEM_PROMPT,
        temperature=0.75,
        provider=provider,
    )


def generate_revision_recommendations(
    progress_summary: Dict[str, Any],
    *,
    provider: Optional[BaseLLMProvider] = None,
) -> Dict[str, Any]:
    """Generate personalized AI revision suggestions from stored SQLite performance data."""
    active_provider = provider or get_llm_provider()

    quizzes = progress_summary.get("quiz_history") or []
    completed = progress_summary.get("completed_topics") or []
    studied = progress_summary.get("studied_topics") or []
    weak_topics = progress_summary.get("weak_topics") or []
    avg_score = progress_summary.get("average_quiz_score", 0.0)

    compact_quizzes = [
        {
            "topic": q.get("quiz_topic"),
            "difficulty": q.get("difficulty"),
            "percentage": q.get("percentage"),
            "performance": q.get("performance_level"),
        }
        for q in quizzes[:12]
    ]

    prompt = f"""
Analyze this college student's real learning data stored in LearnMate:
- Average Quiz Score: {avg_score}%
- Total Quizzes Taken: {len(quizzes)}
- Weak / Lower-Scoring Topics (< 75%): {json.dumps(weak_topics)}
- Recent Quiz History: {json.dumps(compact_quizzes)}
- Studied Topics: {json.dumps(studied[:15])}
- Completed Topics: {json.dumps(completed[:15])}

Return a JSON object with this exact schema:
{{
  "overallAssessment": "2-sentence encouraging analysis of their strengths and gaps.",
  "focusAreas": ["Topic 1", "Topic 2"],
  "recommendations": [
    {{
      "topic": "Specific topic name",
      "priority": "High" | "Medium" | "Low",
      "reason": "Why this topic needs revision based on their scores or study gaps.",
      "actionPlan": "Concrete 1-2 sentence study task (e.g., review concept in AI Tutor then take a 5-question Intermediate quiz).",
      "suggestedMode": "AI Tutor" | "Quiz Generator"
    }}
  ]
}}
Provide 3 to 4 actionable recommendations tailored to their data. If they have no quizzes yet, recommend foundational engineering/CS study starters.
""".strip()

    data = active_provider.generate_json(
        prompt,
        system_instruction=RECOMMENDATION_SYSTEM_PROMPT,
        temperature=0.4,
    )
    if not isinstance(data, dict) or not isinstance(data.get("recommendations"), list):
        raise LLMResponseError(
            "AI recommendations response was missing required 'recommendations' list."
        )

    cleaned_recs: List[Dict[str, str]] = []
    for rec in data["recommendations"][:5]:
        if not isinstance(rec, dict):
            continue
        cleaned_recs.append(
            {
                "topic": str(rec.get("topic") or "Core Concepts"),
                "priority": str(rec.get("priority") or "Medium"),
                "reason": str(rec.get("reason") or ""),
                "actionPlan": str(rec.get("actionPlan") or ""),
                "suggestedMode": str(rec.get("suggestedMode") or "AI Tutor"),
            }
        )

    return {
        "overallAssessment": str(data.get("overallAssessment") or ""),
        "focusAreas": [str(item) for item in (data.get("focusAreas") or [])],
        "recommendations": cleaned_recs,
        "generatedByLlm": True,
        "model": active_provider.default_model,
    }
