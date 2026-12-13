import { X } from 'lucide-react';

interface InstructionsModalProps {
  open: boolean;
  onClose: () => void;
}

const KEY_ROWS = [
  { key: 'A / D', action: 'Move left & right' },
  { key: 'W', action: 'Jump over wild swings' },
  { key: 'S', action: 'Block incoming punches' },
  { key: 'J', action: 'Quick punch (fast combo starter)' },
  { key: 'K', action: 'Heavy punch (big knockback + screen shake)' },
  { key: 'L', action: 'Pink Thunder (rapid 4-hit flurry)' },
  { key: 'E', action: "Queen's Wrath (pink lightning uppercut)" },
  { key: 'SPACE', action: 'Final Boss Energy (instant knockout finisher)' },
];

export function InstructionsModal({ open, onClose }: InstructionsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructions-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#130b29] border border-pink-500/45 shadow-[0_0_40px_rgba(236,72,153,0.25)] p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-purple-400/20">
          <h2 id="instructions-title" className="font-display text-2xl font-extrabold text-white">
            How to Fight
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-purple-900/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {KEY_ROWS.map((row) => (
            <div
              key={row.key}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-[#1b1138] border border-purple-400/20"
            >
              <kbd className="px-2.5 py-1 rounded bg-pink-600/25 border border-pink-400/50 font-mono-tabular text-xs font-bold text-pink-200 whitespace-nowrap shrink-0">
                {row.key}
              </kbd>
              <span className="text-xs sm:text-sm text-slate-200 leading-snug">
                {row.action}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3.5 rounded-xl bg-[#1b1138] border border-sky-400/25 text-xs sm:text-sm text-slate-200 space-y-1">
          <p>
            <strong className="text-pink-300">Pink Thunder [L]:</strong> Rapid multi-punch flurry that overwhelms shaky guards.
          </p>
          <p>
            <strong className="text-purple-300">Queen&apos;s Wrath [E]:</strong> High-voltage lightning strike with massive knockback.
          </p>
          <p>
            <strong className="text-amber-300">Final Boss Energy [SPACE]:</strong> Fills as you land hits (or unlocks automatically below 45% opponent HP) for a knockout celebration!
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
