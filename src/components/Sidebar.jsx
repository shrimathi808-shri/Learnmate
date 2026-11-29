import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Bot,
  BookOpen,
  Brain,
  ClipboardCheck,
  BarChart3,
  Settings,
  GraduationCap,
  Flame,
  Zap,
  X,
  Cpu,
  Sun,
  Moon,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/tutor', label: 'AI Tutor', icon: Bot },
  { to: '/quiz', label: 'Quiz Generator', icon: ClipboardCheck },
  { to: '/progress', label: 'Learning Progress', icon: BarChart3 },
  { to: '/beginner', label: 'Beginner Lessons', icon: BookOpen },
  { to: '/practice', label: 'Practice Drills', icon: Brain },
  { to: '/profile', label: 'Profile / Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const {
    profile,
    stats,
    overallProgress,
    preferences,
    toggleThemeMode,
    backendOnline,
    llmStatus,
  } = useLearning();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const initials = (profile.name || 'L')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const isLight = preferences.themeMode === 'light';

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-[#040711]/75 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Primary Navigation"
        className={`fixed top-0 left-0 z-50 flex h-screen w-72 flex-col justify-between bg-[#10182A]/88 backdrop-blur-2xl border-r border-white/[0.08] px-4 py-6 transition-transform duration-300 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl shadow-black/60' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto pr-1">
          {/* Brand Logo */}
          <div className="mb-6 flex items-center justify-between px-2">
            <NavLink
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 group focus:outline-none"
            >
              <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#648CFF] to-[#9B87FF] shadow-glow-blue transition-transform duration-300 group-hover:scale-105">
                <GraduationCap className="h-6 w-6 text-white" />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#10182A] ${
                    llmStatus?.configured ? 'bg-[#34D399]' : 'bg-amber-400'
                  }`}
                />
              </div>
              <div>
                <span className="block font-display text-lg font-bold tracking-tight text-[#F1F5FF]">
                  LearnMate
                </span>
                <span className="block text-[11px] font-medium text-[#94A3B8]">
                  Gemini AI Companion
                </span>
              </div>
            </NavLink>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleThemeMode}
                aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
                title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5FF] transition-colors"
              >
                {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5FF] lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#648CFF]/20 via-[#648CFF]/10 to-[#9B87FF]/10 text-[#F1F5FF] border border-[#648CFF]/30 shadow-[0_0_24px_-8px_rgba(100,140,255,0.45)]'
                        : 'text-[#94A3B8] border border-transparent hover:bg-white/[0.04] hover:text-[#F1F5FF]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-b from-[#648CFF] to-[#9B87FF] opacity-100'
                            : 'opacity-0'
                        }`}
                      />
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-200 ${
                          isActive
                            ? 'bg-[#648CFF]/20 text-[#648CFF]'
                            : 'bg-white/[0.03] text-[#94A3B8] group-hover:bg-white/[0.07] group-hover:text-[#F1F5FF]'
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="flex-1 truncate">{item.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#648CFF] shadow-[0_0_8px_#648CFF]" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status & Learner Snapshot */}
        <div className="space-y-3 pt-4 border-t border-white/[0.07]">
          <div className="rounded-2xl bg-[#151F33]/80 border border-white/[0.07] p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#648CFF]/30 to-[#9B87FF]/30 border border-[#648CFF]/40 text-xs font-bold text-[#F1F5FF]">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#F1F5FF]">
                  {profile.name}
                </p>
                <p className="truncate text-[11px] text-[#94A3B8]">
                  {overallProgress}% Overall Mastery
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 rounded-lg bg-[#080D1A]/70 px-2.5 py-1.5 border border-white/[0.05]">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-xs font-semibold text-[#F1F5FF] tabular-nums">
                  {stats.streakDays}d
                </span>
                <span className="text-[11px] text-[#94A3B8]">streak</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-[#080D1A]/70 px-2.5 py-1.5 border border-white/[0.05]">
                <Zap className="h-3.5 w-3.5 text-[#9B87FF]" />
                <span className="text-xs font-semibold text-[#F1F5FF] tabular-nums">
                  {stats.xp}
                </span>
                <span className="text-[11px] text-[#94A3B8]">XP</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-2 py-1 text-[11px] text-[#94A3B8]">
            <Cpu className="h-3.5 w-3.5 text-[#648CFF]" />
            <span className="truncate">
              {!backendOnline
                ? 'FastAPI Backend Offline'
                : llmStatus?.configured
                ? `Gemini Connected • ${llmStatus.model}`
                : 'Gemini Key Needed (.env)'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
