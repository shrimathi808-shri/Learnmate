"""
test_llm_and_api.py - Tests for Modular LLM Service, Storage Layer & FastAPI Endpoints
----------------------------------------------------------------------------------------
Tests `llm_service.py`, `app_storage.py`, and `api.py` thoroughly offline using
temporary SQLite databases and mocked Gemini SDK responses (no network/API key required),
while keeping all 44 existing teammate tests intact.
"""

from __future__ import annotations

import asyncio
import json
from types import SimpleNamespace
from unittest.mock import MagicMock

import httpx
import pytest

import api
import app_storage
import database
import llm_service


def _mock_gemini_client(text_payload: str) -> MagicMock:
    client = MagicMock()
    client.models.generate_content.return_value = SimpleNamespace(text=text_payload)
    return client


class TestLLMService:
    def test_missing_api_key_raises_configuration_error(self, monkeypatch):
        monkeypatch.delenv("GEMINI_API_KEY", raising=False)
        monkeypatch.setattr("tutor.load_dotenv", lambda *a, **kw: None)
        monkeypatch.setattr("llm_service.load_dotenv", lambda *a, **kw: None)

        provider = llm_service.GeminiLLMProvider()
        assert provider.is_configured() is False

        with pytest.raises(llm_service.LLMConfigurationError):
            provider.generate_text("Explain TCP/IP handshake")

    def test_unsupported_provider_raises_configuration_error(self):
        with pytest.raises(llm_service.LLMConfigurationError):
            llm_service.get_llm_provider("unknown-provider")

    def test_gemini_provider_text_and_json_parsing(self):
        payload = json.dumps(
            {
                "title": "Binary Trees",
                "subject": "Computer Science",
                "estimatedMinutes": 10,
                "overview": "A hierarchical data structure.",
                "steps": [
                    {
                        "title": "1. Root and Nodes",
                        "explanation": "Each node stores a value and up to two children.",
                        "keyDefinition": {"term": "Root", "meaning": "Topmost node."},
                        "keyPoints": ["At most 2 children", "O(log n) balanced search"],
                        "example": "Expression trees in compilers.",
                        "realWorldApplication": "Database indexing with B-trees.",
                    }
                ],
            }
        )
        client = _mock_gemini_client(f"```json\n{payload}\n```")
        provider = llm_service.GeminiLLMProvider(client=client)

        lesson = llm_service.generate_structured_lesson(
            "Binary Trees", subject="Computer Science", provider=provider
        )
        assert lesson["title"] == "Binary Trees"
        assert lesson["isAiGenerated"] is True
        assert len(lesson["steps"]) == 1
        assert lesson["steps"][0]["keyDefinition"]["term"] == "Root"

    def test_ask_college_tutor_passes_history(self):
        client = _mock_gemini_client("Step 1: Stack frames track recursive calls.")
        provider = llm_service.GeminiLLMProvider(client=client)

        reply = llm_service.ask_college_tutor(
            "Can you show a base case example?",
            topic="Recursion",
            level="Beginner",
            history=[
                {"role": "user", "content": "What is recursion?"},
                {"role": "assistant", "content": "A function calling itself."},
            ],
            provider=provider,
        )
        assert "Stack frames" in reply
        call_kwargs = client.models.generate_content.call_args.kwargs
        assert len(call_kwargs["contents"]) == 3


class TestAppStorage:
    def test_default_student_chat_and_progress_flow(self, tmp_path):
        db_file = str(tmp_path / "test_learnmate.db")
        sid = app_storage.ensure_default_student(db_file)
        assert sid >= 1

        app_storage.save_tutor_turn(
            topic="Operating Systems",
            level="Beginner",
            user_message="What is a deadlock?",
            assistant_message="Deadlock occurs when processes wait cyclically for resources.",
            session_id="sess1",
            student_id=sid,
            db_path=db_file,
        )
        messages = app_storage.get_tutor_messages(
            session_id="sess1", student_id=sid, db_path=db_file
        )
        assert len(messages) == 2
        assert messages[0]["role"] == "user"
        assert messages[1]["role"] == "assistant"

        app_storage.record_quiz_attempt(
            quiz_result={
                "topic": "Operating Systems",
                "difficulty": "Beginner",
                "summary": {
                    "total_questions": 2,
                    "correct_answers": 2,
                    "partially_correct_answers": 0,
                    "incorrect_answers": 0,
                    "total_marks_obtained": 2.0,
                    "max_possible_marks": 2.0,
                    "percentage": 100.0,
                    "performance_level": "Excellent",
                },
                "evaluations": [],
            },
            question_type="MCQ",
            duration_seconds=35,
            student_id=sid,
            db_path=db_file,
        )

        progress = app_storage.get_dashboard_and_progress(student_id=sid, db_path=db_file)
        assert progress["summary"]["total_tutor_interactions"] == 1
        assert progress["summary"]["total_quizzes_taken"] == 1
        assert progress["summary"]["total_topics_completed"] == 1
        assert progress["summary"]["average_quiz_score"] == 100.0

        cleared = app_storage.clear_tutor_messages(
            session_id="sess1", student_id=sid, db_path=db_file
        )
        assert cleared == 2
        assert (
            app_storage.get_tutor_messages(
                session_id="sess1", student_id=sid, db_path=db_file
            )
            == []
        )


class _SyncASGITestClient:
    """Lightweight synchronous wrapper around httpx.ASGITransport (avoids BlockingPortal)."""

    def __init__(self, asgi_app):
        self._app = asgi_app

    def request(self, method: str, url: str, **kwargs):
        async def _send():
            transport = httpx.ASGITransport(app=self._app)
            async with httpx.AsyncClient(
                transport=transport, base_url="http://testserver"
            ) as client:
                return await client.request(method, url, **kwargs)

        return asyncio.run(_send())

    def get(self, url: str, **kwargs):
        return self.request("GET", url, **kwargs)

    def post(self, url: str, **kwargs):
        return self.request("POST", url, **kwargs)

    def put(self, url: str, **kwargs):
        return self.request("PUT", url, **kwargs)

    def delete(self, url: str, **kwargs):
        return self.request("DELETE", url, **kwargs)


class TestFastAPIEndpoints:
    @pytest.fixture()
    def api_client(self, tmp_path):
        db_file = str(tmp_path / "api_test.db")
        database.init_db(db_file)

        # Mock Gemini client handling tutor, quiz generation, and JSON recommendations
        mock_client = MagicMock()

        def fake_generate_content(model, contents, config):
            prompt_text = " ".join(
                getattr(p, "text", "")
                for c in contents
                for p in getattr(c, "parts", [])
            )
            if '"questions"' in prompt_text:
                return SimpleNamespace(
                    text=json.dumps(
                        {
                            "questions": [
                                {
                                    "id": 1,
                                    "type": "mcq",
                                    "question": "Which data structure uses FIFO ordering?",
                                    "options": {
                                        "A": "Stack",
                                        "B": "Queue",
                                        "C": "Binary Tree",
                                        "D": "Graph",
                                    },
                                    "correct_answer": "B",
                                    "explanation": "A queue processes elements First-In, First-Out.",
                                },
                                {
                                    "id": 2,
                                    "type": "mcq",
                                    "question": "What is the worst-case search complexity in a hash table?",
                                    "options": {
                                        "A": "O(1)",
                                        "B": "O(log n)",
                                        "C": "O(n)",
                                        "D": "O(n^2)",
                                    },
                                    "correct_answer": "C",
                                    "explanation": "If all keys collide into one bucket, lookup degrades to O(n).",
                                },
                            ]
                        }
                    )
                )
            if '"recommendations"' in prompt_text:
                return SimpleNamespace(
                    text=json.dumps(
                        {
                            "overallAssessment": "Strong start in Data Structures.",
                            "focusAreas": ["Hash Collisions"],
                            "recommendations": [
                                {
                                    "topic": "Hash Collisions",
                                    "priority": "High",
                                    "reason": "Review worst-case collision resolution.",
                                    "actionPlan": "Ask AI Tutor about separate chaining and open addressing.",
                                    "suggestedMode": "AI Tutor",
                                }
                            ],
                        }
                    )
                )
            if '"steps"' in prompt_text:
                return SimpleNamespace(
                    text=json.dumps(
                        {
                            "title": "Queues",
                            "subject": "Computer Science",
                            "estimatedMinutes": 10,
                            "overview": "FIFO linear data structure.",
                            "steps": [
                                {
                                    "title": "1. Enqueue and Dequeue",
                                    "explanation": "Insert at rear, remove from front.",
                                    "keyDefinition": {
                                        "term": "FIFO",
                                        "meaning": "First-In, First-Out.",
                                    },
                                    "keyPoints": ["O(1) enqueue", "O(1) dequeue"],
                                    "example": "CPU ready queue in operating systems.",
                                    "realWorldApplication": "Task scheduling and print spoolers.",
                                }
                            ],
                        }
                    )
                )
            return SimpleNamespace(
                text="Step 1: A queue works like a line at a ticket counter (FIFO)."
            )

        mock_client.models.generate_content.side_effect = fake_generate_content

        api.app.state.db_path = db_file
        api.app.state.gemini_client = mock_client
        api.app.state.llm_provider = llm_service.GeminiLLMProvider(client=mock_client)

        yield _SyncASGITestClient(api.app)

        api.app.state.db_path = database.DEFAULT_DB_PATH
        api.app.state.gemini_client = None
        api.app.state.llm_provider = None

    def test_health_profile_tutor_quiz_progress_end_to_end(self, api_client):
        # 1. Health
        res = api_client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"
        assert res.json()["llm"]["configured"] is True

        # 2. Profile read & update
        prof = api_client.get("/api/profile").json()
        assert prof["profile"]["name"] == "LearnMate Student"
        updated = api_client.put(
            "/api/profile",
            json={
                "profile": {"name": "Shrimathi", "track": "CSE"},
                "preferences": {"themeMode": "light", "dailyGoalMinutes": 45},
            },
        )
        assert updated.status_code == 200
        assert updated.json()["profile"]["name"] == "Shrimathi"
        assert updated.json()["preferences"]["themeMode"] == "light"

        # 3. AI Tutor chat & Explain Differently & Clear Chat
        chat_res = api_client.post(
            "/api/tutor/chat",
            json={
                "message": "Explain queues in simple words",
                "topic": "Data Structures",
                "level": "Beginner",
                "session_id": "s1",
            },
        )
        assert chat_res.status_code == 200
        assert "FIFO" in chat_res.json()["reply"]
        assert len(chat_res.json()["messages"]) == 2

        diff_res = api_client.post(
            "/api/tutor/explain-differently",
            json={
                "topic": "Data Structures",
                "question": "Explain queues",
                "previous_explanation": chat_res.json()["reply"],
                "session_id": "s1",
            },
        )
        assert diff_res.status_code == 200
        assert len(diff_res.json()["messages"]) == 4

        # 4. Lesson generation
        lesson_res = api_client.post(
            "/api/lessons/generate",
            json={"topic": "Queues", "subject": "Computer Science", "level": "Beginner"},
        )
        assert lesson_res.status_code == 200
        assert lesson_res.json()["title"] == "Queues"

        # 5. Dynamic Quiz Generate + Evaluate + Save to SQLite
        gen_res = api_client.post(
            "/api/quiz/generate",
            json={
                "topic": "Data Structures",
                "difficulty": "Beginner",
                "num_questions": 2,
                "question_type": "MCQ",
            },
        )
        assert gen_res.status_code == 200
        quiz_payload = gen_res.json()
        assert len(quiz_payload["questions"]) == 2

        eval_res = api_client.post(
            "/api/quiz/evaluate",
            json={
                "quiz": quiz_payload,
                "answers": {"1": "B", "2": "A"},
                "duration_seconds": 40,
                "save_result": True,
            },
        )
        assert eval_res.status_code == 200
        eval_data = eval_res.json()
        assert eval_data["summary"]["correct_answers"] == 1
        assert eval_data["summary"]["percentage"] == 50.0
        assert eval_data["saved"]["success"] is True

        # 6. Progress & AI Recommendations
        prog_res = api_client.get("/api/progress")
        assert prog_res.status_code == 200
        prog = prog_res.json()
        assert prog["summary"]["total_quizzes_taken"] == 1
        assert len(prog["weak_topics"]) == 1

        rec_res = api_client.get("/api/progress/recommendations")
        assert rec_res.status_code == 200
        assert len(rec_res.json()["recommendations"]) >= 1

        # 7. Clear chat
        del_res = api_client.delete("/api/tutor/history?session_id=s1")
        assert del_res.status_code == 200
        assert del_res.json()["cleared_count"] == 4

    def test_missing_api_key_returns_503_gracefully(self, tmp_path, monkeypatch):
        monkeypatch.delenv("GEMINI_API_KEY", raising=False)
        monkeypatch.setattr("tutor.load_dotenv", lambda *a, **kw: None)
        monkeypatch.setattr("llm_service.load_dotenv", lambda *a, **kw: None)

        api.app.state.db_path = str(tmp_path / "nokey.db")
        api.app.state.gemini_client = None
        api.app.state.llm_provider = None

        client = _SyncASGITestClient(api.app)
        res = client.post(
            "/api/tutor/chat",
            json={"message": "What is Ohm's Law?", "topic": "Physics"},
        )
        assert res.status_code == 503
        assert "GEMINI_API_KEY" in res.json()["detail"]

        api.app.state.db_path = database.DEFAULT_DB_PATH
