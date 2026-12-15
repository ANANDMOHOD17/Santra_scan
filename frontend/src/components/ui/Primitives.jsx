import React from 'react';

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`paper-card p-5 sm:p-6 transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'bg-leaf hover:bg-leaf-forest text-white shadow-paper',
    secondary: 'bg-orange hover:bg-orange-deep text-white shadow-paper',
    outline: 'bg-surface hover:bg-chalk text-ink border border-ink/20',
    ghost: 'bg-transparent hover:bg-chalk text-ink',
  };

  return (
    <button
      type={type}
      className={`min-h-[48px] px-5 py-3 rounded-2xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-chalk text-ink border-ink/15',
    good: 'bg-verdict-goodBg text-verdict-good border-verdict-good/30',
    warn: 'bg-verdict-checkBg text-verdict-check border-verdict-check/30',
    danger: 'bg-verdict-rejectBg text-verdict-reject border-verdict-reject/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse bg-chalk rounded-xl ${className}`} aria-hidden="true" />;
}
