import React from 'react';
import { Loader2, AlertCircle, Sparkles, RefreshCw } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

export function EngineStatusPill({ label }) {
  const { backendOnline, llmStatus } = useLearning();

  let displayLabel = label;
  let dotClass = 'bg-amber-400';

  if (!displayLabel) {
    if (!backendOnline) {
      displayLabel = 'Backend Offline • Start FastAPI';
      dotClass = 'bg-[#F87171]';
    } else if (llmStatus?.configured) {
      displayLabel = `Gemini AI Connected (${llmStatus.model || 'gemini-2.5-flash'})`;
      dotClass = 'bg-[#34D399]';
    } else {
      displayLabel = 'Gemini Key Missing (.env)';
      dotClass = 'bg-amber-400';
    }
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[#648CFF]/25 bg-[#648CFF]/10 px-3 py-1 text-xs font-medium text-[#94A3B8]">
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      <Sparkles className="h-3.5 w-3.5 text-[#648CFF]" />
      <span>{displayLabel}</span>
    </span>
  );
}

export function ProgressBar({ value = 0, height = 'h-2', className = '' }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[#080D1A]/80 border border-white/[0.06] ${height} ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(100,140,255,0.55)]"
        style={{
          width: `${clamped}%`,
          background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
        }}
      />
    </div>
  );
}

export function LoadingState({ message = 'Preparing your learning workspace...' }) {
  return (
    <div className="midnight-card p-8 sm:p-10 flex flex-col items-center justify-center text-center animate-fade-in">
      <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#648CFF]/15 border border-[#648CFF]/30">
        <Loader2 className="h-7 w-7 text-[#648CFF] animate-spin" />
      </div>
      <p className="font-display text-base font-semibold text-[#F1F5FF]">{message}</p>
      <p className="mt-1.5 text-sm text-[#94A3B8]">
        Structuring interactive study content...
      </p>
      <div className="mt-6 w-full max-w-md space-y-2.5">
        <div className="h-3 w-full rounded-full bg-white/[0.06] animate-pulse" />
        <div className="h-3 w-4/5 mx-auto rounded-full bg-white/[0.05] animate-pulse" />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="midnight-card p-8 sm:p-10 flex flex-col items-center justify-center text-center animate-fade-in">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#9B87FF]/15 border border-[#9B87FF]/30 text-[#9B87FF]">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-[#F1F5FF]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8] leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-primary mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#F87171]/35 bg-[#F87171]/10 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-[#F87171] mt-0.5" />
        <div>
          <h4 className="font-display text-sm font-semibold text-[#F1F5FF]">
            Unable to Complete Request
          </h4>
          <p className="mt-1 text-sm text-[#F1F5FF]/80">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl border border-[#F87171]/40 bg-[#F87171]/15 px-4 py-2 text-xs font-semibold text-[#F1F5FF] hover:bg-[#F87171]/25 transition-colors shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
      )}
    </div>
  );
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  onConfirm,
  onCancel,
  children,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040711]/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="midnight-card w-full max-w-md p-6 border border-white/15 shadow-2xl animate-slide-up">
        <h3 className="font-display text-lg font-bold text-[#F1F5FF]">{title}</h3>
        {description && (
          <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">{description}</p>
        )}
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn-secondary">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={
              variant === 'danger'
                ? 'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-colors'
                : 'btn-primary'
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
