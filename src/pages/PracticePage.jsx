import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Brain,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  Trophy,
  Target,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import { SUBJECTS, TOPICS } from '../data/curriculumData';
import {
  evaluatePracticeAnswer,
  generatePracticeQuestions,
} from '../services/aiTutorService';
import { useLearning } from '../context/LearningContext';
import {
  EmptyState,
  EngineStatusPill,
  ErrorState,
  LoadingState,
  ProgressBar,
} from '../components/common/UIPrimitives';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'All'];

export default function PracticePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { preferences, recordPracticeAnswer } = useLearning();

  const initialTopicId = searchParams.get('topicId') || 'all';
  const initialTopicObj = TOPICS.find((t) => t.id === initialTopicId);

  const [subjectId, setSubjectId] = useState(initialTopicObj?.subjectId || 'all');
  const [topicId, setTopicId] = useState(initialTopicObj ? initialTopicObj.id : 'all');
  const [difficulty, setDifficulty] = useState(preferences.defaultDifficulty || 'Easy');

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [shortAnswer, setShortAnswer] = useState('');
  const [validationMsg, setValidationMsg] = useState('');

  const [showHint, setShowHint] = useState(Boolean(preferences.autoHints));
  const [evaluation, setEvaluation] = useState(null);
  const [sessionAttempted, setSessionAttempted] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const availableTopics = useMemo(() => {
    if (subjectId === 'all') return TOPICS;
    return TOPICS.filter((t) => t.subjectId === subjectId);
  }, [subjectId]);

  const loadPracticeSet = async (subj = subjectId, top = topicId, diff = difficulty) => {
    setIsLoading(true);
    setError('');
    setSessionFinished(false);
    setCurrentIdx(0);
    setSelectedOption(null);
    setShortAnswer('');
    setValidationMsg('');
    setEvaluation(null);
    setShowHint(Boolean(preferences.autoHints));
    setSessionAttempted(0);
    setSessionCorrect(0);

    try {
      const list = await generatePracticeQuestions({
        subjectId: subj,
        topicId: top,
        difficulty: diff,
      });
      setQuestions(list);
    } catch (err) {
      setError(err.message || 'Unable to generate practice questions.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPracticeSet(subjectId, topicId, difficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubjectChange = (newSubj) => {
    setSubjectId(newSubj);
    const stillValid =
      newSubj === 'all' ||
      TOPICS.some((t) => t.id === topicId && t.subjectId === newSubj);
    const nextTopic = stillValid ? topicId : 'all';
    setTopicId(nextTopic);
  };

  const activeQuestion = questions[currentIdx];

  const handleCheckAnswer = (e) => {
    e?.preventDefault();
    if (!activeQuestion || evaluation) return;

    if (activeQuestion.type === 'mcq') {
      if (selectedOption === null) {
        setValidationMsg('Select one of the answer choices before checking.');
        return;
      }
    } else if (!shortAnswer.trim()) {
      setValidationMsg('Type your answer in the box before checking.');
      return;
    }

    setValidationMsg('');
    const response =
      activeQuestion.type === 'mcq' ? selectedOption : shortAnswer;
    const result = evaluatePracticeAnswer(activeQuestion, response);

    setEvaluation(result);
    setSessionAttempted((prev) => prev + 1);
    if (result.isCorrect) {
      setSessionCorrect((prev) => prev + 1);
    }

    recordPracticeAnswer(result.isCorrect, {
      id: activeQuestion.topicId,
      title: activeQuestion.topic,
      subject: activeQuestion.subject,
    });
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setShortAnswer('');
      setValidationMsg('');
      setEvaluation(null);
      setShowHint(Boolean(preferences.autoHints));
    } else {
      setSessionFinished(true);
    }
  };

  const progressPct =
    questions.length > 0
      ? Math.round(((currentIdx + (evaluation ? 1 : 0)) / questions.length) * 100)
      : 0;

  const sessionAccuracy =
    sessionAttempted > 0
      ? Math.round((sessionCorrect / sessionAttempted) * 100)
      : 0;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9B87FF]/15 border border-[#9B87FF]/30 text-[#9B87FF]">
              <Brain className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
              Practice Mode
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Strengthen mastery with interactive problems, smart hints, and instant explanations.
          </p>
        </div>
        <EngineStatusPill />
      </div>

      {/* Filter & Difficulty Controls */}
      <section className="midnight-card p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="practice-subject"
              className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2"
            >
              Subject
            </label>
            <select
              id="practice-subject"
              value={subjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="midnight-input"
            >
              <option value="all">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="practice-topic"
              className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2"
            >
              Topic
            </label>
            <select
              id="practice-topic"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="midnight-input"
            >
              <option value="all">All Topics</option>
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
            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-[#080D1A]/80 border border-white/10 p-1">
              {DIFFICULTIES.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    difficulty === lvl
                      ? 'bg-gradient-to-r from-[#648CFF] to-[#9B87FF] text-white shadow-sm'
                      : 'text-[#94A3B8] hover:text-[#F1F5FF]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/[0.07]">
          {/* Session Live Metrics */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#080D1A]/80 border border-white/10 px-3 py-1.5">
              <Target className="h-3.5 w-3.5 text-[#648CFF]" />
              <span className="text-[#94A3B8]">Attempted:</span>
              <strong className="text-[#F1F5FF] tabular-nums">{sessionAttempted}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#080D1A]/80 border border-white/10 px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
              <span className="text-[#94A3B8]">Correct:</span>
              <strong className="text-[#34D399] tabular-nums">{sessionCorrect}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#080D1A]/80 border border-white/10 px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#9B87FF]" />
              <span className="text-[#94A3B8]">Accuracy:</span>
              <strong className="text-[#F1F5FF] tabular-nums">{sessionAccuracy}%</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => loadPracticeSet(subjectId, topicId, difficulty)}
            className="btn-primary py-2.5"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Generate Practice Set</span>
          </button>
        </div>
      </section>

      {/* Practice Body */}
      {isLoading && <LoadingState message="Generating practice questions..." />}

      {!isLoading && error && (
        <ErrorState
          message={error}
          onRetry={() => loadPracticeSet(subjectId, topicId, difficulty)}
        />
      )}

      {!isLoading && !error && questions.length === 0 && (
        <EmptyState
          icon={Brain}
          title="No Questions Matched This Filter"
          description="Try broadening your subject, topic, or difficulty selection to generate a fresh batch of practice problems."
          actionLabel="Show All Questions"
          onAction={() => {
            setSubjectId('all');
            setTopicId('all');
            setDifficulty('All');
            loadPracticeSet('all', 'all', 'All');
          }}
        />
      )}

      {!isLoading && !error && questions.length > 0 && sessionFinished && (
        <div className="midnight-card p-8 text-center space-y-6 animate-slide-up">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#648CFF]/25 to-[#9B87FF]/25 border border-[#648CFF]/40 text-[#648CFF]">
            <Trophy className="h-8 w-8" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F1F5FF]">
              Practice Set Complete!
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              You solved{' '}
              <strong className="text-[#F1F5FF]">{sessionCorrect}</strong> out of{' '}
              <strong className="text-[#F1F5FF]">{sessionAttempted}</strong> questions
              correctly ({sessionAccuracy}% accuracy).
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => loadPracticeSet(subjectId, topicId, difficulty)}
              className="btn-primary"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Start Another Set</span>
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(
                  topicId !== 'all'
                    ? `/test?topicId=${encodeURIComponent(topicId)}`
                    : '/test'
                )
              }
              className="btn-secondary"
            >
              <ClipboardCheck className="h-4 w-4 text-[#9B87FF]" />
              <span>Take a Timed Quiz</span>
            </button>
          </div>
        </div>
      )}

      {!isLoading && !error && questions.length > 0 && !sessionFinished && activeQuestion && (
        <section className="midnight-card p-6 sm:p-8 space-y-6 animate-slide-up">
          {/* Progress Bar Header */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#648CFF]/15 border border-[#648CFF]/30 px-2.5 py-0.5 font-semibold text-[#648CFF]">
                  {activeQuestion.subject}
                </span>
                <span className="rounded-md bg-white/[0.05] px-2.5 py-0.5 text-[#94A3B8]">
                  {activeQuestion.topic}
                </span>
                <span
                  className={`rounded-md px-2.5 py-0.5 font-semibold ${
                    activeQuestion.difficulty === 'Easy'
                      ? 'bg-[#34D399]/15 text-[#34D399]'
                      : activeQuestion.difficulty === 'Medium'
                      ? 'bg-amber-400/15 text-amber-300'
                      : 'bg-[#F87171]/15 text-[#F87171]'
                  }`}
                >
                  {activeQuestion.difficulty}
                </span>
                <span className="rounded-md bg-[#9B87FF]/15 px-2.5 py-0.5 text-[#9B87FF] font-medium">
                  {activeQuestion.type === 'mcq' ? 'Multiple Choice' : 'Short Answer'}
                </span>
              </div>

              <span className="font-semibold text-[#F1F5FF] tabular-nums">
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>
            <ProgressBar value={progressPct} />
          </div>

          {/* Question Prompt */}
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F1F5FF] leading-snug">
            {activeQuestion.prompt}
          </h2>

          {/* Answer Area */}
          <form onSubmit={handleCheckAnswer} className="space-y-4">
            {activeQuestion.type === 'mcq' ? (
              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectOption = idx === activeQuestion.correctIndex;
                  const letter = String.fromCharCode(65 + idx);

                  let cardStyle =
                    'border-white/10 bg-[#080D1A]/75 hover:border-[#648CFF]/50 hover:bg-[#151F33]';

                  if (evaluation) {
                    if (isCorrectOption) {
                      cardStyle =
                        'border-[#34D399]/70 bg-[#34D399]/12 text-[#F1F5FF]';
                    } else if (isSelected && !evaluation.isCorrect) {
                      cardStyle =
                        'border-[#F87171]/70 bg-[#F87171]/12 text-[#F1F5FF]';
                    } else {
                      cardStyle = 'border-white/[0.06] bg-[#080D1A]/45 opacity-70';
                    }
                  } else if (isSelected) {
                    cardStyle =
                      'border-[#648CFF] bg-[#648CFF]/15 shadow-[0_0_20px_-6px_rgba(100,140,255,0.45)]';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => {
                        setSelectedOption(idx);
                        if (validationMsg) setValidationMsg('');
                      }}
                      className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-all duration-200 ${cardStyle}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold border ${
                          evaluation && isCorrectOption
                            ? 'bg-[#34D399]/25 border-[#34D399] text-[#34D399]'
                            : evaluation && isSelected && !evaluation.isCorrect
                            ? 'bg-[#F87171]/25 border-[#F87171] text-[#F87171]'
                            : isSelected
                            ? 'bg-[#648CFF] border-[#648CFF] text-white'
                            : 'bg-white/[0.04] border-white/10 text-[#94A3B8]'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1 text-sm sm:text-base text-[#F1F5FF]">
                        {opt}
                      </span>
                      {evaluation && isCorrectOption && (
                        <CheckCircle2 className="h-5 w-5 text-[#34D399] shrink-0" />
                      )}
                      {evaluation && isSelected && !evaluation.isCorrect && (
                        <XCircle className="h-5 w-5 text-[#F87171] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor="practice-short-answer"
                  className="block text-xs font-medium text-[#94A3B8]"
                >
                  Your Answer
                </label>
                <input
                  id="practice-short-answer"
                  type="text"
                  disabled={Boolean(evaluation)}
                  value={shortAnswer}
                  onChange={(e) => {
                    setShortAnswer(e.target.value);
                    if (validationMsg) setValidationMsg('');
                  }}
                  placeholder="Type a concise answer..."
                  className="midnight-input text-base py-3.5"
                />
              </div>
            )}

            {validationMsg && (
              <p className="text-xs font-medium text-[#F87171]">{validationMsg}</p>
            )}

            {/* Hint Display */}
            {showHint && (
              <div className="rounded-xl border border-amber-400/35 bg-amber-400/[0.08] p-4 flex items-start gap-3 animate-fade-in">
                <Lightbulb className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Hint
                  </p>
                  <p className="mt-1 text-sm text-[#F1F5FF]/90">{activeQuestion.hint}</p>
                </div>
              </div>
            )}

            {/* Post-Submission Feedback & Explanation */}
            {evaluation && (
              <div
                className={`rounded-2xl border p-5 space-y-2.5 animate-slide-up ${
                  evaluation.isCorrect
                    ? 'border-[#34D399]/40 bg-[#34D399]/10'
                    : 'border-[#F87171]/40 bg-[#F87171]/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {evaluation.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-[#34D399]" />
                  ) : (
                    <XCircle className="h-5 w-5 text-[#F87171]" />
                  )}
                  <h3 className="font-display text-base font-bold text-[#F1F5FF]">
                    {evaluation.isCorrect ? 'Correct! Well done.' : 'Not quite right'}
                  </h3>
                </div>

                {!evaluation.isCorrect && (
                  <p className="text-sm text-[#F1F5FF]/90">
                    Expected answer:{' '}
                    <strong className="text-[#34D399]">
                      {evaluation.correctAnswerText}
                    </strong>
                  </p>
                )}

                <p className="text-sm text-[#F1F5FF]/85 leading-relaxed pt-1 border-t border-white/10">
                  <strong className="text-[#F1F5FF]">Explanation: </strong>
                  {activeQuestion.explanation}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="btn-secondary"
              >
                <Lightbulb className="h-4 w-4 text-amber-300" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>

              {!evaluation ? (
                <button type="submit" className="btn-primary">
                  <span>Check Answer</span>
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn-primary"
                >
                  <span>
                    {currentIdx + 1 < questions.length
                      ? 'Next Question'
                      : 'Finish Practice Set'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
