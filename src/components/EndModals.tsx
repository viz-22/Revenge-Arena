import { Crown, RotateCcw, Users, Home, Play } from 'lucide-react';
import { OPPONENTS } from '../game/constants';
import type { MatchStats, OpponentId } from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function PauseModal({ onResume, onRestart, onMainMenu }: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-heading"
    >
      <div className="w-full max-w-sm rounded-2xl bg-[#140b2c] border border-pink-500/45 p-6 text-center shadow-[0_0_36px_rgba(236,72,153,0.3)]">
        <h2 id="pause-heading" className="font-display text-3xl font-extrabold text-white">
          Match Paused
        </h2>
        <p className="mt-1 text-sm text-purple-200/80">Take a breather, champ.</p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Resume Fight</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#201342] hover:bg-[#2a1a54] border border-purple-400/35 text-white font-semibold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Fight</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#181030] hover:bg-[#221742] border border-purple-400/20 text-slate-200 font-semibold text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  stats: MatchStats;
  victories: number;
  onPlayAgain: () => void;
  onChooseOpponent: () => void;
  onMainMenu: () => void;
}

export function GameOverModal({
  stats,
  victories,
  onPlayAgain,
  onChooseOpponent,
  onMainMenu,
}: GameOverModalProps) {
  const won = stats.winner === 'rajani';
  const opponentName = OPPONENTS[stats.opponentId as OpponentId].name;

  return (
    <div
      className="fixed inset-0 z-30 flex items-end sm:items-center justify-center sm:justify-start p-4 sm:p-10 pointer-events-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-heading"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#140b2c]/95 border border-pink-500/60 p-6 shadow-[0_0_48px_rgba(236,72,153,0.4)] pointer-events-auto">
        <div className="flex items-center gap-2.5 text-amber-300 text-xs font-mono-tabular uppercase tracking-wider mb-1">
          <Crown className="w-4 h-4" aria-hidden="true" />
          <span>{won ? `Knockout vs ${opponentName}` : `Round Complete vs ${opponentName}`}</span>
        </div>

        <h2
          id="gameover-heading"
          className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight"
        >
          {won ? 'THE QUEEN HAS WON! 👑' : 'CLOSE CALL!'}
        </h2>

        <p className="mt-2 text-base font-medium text-pink-200">
          {won ? stats.victoryMessage : 'Shake it off and step right back into the ring.'}
        </p>

        {/* Stat tiles */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded-xl bg-[#1f1240] border border-purple-400/25 text-center">
            <div className="text-[11px] text-purple-200/80 uppercase">Time</div>
            <div className="font-mono-tabular text-lg font-bold text-white">
              {stats.elapsedSeconds}s
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#1f1240] border border-purple-400/25 text-center">
            <div className="text-[11px] text-purple-200/80 uppercase">Max Combo</div>
            <div className="font-mono-tabular text-lg font-bold text-pink-300">
              {stats.maxCombo}x
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#1f1240] border border-purple-400/25 text-center">
            <div className="text-[11px] text-purple-200/80 uppercase">Victories</div>
            <div className="font-mono-tabular text-lg font-bold text-amber-300">
              {victories}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-display text-base font-extrabold tracking-wide shadow-[0_0_20px_rgba(236,72,153,0.45)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onChooseOpponent}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#221445] hover:bg-[#2d1b59] border border-purple-400/35 text-white font-semibold text-sm cursor-pointer"
          >
            <Users className="w-4 h-4 text-sky-300" />
            <span>Choose Another Opponent</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#181030] hover:bg-[#221742] border border-purple-400/20 text-slate-200 font-semibold text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
