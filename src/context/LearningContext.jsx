import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchHealth,
  fetchProfile,
  fetchProgress,
  markTopicCompleted as apiMarkTopicCompleted,
  resetBackendProgress,
  saveProfile as apiSaveProfile,
} from '../services/apiClient';

const STORAGE_KEY = 'ai_tutor_midnight_state_v1';

const DEFAULT_STATE = {
  profile: {
    name: 'LearnMate Student',
    email: 'learner@learnmate.edu',
    track: 'Computer Science & Engineering',
    level: 'Intermediate Explorer',
  },
  preferences: {
    themeMode: 'dark', // 'dark' | 'light'
    accentStyle: 'aurora', // 'electric' | 'violet' | 'aurora'
    ambientGlow: true,
    compactMode: false,
    autoHints: false,
    dailyGoalMinutes: 30,
    defaultDifficulty: 'Beginner',
    studyReminders: true,
    weeklyDigest: true,
    apiEndpoint: 'http://127.0.0.1:8000/api',
  },
  stats: {
    questionsAttempted: 0,
    questionsCorrect: 0,
    testsCompleted: 0,
    lessonsExplored: 0,
    streakDays: 0,
    xp: 0,
  },
  recentTopics: [],
  dailyActivity: [
    { day: 'Mon', minutes: 0, items: 0 },
    { day: 'Tue', minutes: 0, items: 0 },
    { day: 'Wed', minutes: 0, items: 0 },
    { day: 'Thu', minutes: 0, items: 0 },
    { day: 'Fri', minutes: 0, items: 0 },
    { day: 'Sat', minutes: 0, items: 0 },
    { day: 'Sun', minutes: 0, items: 0 },
  ],
  testHistory: [],
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      preferences: { ...DEFAULT_STATE.preferences, ...(parsed.preferences || {}) },
      stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const LearningContext = createContext(null);

export function LearningProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [backendOnline, setBackendOnline] = useState(false);
  const [llmStatus, setLlmStatus] = useState({
    configured: false,
    provider: 'gemini',
    model: 'gemini-3.5-flash-lite',
    message: 'Checking Gemini AI backend connection...',
  });
  const [progressData, setProgressData] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  // Apply accent & light/dark mode attributes on root document
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', state.preferences.accentStyle || 'aurora');
    const mode = state.preferences.themeMode === 'light' ? 'light' : 'dark';
    root.classList.remove('light', 'dark');
    root.classList.add(mode);
  }, [state.preferences.accentStyle, state.preferences.themeMode]);

  const applyProgressPayload = useCallback((prog) => {
    if (!prog || !prog.summary) return;
    setProgressData(prog);
    const s = prog.summary;
    const mappedTests = (prog.quiz_history || []).map((q) => ({
      id: `db-quiz-${q.score_id}`,
      title: q.quiz_topic,
      date: q.completed_at || 'Recently',
      score: q.score,
      total: q.max_score || q.total_questions,
      percentage: Math.round(q.percentage || 0),
      difficulty: q.difficulty || 'Beginner',
      performance_level: q.performance_level,
    }));

    setState((prev) => ({
      ...prev,
      stats: {
        questionsAttempted: s.total_questions_answered || 0,
        questionsCorrect: Math.round(
          ((s.overall_accuracy || 0) / 100) * (s.total_questions_answered || 0)
        ),
        testsCompleted: s.total_quizzes_taken || 0,
        lessonsExplored:
          (prog.studied_topics?.length || 0) + (prog.completed_topics?.length || 0),
        streakDays: s.streak_days || 0,
        xp: s.xp || 0,
      },
      recentTopics: prog.recent_topics || [],
      dailyActivity: prog.daily_activity?.length ? prog.daily_activity : prev.dailyActivity,
      testHistory: mappedTests,
    }));
  }, []);

  const refreshBackendData = useCallback(async () => {
    try {
      const [health, prof, prog] = await Promise.all([
        fetchHealth(),
        fetchProfile(),
        fetchProgress(),
      ]);
      setBackendOnline(true);
      if (health?.llm) {
        setLlmStatus(health.llm);
      }
      if (prof?.profile || prof?.preferences) {
        setState((prev) => ({
          ...prev,
          profile: { ...prev.profile, ...(prof.profile || {}) },
          preferences: {
            ...prev.preferences,
            ...(prof.preferences || {}),
            apiEndpoint: 'http://127.0.0.1:8000/api',
          },
        }));
      }
      applyProgressPayload(prog);
    } catch {
      setBackendOnline(false);
      setLlmStatus({
        configured: false,
        provider: 'gemini',
        model: 'gemini-3.5-flash-lite',
        message: 'Backend server offline (start FastAPI on port 8000)',
      });
    }
  }, [applyProgressPayload]);

  const refreshProgress = useCallback(async () => {
    try {
      const prog = await fetchProgress();
      setBackendOnline(true);
      applyProgressPayload(prog);
      return prog;
    } catch {
      return null;
    }
  }, [applyProgressPayload]);

  useEffect(() => {
    refreshBackendData();
  }, [refreshBackendData]);

  const updateProfile = async (updates) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
    try {
      const saved = await apiSaveProfile({ profile: updates });
      if (saved?.profile) {
        setState((prev) => ({ ...prev, profile: { ...prev.profile, ...saved.profile } }));
      }
    } catch {
      // Keep local state if backend temporarily unreachable
    }
  };

  const updatePreferences = async (updates) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...updates },
    }));
    try {
      await apiSaveProfile({ preferences: updates });
    } catch {
      // Ignore offline save failure gracefully
    }
  };

  const toggleThemeMode = () => {
    const nextMode = state.preferences.themeMode === 'light' ? 'dark' : 'light';
    updatePreferences({ themeMode: nextMode });
  };

  const completeTopic = async (topic) => {
    const res = await apiMarkTopicCompleted(topic);
    await refreshProgress();
    return res;
  };

  const touchTodayActivity = (addMinutes = 5, addItems = 1) => {
    setState((prev) => {
      const updatedDays = [...prev.dailyActivity];
      const lastIdx = updatedDays.length - 1;
      if (lastIdx >= 0) {
        updatedDays[lastIdx] = {
          ...updatedDays[lastIdx],
          minutes: updatedDays[lastIdx].minutes + addMinutes,
          items: updatedDays[lastIdx].items + addItems,
        };
      }
      return { ...prev, dailyActivity: updatedDays };
    });
  };

  const recordTopicStudied = ({ id, title, subject, mode, progress = 75 }) => {
    setState((prev) => {
      const existing = prev.recentTopics.find((t) => t.id === id || t.title === title);
      const nextProgress = existing ? Math.max(existing.progress, progress) : progress;
      const filtered = prev.recentTopics.filter((t) => t.id !== id && t.title !== title);
      const updatedRecent = [
        {
          id: id || title.toLowerCase().replace(/\s+/g, '-'),
          title,
          subject: subject || 'General Study',
          mode,
          progress: Math.min(100, nextProgress),
          lastStudied: 'Just now',
        },
        ...filtered,
      ].slice(0, 6);

      return {
        ...prev,
        recentTopics: updatedRecent,
        stats: {
          ...prev.stats,
          lessonsExplored: prev.stats.lessonsExplored + (existing ? 0 : 1),
          xp: prev.stats.xp + 25,
        },
      };
    });
    refreshProgress();
  };

  const recordPracticeAnswer = (isCorrect, topicInfo) => {
    setState((prev) => {
      let updatedRecent = prev.recentTopics;
      if (topicInfo?.title) {
        const existing = prev.recentTopics.find(
          (t) => t.id === topicInfo.id || t.title === topicInfo.title
        );
        const filtered = prev.recentTopics.filter(
          (t) => t.id !== topicInfo.id && t.title !== topicInfo.title
        );
        updatedRecent = [
          {
            id: topicInfo.id || topicInfo.title,
            title: topicInfo.title,
            subject: topicInfo.subject || 'General Study',
            mode: 'Practice Mode',
            progress: Math.min(100, (existing?.progress || 40) + (isCorrect ? 10 : 4)),
            lastStudied: 'Just now',
          },
          ...filtered,
        ].slice(0, 6);
      }

      return {
        ...prev,
        recentTopics: updatedRecent,
        stats: {
          ...prev.stats,
          questionsAttempted: prev.stats.questionsAttempted + 1,
          questionsCorrect: prev.stats.questionsCorrect + (isCorrect ? 1 : 0),
          xp: prev.stats.xp + (isCorrect ? 15 : 5),
        },
      };
    });
  };

  const recordTestCompletion = ({ title, score, total, percentage, difficulty }) => {
    setState((prev) => {
      const newEntry = {
        id: `test-${Date.now()}`,
        title,
        date: 'Just now',
        score,
        total,
        percentage,
        difficulty,
      };
      return {
        ...prev,
        testHistory: [newEntry, ...prev.testHistory].slice(0, 10),
        stats: {
          ...prev.stats,
          testsCompleted: prev.stats.testsCompleted + 1,
          questionsAttempted: prev.stats.questionsAttempted + total,
          questionsCorrect: prev.stats.questionsCorrect + score,
          xp: prev.stats.xp + score * 20 + 30,
        },
      };
    });
    refreshProgress();
  };

  const resetProgress = async () => {
    try {
      await resetBackendProgress();
      await refreshProgress();
    } catch {
      // ignore if offline
    }
    setState(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const accuracyRate = progressData?.summary
    ? Math.round(progressData.summary.overall_accuracy || 0)
    : state.stats.questionsAttempted > 0
    ? Math.round((state.stats.questionsCorrect / state.stats.questionsAttempted) * 100)
    : 0;

  const overallProgress = progressData?.summary
    ? Math.min(100, Math.round(progressData.summary.completion_rate || 0))
    : Math.min(
        100,
        Math.round(
          state.stats.lessonsExplored * 4 +
            state.stats.testsCompleted * 6 +
            Math.min(30, state.stats.questionsCorrect * 0.6) +
            accuracyRate * 0.2
        )
      );

  return (
    <LearningContext.Provider
      value={{
        ...state,
        backendOnline,
        llmStatus,
        progressData,
        accuracyRate,
        overallProgress,
        refreshBackendData,
        refreshProgress,
        completeTopic,
        toggleThemeMode,
        updateProfile,
        updatePreferences,
        touchTodayActivity,
        recordTopicStudied,
        recordPracticeAnswer,
        recordTestCompletion,
        resetProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside a LearningProvider');
  }
  return ctx;
}
