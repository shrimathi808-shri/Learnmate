import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, GraduationCap, Flame, Sun, Moon } from 'lucide-react';
import Sidebar from './Sidebar';
import { useLearning } from '../context/LearningContext';

export default function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { preferences, stats, toggleThemeMode } = useLearning();
  const isLight = preferences.themeMode === 'light';

  return (
    <div className="relative min-h-screen bg-[#080D1A] text-[#F1F5FF] flex">
      {/* Subtle Ambient Midnight Glow Orbs */}
      {preferences.ambientGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div className="absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-[#648CFF]/[0.09] blur-[120px] animate-pulse-soft" />
          <div className="absolute bottom-0 right-1/6 h-[380px] w-[380px] rounded-full bg-[#9B87FF]/[0.08] blur-[130px]" />
        </div>
      )}

      {/* Sidebar */}
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Column */}
      <div className="relative z-10 flex min-h-screen flex-1 flex-col lg:pl-72">
        {/* Mobile / Tablet Sticky Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.07] bg-[#10182A]/85 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#151F33] text-[#F1F5FF] hover:border-[#648CFF]/50 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <NavLink to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#648CFF] to-[#9B87FF]">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-base font-bold text-[#F1F5FF]">
                LearnMate
              </span>
            </NavLink>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleThemeMode}
              aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#151F33]/90 text-[#94A3B8] hover:text-[#F1F5FF]"
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#151F33]/90 px-3 py-1.5 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span className="tabular-nums">{stats.streakDays}d</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main
          className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 ${
            preferences.compactMode ? 'py-5 lg:py-7' : 'py-7 lg:py-10'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
