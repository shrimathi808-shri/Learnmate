import { SUBJECTS, TOPICS } from '../data/curriculumData';
import { QUESTION_BANK } from '../data/questionBank';
import {
  evaluateAiQuiz,
  generateAiLesson,
  generateAiLessonExample,
  generateAiQuiz,
  simplifyAiLessonStep,
} from './apiClient';

/**
 * AI Tutor Service Layer (FastAPI + Gemini LLM Integration)
 * ---------------------------------------------------------
 * Connects Zeba's React pages to the Python FastAPI + Gemini backend
 * (`llm_service.py`, `tutor.py`, `quiz.py`, `database.py`), while preserving
 * local topic search and offline practice bank helpers.
 */
export const AI_ENGINE_STATUS = {
  mode: 'gemini-fastapi',
  isLiveConnected: true,
  label: 'Gemini AI + SQLite Backend',
  endpoint: '/api',
};

const delay = (ms = 240) => new Promise((resolve) => setTimeout(resolve, ms));

const normalize = (value = '') =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s./^²+-]/g, ' ')
    .replace(/\s+/g, ' ');

/**
 * Search available subjects and topics locally for quick autocomplete suggestions.
 */
export async function searchLearningTopics(query) {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];

  const matches = TOPICS.filter((topic) => {
    const haystack = [
      topic.title,
      topic.subject,
      topic.summary,
      ...(topic.keywords || []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(clean);
  });

  return matches.slice(0, 6);
}

/**
 * Generates a structured 3-step beginner lesson via Gemini (`/api/lessons/generate`).
 */
export async function generateBeginnerLesson({ topicQuery, topicId, subjectId }) {
  const matchedTopic = topicId ? TOPICS.find((t) => t.id === topicId) : null;
  const resolvedTopic = (topicQuery || matchedTopic?.title || '').trim();
  if (!resolvedTopic) {
    throw new Error('Please enter or choose a topic to begin learning.');
  }

  const chosenSubject =
    matchedTopic?.subject ||
    SUBJECTS.find((s) => s.id === subjectId)?.name ||
    'Engineering & Computer Science';

  return generateAiLesson({
    topic: resolvedTopic,
    subject: chosenSubject,
    level: 'Beginner',
  });
}

/**
 * Uses Gemini to simplify the active lesson step (`/api/lessons/simplify`).
 */
export async function simplifyLessonStep({ topicTitle, step, level = 0 }) {
  return simplifyAiLessonStep({
    topic: topicTitle || step?.title || 'Concept',
    stepTitle: step?.title || 'Concept Step',
    explanation: step?.explanation || '',
    level,
  });
}

/**
 * Uses Gemini to generate a concrete engineering/college example (`/api/lessons/example`).
 */
export async function generateStepExample({ topicTitle, step, count = 0 }) {
  return generateAiLessonExample({
    topic: topicTitle || step?.title || 'Concept',
    stepTitle: step?.title || 'Concept Step',
    explanation: step?.explanation || '',
    count,
  });
}

/**
 * Fetches filtered practice questions for quick drill exercises.
 */
export async function generatePracticeQuestions({
  subjectId = 'all',
  topicId = 'all',
  difficulty = 'Easy',
}) {
  await delay(180);

  let pool = [...QUESTION_BANK];

  if (subjectId !== 'all') {
    pool = pool.filter((q) => q.subjectId === subjectId);
  }
  if (topicId !== 'all') {
    pool = pool.filter((q) => q.topicId === topicId);
  }
  if (difficulty && difficulty !== 'All') {
    const diffMatches = pool.filter((q) => q.difficulty === difficulty);
    if (diffMatches.length > 0) {
      pool = diffMatches;
    }
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool;
}

/**
 * Evaluates a practice answer locally for immediate drill feedback.
 */
export function evaluatePracticeAnswer(question, userResponse) {
  if (!question) {
    return { isCorrect: false, message: 'No active question found.' };
  }

  if (question.type === 'mcq') {
    const isCorrect = Number(userResponse) === question.correctIndex;
    return {
      isCorrect,
      correctAnswerText: question.options[question.correctIndex],
      userAnswerText:
        userResponse !== null && userResponse !== undefined
          ? question.options[Number(userResponse)]
          : 'No answer selected',
    };
  }

  const normalizedUser = normalize(String(userResponse || ''));
  const accepted = (question.acceptedAnswers || []).map((ans) => normalize(ans));
  const isCorrect =
    normalizedUser.length > 0 &&
    accepted.some(
      (ans) =>
        normalizedUser === ans ||
        (ans.length >= 4 && normalizedUser.includes(ans))
    );

  return {
    isCorrect,
    correctAnswerText: question.sampleAnswer || question.acceptedAnswers?.[0] || '',
    userAnswerText: String(userResponse || '').trim() || 'No answer provided',
  };
}

/**
 * Generates a dynamic quiz via Gemini (`/api/quiz/generate`) powered by Selvarani's `quiz.py`.
 */
export async function generateTestQuiz({
  customTopic = '',
  subjectId = 'all',
  topicId = 'all',
  difficulty = 'Beginner',
  questionCount = 5,
  questionType = 'MCQ',
}) {
  const mappedDifficulty =
    difficulty === 'Easy'
      ? 'Beginner'
      : difficulty === 'Medium'
      ? 'Intermediate'
      : difficulty === 'Hard' || difficulty === 'Adaptive'
      ? 'Advanced'
      : difficulty || 'Beginner';

  const topicObj = topicId !== 'all' ? TOPICS.find((t) => t.id === topicId) : null;
  const subjectObj = subjectId !== 'all' ? SUBJECTS.find((s) => s.id === subjectId) : null;
  const resolvedTopic =
    customTopic.trim() ||
    topicObj?.title ||
    (subjectObj ? `${subjectObj.name} Core Concepts` : 'Computer Science & Engineering Fundamentals');

  const rawQuiz = await generateAiQuiz({
    topic: resolvedTopic,
    difficulty: mappedDifficulty,
    numQuestions: Number(questionCount) || 5,
    questionType,
  });

  // Adapt Selvarani's quiz schema for TestPage while keeping rawQuiz for server-side evaluation
  const formattedQuestions = (rawQuiz.questions || []).map((q) => {
    const isMcq = q.type === 'mcq';
    const optionEntries = isMcq && q.options ? Object.entries(q.options) : [];
    return {
      id: q.id,
      type: isMcq ? 'mcq' : 'short',
      rawType: q.type,
      topic: rawQuiz.topic,
      subject: subjectObj?.name || 'AI Generated',
      difficulty: rawQuiz.difficulty,
      prompt: q.question,
      question: q.question,
      options: optionEntries.map(([, text]) => text),
      optionKeys: optionEntries.map(([letter]) => letter),
      correctOptionLetter: q.correct_answer,
      explanation: q.explanation || '',
      expectedAnswer: q.expected_answer || '',
      marks: q.marks || (isMcq ? 1 : 5),
    };
  });

  return {
    quizId: `gemini-quiz-${Date.now()}`,
    title: `${rawQuiz.topic} Quiz`,
    topic: rawQuiz.topic,
    subjectId,
    topicId,
    difficulty: rawQuiz.difficulty,
    questionType: rawQuiz.question_type,
    questions: formattedQuestions,
    rawQuiz,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Evaluates a generated quiz via FastAPI (`/api/quiz/evaluate`) and saves results to SQLite.
 */
export async function evaluateGeneratedQuiz({ quiz, answers, durationSeconds = 0 }) {
  const mappedAnswers = {};
  (quiz.questions || []).forEach((q) => {
    const val = answers[q.id];
    if (q.type === 'mcq') {
      if (val !== undefined && val !== null && q.optionKeys?.[Number(val)]) {
        mappedAnswers[String(q.id)] = q.optionKeys[Number(val)];
      } else if (typeof val === 'string') {
        mappedAnswers[String(q.id)] = val;
      } else {
        mappedAnswers[String(q.id)] = '';
      }
    } else {
      mappedAnswers[String(q.id)] = String(val || '');
    }
  });

  return evaluateAiQuiz({
    quiz: quiz.rawQuiz,
    answers: mappedAnswers,
    durationSeconds,
    saveResult: true,
  });
}
