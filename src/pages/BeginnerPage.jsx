import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Lightbulb,
  Globe,
  CheckCircle2,
  ArrowRight,
  Brain,
  ClipboardCheck,
  Wand2,
  Layers,
  Send,
  Info,
} from 'lucide-react';
import { SUBJECTS, TOPICS } from '../data/curriculumData';
import {
  generateBeginnerLesson,
  generateStepExample,
  simplifyLessonStep,
} from '../services/aiTutorService';
import { useLearning } from '../context/LearningContext';
import {
  EmptyState,
  EngineStatusPill,
  ErrorState,
  LoadingState,
  ProgressBar,
} from '../components/common/UIPrimitives';

export default function BeginnerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { recordTopicStudied } = useLearning();

  const [selectedSubject, setSelectedSubject] = useState('all');
  const [topicInput, setTopicInput] = useState('');
  const [inputError, setInputError] = useState('');

  const [lesson, setLesson] = useState(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Dynamic tutor assistance state per step
  const [simplifiedNotes, setSimplifiedNotes] = useState({});
  const [simplifyLevels, setSimplifyLevels] = useState({});
  const [extraExamples, setExtraExamples] = useState({});
  const [isAssisting, setIsAssisting] = useState(false);
  const [lessonCompletedBanner, setLessonCompletedBanner] = useState(false);

  const filteredTopics = useMemo(() => {
    if (selectedSubject === 'all') return TOPICS;
    return TOPICS.filter((t) => t.subjectId === selectedSubject);
  }, [selectedSubject]);

  const loadLesson = async ({ topicQuery, topicId, subjectId }) => {
    setIsLoading(true);
    setError('');
    setLessonCompletedBanner(false);
    setSimplifiedNotes({});
    setSimplifyLevels({});
    setExtraExamples({});
    setCurrentStepIdx(0);
    setCompletedSteps([0]);

    try {
      const data = await generateBeginnerLesson({
        topicQuery,
        topicId,
        subjectId: subjectId || (selectedSubject !== 'all' ? selectedSubject : undefined),
      });
      setLesson(data);
      recordTopicStudied({
        id: data.id,
        title: data.title,
        subject: data.subject,
        mode: 'Beginner Mode',
        progress: Math.round((1 / data.steps.length) * 100),
      });
    } catch (err) {
      setError(err.message || 'Unable to load this topic right now.');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-load topic if passed via URL query params (?topicId=... or ?topic=...)
  useEffect(() => {
    const paramTopicId = searchParams.get('topicId');
    const paramTopic = searchParams.get('topic');
    if (paramTopicId) {
      loadLesson({ topicId: paramTopicId });
    } else if (paramTopic) {
      setTopicInput(paramTopic);
      loadLesson({ topicQuery: paramTopic });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const cleaned = topicInput.trim();
    if (cleaned.length < 2) {
      setInputError('Please enter a topic name (at least 2 characters) to start learning.');
      return;
    }
    setInputError('');
    loadLesson({ topicQuery: cleaned });
  };

  const handleSimplify = async () => {
    if (!lesson || isAssisting) return;
    const step = lesson.steps[currentStepIdx];
    const currentLevel = simplifyLevels[currentStepIdx] || 0;
    setIsAssisting(true);
    try {
      const result = await simplifyLessonStep({
        topicTitle: lesson.title,
        step,
        level: currentLevel,
      });
      setSimplifiedNotes((prev) => ({
        ...prev,
        [currentStepIdx]: [...(prev[currentStepIdx] || []), result.text],
      }));
      setSimplifyLevels((prev) => ({
        ...prev,
        [currentStepIdx]: currentLevel + 1,
      }));
    } catch (err) {
      setError(err.message || 'Unable to simplify this step right now.');
    } finally {
      setIsAssisting(false);
    }
  };

  const handleGiveExample = async () => {
    if (!lesson || isAssisting) return;
    const step = lesson.steps[currentStepIdx];
    const existing = extraExamples[currentStepIdx] || [];
    setIsAssisting(true);
    try {
      const result = await generateStepExample({
        topicTitle: lesson.title,
        step,
        count: existing.length,
      });
      setExtraExamples((prev) => ({
        ...prev,
        [currentStepIdx]: [...existing, result.text],
      }));
    } catch (err) {
      setError(err.message || 'Unable to generate an example right now.');
    } finally {
      setIsAssisting(false);
    }
  };

  const handleContinueLearning = () => {
    if (!lesson) return;
    const nextIdx = currentStepIdx + 1;
    if (nextIdx < lesson.steps.length) {
      setCurrentStepIdx(nextIdx);
      setCompletedSteps((prev) =>
        prev.includes(nextIdx) ? prev : [...prev, nextIdx]
      );
      recordTopicStudied({
        id: lesson.id,
        title: lesson.title,
        subject: lesson.subject,
        mode: 'Beginner Mode',
        progress: Math.round(((nextIdx + 1) / lesson.steps.length) * 100),
      });
    } else {
      setLessonCompletedBanner(true);
      recordTopicStudied({
        id: lesson.id,
        title: lesson.title,
        subject: lesson.subject,
        mode: 'Beginner Mode',
        progress: 100,
      });
    }
  };

  const activeStep = lesson?.steps?.[currentStepIdx];
  const progressPct = lesson
    ? Math.round(((currentStepIdx + 1) / lesson.steps.length) * 100)
    : 0;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#648CFF]/15 border border-[#648CFF]/30 text-[#648CFF]">
              <BookOpen className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
              Beginner Mode
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Step-by-step explanations tailored to build crystal-clear intuition from scratch.
          </p>
        </div>
        <EngineStatusPill />
      </div>

      {/* Topic Entry & Subject/Topic Selection Panel */}
      <section className="midnight-card p-5 sm:p-6 space-y-5">
        <form onSubmit={handleCustomSubmit} className="space-y-2">
          <label
            htmlFor="beginner-topic-input"
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Ask Your AI Tutor About Any Concept
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="beginner-topic-input"
              type="text"
              value={topicInput}
              onChange={(e) => {
                setTopicInput(e.target.value);
                if (inputError) setInputError('');
              }}
              placeholder="Enter a topic you want to learn (e.g., Recursion, Quantum Computing, Photosynthesis)..."
              className="midnight-input flex-1"
            />
            <button type="submit" className="btn-primary shrink-0">
              <Send className="h-4 w-4" />
              <span>Explain Topic</span>
            </button>
          </div>
          {inputError && <p className="text-xs text-[#F87171]">{inputError}</p>}
        </form>

        {/* Subject Filter Tabs */}
        <div className="space-y-3 pt-2 border-t border-white/[0.07]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject('all')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                selectedSubject === 'all'
                  ? 'bg-[#648CFF] text-white shadow-glow-blue'
                  : 'bg-[#080D1A]/70 text-[#94A3B8] border border-white/10 hover:text-[#F1F5FF]'
              }`}
            >
              All Subjects
            </button>
            {SUBJECTS.map((subj) => (
              <button
                key={subj.id}
                type="button"
                onClick={() => setSelectedSubject(subj.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedSubject === subj.id
                    ? 'bg-[#648CFF] text-white shadow-glow-blue'
                    : 'bg-[#080D1A]/70 text-[#94A3B8] border border-white/10 hover:text-[#F1F5FF]'
                }`}
              >
                {subj.name}
              </button>
            ))}
          </div>

          {/* Topic Selection Chips */}
          <div className="flex flex-wrap gap-2">
            {filteredTopics.map((topic) => {
              const isSelected = lesson?.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    setTopicInput(topic.title);
                    setInputError('');
                    loadLesson({ topicId: topic.id });
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium border transition-all text-left ${
                    isSelected
                      ? 'bg-[#9B87FF]/20 border-[#9B87FF]/60 text-[#F1F5FF]'
                      : 'bg-[#080D1A]/60 border-white/[0.08] text-[#94A3B8] hover:border-[#648CFF]/45 hover:text-[#F1F5FF]'
                  }`}
                >
                  {topic.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Tutor Workspace */}
      {isLoading && <LoadingState message="Breaking concept down into simple steps..." />}

      {!isLoading && error && (
        <ErrorState
          message={error}
          onRetry={() => loadLesson({ topicQuery: topicInput || 'recursion' })}
        />
      )}

      {!isLoading && !error && !lesson && (
        <EmptyState
          icon={Sparkles}
          title="Pick or Type a Topic to Start"
          description="Enter any concept above or select a curated topic chip to walk through bite-sized explanations, highlighted definitions, and everyday analogies."
          actionLabel="Start with Recursion & Call Stacks"
          onAction={() => {
            setTopicInput('Recursion & Call Stacks');
            loadLesson({ topicId: 'recursion' });
          }}
        />
      )}

      {!isLoading && !error && lesson && activeStep && (
        <section className="space-y-6 animate-slide-up">
          {/* Lesson Overview & Step Progress */}
          <div className="midnight-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#648CFF]/15 border border-[#648CFF]/30 px-2.5 py-0.5 text-xs font-semibold text-[#648CFF]">
                    {lesson.subject}
                  </span>
                  <span className="text-xs text-[#94A3B8]">
                    ~{lesson.estimatedMinutes} min guided lesson
                  </span>
                  {lesson.isCustomTemplate && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#9B87FF]/15 px-2 py-0.5 text-xs font-medium text-[#9B87FF]">
                      <Info className="h-3 w-3" />
                      Structured Local Preview
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#F1F5FF]">
                  {lesson.title}
                </h2>
                <p className="text-sm text-[#94A3B8] max-w-3xl leading-relaxed">
                  {lesson.overview}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs font-semibold text-[#F1F5FF] tabular-nums">
                  Section {currentStepIdx + 1} of {lesson.steps.length}
                </span>
                <p className="text-[11px] text-[#94A3B8] tabular-nums">
                  {progressPct}% complete
                </p>
              </div>
            </div>

            <ProgressBar value={progressPct} />

            {/* Step Tabs */}
            <div className="flex flex-wrap gap-2 pt-1">
              {lesson.steps.map((step, idx) => {
                const isCurrent = idx === currentStepIdx;
                const isVisited = completedSteps.includes(idx);
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => {
                      setCurrentStepIdx(idx);
                      setLessonCompletedBanner(false);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium border transition-all ${
                      isCurrent
                        ? 'bg-gradient-to-r from-[#648CFF]/25 to-[#9B87FF]/20 border-[#648CFF]/55 text-[#F1F5FF]'
                        : isVisited
                        ? 'bg-[#080D1A]/75 border-[#34D399]/30 text-[#F1F5FF]/85 hover:border-[#648CFF]/40'
                        : 'bg-[#080D1A]/50 border-white/[0.08] text-[#94A3B8] hover:text-[#F1F5FF]'
                    }`}
                  >
                    {isVisited && !isCurrent && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                    )}
                    <span>{step.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tutor Card */}
          <div className="midnight-card p-6 sm:p-8 space-y-6 border border-[#648CFF]/20">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#648CFF] to-[#9B87FF] text-white shadow-glow-blue">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="space-y-3 flex-1">
                <h3 className="font-display text-xl font-bold text-[#F1F5FF]">
                  {activeStep.title}
                </h3>
                <p className="text-base text-[#F1F5FF]/90 leading-relaxed">
                  {activeStep.explanation}
                </p>
              </div>
            </div>

            {/* Highlighted Key Definition & Key Points */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeStep.keyDefinition && (
                <div className="rounded-2xl border border-[#648CFF]/35 bg-[#648CFF]/[0.08] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#648CFF]">
                    <Layers className="h-4 w-4" />
                    <span>Key Definition — {activeStep.keyDefinition.term}</span>
                  </div>
                  <p className="text-sm text-[#F1F5FF] leading-relaxed">
                    {activeStep.keyDefinition.meaning}
                  </p>
                </div>
              )}

              {activeStep.keyPoints?.length > 0 && (
                <div className="rounded-2xl border border-[#9B87FF]/35 bg-[#9B87FF]/[0.08] p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B87FF]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Key Takeaways</span>
                  </div>
                  <ul className="space-y-2">
                    {activeStep.keyPoints.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-sm text-[#F1F5FF]/90"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9B87FF]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Worked Example & Real-World Application */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#080D1A]/75 border border-white/[0.08] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Lightbulb className="h-4 w-4" />
                  <span>Example</span>
                </div>
                <p className="text-sm text-[#F1F5FF]/90 leading-relaxed">
                  {activeStep.example}
                </p>
              </div>

              <div className="rounded-2xl bg-[#080D1A]/75 border border-white/[0.08] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#34D399]">
                  <Globe className="h-4 w-4" />
                  <span>Real-World Application</span>
                </div>
                <p className="text-sm text-[#F1F5FF]/90 leading-relaxed">
                  {activeStep.realWorldApplication}
                </p>
              </div>
            </div>

            {/* Dynamic Simplified Explanations appended by user */}
            {(simplifiedNotes[currentStepIdx] || []).map((note, i) => (
              <div
                key={`simp-${i}`}
                className="rounded-2xl border border-sky-400/35 bg-sky-400/[0.08] p-4 sm:p-5 space-y-1.5 animate-slide-up"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Simpler Breakdown #{i + 1}</span>
                </div>
                <p className="text-sm text-[#F1F5FF] leading-relaxed">{note}</p>
              </div>
            ))}

            {/* Dynamic Extra Examples appended by user */}
            {(extraExamples[currentStepIdx] || []).map((ex, i) => (
              <div
                key={`ex-${i}`}
                className="rounded-2xl border border-[#34D399]/35 bg-[#34D399]/[0.08] p-4 sm:p-5 space-y-1.5 animate-slide-up"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#34D399]">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Additional Example #{i + 1}</span>
                </div>
                <p className="text-sm text-[#F1F5FF] leading-relaxed">{ex}</p>
              </div>
            ))}

            {/* Interactive Tutor Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSimplify}
                  disabled={isAssisting}
                  className="btn-secondary"
                >
                  <Wand2 className="h-4 w-4 text-sky-400" />
                  <span>Simplify this further</span>
                </button>

                <button
                  type="button"
                  onClick={handleGiveExample}
                  disabled={isAssisting}
                  className="btn-secondary"
                >
                  <Lightbulb className="h-4 w-4 text-amber-300" />
                  <span>Give me an example</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleContinueLearning}
                className="btn-primary"
              >
                <span>
                  {currentStepIdx + 1 < lesson.steps.length
                    ? 'Continue Learning'
                    : 'Finish Lesson'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Lesson Completed Callout */}
          {lessonCompletedBanner && (
            <div className="rounded-2xl border border-[#34D399]/40 bg-[#34D399]/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slide-up">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#34D399] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-display text-base font-bold text-[#F1F5FF]">
                    Great work! You completed "{lesson.title}"
                  </h4>
                  <p className="mt-1 text-sm text-[#F1F5FF]/80">
                    Reinforce what you just learned with active exercises or a quick quiz.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      lesson.isCustomTemplate
                        ? '/practice'
                        : `/practice?topicId=${encodeURIComponent(lesson.id)}`
                    )
                  }
                  className="btn-secondary"
                >
                  <Brain className="h-4 w-4 text-[#9B87FF]" />
                  <span>Practise Now</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      lesson.isCustomTemplate
                        ? '/test'
                        : `/test?topicId=${encodeURIComponent(lesson.id)}`
                    )
                  }
                  className="btn-primary"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>Take a Quiz</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
