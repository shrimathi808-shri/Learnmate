/**
 * apiClient.js - Frontend HTTP client for LearnMate FastAPI Backend
 * ------------------------------------------------------------------
 * All requests go through `/api/*` (proxied to FastAPI in dev) so no API keys
 * or secrets are ever stored or exposed in browser code.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      'Cannot reach the LearnMate FastAPI backend (http://127.0.0.1:8000). Please ensure the backend server is running.'
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = { detail: text };
  }

  if (!response.ok) {
    const message =
      data?.detail || data?.message || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function fetchHealth() {
  return request('/api/health');
}

export function fetchProfile() {
  return request('/api/profile');
}

export function saveProfile(payload) {
  return request('/api/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function fetchTutorHistory(sessionId = 'default') {
  return request(`/api/tutor/history?session_id=${encodeURIComponent(sessionId)}`);
}

export function clearTutorHistory(sessionId = 'default') {
  return request(`/api/tutor/history?session_id=${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
}

export function sendTutorChat({
  message,
  topic = 'College & Engineering Studies',
  level = 'Beginner',
  sessionId = 'default',
}) {
  return request('/api/tutor/chat', {
    method: 'POST',
    body: JSON.stringify({
      message,
      topic,
      level,
      session_id: sessionId,
    }),
  });
}

export function requestExplainDifferently({
  topic,
  question,
  previousExplanation,
  level = 'Beginner',
  sessionId = 'default',
}) {
  return request('/api/tutor/explain-differently', {
    method: 'POST',
    body: JSON.stringify({
      topic,
      question,
      previous_explanation: previousExplanation,
      level,
      session_id: sessionId,
    }),
  });
}

export function generateAiLesson({ topic, subject = 'Engineering & Computer Science', level = 'Beginner' }) {
  return request('/api/lessons/generate', {
    method: 'POST',
    body: JSON.stringify({ topic, subject, level }),
  });
}

export function simplifyAiLessonStep({ topic, stepTitle, explanation, level = 0 }) {
  return request('/api/lessons/simplify', {
    method: 'POST',
    body: JSON.stringify({
      topic,
      step_title: stepTitle,
      explanation,
      level,
    }),
  });
}

export function generateAiLessonExample({ topic, stepTitle, explanation, count = 0 }) {
  return request('/api/lessons/example', {
    method: 'POST',
    body: JSON.stringify({
      topic,
      step_title: stepTitle,
      explanation,
      count,
    }),
  });
}

export function generateAiQuiz({
  topic,
  difficulty = 'Beginner',
  numQuestions = 5,
  questionType = 'MCQ',
}) {
  return request('/api/quiz/generate', {
    method: 'POST',
    body: JSON.stringify({
      topic,
      difficulty,
      num_questions: numQuestions,
      question_type: questionType,
    }),
  });
}

export function evaluateAiQuiz({ quiz, answers, durationSeconds = 0, saveResult = true }) {
  return request('/api/quiz/evaluate', {
    method: 'POST',
    body: JSON.stringify({
      quiz,
      answers,
      duration_seconds: durationSeconds,
      save_result: saveResult,
    }),
  });
}

export function fetchProgress() {
  return request('/api/progress');
}

export function markTopicCompleted(topic) {
  return request('/api/progress/complete-topic', {
    method: 'POST',
    body: JSON.stringify({ topic }),
  });
}

export function resetBackendProgress() {
  return request('/api/progress/reset', {
    method: 'POST',
  });
}

export function fetchRevisionRecommendations() {
  return request('/api/progress/recommendations');
}
