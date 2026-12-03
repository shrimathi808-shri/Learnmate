"""
api.py - FastAPI Backend for LearnMate
--------------------------------------
Connects the React frontend to the existing Python modules:
- `llm_service.py` (Modular Gemini LLM Engine)
- `tutor.py` (Shrimathi's AI Tutor & Explain Differently module)
- `quiz.py` (Selvarani's AI Quiz Generation & Evaluation module)
- `database.py` & `app_storage.py` (Deepshika's SQLite Storage & Progress Tracking)
"""

from __future__ import annotations

import os
from typing import Any, Dict, List, Optional, Union

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import app_storage
import database
import llm_service
import quiz as quiz_module
import tutor as tutor_module


app = FastAPI(
    title="LearnMate AI Learning API",
    description="LLM-powered AI Tutor, Dynamic Quiz Generator, and SQLite Progress API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.state.db_path = database.DEFAULT_DB_PATH
app.state.llm_provider = None
app.state.gemini_client = None


def _get_db_path(request: Request) -> str:
    return getattr(request.app.state, "db_path", database.DEFAULT_DB_PATH)


def _get_provider(request: Request) -> llm_service.BaseLLMProvider:
    custom_provider = getattr(request.app.state, "llm_provider", None)
    if custom_provider is not None:
        return custom_provider
    custom_client = getattr(request.app.state, "gemini_client", None)
    if custom_client is not None:
        return llm_service.GeminiLLMProvider(client=custom_client)
    return llm_service.get_llm_provider()


def _get_gemini_client_for_modules(request: Request) -> Any:
    custom_client = getattr(request.app.state, "gemini_client", None)
    if custom_client is not None:
        return custom_client
    llm_service.load_dotenv(override=True)
    return None


def _raise_for_llm_error(exc: Exception) -> None:
    if isinstance(exc, (llm_service.LLMConfigurationError, quiz_module.QuizConfigurationError, ValueError)):
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    if isinstance(exc, (llm_service.LLMAPIError, quiz_module.QuizAPIError)):
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    if isinstance(exc, (llm_service.LLMResponseError, quiz_module.QuizResponseError)):
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    if isinstance(exc, quiz_module.QuizInputError):
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    raise HTTPException(status_code=500, detail=str(exc)) from exc


# ---------------------------------------------------------------------------
# Request Schemas
# ---------------------------------------------------------------------------

class TutorChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    topic: str = Field(default="College & Engineering Studies")
    level: str = Field(default="Beginner")
    session_id: str = Field(default="default")
    student_id: Optional[int] = None


class ExplainDifferentlyRequest(BaseModel):
    topic: str = Field(default="College & Engineering Studies")
    question: str = Field(..., min_length=1)
    previous_explanation: str = Field(..., min_length=1)
    level: str = Field(default="Beginner")
    session_id: str = Field(default="default")
    student_id: Optional[int] = None


class LessonGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    subject: str = Field(default="Engineering & Computer Science")
    level: str = Field(default="Beginner")
    student_id: Optional[int] = None


class LessonAssistRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    step_title: str = Field(..., min_length=1)
    explanation: str = Field(..., min_length=1)
    level: int = 0
    count: int = 0


class QuizGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    difficulty: str = Field(default="Beginner")
    num_questions: int = Field(default=5, ge=1, le=20)
    question_type: str = Field(default="MCQ")


class QuizEvaluateRequest(BaseModel):
    quiz: Dict[str, Any]
    answers: Dict[Union[int, str], Any] = Field(default_factory=dict)
    duration_seconds: int = Field(default=0, ge=0)
    student_id: Optional[int] = None
    save_result: bool = True


class QuizSaveRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    score: float = Field(..., ge=0)
    total_questions: int = Field(..., ge=1)
    max_score: Optional[float] = None
    difficulty: Optional[str] = "Beginner"
    student_id: Optional[int] = None


class CompleteTopicRequest(BaseModel):
    topic: str = Field(..., min_length=1)
    student_id: Optional[int] = None


class ProfileUpdateRequest(BaseModel):
    profile: Optional[Dict[str, Any]] = None
    preferences: Optional[Dict[str, Any]] = None
    student_id: Optional[int] = None


# ---------------------------------------------------------------------------
# Health & Profile Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health_check(request: Request) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    database.init_db(db_path)
    custom_provider = getattr(request.app.state, "llm_provider", None)
    if custom_provider is not None:
        llm_info = {
            "configured": custom_provider.is_configured(),
            "provider": custom_provider.provider_name,
            "model": custom_provider.default_model,
            "message": f"Connected to {custom_provider.provider_name} ({custom_provider.default_model})",
        }
    else:
        llm_info = llm_service.get_llm_status()
    return {
        "status": "ok",
        "database": "ready",
        "llm": llm_info,
    }


@app.get("/api/profile")
def get_profile(
    request: Request,
    student_id: Optional[int] = Query(default=None),
) -> Dict[str, Any]:
    return app_storage.get_full_profile(student_id=student_id, db_path=_get_db_path(request))


@app.put("/api/profile")
def update_profile(payload: ProfileUpdateRequest, request: Request) -> Dict[str, Any]:
    return app_storage.update_full_profile(
        updates={"profile": payload.profile, "preferences": payload.preferences},
        student_id=payload.student_id,
        db_path=_get_db_path(request),
    )


# ---------------------------------------------------------------------------
# AI Tutor Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/tutor/history")
def get_tutor_history(
    request: Request,
    session_id: str = Query(default="default"),
    student_id: Optional[int] = Query(default=None),
) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    messages = app_storage.get_tutor_messages(
        session_id=session_id,
        student_id=student_id,
        db_path=db_path,
    )
    return {"session_id": session_id, "messages": messages}


@app.delete("/api/tutor/history")
def delete_tutor_history(
    request: Request,
    session_id: str = Query(default="default"),
    student_id: Optional[int] = Query(default=None),
) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    deleted = app_storage.clear_tutor_messages(
        session_id=session_id,
        student_id=student_id,
        db_path=db_path,
    )
    return {"success": True, "session_id": session_id, "cleared_count": deleted}


@app.post("/api/tutor/chat")
def tutor_chat(payload: TutorChatRequest, request: Request) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    provider = _get_provider(request)

    prior_rows = app_storage.get_tutor_messages(
        session_id=payload.session_id,
        student_id=payload.student_id,
        limit=20,
        db_path=db_path,
    )
    history = [{"role": row["role"], "content": row["content"]} for row in prior_rows]

    try:
        reply = llm_service.ask_college_tutor(
            payload.message,
            topic=payload.topic,
            level=payload.level,
            history=history,
            provider=provider,
        )
    except Exception as exc:
        _raise_for_llm_error(exc)

    app_storage.save_tutor_turn(
        topic=payload.topic,
        level=payload.level,
        user_message=payload.message,
        assistant_message=reply,
        session_id=payload.session_id,
        student_id=payload.student_id,
        db_path=db_path,
    )
    messages = app_storage.get_tutor_messages(
        session_id=payload.session_id,
        student_id=payload.student_id,
        db_path=db_path,
    )
    return {
        "reply": reply,
        "topic": payload.topic,
        "level": payload.level,
        "session_id": payload.session_id,
        "messages": messages,
    }


@app.post("/api/tutor/explain-differently")
def tutor_explain_differently(
    payload: ExplainDifferentlyRequest,
    request: Request,
) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    custom_client = _get_gemini_client_for_modules(request)
    custom_provider = getattr(request.app.state, "llm_provider", None)

    try:
        if custom_provider is not None and custom_client is None:
            reply = llm_service.send_prompt(
                (
                    f"Topic: {payload.topic}\nQuestion: {payload.question}\n"
                    f"Previous explanation:\n{payload.previous_explanation}\n\n"
                    "Explain the same concept from a completely different angle with fresh analogies."
                ),
                system_instruction=tutor_module.EXPLAIN_DIFFERENTLY_SYSTEM_PROMPT,
                temperature=0.8,
                provider=custom_provider,
            )
        else:
            reply = tutor_module.explain_differently(
                topic=payload.topic,
                question=payload.question,
                previous_explanation=payload.previous_explanation,
                client=custom_client,
            )
            if reply.startswith("Configuration Error:"):
                raise llm_service.LLMConfigurationError(reply)
            if reply.startswith(("Gemini API Error:", "Error:", "Initialization Error:")):
                raise llm_service.LLMAPIError(reply)
    except Exception as exc:
        _raise_for_llm_error(exc)

    app_storage.save_tutor_turn(
        topic=payload.topic,
        level=payload.level,
        user_message=f"Explain differently: {payload.question}",
        assistant_message=reply,
        session_id=payload.session_id,
        student_id=payload.student_id,
        db_path=db_path,
    )
    messages = app_storage.get_tutor_messages(
        session_id=payload.session_id,
        student_id=payload.student_id,
        db_path=db_path,
    )
    return {"reply": reply, "messages": messages}


# ---------------------------------------------------------------------------
# Structured Lesson Endpoints (Beginner Mode Integration)
# ---------------------------------------------------------------------------

@app.post("/api/lessons/generate")
def generate_lesson(payload: LessonGenerateRequest, request: Request) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    provider = _get_provider(request)
    try:
        lesson = llm_service.generate_structured_lesson(
            payload.topic,
            subject=payload.subject,
            level=payload.level,
            provider=provider,
        )
    except Exception as exc:
        _raise_for_llm_error(exc)

    sid = payload.student_id or app_storage.ensure_default_student(db_path)
    database.save_learning_history(
        student_id=sid,
        topic=lesson["title"],
        learning_level=payload.level if payload.level in ("Beginner", "Intermediate", "Advanced") else "Beginner",
        student_question=f"Generated structured lesson for {lesson['title']}",
        tutor_response=lesson.get("overview") or lesson["title"],
        db_path=db_path,
    )
    return lesson


@app.post("/api/lessons/simplify")
def simplify_lesson(payload: LessonAssistRequest, request: Request) -> Dict[str, Any]:
    provider = _get_provider(request)
    try:
        text = llm_service.simplify_lesson_step(
            topic=payload.topic,
            step_title=payload.step_title,
            explanation=payload.explanation,
            level=payload.level,
            provider=provider,
        )
    except Exception as exc:
        _raise_for_llm_error(exc)
    return {"text": text, "hasMore": True}


@app.post("/api/lessons/example")
def lesson_example(payload: LessonAssistRequest, request: Request) -> Dict[str, Any]:
    provider = _get_provider(request)
    try:
        text = llm_service.generate_step_example(
            topic=payload.topic,
            step_title=payload.step_title,
            explanation=payload.explanation,
            count=payload.count,
            provider=provider,
        )
    except Exception as exc:
        _raise_for_llm_error(exc)
    return {"text": text, "hasMore": True}


# ---------------------------------------------------------------------------
# Quiz Generation, Evaluation & Saving Endpoints (Selvarani's quiz.py)
# ---------------------------------------------------------------------------

@app.post("/api/quiz/generate")
def generate_quiz_endpoint(
    payload: QuizGenerateRequest,
    request: Request,
) -> Dict[str, Any]:
    custom_client = _get_gemini_client_for_modules(request)
    try:
        generated = quiz_module.generate_quiz(
            topic=payload.topic,
            difficulty=payload.difficulty,
            num_questions=payload.num_questions,
            question_type=payload.question_type,
            client=custom_client,
        )
        return generated
    except Exception as exc:
        _raise_for_llm_error(exc)


@app.post("/api/quiz/evaluate")
def evaluate_quiz_endpoint(
    payload: QuizEvaluateRequest,
    request: Request,
) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    custom_client = _get_gemini_client_for_modules(request)
    try:
        result = quiz_module.evaluate_quiz(
            quiz=payload.quiz,
            student_answers=payload.answers,
            client=custom_client,
        )
    except Exception as exc:
        _raise_for_llm_error(exc)

    saved_info = None
    if payload.save_result:
        saved_info = app_storage.record_quiz_attempt(
            quiz_result=result,
            question_type=str(payload.quiz.get("question_type") or "MCQ"),
            duration_seconds=payload.duration_seconds,
            student_id=payload.student_id,
            db_path=db_path,
        )

    return {
        **result,
        "saved": saved_info,
    }


@app.post("/api/quiz/save")
def save_quiz_endpoint(payload: QuizSaveRequest, request: Request) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    sid = payload.student_id or app_storage.ensure_default_student(db_path)
    res = database.save_quiz_score(
        student_id=sid,
        quiz_topic=payload.topic,
        score=payload.score,
        total_questions=payload.total_questions,
        max_score=payload.max_score,
        difficulty=payload.difficulty,
        db_path=db_path,
    )
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("message") or "Unable to save quiz score.")
    return res


# ---------------------------------------------------------------------------
# Learning Progress & AI Recommendations Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/progress")
def get_progress(
    request: Request,
    student_id: Optional[int] = Query(default=None),
) -> Dict[str, Any]:
    return app_storage.get_dashboard_and_progress(
        student_id=student_id,
        db_path=_get_db_path(request),
    )


@app.post("/api/progress/complete-topic")
def complete_topic(payload: CompleteTopicRequest, request: Request) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    sid = payload.student_id or app_storage.ensure_default_student(db_path)
    res = database.mark_topic_completed(sid, payload.topic, db_path=db_path)
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("message") or "Failed to mark topic completed.")
    return res


@app.post("/api/progress/reset")
def reset_progress(
    request: Request,
    student_id: Optional[int] = Query(default=None),
) -> Dict[str, Any]:
    return app_storage.reset_student_activity(
        student_id=student_id,
        db_path=_get_db_path(request),
    )


@app.get("/api/progress/recommendations")
def get_recommendations(
    request: Request,
    student_id: Optional[int] = Query(default=None),
) -> Dict[str, Any]:
    db_path = _get_db_path(request)
    provider = _get_provider(request)
    progress = app_storage.get_dashboard_and_progress(
        student_id=student_id,
        db_path=db_path,
    )
    try:
        return llm_service.generate_revision_recommendations(progress, provider=provider)
    except Exception as exc:
        _raise_for_llm_error(exc)
