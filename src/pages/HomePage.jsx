import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Brain,
  ClipboardCheck,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
  Target,
  Flame,
  RefreshCw,
  X,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { MOTIVATIONAL_QUOTES, TOPICS } from '../data/curriculumData';
import { searchLearningTopics } from '../services/aiTutorService';
import { EngineStatusPill, ProgressBar } from '../components/common/UIPrimitives';

const FEATURE_CARDS = [
  {
    id: 'tutor',
    title: 'AI Tutor Chat',
    description: 'Ask engineering & college doubts with step-by-step Gemini explanations and follow-ups.',
    icon: Sparkles,
    buttonLabel: 'Open AI Tutor',
    path: '/tutor',
    accentFrom: 'from-[#648CFF]/20',
    accentTo: 'to-[#648CFF]/5',
    iconColor: 'text-[#648CFF]',
    iconBg: 'bg-[#648CFF]/15 border-[#648CFF]/30',
  },
  {
    id: 'quiz',
    title: 'Quiz Generator',
    description: 'Generate dynamic Gemini quizzes, get instant evaluations, and save scores to SQLite.',
    icon: ClipboardCheck,
    buttonLabel: 'Generate Quiz',
    path: '/quiz',
    accentFrom: 'from-[#9B87FF]/20',
    accentTo: 'to-[#9B87FF]/5',
    iconColor: 'text-[#9B87FF]',
    iconBg: 'bg-[#9B87FF]/15 border-[#9B87FF]/30',
  },
  {
    id: 'progress',
    title: 'Learning Progress',
    description: 'Track quiz history, completed topics, and get AI-powered revision suggestions.',
    icon: TrendingUp,
    buttonLabel: 'View Progress',
    path: '/progress',
    accentFrom: 'from-sky-400/20',
    accentTo: 'to-[#648CFF]/5',
    iconColor: 'text-sky-400',
    iconBg: 'bg-sky-400/15 border-sky-400/30',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const {
    profile,
    stats,
    accuracyRate,
    overallProgress,
    recentTopics,
    dailyActivity,
    preferences,
  } = useLearning();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    let active = true;
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return undefined;
    }
    searchLearningTopics(searchQuery).then((results) => {
      if (active) setSearchResults(results);
    });
    return () => {
      active = false;
    };
  }, [searchQuery]);

  const maxMinutes = useMemo(
    () => Math.max(...dailyActivity.map((d) => d.minutes), preferences.dailyGoalMinutes || 30),
    [dailyActivity, preferences.dailyGoalMinutes]
  );

  const weeklyMinutes = useMemo(
    () => dailyActivity.reduce((sum, day) => sum + day.minutes, 0),
    [dailyActivity]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchError('Enter a topic or keyword to explore (for example, "Recursion" or "Calculus").');
      return;
    }
    setSearchError('');
    navigate(`/tutor?topic=${encodeURIComponent(trimmed)}`);
  };

  const handleResumeTopic = (item) => {
    if (item.mode === 'Practice Mode') {
      navigate(`/practice?topicId=${encodeURIComponent(item.id)}`);
    } else if (item.mode === 'Test Mode' || item.mode === 'Quiz Generator') {
      navigate(`/quiz?topic=${encodeURIComponent(item.title)}`);
    } else if (item.mode === 'AI Tutor') {
      navigate(`/tutor?topic=${encodeURIComponent(item.title)}`);
    } else {
      navigate(`/beginner?topicId=${encodeURIComponent(item.id)}`);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Header + Search */}
      <section className="relative overflow-hidden midnight-card p-6 sm:p-8 lg:p-10 border border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#648CFF]/20 to-[#9B87FF]/10 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <EngineStatusPill />
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <Flame className="h-4 w-4 text-amber-400" />
              <span>
                <strong className="text-[#F1F5FF]">{stats.streakDays}-day</strong> learning streak
              </span>
            </div>
          </div>

          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F5FF]">
              Welcome back, {profile.name || 'Learner'}!
            </h1>
            <p className="mt-2.5 text-base sm:text-lg text-[#94A3B8]">
              Your personal AI-powered learning companion.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-3xl">
            <form onSubmit={handleSearchSubmit} className="relative flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#648CFF]" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (searchError) setSearchError('');
                  }}
                  placeholder="What would you like to learn today?"
                  aria-label="What would you like to learn today?"
                  className="w-full rounded-2xl bg-[#080D1A]/85 border border-white/15 pl-12 pr-10 py-3.5 text-sm sm:text-base text-[#F1F5FF] placeholder:text-[#94A3B8]/80 outline-none transition-all focus:border-[#648CFF]/70 focus:ring-4 focus:ring-[#648CFF]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    aria-label="Clear search"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#94A3B8] hover:text-[#F1F5FF] hover:bg-white/5"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button type="submit" className="btn-primary py-3.5 px-6 rounded-2xl shrink-0">
                <span>Explore Topic</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {searchError && (
              <p className="mt-2 text-xs text-[#F87171]">{searchError}</p>
            )}

            {/* Quick topic pills when empty */}
            {!searchQuery.trim() && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span>Try:</span>
                {TOPICS.slice(0, 4).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigate(`/beginner?topicId=${encodeURIComponent(t.id)}`)}
                    className="rounded-full border border-white/10 bg-[#080D1A]/60 px-3 py-1 text-xs text-[#94A3B8] hover:border-[#648CFF]/45 hover:text-[#F1F5FF] transition-colors"
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            )}

            {/* Live Search Results Panel */}
            {searchQuery.trim() && (isSearchFocused || searchResults.length >= 0) && (
              <div className="mt-3 rounded-2xl border border-white/10 bg-[#10182A]/95 backdrop-blur-xl p-3 shadow-2xl animate-fade-in">
                {searchResults.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Matching Curriculum Topics
                    </p>
                    {searchResults.map((topic) => (
                      <div
                        key={topic.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl p-2.5 hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm text-[#F1F5FF] truncate">
                              {topic.title}
                            </span>
                            <span className="rounded-md bg-[#648CFF]/15 px-2 py-0.5 text-[11px] font-medium text-[#648CFF]">
                              {topic.subject}
                            </span>
                          </div>
                          <p className="text-xs text-[#94A3B8] truncate mt-0.5">
                            {topic.summary}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => navigate(`/beginner?topicId=${topic.id}`)}
                            className="rounded-lg bg-[#648CFF]/15 px-2.5 py-1.5 text-xs font-medium text-[#648CFF] hover:bg-[#648CFF]/25 transition-colors"
                          >
                            Learn
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/practice?topicId=${topic.id}`)}
                            className="rounded-lg bg-[#9B87FF]/15 px-2.5 py-1.5 text-xs font-medium text-[#9B87FF] hover:bg-[#9B87FF]/25 transition-colors"
                          >
                            Practise
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/test?topicId=${topic.id}`)}
                            className="rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[#F1F5FF] hover:bg-white/10 transition-colors"
                          >
                            Quiz
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2">
                    <div>
                      <p className="text-sm font-medium text-[#F1F5FF]">
                        No preset topic matched "{searchQuery}"
                      </p>
                      <p className="text-xs text-[#94A3B8]">
                        Launch Beginner Mode to explore a structured study outline for this custom topic.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/beginner?topic=${encodeURIComponent(searchQuery.trim())}`)
                      }
                      className="btn-primary py-2 px-4 text-xs shrink-0"
                    >
                      Learn "{searchQuery.trim()}"
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Three Main Feature Cards */}
      <section aria-label="Learning Modes">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F1F5FF]">
            Choose Your Learning Mode
          </h2>
          <span className="text-xs text-[#94A3B8]">Three tailored study workflows</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="group relative overflow-hidden midnight-card-hover p-6 flex flex-col justify-between"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${card.accentFrom} ${card.accentTo} opacity-60 transition-opacity group-hover:opacity-100`}
                />
                <div className="relative z-10">
                  <div
                    className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${card.iconBg} ${card.iconColor} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#F1F5FF]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="relative z-10 mt-6 pt-4 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => navigate(card.path)}
                    className="btn-primary w-full justify-between"
                  >
                    <span>{card.buttonLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Analytics Row: Progress Overview + Daily Learning Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Learning Progress Overview */}
        <div className="lg:col-span-7 midnight-card p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                Learning Progress Overview
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Live progress across lessons, practice, and assessments
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#648CFF]/15 border border-[#648CFF]/30 px-3 py-1 text-xs font-semibold text-[#648CFF] tabular-nums">
              <TrendingUp className="h-3.5 w-3.5" />
              {overallProgress}% Overall
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">Curriculum Mastery</span>
              <span className="font-semibold text-[#F1F5FF] tabular-nums">{overallProgress}%</span>
            </div>
            <ProgressBar value={overallProgress} height="h-2.5" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#080D1A]/70 border border-white/[0.06] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                <span>Attempted</span>
              </div>
              <p className="mt-1.5 font-display text-xl font-bold text-[#F1F5FF] tabular-nums">
                {stats.questionsAttempted}
              </p>
            </div>

            <div className="rounded-xl bg-[#080D1A]/70 border border-white/[0.06] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <Target className="h-3.5 w-3.5 text-[#648CFF]" />
                <span>Accuracy</span>
              </div>
              <p className="mt-1.5 font-display text-xl font-bold text-[#F1F5FF] tabular-nums">
                {accuracyRate}%
              </p>
            </div>

            <div className="rounded-xl bg-[#080D1A]/70 border border-white/[0.06] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <ClipboardCheck className="h-3.5 w-3.5 text-[#9B87FF]" />
                <span>Tests Done</span>
              </div>
              <p className="mt-1.5 font-display text-xl font-bold text-[#F1F5FF] tabular-nums">
                {stats.testsCompleted}
              </p>
            </div>

            <div className="rounded-xl bg-[#080D1A]/70 border border-white/[0.06] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                <span>Topics</span>
              </div>
              <p className="mt-1.5 font-display text-xl font-bold text-[#F1F5FF] tabular-nums">
                {stats.lessonsExplored}
              </p>
            </div>
          </div>
        </div>

        {/* Daily Learning Activity */}
        <div className="lg:col-span-5 midnight-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                Daily Learning Activity
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {weeklyMinutes} mins active study this week
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
              <Clock className="h-3.5 w-3.5 text-[#9B87FF]" />
              <span>Goal: {preferences.dailyGoalMinutes}m/d</span>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-2 sm:gap-3 h-40 pt-4">
            {dailyActivity.map((day, index) => {
              const heightPct = Math.max(10, Math.round((day.minutes / maxMinutes) * 100));
              const isToday = index === dailyActivity.length - 1;
              return (
                <div
                  key={day.day}
                  className="group flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-medium text-[#94A3B8] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {day.minutes}m
                  </span>
                  <div className="relative w-full max-w-[34px] flex-1 flex items-end rounded-lg bg-[#080D1A]/70 p-1 border border-white/[0.04]">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-md transition-all duration-500 ${
                        isToday
                          ? 'bg-gradient-to-t from-[#648CFF] to-[#9B87FF] shadow-[0_0_14px_rgba(100,140,255,0.55)]'
                          : 'bg-[#648CFF]/40 group-hover:bg-[#648CFF]/75'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isToday ? 'text-[#F1F5FF]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Row: Recently Studied Topics + Motivational Message */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recently Studied Topics */}
        <div className="lg:col-span-8 midnight-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
                Recently Studied Topics
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Pick up right where you left off
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/beginner')}
              className="btn-ghost text-xs"
            >
              Browse All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentTopics.slice(0, 4).map((item) => (
              <div
                key={`${item.id}-${item.mode}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#080D1A]/65 border border-white/[0.06] p-4 hover:border-[#648CFF]/35 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-sm text-[#F1F5FF] truncate">
                      {item.title}
                    </h3>
                    <span className="rounded-md bg-[#648CFF]/15 px-2 py-0.5 text-[11px] font-medium text-[#648CFF]">
                      {item.subject}
                    </span>
                    <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-[#94A3B8]">
                      {item.mode}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <ProgressBar value={item.progress} height="h-1.5" className="max-w-xs" />
                    <span className="text-xs text-[#94A3B8] tabular-nums shrink-0">
                      {item.progress}% • {item.lastStudied}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleResumeTopic(item)}
                  className="btn-secondary py-2 px-3.5 text-xs shrink-0"
                >
                  Resume
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Motivational Message */}
        <div className="lg:col-span-4 relative overflow-hidden midnight-card p-6 flex flex-col justify-between border border-[#9B87FF]/25">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-12 h-44 w-44 rounded-full bg-[#9B87FF]/15 blur-2xl"
          />
          <div className="relative z-10">
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9B87FF]/15 border border-[#9B87FF]/30 px-3 py-1 text-xs font-semibold text-[#9B87FF]">
                <Sparkles className="h-3.5 w-3.5" />
                Daily Inspiration
              </span>
              <button
                type="button"
                onClick={() => setQuoteIdx((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length)}
                aria-label="Next motivational message"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5FF] transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
            <blockquote className="text-sm sm:text-base text-[#F1F5FF]/95 leading-relaxed font-medium">
              "{MOTIVATIONAL_QUOTES[quoteIdx]}"
            </blockquote>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Ready for today’s goal?</span>
            <button
              type="button"
              onClick={() => navigate('/practice')}
              className="font-semibold text-[#648CFF] hover:text-[#9B87FF] transition-colors"
            >
              Quick Practice →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
