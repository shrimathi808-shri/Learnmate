import React, { useState } from 'react';
import {
  User,
  Settings,
  Palette,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Target,
  TrendingUp,
  RotateCcw,
  Save,
  Cpu,
  Bell,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import {
  ConfirmModal,
  EngineStatusPill,
  ProgressBar,
} from '../components/common/UIPrimitives';

const ACCENT_PRESETS = [
  { id: 'aurora', name: 'Midnight Aurora', colors: ['#648CFF', '#9B87FF'] },
  { id: 'electric', name: 'Electric Blue', colors: ['#648CFF', '#38BDF8'] },
  { id: 'violet', name: 'Soft Violet', colors: ['#9B87FF', '#C084FC'] },
];

export default function ProfilePage() {
  const {
    profile,
    preferences,
    stats,
    accuracyRate,
    overallProgress,
    testHistory,
    backendOnline,
    llmStatus,
    updateProfile,
    updatePreferences,
    resetProgress,
  } = useLearning();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [track, setTrack] = useState(profile.track);
  const [apiEndpoint, setApiEndpoint] = useState(preferences.apiEndpoint || '');
  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  const initials = (name || 'L')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Display name cannot be empty.');
      return;
    }
    if (!email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError('');
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      track: track.trim() || 'General Self-Paced Study',
    });
    updatePreferences({ apiEndpoint: apiEndpoint.trim() });
    setSavedNotice('Profile and account settings saved.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleConfirmReset = () => {
    resetProgress();
    setName('Learner');
    setEmail('learner@aitutor.edu');
    setTrack('Computer Science & AI Foundations');
    setApiEndpoint('');
    setShowResetModal(false);
    setSavedNotice('Demo progress and settings restored to defaults.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#648CFF]/15 border border-[#648CFF]/30 text-[#648CFF]">
              <Settings className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
              Profile & Settings
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Track your learning milestones, customize your Midnight workspace, and manage preferences.
          </p>
        </div>
        <EngineStatusPill />
      </div>

      {savedNotice && (
        <div className="rounded-xl border border-[#34D399]/40 bg-[#34D399]/10 px-4 py-3 flex items-center gap-2.5 text-sm text-[#34D399] animate-fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Top Row: Student Profile Overview + Learning Statistics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Student Profile Summary */}
        <div className="lg:col-span-5 midnight-card p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#648CFF] to-[#9B87FF] text-xl font-bold text-white shadow-glow-blue">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#F1F5FF] truncate">
                {profile.name}
              </h2>
              <p className="text-xs text-[#94A3B8] truncate">{profile.email}</p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#9B87FF]/15 border border-[#9B87FF]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#9B87FF]">
                <Award className="h-3 w-3" />
                {profile.level} • {stats.xp} XP
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/[0.08]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">Overall Learning Progress</span>
              <span className="font-bold text-[#F1F5FF] tabular-nums">
                {overallProgress}%
              </span>
            </div>
            <ProgressBar value={overallProgress} height="h-2.5" />
            <p className="text-xs text-[#94A3B8]">
              Study Track: <strong className="text-[#F1F5FF]">{profile.track}</strong>
            </p>
          </div>
        </div>

        {/* Learning Statistics */}
        <div className="lg:col-span-7 midnight-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
              Learning Statistics
            </h2>
            <span className="text-xs text-[#94A3B8]">Synced across all modes</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="rounded-xl bg-[#080D1A]/75 border border-white/[0.07] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <Target className="h-4 w-4 text-[#648CFF]" />
                <span>Questions</span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
                {stats.questionsAttempted}
              </p>
              <span className="text-[11px] text-[#94A3B8]">Attempted</span>
            </div>

            <div className="rounded-xl bg-[#080D1A]/75 border border-white/[0.07] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                <span>Accuracy</span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#34D399] tabular-nums">
                {accuracyRate}%
              </p>
              <span className="text-[11px] text-[#94A3B8]">
                {stats.questionsCorrect} correct
              </span>
            </div>

            <div className="rounded-xl bg-[#080D1A]/75 border border-white/[0.07] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <ClipboardCheck className="h-4 w-4 text-[#9B87FF]" />
                <span>Tests Done</span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
                {stats.testsCompleted}
              </p>
              <span className="text-[11px] text-[#94A3B8]">Completed</span>
            </div>

            <div className="rounded-xl bg-[#080D1A]/75 border border-white/[0.07] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <TrendingUp className="h-4 w-4 text-sky-400" />
                <span>Progress</span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#F1F5FF] tabular-nums">
                {overallProgress}%
              </p>
              <span className="text-[11px] text-[#94A3B8]">
                {stats.lessonsExplored} topics
              </span>
            </div>
          </div>

          {/* Recent Test History */}
          <div className="pt-2 border-t border-white/[0.07]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-3">
              Recent Test History
            </p>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {testHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#080D1A]/65 border border-white/[0.05] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#F1F5FF] truncate">{item.title}</p>
                    <p className="text-[11px] text-[#94A3B8]">
                      {item.difficulty} • {item.date}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#648CFF]/15 border border-[#648CFF]/30 px-2.5 py-1 font-bold text-[#648CFF] tabular-nums shrink-0">
                    {item.score}/{item.total} ({item.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Account Settings Form + Theme Preferences */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Account Settings */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 midnight-card p-6 space-y-5"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <User className="h-5 w-5 text-[#648CFF]" />
            <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
              Account Settings
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-[#94A3B8] mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="midnight-input"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-[#94A3B8] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="midnight-input"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-track"
              className="block text-xs font-semibold text-[#94A3B8] mb-1.5"
            >
              Learning Focus / Track
            </label>
            <input
              id="profile-track"
              type="text"
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              className="midnight-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="daily-goal"
                className="block text-xs font-semibold text-[#94A3B8] mb-1.5"
              >
                Daily Study Goal
              </label>
              <select
                id="daily-goal"
                value={preferences.dailyGoalMinutes}
                onChange={(e) =>
                  updatePreferences({ dailyGoalMinutes: Number(e.target.value) })
                }
                className="midnight-input"
              >
                <option value={15}>15 minutes / day</option>
                <option value={30}>30 minutes / day</option>
                <option value={45}>45 minutes / day</option>
                <option value={60}>60 minutes / day</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="default-difficulty"
                className="block text-xs font-semibold text-[#94A3B8] mb-1.5"
              >
                Default Question Difficulty
              </label>
              <select
                id="default-difficulty"
                value={preferences.defaultDifficulty}
                onChange={(e) =>
                  updatePreferences({ defaultDifficulty: e.target.value })
                }
                className="midnight-input"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* FastAPI + Gemini Backend Status */}
          <div className="rounded-xl bg-[#080D1A]/75 border border-white/[0.08] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F1F5FF]">
                <Cpu className="h-4 w-4 text-[#648CFF]" />
                <span>FastAPI + Gemini LLM Engine</span>
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  !backendOnline
                    ? 'text-[#F87171]'
                    : llmStatus?.configured
                    ? 'text-[#34D399]'
                    : 'text-amber-300'
                }`}
              >
                {!backendOnline
                  ? 'Backend Offline'
                  : llmStatus?.configured
                  ? 'Gemini Connected'
                  : 'API Key Needed (.env)'}
              </span>
            </div>
            <input
              type="url"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              placeholder="http://127.0.0.1:8000/api"
              className="midnight-input text-xs py-2.5"
              readOnly
            />
            <p className="text-[11px] text-[#94A3B8]">
              {llmStatus?.message || 'Configure GEMINI_API_KEY in your local .env file.'}
            </p>
          </div>

          {formError && <p className="text-xs text-[#F87171]">{formError}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 px-4 py-2.5 text-xs font-semibold text-[#F87171] hover:bg-[#F87171]/20 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Progress</span>
            </button>

            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>

        {/* Theme & Study Preferences */}
        <div className="lg:col-span-5 midnight-card p-6 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Palette className="h-5 w-5 text-[#9B87FF]" />
            <h2 className="font-display text-lg font-bold text-[#F1F5FF]">
              Theme & Study Preferences
            </h2>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Appearance Mode
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'dark', label: 'Midnight Dark' },
                { id: 'light', label: 'Daylight Light' },
              ].map((mode) => {
                const active = (preferences.themeMode || 'dark') === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updatePreferences({ themeMode: mode.id })}
                    className={`rounded-xl border py-2.5 px-3 text-xs font-semibold transition-all ${
                      active
                        ? 'border-[#648CFF] bg-[#648CFF]/15 text-[#F1F5FF]'
                        : 'border-white/10 bg-[#080D1A]/70 text-[#94A3B8] hover:border-white/25'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Midnight Accent Preset
            </p>
            <div className="space-y-2">
              {ACCENT_PRESETS.map((preset) => {
                const active = preferences.accentStyle === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updatePreferences({ accentStyle: preset.id })}
                    className={`w-full flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-[#648CFF] bg-[#648CFF]/12'
                        : 'border-white/10 bg-[#080D1A]/70 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{
                          background: `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1]})`,
                        }}
                      />
                      <span className="text-sm font-medium text-[#F1F5FF]">
                        {preset.name}
                      </span>
                    </div>
                    {active && (
                      <CheckCircle2 className="h-4 w-4 text-[#648CFF]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="space-y-3 pt-2 border-t border-white/[0.08]">
            {[
              {
                key: 'ambientGlow',
                label: 'Ambient Midnight Glow',
                desc: 'Soft glowing background gradients',
              },
              {
                key: 'compactMode',
                label: 'Compact Layout Spacing',
                desc: 'Tighter vertical padding on cards',
              },
              {
                key: 'autoHints',
                label: 'Auto-Reveal Hints in Practice',
                desc: 'Display question hints automatically',
              },
              {
                key: 'studyReminders',
                label: 'Daily Study Reminders',
                desc: 'Keep your streak motivation active',
                icon: Bell,
              },
            ].map((toggle) => {
              const enabled = Boolean(preferences[toggle.key]);
              return (
                <div
                  key={toggle.key}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#080D1A]/65 border border-white/[0.06] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#F1F5FF]">{toggle.label}</p>
                    <p className="text-[11px] text-[#94A3B8]">{toggle.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => updatePreferences({ [toggle.key]: !enabled })}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ${
                      enabled
                        ? 'bg-[#648CFF] border-[#648CFF]'
                        : 'bg-[#151F33] border-white/15'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 mt-0.5 ${
                        enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ConfirmModal
        isOpen={showResetModal}
        title="Reset Learning Progress?"
        description="This will restore sample stats, recent topics, test history, and profile preferences back to their initial state."
        confirmLabel="Reset Progress"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
