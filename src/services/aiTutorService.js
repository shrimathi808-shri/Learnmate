import { SUBJECTS, TOPICS, LESSON_CONTENT } from '../data/curriculumData';
import { QUESTION_BANK } from '../data/questionBank';

/**
 * AI Tutor Service Layer (Placeholder Integration Architecture)
 * ------------------------------------------------------------------
 * Currently backed by curated local sample curriculum and question data.
 * No live external LLM API is connected yet. To connect an actual AI
 * backend (OpenAI, Gemini, Anthropic, or custom REST API), implement
 * request calls inside the async functions below when `endpoint` is set.
 */
export const AI_ENGINE_STATUS = {
  mode: 'local-sample',
  isLiveConnected: false,
  label: 'Local Sample Engine (API-Ready)',
  endpoint: '',
};

const delay = (ms = 380) => new Promise((resolve) => setTimeout(resolve, ms));

const normalize = (value = '') =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s./^²+-]/g, ' ')
    .replace(/\s+/g, ' ');

/**
 * Search available subjects and topics locally.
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
 * Builds a structured beginner lesson for any arbitrary topic entered by the user
 * when the topic is not already in the curated local library.
 */
function buildCustomTopicLesson(rawTopic, subjectName = 'General Learning') {
  const topicTitle = rawTopic.trim();
  return {
    id: `custom-${normalize(topicTitle).replace(/\s+/g, '-')}`,
    title: topicTitle,
    subject: subjectName,
    estimatedMinutes: 10,
    isCustomTemplate: true,
    overview: `Here is a structured beginner-friendly study framework for "${topicTitle}". (Generated via local study template—connect an AI API in Settings for live custom tutoring.)`,
    steps: [
      {
        title: `1. What is ${topicTitle}?`,
        explanation: `Every new concept—including ${topicTitle}—becomes manageable when you start with its purpose before memorizing details. Ask two core questions first: what problem does ${topicTitle} solve, and what everyday system resembles it?`,
        keyDefinition: {
          term: topicTitle,
          meaning: `A foundational concept in ${subjectName} best understood by breaking down its inputs, core mechanism, and practical outcome.`,
        },
        keyPoints: [
          `Identify the core building blocks involved in ${topicTitle}.`,
          'Connect new vocabulary to something familiar you already understand.',
          'Focus on intuition first before technical notation or edge cases.',
        ],
        example: `Try describing ${topicTitle} in one plain sentence as if explaining it to a curious friend who has never studied ${subjectName}.`,
        realWorldApplication: `Understanding ${topicTitle} helps bridge textbook definitions with practical problem solving in ${subjectName}.`,
        simplerExplanations: [
          `Strip away technical jargon: focus only on what goes in, what changes in the middle, and what result comes out when ${topicTitle} happens.`,
          `Think of ${topicTitle} as a recipe: a few clear ingredients combined in a repeatable order to create a predictable result.`,
        ],
        extraExamples: [
          `Sketch a 3-box diagram on paper for ${topicTitle}: [Starting State] → [Key Process] → [Final Outcome].`,
        ],
      },
      {
        title: '2. Core Principles & Vocabulary',
        explanation: `Now divide ${topicTitle} into 2–3 distinct rules or relationships. Understanding how changing one factor influences the outcome reveals the underlying logic.`,
        keyDefinition: {
          term: 'Cause & Effect Relationship',
          meaning: `Observing how shifting one variable or step alters the behavior of ${topicTitle}.`,
        },
        keyPoints: [
          'Spot the assumptions or preconditions required for the concept to hold.',
          'Contrast a working example with a counterexample where the rule breaks.',
        ],
        example: `When studying ${topicTitle}, ask: "What happens if I double the key input or remove one requirement?"`,
        realWorldApplication: `Professionals apply this cause-and-effect habit to debug systems, validate models, and design better solutions.`,
        simplerExplanations: [
          'Ask "What would break if one piece went missing?"—that immediately shows you which parts matter most.',
        ],
        extraExamples: [
          `Write down 3 key terms related to ${topicTitle} and pair each one with a concrete everyday analogy.`,
        ],
      },
      {
        title: '3. Active Recall & Next Steps',
        explanation: `Reading feels productive, yet testing yourself cements memory. Before leaving ${topicTitle}, explain the idea aloud without looking at notes, then try practice questions.`,
        keyDefinition: {
          term: 'Feynman Technique',
          meaning: 'Explaining a concept in plain language to expose gaps in your understanding and clarify them.',
        },
        keyPoints: [
          'Summarize the big picture in 2 sentences.',
          'Test your recall using Practice Mode questions.',
        ],
        example: `Close this step and jot down the main takeaway of ${topicTitle} in your own words.`,
        realWorldApplication: `Active recall doubles long-term retention compared to passive re-reading across exams and technical interviews.`,
        simplerExplanations: [
          'Teach the idea back in plain words—if you get stuck explaining a piece, revisit Step 1 or Step 2.',
        ],
        extraExamples: [
          'Head to Practice Mode next to reinforce related concepts with immediate feedback.',
        ],
      },
    ],
  };
}

/**
 * Generates or retrieves a structured beginner lesson.
 */
export async function generateBeginnerLesson({ topicQuery, topicId, subjectId }) {
  await delay(420);

  if (!topicQuery?.trim() && !topicId) {
    throw new Error('Please enter or choose a topic to begin learning.');
  }

  let matchedTopic = null;
  if (topicId) {
    matchedTopic = TOPICS.find((t) => t.id === topicId) || null;
  }

  if (!matchedTopic && topicQuery) {
    const clean = topicQuery.trim().toLowerCase();
    matchedTopic =
      TOPICS.find(
        (t) =>
          t.title.toLowerCase() === clean ||
          t.id === clean ||
          t.title.toLowerCase().includes(clean) ||
          (t.keywords || []).some((kw) => clean.includes(kw) || kw.includes(clean))
      ) || null;
  }

  if (matchedTopic && LESSON_CONTENT[matchedTopic.id]) {
    const curated = LESSON_CONTENT[matchedTopic.id];
    return {
      id: matchedTopic.id,
      title: matchedTopic.title,
      subject: matchedTopic.subject,
      subjectId: matchedTopic.subjectId,
      estimatedMinutes: matchedTopic.estimatedMinutes,
      isCustomTemplate: false,
      overview: curated.overview,
      steps: curated.steps,
    };
  }

  const chosenSubject =
    SUBJECTS.find((s) => s.id === subjectId)?.name || 'General Study';
  return buildCustomTopicLesson(topicQuery || 'Selected Concept', chosenSubject);
}

/**
 * Returns an even simpler explanation for the active beginner lesson step.
 */
export async function simplifyLessonStep({ step, level = 0 }) {
  await delay(280);
  const options = step?.simplerExplanations || [];
  if (options.length === 0) {
    return {
      text: 'At its core, focus on one single cause and one single effect before worrying about special cases.',
      hasMore: false,
    };
  }
  const index = Math.min(level, options.length - 1);
  return {
    text: options[index],
    hasMore: level + 1 < options.length,
  };
}

/**
 * Generates an additional concrete example for the active beginner lesson step.
 */
export async function generateStepExample({ step, count = 0 }) {
  await delay(280);
  const extras = step?.extraExamples || [];
  if (extras.length === 0) {
    return {
      text: 'Practical tip: Try creating your own mini-example with small numbers or an everyday routine to test how this rule behaves.',
      hasMore: false,
    };
  }
  const index = count % extras.length;
  return {
    text: extras[index],
    hasMore: count + 1 < extras.length,
  };
}

/**
 * Fetches filtered practice questions shuffled nicely.
 */
export async function generatePracticeQuestions({
  subjectId = 'all',
  topicId = 'all',
  difficulty = 'Easy',
}) {
  await delay(360);

  let pool = [...QUESTION_BANK];

  if (subjectId !== 'all') {
    pool = pool.filter((q) => q.subjectId === subjectId);
  }
  if (topicId !== 'all') {
    pool = pool.filter((q) => q.topicId === topicId);
  }
  if (difficulty && difficulty !== 'All') {
    const diffMatches = pool.filter((q) => q.difficulty === difficulty);
    // Keep exact difficulty matches when available; fallback only if topic has none at that exact difficulty
    if (diffMatches.length > 0) {
      pool = diffMatches;
    }
  }

  // Deterministic-friendly shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool;
}

/**
 * Evaluates a user's answer (MCQ or Short Answer) locally.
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
 * Generates a custom quiz with exact requested count (5, 10, 15, or 20)
 * respecting subject, topic, difficulty, and question type (MCQ / Mixed).
 */
export async function generateTestQuiz({
  subjectId = 'all',
  topicId = 'all',
  difficulty = 'Medium',
  questionCount = 5,
  questionType = 'MCQ',
}) {
  await delay(500);

  const count = Number(questionCount) || 5;

  // Step 1: Gather primary matching questions
  let primary = QUESTION_BANK.filter((q) => {
    const matchSubject = subjectId === 'all' || q.subjectId === subjectId;
    const matchTopic = topicId === 'all' || q.topicId === topicId;
    const matchType = questionType === 'Mixed' || q.type === 'mcq';
    return matchSubject && matchTopic && matchType;
  });

  // Prioritize requested difficulty first
  if (difficulty !== 'Adaptive') {
    const exactDiff = primary.filter((q) => q.difficulty === difficulty);
    const otherDiff = primary.filter((q) => q.difficulty !== difficulty);
    primary = [...exactDiff, ...otherDiff];
  }

  // Step 2: If fewer questions exist in a narrow topic than requested (e.g., 20 questions on 1 topic),
  // broaden within the same subject, then across the full curriculum so the requested test length is always met cleanly.
  if (primary.length < count) {
    const usedIds = new Set(primary.map((q) => q.id));
    const sameSubjectExtras = QUESTION_BANK.filter(
      (q) =>
        !usedIds.has(q.id) &&
        (subjectId === 'all' || q.subjectId === subjectId) &&
        (questionType === 'Mixed' || q.type === 'mcq')
    );
    primary = [...primary, ...sameSubjectExtras];
  }

  if (primary.length < count) {
    const usedIds = new Set(primary.map((q) => q.id));
    const generalExtras = QUESTION_BANK.filter(
      (q) => !usedIds.has(q.id) && (questionType === 'Mixed' || q.type === 'mcq')
    );
    primary = [...primary, ...generalExtras];
  }

  // Ensure Mixed quizzes actually include short-answer questions when available
  let selected = [];
  if (questionType === 'Mixed') {
    const shortPool = primary.filter((q) => q.type === 'short');
    const mcqPool = primary.filter((q) => q.type === 'mcq');
    const desiredShorts = Math.min(shortPool.length, Math.max(1, Math.round(count * 0.3)));
    const pickedShorts = shortPool.slice(0, desiredShorts);
    const pickedMcqs = mcqPool.slice(0, count - pickedShorts.length);
    selected = [...pickedMcqs, ...pickedShorts];
    if (selected.length < count) {
      const ids = new Set(selected.map((q) => q.id));
      selected = [...selected, ...primary.filter((q) => !ids.has(q.id))].slice(0, count);
    }
  } else {
    selected = primary.slice(0, count);
  }

  // Shuffle final quiz order
  for (let i = selected.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }

  return {
    quizId: `quiz-${Date.now()}`,
    title:
      topicId !== 'all'
        ? TOPICS.find((t) => t.id === topicId)?.title || 'Custom Topic Quiz'
        : subjectId !== 'all'
        ? `${SUBJECTS.find((s) => s.id === subjectId)?.name || 'Subject'} Assessment`
        : 'Comprehensive Knowledge Assessment',
    subjectId,
    topicId,
    difficulty,
    questionType,
    questions: selected,
    createdAt: new Date().toISOString(),
  };
}
