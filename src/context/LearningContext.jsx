import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'ai_tutor_midnight_state_v1';

const DEFAULT_STATE = {
  profile: {
    name: 'Learner',
    email: 'learner@aitutor.edu',
    track: 'Computer Science & AI Foundations',
    level: 'Intermediate Explorer',
  },
  preferences: {
    accentStyle: 'aurora', // 'electric' | 'violet' | 'aurora'
    ambientGlow: true,
    compactMode: false,
    autoHints: false,
    dailyGoalMinutes: 30,
    defaultDifficulty: 'Medium',
    studyReminders: true,
    weeklyDigest: true,
    apiEndpoint: '',
  },
  stats: {
    questionsAttempted: 24,
    questionsCorrect: 19,
    testsCompleted: 3,
    lessonsExplored: 5,
    streakDays: 5,
    xp: 480,
  },
  recentTopics: [
    {
      id: 'recursion',
      title: 'Recursion & Call Stacks',
      subject: 'Computer Science',
      mode: 'Beginner Mode',
      progress: 85,
      lastStudied: 'Today',
    },
    {
      id: 'neural-networks',
      title: 'Neural Networks Basics',
      subject: 'Data & AI',
      mode: 'Practice Mode',
      progress: 70,
      lastStudied: 'Yesterday',
    },
    {
      id: 'derivatives',
      title: 'Derivatives & Rates of Change',
      subject: 'Mathematics',
      mode: 'Test Mode',
      progress: 60,
      lastStudied: '2 days ago',
    },
  ],
  dailyActivity: [
    { day: 'Mon', minutes: 22, items: 4 },
    { day: 'Tue', minutes: 35, items: 7 },
    { day: 'Wed', minutes: 18, items: 3 },
    { day: 'Thu', minutes: 42, items: 9 },
    { day: 'Fri', minutes: 28, items: 6 },
    { day: 'Sat', minutes: 15, items: 3 },
    { day: 'Sun', minutes: 30, items: 6 },
  ],
  testHistory: [
    {
      id: 'sample-t1',
      title: 'Computer Science Assessment',
      date: '2 days ago',
      score: 4,
      total: 5,
      percentage: 80,
      difficulty: 'Medium',
    },
    {
      id: 'sample-t2',
      title: 'Neural Networks Basics',
      date: '4 days ago',
      score: 8,
      total: 10,
      percentage: 80,
      difficulty: 'Easy',
    },
  ],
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  // Apply accent preference attribute on root document
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-accent',
      state.preferences.accentStyle || 'aurora'
    );
  }, [state.preferences.accentStyle]);

  const updateProfile = (updates) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  };

  const updatePreferences = (updates) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...updates },
    }));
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

      const updatedDays = [...prev.dailyActivity];
      const lastIdx = updatedDays.length - 1;
      if (lastIdx >= 0) {
        updatedDays[lastIdx] = {
          ...updatedDays[lastIdx],
          minutes: updatedDays[lastIdx].minutes + 6,
          items: updatedDays[lastIdx].items + 1,
        };
      }

      return {
        ...prev,
        recentTopics: updatedRecent,
        dailyActivity: updatedDays,
        stats: {
          ...prev.stats,
          lessonsExplored: prev.stats.lessonsExplored + (existing ? 0 : 1),
          xp: prev.stats.xp + 25,
        },
      };
    });
  };

  const recordPracticeAnswer = (isCorrect, topicInfo) => {
    setState((prev) => {
      const updatedDays = [...prev.dailyActivity];
      const lastIdx = updatedDays.length - 1;
      if (lastIdx >= 0) {
        updatedDays[lastIdx] = {
          ...updatedDays[lastIdx],
          minutes: updatedDays[lastIdx].minutes + 2,
          items: updatedDays[lastIdx].items + 1,
        };
      }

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
        dailyActivity: updatedDays,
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
      const updatedDays = [...prev.dailyActivity];
      const lastIdx = updatedDays.length - 1;
      if (lastIdx >= 0) {
        updatedDays[lastIdx] = {
          ...updatedDays[lastIdx],
          minutes: updatedDays[lastIdx].minutes + Math.max(5, total * 2),
          items: updatedDays[lastIdx].items + total,
        };
      }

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
        dailyActivity: updatedDays,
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
  };

  const resetProgress = () => {
    setState(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const accuracyRate =
    state.stats.questionsAttempted > 0
      ? Math.round((state.stats.questionsCorrect / state.stats.questionsAttempted) * 100)
      : 0;

  const overallProgress = Math.min(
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
        accuracyRate,
        overallProgress,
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
