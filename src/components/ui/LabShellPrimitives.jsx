import React from 'react';

/**
 * Shared OLED Zen Laboratory Shell Primitives (Phase 18).
 * Enforces consistent h-11 docked lab bars, 1px rgba(255,255,255,0.08) hairlines,
 * and zero floating-corner collisions across all 6 starship decks.
 */
export const LabTopHeader = ({
  ariaLabel,
  deckCode,
  title,
  accentClass = 'text-cyan-300',
  left,
  center,
  right,
  className = '',
}) => (
  <div
    aria-label={ariaLabel}
    className={`h-11 shrink-0 w-full bg-[#040811]/95 border-b border-white/[0.08] px-3 flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar z-20 ${className}`}
  >
    <div className="flex items-center gap-2 min-w-0 shrink-0">
      {(deckCode || title) && (
        <div className="flex items-center gap-1.5 shrink-0">
          {deckCode && (
            <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${accentClass}`}>
              {deckCode}
            </span>
          )}
          {title && (
            <span className="hidden xl:inline font-mono text-[10px] font-bold uppercase tracking-wider text-slate-300">
              • {title}
            </span>
          )}
        </div>
      )}
      {left}
    </div>

    {center && (
      <div className="flex items-center justify-center gap-1.5 min-w-0 shrink-0">
        {center}
      </div>
    )}

    <div className="flex items-center gap-1.5 shrink-0">
      {right}
    </div>
  </div>
);

export const LabDrawerToggle = ({
  isOpen,
  onClick,
  ariaLabel,
  side = 'left',
  accentClass = 'border-cyan-400/40 text-cyan-300',
  className = '',
}) => {
  const arrow =
    side === 'left' ? (isOpen ? '◀' : '▶') : isOpen ? '▶' : '◀';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-label={ariaLabel}
      className={`px-2 py-1 rounded-lg bg-[#080f1d] hover:bg-[#0d1629] border font-mono text-[10px] font-bold transition-colors cursor-pointer ${accentClass} ${className}`}
    >
      {arrow}
    </button>
  );
};
