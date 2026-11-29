import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  TrendingUp,
  Award,
  Flame,
  BookOpen,
  Plus,
  Loader2,
  Bot,
  AlertTriangle,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { fetchRevisionRecommendations } from '../services/apiClient';
import {
  EmptyState,
  EngineStatusPill,
  ErrorState,
  ProgressBar,
} from '../components/common/UIPrimitives';

export default function ProgressPage() {
  const navigate = useNavigate();
  const { progressData, completeTopic, refreshProgress, dailyActivity } = useLearning();

  const [newTopic, setNewTopic] = useState('');
  const [topicMsg, setTopicMsg] = useState('');
  const [topicErr, setTopicErr] = useState('');
  const [isSavingTopic, setIsSavingTopic] = useState(false);

  const [recommendations, setRecommendations] = useState(null);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [recError, setRecError] = useState('');

  const summary = progressData?.summary || {
    total_tutor_interactions: 0,
    total_quizzes_taken: 0,
    total_topics_completed: 0,
    average_quiz_score: 0,
    best_quiz_score: 0,
    completion_rate: 0,
    overall_performance: 'Not Assessed Yet',
    streak_days: 0,
    xp: 0,
  };

  const quizHistory = progressData?.quiz_history || [];
  const completedTopics = progressData?.completed_topics || [];
  const topicMastery = progressData?.topic_mastery || [];
  const learningHistory = progressData?.learning_history || [];
  const maxMinutes = Math.max(...dailyActivity.map((d) => d.minutes || 0), 30);

  const handleMarkCompleted = async (e) => {
    e.preventDefault();
    const clean = newTopic.trim();
    if (!clean) {
      setTopicErr('Enter a topic name to mark as completed.');
      return;
    }
    setTopicErr('');
    setTopicMsg('');
    setIsSavingTopic(true);
    try {
      const res = await completeTopic(clean);
      setTopicMsg(res?.message || `"${clean}" marked as completed.`);
      setNewTopic('');
      await refreshProgress();
    } catch (err) {
      setTopicErr(err.message || 'Could not mark topic completed.');
    } finally {
      setIsSavingTopic(false);
    }
  };

  const handleGenerateRecommendations = async () => {
    setIsLoadingRecs(true);
    setRecError('');
    try {
      const data = await fetchRevisionRecommendations();
      setRecommendations(data);
    } catch (err) {
      setRecError(err.message || 'Unable to generate AI recommendations.');
    } finally {
      setIsLoadingRecs(false);
    }
  };

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9B87FF]/15 border border-[#9B87FF]/30 text-[#9B87FF]">
              <BarChart3 className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
              Learning Progress
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Persistent SQLite analytics, quiz performance history, completed topics, and AI revision advice.
          </p>
        </div>
        <EngineStatusPill />
      </div>

      {/* Stat Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="midnight-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Quizzes Taken</span>
            <ClipboardCheck className="h-4 w-4 text-[#648CFF]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
            {summary.total_quizzes_taken}
          </p>
          <p className="text-xs text-[#94A3B8]">Best: {summary.best_quiz_score}%</p>
        </div>

        <div className="midnight-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Average Score</span>
            <Award className="h-4 w-4 text-[#34D399]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
            {summary.average_quiz_score}%
          </p>
          <p className="text-xs text-[#94A3B8]">{summary.overall_performance}</p>
        </div>

        <div className="midnight-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Topics Completed</span>
            <CheckCircle2 className="h-4 w-4 text-[#9B87FF]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
            {summary.total_topics_completed}
          </p>
          <p className="text-xs text-[#94A3B8]">Completion: {summary.completion_rate}%</p>
        </div>

        <div className="midnight-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>AI Tutor Sessions</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <p className="font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
            {summary.total_tutor_interactions}
          </p>
          <p className="text-xs text-[#94A3B8]">{summary.xp} XP • {summary.streak_days}d streak</p>
        </div>
      </section>

      {/* AI Revision Recommendations Panel */}
      <section className="midnight-card p-6 space-y-5 border border-[#648CFF]/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#648CFF]/25 to-[#9B87FF]/25 border border-[#648CFF]/35 text-[#648CFF]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                AI Revision Recommendations
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Analyzes your SQLite quiz history and weak topics with Gemini to suggest what to revise next.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateRecommendations}
            disabled={isLoadingRecs}
            className="btn-primary shrink-0"
          >
            {isLoadingRecs ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{recommendations ? 'Refresh AI Advice' : 'Get AI Recommendations'}</span>
          </button>
        </div>

        {recError && <ErrorState message={recError} onRetry={handleGenerateRecommendations} />}

        {recommendations && (
          <div className="space-y-4 animate-fade-in">
            {recommendations.overallAssessment && (
              <div className="rounded-xl bg-[#080D1A]/70 border border-white/10 p-4 text-sm text-[#F1F5FF] leading-relaxed">
                {recommendations.overallAssessment}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(recommendations.recommendations || []).map((rec, idx) => (
                <div
                  key={`${rec.topic}-${idx}`}
                  className="rounded-xl bg-[#080D1A]/75 border border-white/10 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-[#F1F5FF]">
                        {rec.topic}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          rec.priority === 'High'
                            ? 'bg-[#F87171]/15 text-[#F87171] border border-[#F87171]/30'
                            : rec.priority === 'Medium'
                            ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                            : 'bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30'
                        }`}
                      >
                        {rec.priority} Priority
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8]">{rec.reason}</p>
                    <p className="text-xs text-[#F1F5FF]/90">{rec.actionPlan}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/tutor?topic=${encodeURIComponent(rec.topic)}`}
                      className="btn-secondary text-xs py-1.5 px-3"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>Ask AI Tutor</span>
                    </Link>
                    <Link
                      to={`/quiz?topic=${encodeURIComponent(rec.topic)}`}
                      className="btn-ghost text-xs py-1.5 px-3"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>Take Quiz</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Middle Row: 7-Day Activity + Topic Mastery & Completed Topics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 midnight-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#648CFF]" />
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                7-Day Study Activity
              </h2>
            </div>
            <span className="text-xs text-[#94A3B8]">From SQLite timestamps</span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {dailyActivity.map((d) => {
              const heightPct = Math.max(8, Math.round(((d.minutes || 0) / maxMinutes) * 100));
              return (
                <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] text-[#94A3B8] tabular-nums">{d.minutes}m</span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-lg transition-all duration-500"
                      style={{
                        height: `${heightPct}%`,
                        background:
                          d.minutes > 0
                            ? 'linear-gradient(180deg, var(--accent-primary), var(--accent-secondary))'
                            : 'rgba(148, 163, 184, 0.16)',
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#94A3B8]">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 midnight-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#34D399]" />
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                Completed Topics
              </h2>
            </div>
            <span className="text-xs text-[#94A3B8]">{completedTopics.length} completed</span>
          </div>

          <form onSubmit={handleMarkCompleted} className="flex gap-2">
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Mark a studied topic complete (e.g., Binary Search)..."
              className="midnight-input py-2 text-xs flex-1"
            />
            <button
              type="submit"
              disabled={isSavingTopic}
              className="btn-primary py-2 px-3.5 text-xs shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Mark Done</span>
            </button>
          </form>

          {topicErr && <p className="text-xs text-[#F87171]">{topicErr}</p>}
          {topicMsg && <p className="text-xs text-[#34D399]">{topicMsg}</p>}

          {completedTopics.length === 0 ? (
            <p className="text-sm text-[#94A3B8] py-4">
              No completed topics recorded yet. Score 70%+ on a quiz or mark a topic above.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {completedTopics.map((item) => (
                <span
                  key={item.completion_id || item.topic}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-1.5 text-xs font-medium text-[#34D399]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{item.topic}</span>
                </span>
              ))}
            </div>
          )}

          {topicMastery.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Topic Mastery
              </p>
              {topicMastery.slice(0, 4).map((t) => (
                <div key={t.topic} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#F1F5FF]">{t.topic}</span>
                    <span className="text-[#94A3B8] tabular-nums">
                      {t.averagePercentage}% ({t.attempts} attempt{t.attempts > 1 ? 's' : ''})
                    </span>
                  </div>
                  <ProgressBar value={t.averagePercentage} height="h-1.5" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quiz Performance History & Recent Tutor Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 midnight-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
              Quiz Performance History
            </h2>
            <Link to="/quiz" className="text-xs font-medium text-[#648CFF] hover:underline">
              New Quiz →
            </Link>
          </div>

          {quizHistory.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="No Quiz Attempts Yet"
              description="Generate and submit an AI quiz to see your scores, percentage breakdowns, and performance level stored here."
              actionLabel="Go to Quiz Generator"
              onAction={() => navigate('/quiz')}
            />
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {quizHistory.map((q) => (
                <div
                  key={q.score_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#080D1A]/70 border border-white/[0.07] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#F1F5FF]">{q.quiz_topic}</p>
                    <p className="text-xs text-[#94A3B8]">
                      {q.difficulty || 'Beginner'} • {q.score}/{q.max_score || q.total_questions} marks •{' '}
                      {q.completed_at}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#648CFF] tabular-nums">
                      {Math.round(q.percentage)}%
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">{q.performance_level}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 midnight-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
              Recent AI Tutor Activity
            </h2>
            <Link to="/tutor" className="text-xs font-medium text-[#648CFF] hover:underline">
              Open AI Tutor →
            </Link>
          </div>

          {learningHistory.length === 0 ? (
            <div className="rounded-xl bg-[#080D1A]/60 border border-white/[0.07] p-6 text-center text-sm text-[#94A3B8] space-y-2">
              <BookOpen className="h-6 w-6 mx-auto text-[#648CFF]" />
              <p>Ask questions in AI Tutor to build your study log.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {learningHistory.slice(0, 8).map((item) => (
                <div
                  key={item.history_id}
                  className="rounded-xl bg-[#080D1A]/70 border border-white/[0.07] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                    <span className="font-semibold text-[#648CFF]">{item.topic}</span>
                    <span>{item.learning_level}</span>
                  </div>
                  <p className="text-xs font-medium text-[#F1F5FF] line-clamp-2">
                    {item.student_question}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
