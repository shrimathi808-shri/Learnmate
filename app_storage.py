"""
app_storage.py - SQLite Companion Storage & Analytics Layer for LearnMate
-------------------------------------------------------------------------
Wraps Deepshika's `database.py` WITHOUT modifying `database.py` or breaking any
existing tests. Adds companion tables inside the same SQLite database file
(`learnmate.db`) for:
- Persistent multi-turn AI Tutor chat sessions (`tutor_chat_messages`)
- Extended student profile & UI preferences (`learner_preferences`)
- Detailed quiz evaluation payloads (`quiz_attempt_details`)
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
import sqlite3
import threading
from typing import Any, Dict, List, Optional

import database

_DEFAULT_STUDENT_LOCK = threading.Lock()

DEFAULT_LEARNER_NAME = "LearnMate Student"
DEFAULT_LEARNER_EMAIL = "learner@learnmate.edu"
DEFAULT_LEARNER_PASSWORD = "learnmate_local_session_pw"


def _connect(db_path: str = database.DEFAULT_DB_PATH) -> sqlite3.Connection:
    database.init_db(db_path)
    conn = database.get_connection(db_path)
    _ensure_companion_tables(conn)
    return conn


def _ensure_companion_tables(conn: sqlite3.Connection) -> None:
    """Create companion tables safely without touching Deepshika's core tables."""
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS tutor_chat_messages (
            message_id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            session_id TEXT NOT NULL DEFAULT 'default',
            topic TEXT NOT NULL DEFAULT 'General',
            learning_level TEXT NOT NULL DEFAULT 'Beginner',
            role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
        );
        """
    )
    conn.execute(
        """
        CREATE INDEX IF NOT EXISTS idx_tutor_chat_student_session
        ON tutor_chat_messages(student_id, session_id, message_id);
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS learner_preferences (
            student_id INTEGER PRIMARY KEY,
            track TEXT NOT NULL DEFAULT 'Computer Science & Engineering',
            level_label TEXT NOT NULL DEFAULT 'Intermediate Explorer',
            theme_mode TEXT NOT NULL DEFAULT 'dark',
            accent_style TEXT NOT NULL DEFAULT 'aurora',
            ambient_glow INTEGER NOT NULL DEFAULT 1,
            compact_mode INTEGER NOT NULL DEFAULT 0,
            auto_hints INTEGER NOT NULL DEFAULT 0,
            daily_goal_minutes INTEGER NOT NULL DEFAULT 30,
            default_difficulty TEXT NOT NULL DEFAULT 'Beginner',
            study_reminders INTEGER NOT NULL DEFAULT 1,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
        );
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS quiz_attempt_details (
            detail_id INTEGER PRIMARY KEY AUTOINCREMENT,
            score_id INTEGER NOT NULL,
            student_id INTEGER NOT NULL,
            topic TEXT NOT NULL,
            difficulty TEXT NOT NULL,
            question_type TEXT NOT NULL,
            duration_seconds INTEGER NOT NULL DEFAULT 0,
            summary_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
        );
        """
    )
    conn.commit()


def ensure_default_student(db_path: str = database.DEFAULT_DB_PATH) -> int:
    """Return the active default student_id, creating a local profile safely under lock."""
    with _DEFAULT_STUDENT_LOCK:
        database.init_db(db_path)
        conn = _connect(db_path)
        try:
            row = conn.execute(
                "SELECT student_id FROM students ORDER BY student_id ASC LIMIT 1;"
            ).fetchone()
            if row:
                student_id = int(row["student_id"])
                conn.execute(
                    "INSERT OR IGNORE INTO learner_preferences (student_id) VALUES (?);",
                    (student_id,),
                )
                conn.commit()
                return student_id
        finally:
            conn.close()

        reg = database.register_student(
            name=DEFAULT_LEARNER_NAME,
            email=DEFAULT_LEARNER_EMAIL,
            password=DEFAULT_LEARNER_PASSWORD,
            db_path=db_path,
        )
        if reg.get("success") and reg.get("student_id"):
            student_id = int(reg["student_id"])
            conn = _connect(db_path)
            try:
                conn.execute(
                    "INSERT OR IGNORE INTO learner_preferences (student_id) VALUES (?);",
                    (student_id,),
                )
                conn.commit()
            finally:
                conn.close()
            return student_id

        # Fallback if another process created the default student concurrently
        conn = _connect(db_path)
        try:
            row = conn.execute(
                "SELECT student_id FROM students ORDER BY student_id ASC LIMIT 1;"
            ).fetchone()
            if row:
                return int(row["student_id"])
        finally:
            conn.close()

        raise RuntimeError(reg.get("message") or "Unable to initialize default student.")


def get_full_profile(
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Return non-sensitive student profile and UI preferences."""
    sid = student_id or ensure_default_student(db_path)
    student = database.get_student_by_id(sid, db_path=db_path)
    if not student:
        sid = ensure_default_student(db_path)
        student = database.get_student_by_id(sid, db_path=db_path)

    conn = _connect(db_path)
    try:
        conn.execute(
            "INSERT OR IGNORE INTO learner_preferences (student_id) VALUES (?);",
            (sid,),
        )
        conn.commit()
        pref_row = conn.execute(
            "SELECT * FROM learner_preferences WHERE student_id = ?;",
            (sid,),
        ).fetchone()
        prefs = dict(pref_row) if pref_row else {}
    finally:
        conn.close()

    return {
        "student_id": sid,
        "profile": {
            "name": student["name"] if student else DEFAULT_LEARNER_NAME,
            "email": student["email"] if student else DEFAULT_LEARNER_EMAIL,
            "track": prefs.get("track", "Computer Science & Engineering"),
            "level": prefs.get("level_label", "Intermediate Explorer"),
            "created_at": student.get("created_at") if student else None,
        },
        "preferences": {
            "themeMode": prefs.get("theme_mode", "dark"),
            "accentStyle": prefs.get("accent_style", "aurora"),
            "ambientGlow": bool(prefs.get("ambient_glow", 1)),
            "compactMode": bool(prefs.get("compact_mode", 0)),
            "autoHints": bool(prefs.get("auto_hints", 0)),
            "dailyGoalMinutes": int(prefs.get("daily_goal_minutes", 30)),
            "defaultDifficulty": prefs.get("default_difficulty", "Beginner"),
            "studyReminders": bool(prefs.get("study_reminders", 1)),
        },
    }


def update_full_profile(
    updates: Dict[str, Any],
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Update student profile fields and UI preferences in SQLite."""
    sid = student_id or ensure_default_student(db_path)
    conn = _connect(db_path)
    try:
        conn.execute(
            "INSERT OR IGNORE INTO learner_preferences (student_id) VALUES (?);",
            (sid,),
        )

        profile_data = updates.get("profile") or {}
        if "name" in profile_data and str(profile_data["name"]).strip():
            conn.execute(
                "UPDATE students SET name = ? WHERE student_id = ?;",
                (str(profile_data["name"]).strip(), sid),
            )
        if "email" in profile_data and "@" in str(profile_data["email"]):
            clean_email = str(profile_data["email"]).strip().lower()
            existing = conn.execute(
                "SELECT student_id FROM students WHERE LOWER(email) = ? AND student_id != ?;",
                (clean_email, sid),
            ).fetchone()
            if not existing:
                conn.execute(
                    "UPDATE students SET email = ? WHERE student_id = ?;",
                    (clean_email, sid),
                )

        pref_data = updates.get("preferences") or {}
        field_map = {
            "track": profile_data.get("track"),
            "level_label": profile_data.get("level"),
            "theme_mode": pref_data.get("themeMode"),
            "accent_style": pref_data.get("accentStyle"),
            "ambient_glow": (
                int(bool(pref_data["ambientGlow"])) if "ambientGlow" in pref_data else None
            ),
            "compact_mode": (
                int(bool(pref_data["compactMode"])) if "compactMode" in pref_data else None
            ),
            "auto_hints": (
                int(bool(pref_data["autoHints"])) if "autoHints" in pref_data else None
            ),
            "daily_goal_minutes": (
                int(pref_data["dailyGoalMinutes"])
                if "dailyGoalMinutes" in pref_data
                else None
            ),
            "default_difficulty": pref_data.get("defaultDifficulty"),
            "study_reminders": (
                int(bool(pref_data["studyReminders"]))
                if "studyReminders" in pref_data
                else None
            ),
        }

        assignments = []
        values: List[Any] = []
        for col, val in field_map.items():
            if val is not None:
                assignments.append(f"{col} = ?")
                values.append(val)

        if assignments:
            assignments.append("updated_at = CURRENT_TIMESTAMP")
            values.append(sid)
            conn.execute(
                f"UPDATE learner_preferences SET {', '.join(assignments)} WHERE student_id = ?;",
                values,
            )

        conn.commit()
    finally:
        conn.close()

    return get_full_profile(sid, db_path=db_path)


def save_tutor_turn(
    *,
    topic: str,
    level: str,
    user_message: str,
    assistant_message: str,
    session_id: str = "default",
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Persist both user & AI turns in `tutor_chat_messages` and Deepshika's `learning_history`."""
    sid = student_id or ensure_default_student(db_path)
    clean_topic = (topic or "General Engineering").strip()
    normalized_level = (level or "Beginner").strip().title()
    if normalized_level not in ("Beginner", "Intermediate", "Advanced"):
        normalized_level = "Beginner"

    conn = _connect(db_path)
    try:
        conn.execute(
            """
            INSERT INTO tutor_chat_messages
                (student_id, session_id, topic, learning_level, role, content)
            VALUES (?, ?, ?, ?, 'user', ?);
            """,
            (sid, session_id, clean_topic, normalized_level, user_message.strip()),
        )
        conn.execute(
            """
            INSERT INTO tutor_chat_messages
                (student_id, session_id, topic, learning_level, role, content)
            VALUES (?, ?, ?, ?, 'assistant', ?);
            """,
            (sid, session_id, clean_topic, normalized_level, assistant_message.strip()),
        )
        conn.commit()
    finally:
        conn.close()

    history_res = database.save_learning_history(
        student_id=sid,
        topic=clean_topic,
        learning_level=normalized_level,
        student_question=user_message.strip(),
        tutor_response=assistant_message.strip(),
        db_path=db_path,
    )
    return {"student_id": sid, "history_saved": history_res.get("success", False)}


def get_tutor_messages(
    *,
    session_id: str = "default",
    student_id: Optional[int] = None,
    limit: int = 50,
    db_path: str = database.DEFAULT_DB_PATH,
) -> List[Dict[str, Any]]:
    """Retrieve persisted chat turns ordered chronologically."""
    sid = student_id or ensure_default_student(db_path)
    conn = _connect(db_path)
    try:
        rows = conn.execute(
            """
            SELECT message_id, student_id, session_id, topic, learning_level, role, content, created_at
            FROM tutor_chat_messages
            WHERE student_id = ? AND session_id = ?
            ORDER BY message_id DESC
            LIMIT ?;
            """,
            (sid, session_id, limit),
        ).fetchall()
        return [dict(r) for r in reversed(rows)]
    finally:
        conn.close()


def clear_tutor_messages(
    *,
    session_id: str = "default",
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> int:
    """Clear the active chat session messages while preserving long-term learning_history."""
    sid = student_id or ensure_default_student(db_path)
    conn = _connect(db_path)
    try:
        cur = conn.execute(
            "DELETE FROM tutor_chat_messages WHERE student_id = ? AND session_id = ?;",
            (sid, session_id),
        )
        conn.commit()
        return cur.rowcount
    finally:
        conn.close()


def record_quiz_attempt(
    *,
    quiz_result: Dict[str, Any],
    question_type: str = "MCQ",
    duration_seconds: int = 0,
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Save quiz score via `database.save_quiz_result` plus rich attempt details."""
    sid = student_id or ensure_default_student(db_path)
    score_res = database.save_quiz_result(sid, quiz_result, db_path=db_path)
    if not score_res.get("success"):
        return score_res

    score_id = int(score_res["score_id"])
    topic = str(quiz_result.get("topic") or "General Quiz")
    difficulty = str(quiz_result.get("difficulty") or "Beginner")
    summary_payload = json.dumps(
        {
            "summary": quiz_result.get("summary") or {},
            "evaluations": quiz_result.get("evaluations") or [],
        }
    )

    conn = _connect(db_path)
    try:
        conn.execute(
            """
            INSERT INTO quiz_attempt_details
                (score_id, student_id, topic, difficulty, question_type, duration_seconds, summary_json)
            VALUES (?, ?, ?, ?, ?, ?, ?);
            """,
            (
                score_id,
                sid,
                topic,
                difficulty,
                question_type,
                max(0, int(duration_seconds or 0)),
                summary_payload,
            ),
        )
        conn.commit()
    finally:
        conn.close()

    # Automatically mark topic completed if student scored >= 70%
    percentage = float(score_res.get("percentage") or 0.0)
    if percentage >= 70.0 and topic:
        database.mark_topic_completed(sid, topic, db_path=db_path)

    return score_res


def _parse_sqlite_date(ts: Optional[str]) -> Optional[datetime.date]:
    if not ts:
        return None
    raw = str(ts).strip()
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(raw[:19], fmt).date()
        except ValueError:
            continue
    return None


def get_dashboard_and_progress(
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Aggregate real SQLite stats, quiz history, completed topics, and daily activity."""
    sid = student_id or ensure_default_student(db_path)
    base_progress = database.get_student_progress(sid, db_path=db_path)
    if not base_progress.get("success"):
        sid = ensure_default_student(db_path)
        base_progress = database.get_student_progress(sid, db_path=db_path)

    quizzes = database.get_quiz_scores(sid, db_path=db_path)
    history = database.get_learning_history(sid, limit=25, db_path=db_path)
    completed = database.get_completed_topics(sid, db_path=db_path)

    # Identify weak topics (< 75% average across attempts)
    topic_scores: Dict[str, List[float]] = {}
    for q in quizzes:
        t = str(q.get("quiz_topic") or "").strip()
        if t:
            topic_scores.setdefault(t, []).append(float(q.get("percentage") or 0.0))

    weak_topics: List[Dict[str, Any]] = []
    topic_mastery: List[Dict[str, Any]] = []
    for topic_name, pct_list in topic_scores.items():
        avg_pct = round(sum(pct_list) / len(pct_list), 1)
        entry = {
            "topic": topic_name,
            "averagePercentage": avg_pct,
            "attempts": len(pct_list),
            "bestPercentage": round(max(pct_list), 1),
        }
        topic_mastery.append(entry)
        if avg_pct < 75.0:
            weak_topics.append(entry)

    weak_topics.sort(key=lambda x: x["averagePercentage"])
    topic_mastery.sort(key=lambda x: x["averagePercentage"], reverse=True)

    # Build real 7-day daily activity from SQLite timestamps
    today = datetime.now(timezone.utc).date()
    day_buckets: Dict[datetime.date, Dict[str, Any]] = {}
    for offset in range(6, -1, -1):
        d = today - timedelta(days=offset)
        day_buckets[d] = {
            "day": d.strftime("%a"),
            "date": d.isoformat(),
            "minutes": 0,
            "items": 0,
        }

    active_dates = set()
    for item in history:
        d = _parse_sqlite_date(item.get("created_at"))
        if d:
            active_dates.add(d)
            if d in day_buckets:
                day_buckets[d]["items"] += 1
                day_buckets[d]["minutes"] += 6

    for q in quizzes:
        d = _parse_sqlite_date(q.get("completed_at"))
        if d:
            active_dates.add(d)
            if d in day_buckets:
                day_buckets[d]["items"] += int(q.get("total_questions") or 1)
                day_buckets[d]["minutes"] += max(4, int(q.get("total_questions") or 1) * 2)

    for c in completed:
        d = _parse_sqlite_date(c.get("completed_at"))
        if d:
            active_dates.add(d)

    streak_days = 0
    cursor_day = today
    while cursor_day in active_dates:
        streak_days += 1
        cursor_day -= timedelta(days=1)

    total_questions_answered = sum(int(q.get("total_questions") or 0) for q in quizzes)
    total_marks_earned = sum(float(q.get("score") or 0.0) for q in quizzes)
    total_max_marks = sum(
        float(q.get("max_score") or q.get("total_questions") or 0.0) for q in quizzes
    )
    overall_accuracy = (
        round((total_marks_earned / total_max_marks) * 100.0, 1)
        if total_max_marks > 0
        else 0.0
    )

    xp = len(history) * 15 + len(quizzes) * 35 + len(completed) * 40 + int(total_marks_earned * 5)

    # Recent topics combined from learning_history and quizzes
    recent_topics: List[Dict[str, Any]] = []
    seen_topics = set()
    for h in history:
        t = h["topic"].strip()
        key = t.lower()
        if key not in seen_topics:
            seen_topics.add(key)
            matching_pct = (
                round(sum(topic_scores[t]) / len(topic_scores[t]))
                if t in topic_scores
                else 65
            )
            recent_topics.append(
                {
                    "id": key.replace(" ", "-"),
                    "title": t,
                    "subject": h.get("learning_level") or "Beginner",
                    "mode": "AI Tutor",
                    "progress": matching_pct,
                    "lastStudied": str(h.get("created_at") or "Recently"),
                }
            )
    for q in quizzes:
        t = q["quiz_topic"].strip()
        key = t.lower()
        if key not in seen_topics:
            seen_topics.add(key)
            recent_topics.append(
                {
                    "id": key.replace(" ", "-"),
                    "title": t,
                    "subject": q.get("difficulty") or "Quiz",
                    "mode": "Quiz Generator",
                    "progress": round(float(q.get("percentage") or 0)),
                    "lastStudied": str(q.get("completed_at") or "Recently"),
                }
            )

    return {
        "student_id": sid,
        "summary": {
            "total_tutor_interactions": base_progress.get("total_questions_asked", len(history)),
            "total_quizzes_taken": base_progress.get("total_quizzes_taken", len(quizzes)),
            "total_topics_completed": base_progress.get("completed_topics_count", len(completed)),
            "total_questions_answered": total_questions_answered,
            "average_quiz_score": base_progress.get("average_quiz_score", 0.0),
            "best_quiz_score": base_progress.get("best_quiz_score", 0.0),
            "completion_rate": base_progress.get("completion_rate", 0.0),
            "overall_performance": base_progress.get("overall_performance_level", "Not Assessed Yet"),
            "overall_accuracy": overall_accuracy,
            "streak_days": streak_days,
            "xp": xp,
        },
        "studied_topics": base_progress.get("topics_studied", []),
        "completed_topics": completed,
        "quiz_history": quizzes,
        "learning_history": history,
        "recent_topics": recent_topics[:8],
        "topic_mastery": topic_mastery,
        "weak_topics": weak_topics,
        "daily_activity": list(day_buckets.values()),
        # Flat helper fields used by llm_service.generate_revision_recommendations
        "average_quiz_score": base_progress.get("average_quiz_score", 0.0),
    }


def reset_student_activity(
    student_id: Optional[int] = None,
    db_path: str = database.DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Clear learning history, quiz scores, chat messages, and completed topics for a fresh start."""
    sid = student_id or ensure_default_student(db_path)
    conn = _connect(db_path)
    try:
        conn.execute("DELETE FROM tutor_chat_messages WHERE student_id = ?;", (sid,))
        conn.execute("DELETE FROM quiz_attempt_details WHERE student_id = ?;", (sid,))
        conn.execute("DELETE FROM learning_history WHERE student_id = ?;", (sid,))
        conn.execute("DELETE FROM quiz_scores WHERE student_id = ?;", (sid,))
        conn.execute("DELETE FROM completed_topics WHERE student_id = ?;", (sid,))
        conn.commit()
    finally:
        conn.close()
    return {"success": True, "student_id": sid, "message": "Learning progress reset."}
