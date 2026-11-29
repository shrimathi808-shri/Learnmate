import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ClipboardCheck,
  Play,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  Award,
  BarChart3,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import { SUBJECTS, TOPICS } from '../data/curriculumData';
import { evaluateGeneratedQuiz, generateTestQuiz } from '../services/aiTutorService';
import { useLearning } from '../context/LearningContext';
import {
  ConfirmModal,
  EngineStatusPill,
  ErrorState,
  LoadingState,
  ProgressBar,
} from '../components/common/UIPrimitives';

const QUESTION_COUNTS = [5, 10, 15, 20];
const DIFFICULTY_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'];
const QUESTION_TYPES = [
  { id: 'MCQ', label: 'MCQ Only', desc: '4-choice multiple choice questions' },
  { id: 'Mixed', label: 'Mixed Format', desc: 'Multiple choice + short answer' },
];

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function TestPage() {
  const [searchParams] = useSearchParams();
  const { preferences, recordTestCompletion, refreshProgress } = useLearning();

  const initialTopicId = searchParams.get('topicId') || 'all';
  const initialCustomTopic = searchParams.get('topic') || '';
  const initialTopicObj = TOPICS.find((t) => t.id === initialTopicId);

  // Phase: 'config' | 'quiz' | 'results'
  const [phase, setPhase] = useState('config');

  // Configuration State
  const [customTopic, setCustomTopic] = useState(initialCustomTopic);
  const [subjectId, setSubjectId] = useState(initialTopicObj?.subjectId || 'all');
  const [topicId, setTopicId] = useState(initialTopicObj ? initialTopicObj.id : 'all');
  const [difficulty, setDifficulty] = useState(
    preferences.defaultDifficulty === 'Medium'
      ? 'Intermediate'
      : preferences.defaultDifficulty === 'Hard'
      ? 'Advanced'
      : preferences.defaultDifficulty === 'Easy'
      ? 'Beginner'
      : preferences.defaultDifficulty || 'Beginner'
  );
  const [questionCount, setQuestionCount] = useState(5);
  const [questionType, setQuestionType] = useState('MCQ');

  // Active Quiz State
  const [quiz, setQuiz] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Results State
  const [results, setResults] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('incorrect'); // 'incorrect' | 'all'

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const availableTopics = useMemo(() => {
    if (subjectId === 'all') return TOPICS;
    return TOPICS.filter((t) => t.subjectId === subjectId);
  }, [subjectId]);

  useEffect(() => {
    if (phase !== 'quiz') return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const handleSubjectChange = (newSubj) => {
    setSubjectId(newSubj);
    const matches =
      newSubj === 'all' ||
      TOPICS.some((t) => t.id === topicId && t.subjectId === newSubj);
    if (!matches) setTopicId('all');
  };

  const startQuiz = async () => {
    setIsLoading(true);
    setError('');
    try {
      const generated = await generateTestQuiz({
        customTopic,
        subjectId,
        topicId,
        difficulty,
        questionCount,
        questionType,
      });
      if (!generated.questions?.length) {
        throw new Error('No questions could be generated for this selection.');
      }
      setQuiz(generated);
      setCurrentIdx(0);
      setAnswers({});
      setElapsedSeconds(0);
      setResults(null);
      setPhase('quiz');
    } catch (err) {
      setError(err.message || 'Failed to generate test.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (qId, value) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const answeredCount = useMemo(() => {
    if (!quiz) return 0;
    return quiz.questions.reduce((count, q) => {
      const val = answers[q.id];
      if (q.type === 'mcq') {
        return val !== undefined && val !== null ? count + 1 : count;
      }
      return typeof val === 'string' && val.trim().length > 0 ? count + 1 : count;
    }, 0);
  }, [quiz, answers]);

  const handleConfirmSubmit = async () => {
    if (!quiz) return;
    setShowSubmitModal(false);
    setIsLoading(true);
    setError('');

    try {
      const evalRes = await evaluateGeneratedQuiz({
        quiz,
        answers,
        durationSeconds: elapsedSeconds,
      });

      const serverSummary = evalRes.summary || {};
      const evaluations = evalRes.evaluations || [];

      const evaluatedItems = evaluations.map((ev, index) => {
        const matchedQ =
          quiz.questions.find((q) => String(q.id) === String(ev.question_id)) ||
          quiz.questions[index] ||
          {};
        const isCorrect = ev.status === 'correct';
        return {
          index: index + 1,
          question: {
            ...matchedQ,
            prompt: ev.question || matchedQ.prompt,
            explanation: ev.feedback || ev.explanation || matchedQ.explanation,
          },
          isCorrect,
          status: ev.status,
          marksObtained: ev.marks_obtained,
          maxMarks: ev.max_marks,
          correctAnswerText: ev.expected_answer || matchedQ.expectedAnswer || 'See explanation',
          userAnswerText: ev.student_answer || 'No answer provided',
        };
      });

      const total = serverSummary.total_questions || quiz.questions.length;
      const correctCount = serverSummary.correct_answers || 0;
      const percentage = Math.round(serverSummary.percentage || 0);

      const summary = {
        title: quiz.title,
        total,
        correctCount,
        incorrectCount: total - correctCount,
        percentage,
        performanceLevel: serverSummary.performance_level || 'Completed',
        marksObtained: serverSummary.total_marks_obtained ?? correctCount,
        maxMarks: serverSummary.max_possible_marks ?? total,
        durationSeconds: elapsedSeconds,
        savedToDb: Boolean(evalRes?.saved?.success),
        topicBreakdown: [
          {
            topic: quiz.topic || quiz.title,
            total,
            correct: correctCount,
            percentage,
          },
        ],
        items: evaluatedItems,
      };

      setResults(summary);
      setReviewFilter(summary.incorrectCount > 0 ? 'incorrect' : 'all');
      setPhase('results');

      recordTestCompletion({
        title: quiz.topic || quiz.title,
        score: correctCount,
        total,
        percentage,
        difficulty: quiz.difficulty,
      });
      await refreshProgress();
    } catch (err) {
      setError(err.message || 'Unable to evaluate quiz.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeQuestion = quiz?.questions?.[currentIdx];

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-400/30 text-sky-400">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
              AI Quiz Generator
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Generate dynamic Gemini-powered quizzes, get detailed answer evaluations, and save scores to SQLite.
          </p>
        </div>
        <EngineStatusPill />
      </div>

      {isLoading && <LoadingState message="Assembling your custom assessment..." />}

      {!isLoading && error && (
        <ErrorState message={error} onRetry={startQuiz} />
      )}

      {/* PHASE 1: TEST CONFIGURATION PANEL */}
      {!isLoading && phase === 'config' && (
        <section className="midnight-card p-6 sm:p-8 space-y-7 animate-slide-up">
          <div className="flex items-center gap-2.5 pb-4 border-b border-white/[0.08]">
            <SlidersHorizontal className="h-5 w-5 text-[#648CFF]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                Quiz Configuration
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Customize subject scope, difficulty, length, and format before starting.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label
                htmlFor="test-custom-topic"
                className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2"
              >
                Custom College / Engineering Topic (Overrides Dropdown)
              </label>
              <input
                id="test-custom-topic"
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g., Operating Systems Deadlocks, DBMS Normalization, Thermodynamics..."
                className="midnight-input"
              />
            </div>

            <div>
              <label
                htmlFor="test-subject"
                className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2"
              >
                Subject Selection
              </label>
              <select
                id="test-subject"
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="midnight-input"
              >
                <option value="all">All Subjects (Mixed Curriculum)</option>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="test-topic"
                className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2"
              >
                Topic Selection
              </label>
              <select
                id="test-topic"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="midnight-input"
              >
                <option value="all">All Topics in Selection</option>
                {availableTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
                Difficulty Level
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIFFICULTY_OPTIONS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`rounded-xl py-2.5 px-3 text-xs font-semibold border transition-all ${
                      difficulty === lvl
                        ? 'bg-gradient-to-r from-[#648CFF] to-[#9B87FF] border-transparent text-white shadow-glow-blue'
                        : 'bg-[#080D1A]/75 border-white/10 text-[#94A3B8] hover:text-[#F1F5FF]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
                Number of Questions
              </span>
              <div className="grid grid-cols-4 gap-2">
                {QUESTION_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`rounded-xl py-2.5 text-sm font-bold border transition-all tabular-nums ${
                      questionCount === cnt
                        ? 'bg-[#648CFF]/20 border-[#648CFF] text-[#F1F5FF] shadow-glow-blue'
                        : 'bg-[#080D1A]/75 border-white/10 text-[#94A3B8] hover:text-[#F1F5FF]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2.5">
              Question Type
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {QUESTION_TYPES.map((qt) => (
                <button
                  key={qt.id}
                  type="button"
                  onClick={() => setQuestionType(qt.id)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    questionType === qt.id
                      ? 'border-[#648CFF] bg-[#648CFF]/12'
                      : 'border-white/10 bg-[#080D1A]/70 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#F1F5FF]">
                      {qt.label}
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                        questionType === qt.id
                          ? 'border-[#648CFF]'
                          : 'border-white/25'
                      }`}
                    >
                      {questionType === qt.id && (
                        <span className="h-2 w-2 rounded-full bg-[#648CFF]" />
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#94A3B8]">{qt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
            <p className="text-xs text-[#94A3B8]">
              Ready: <strong className="text-[#F1F5FF]">{questionCount} questions</strong> •{' '}
              <strong className="text-[#F1F5FF]">{difficulty}</strong> •{' '}
              <strong className="text-[#F1F5FF]">{questionType}</strong>
            </p>
            <button type="button" onClick={startQuiz} className="btn-primary py-3 px-7">
              <Play className="h-4 w-4" />
              <span>Generate Test</span>
            </button>
          </div>
        </section>
      )}

      {/* PHASE 2: INTERACTIVE QUIZ INTERFACE */}
      {!isLoading && phase === 'quiz' && quiz && activeQuestion && (
        <section className="space-y-6 animate-fade-in">
          {/* Quiz Top Status Bar */}
          <div className="midnight-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                  {quiz.title}
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  {quiz.difficulty} • {quiz.questionType} • Question {currentIdx + 1} of{' '}
                  {quiz.questions.length}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#080D1A]/80 border border-white/10 px-3 py-2 text-xs font-semibold tabular-nums text-[#F1F5FF]">
                  <Clock className="h-4 w-4 text-[#648CFF]" />
                  <span>{formatDuration(elapsedSeconds)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="btn-primary py-2 px-4"
                >
                  Submit Test
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>
                  Answered {answeredCount} of {quiz.questions.length}
                </span>
                <span className="tabular-nums">
                  {Math.round((answeredCount / quiz.questions.length) * 100)}% completed
                </span>
              </div>
              <ProgressBar
                value={Math.round((answeredCount / quiz.questions.length) * 100)}
              />
            </div>

            {/* Question Navigation Pills */}
            <div className="pt-2 border-t border-white/[0.06]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
                Question Navigation
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quiz.questions.map((q, idx) => {
                  const val = answers[q.id];
                  const isAnswered =
                    q.type === 'mcq'
                      ? val !== undefined && val !== null
                      : typeof val === 'string' && val.trim().length > 0;
                  const isCurrent = idx === currentIdx;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      aria-label={`Go to question ${idx + 1}`}
                      className={`h-8 w-8 rounded-lg text-xs font-bold tabular-nums border transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-br from-[#648CFF] to-[#9B87FF] border-white/30 text-white shadow-glow-blue'
                          : isAnswered
                          ? 'bg-[#34D399]/15 border-[#34D399]/40 text-[#34D399]'
                          : 'bg-[#080D1A]/75 border-white/10 text-[#94A3B8] hover:text-[#F1F5FF]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Question Card */}
          <div className="midnight-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[#648CFF]/15 border border-[#648CFF]/30 px-2.5 py-0.5 font-semibold text-[#648CFF]">
                {activeQuestion.subject}
              </span>
              <span className="rounded-md bg-white/[0.05] px-2.5 py-0.5 text-[#94A3B8]">
                {activeQuestion.topic}
              </span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-bold text-[#F1F5FF] leading-snug">
              {currentIdx + 1}. {activeQuestion.prompt}
            </h3>

            {activeQuestion.type === 'mcq' ? (
              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = answers[activeQuestion.id] === idx;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectAnswer(activeQuestion.id, idx)}
                      className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-[#648CFF] bg-[#648CFF]/15 shadow-[0_0_20px_-6px_rgba(100,140,255,0.45)]'
                          : 'border-white/10 bg-[#080D1A]/75 hover:border-[#648CFF]/45 hover:bg-[#151F33]'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold border ${
                          isSelected
                            ? 'bg-[#648CFF] border-[#648CFF] text-white'
                            : 'bg-white/[0.04] border-white/10 text-[#94A3B8]'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base text-[#F1F5FF]">{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor={`quiz-short-${activeQuestion.id}`}
                  className="block text-xs font-medium text-[#94A3B8]"
                >
                  Short Answer Response
                </label>
                <input
                  id={`quiz-short-${activeQuestion.id}`}
                  type="text"
                  value={answers[activeQuestion.id] || ''}
                  onChange={(e) =>
                    handleSelectAnswer(activeQuestion.id, e.target.value)
                  }
                  placeholder="Enter your answer..."
                  className="midnight-input text-base py-3.5"
                />
              </div>
            )}

            {/* Previous / Next / Submit Footer */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                className="btn-secondary"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {currentIdx + 1 < quiz.questions.length ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((prev) =>
                      Math.min(quiz.questions.length - 1, prev + 1)
                    )
                  }
                  className="btn-primary"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="btn-primary"
                >
                  <span>Submit Test</span>
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <ConfirmModal
            isOpen={showSubmitModal}
            title="Submit Your Test?"
            description={
              answeredCount < quiz.questions.length
                ? `You have answered ${answeredCount} of ${quiz.questions.length} questions. ${
                    quiz.questions.length - answeredCount
                  } unanswered question(s) will be marked incorrect.`
                : `You have answered all ${quiz.questions.length} questions. Ready to view your score and breakdown?`
            }
            confirmLabel="Confirm & Submit"
            cancelLabel="Continue Reviewing"
            onConfirm={handleConfirmSubmit}
            onCancel={() => setShowSubmitModal(false)}
          >
            {answeredCount < quiz.questions.length && (
              <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-3 flex items-center gap-2.5 text-xs text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Tip: Use the question grid above to jump directly to unanswered items.</span>
              </div>
            )}
          </ConfirmModal>
        </section>
      )}

      {/* PHASE 3: RESULTS DASHBOARD */}
      {!isLoading && phase === 'results' && results && (
        <section className="space-y-6 animate-slide-up">
          {/* Score Hero */}
          <div className="midnight-card p-6 sm:p-8 border border-[#648CFF]/25">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#648CFF]/15 border border-[#648CFF]/30 px-3 py-1 text-xs font-semibold text-[#648CFF]">
                  <Award className="h-3.5 w-3.5" />
                  Assessment Complete
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
                  {results.title}
                </h2>
                <p className="text-sm text-[#94A3B8]">
                  Completed in {formatDuration(results.durationSeconds)} •{' '}
                  {results.percentage >= 80
                    ? 'Outstanding mastery across these concepts!'
                    : results.percentage >= 60
                    ? 'Solid progress! Review the missed items below to lock in full mastery.'
                    : 'Good diagnostic run! Check the explanations below and revisit Beginner Mode.'}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="flex flex-col items-center justify-center rounded-2xl bg-[#080D1A]/85 border border-[#648CFF]/35 px-7 py-5 text-center shadow-glow-blue">
                  <span className="font-display text-4xl font-extrabold text-[#F1F5FF] tabular-nums">
                    {results.percentage}%
                  </span>
                  <span className="mt-1 text-xs font-medium text-[#94A3B8] tabular-nums">
                    {results.correctCount} / {results.total} Score
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/[0.08]">
              <div className="rounded-xl bg-[#080D1A]/70 border border-white/[0.06] p-4 flex items-center justify-between">
                <span className="text-xs text-[#94A3B8]">Total Score</span>
                <strong className="font-display text-lg font-bold text-[#F1F5FF] tabular-nums">
                  {results.correctCount} / {results.total}
                </strong>
              </div>
              <div className="rounded-xl bg-[#34D399]/10 border border-[#34D399]/30 p-4 flex items-center justify-between">
                <span className="text-xs text-[#34D399]">Correct Answers</span>
                <strong className="font-display text-lg font-bold text-[#34D399] tabular-nums">
                  {results.correctCount}
                </strong>
              </div>
              <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/30 p-4 flex items-center justify-between">
                <span className="text-xs text-[#F87171]">Incorrect Answers</span>
                <strong className="font-display text-lg font-bold text-[#F87171] tabular-nums">
                  {results.incorrectCount}
                </strong>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={startQuiz} className="btn-primary">
                <RotateCcw className="h-4 w-4" />
                <span>Retake Test</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('config')}
                className="btn-secondary"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Configure New Test</span>
              </button>
            </div>
          </div>

          {/* Topic-Wise Performance */}
          <div className="midnight-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#9B87FF]" />
              <h3 className="font-display text-lg font-bold text-[#F1F5FF]">
                Topic-Wise Performance
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.topicBreakdown.map((item) => (
                <div
                  key={item.topic}
                  className="rounded-xl bg-[#080D1A]/70 border border-white/[0.06] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-[#F1F5FF] truncate">
                      {item.topic}
                    </span>
                    <span className="text-xs font-semibold text-[#648CFF] tabular-nums shrink-0">
                      {item.correct}/{item.total} ({item.percentage}%)
                    </span>
                  </div>
                  <ProgressBar value={item.percentage} height="h-2" />
                </div>
              ))}
            </div>
          </div>

          {/* Answer Review & Explanations */}
          <div className="midnight-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F1F5FF]">
                  Answer Explanations & Review
                </h3>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Understand why each answer is right and close any conceptual gaps.
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-[#080D1A]/80 border border-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setReviewFilter('incorrect')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    reviewFilter === 'incorrect'
                      ? 'bg-[#F87171]/25 text-[#F87171]'
                      : 'text-[#94A3B8] hover:text-[#F1F5FF]'
                  }`}
                >
                  Incorrect ({results.incorrectCount})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    reviewFilter === 'all'
                      ? 'bg-[#648CFF] text-white'
                      : 'text-[#94A3B8] hover:text-[#F1F5FF]'
                  }`}
                >
                  All ({results.total})
                </button>
              </div>
            </div>

            {results.incorrectCount === 0 && reviewFilter === 'incorrect' ? (
              <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-[#34D399] mx-auto mb-2" />
                <p className="font-display text-base font-bold text-[#F1F5FF]">
                  Flawless 100%! Zero incorrect answers.
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Switch to "All" above if you want to review all explanations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.items
                  .filter((item) =>
                    reviewFilter === 'incorrect' ? !item.isCorrect : true
                  )
                  .map((item) => (
                    <div
                      key={item.question.id}
                      className={`rounded-2xl border p-5 space-y-3 ${
                        item.isCorrect
                          ? 'border-[#34D399]/30 bg-[#34D399]/[0.05]'
                          : 'border-[#F87171]/35 bg-[#F87171]/[0.06]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-medium text-sm sm:text-base text-[#F1F5FF]">
                          Q{item.index}. {item.question.prompt}
                        </h4>
                        {item.isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-[#34D399] shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-[#F87171] shrink-0" />
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-xl bg-[#080D1A]/75 px-3.5 py-2.5 border border-white/[0.06]">
                          <span className="text-[#94A3B8]">Your Answer: </span>
                          <strong
                            className={
                              item.isCorrect ? 'text-[#34D399]' : 'text-[#F87171]'
                            }
                          >
                            {item.userAnswerText}
                          </strong>
                        </div>
                        <div className="rounded-xl bg-[#080D1A]/75 px-3.5 py-2.5 border border-white/[0.06]">
                          <span className="text-[#94A3B8]">Correct Answer: </span>
                          <strong className="text-[#34D399]">
                            {item.correctAnswerText}
                          </strong>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-[#F1F5FF]/85 leading-relaxed">
                        <strong className="text-[#648CFF]">Explanation: </strong>
                        {item.question.explanation}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
