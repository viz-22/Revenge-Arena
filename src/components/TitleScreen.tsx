import { BookOpen, Volume2, VolumeX, Trophy } from 'lucide-react';
import { OPPONENTS } from '../game/constants';
import type { OpponentId } from '../game/types';
import { CartoonAvatar } from './CartoonAvatars';

interface TitleScreenProps {
  selectedOpponent: OpponentId;
  onSelectOpponent: (id: OpponentId) => void;
  onStartFight: () => void;
  onOpenInstructions: () => void;
  muted: boolean;
  onToggleMute: () => void;
  victories: number;
}

export function TitleScreen({
  selectedOpponent,
  onSelectOpponent,
  onStartFight,
  onOpenInstructions,
  muted,
  onToggleMute,
  victories,
}: TitleScreenProps) {
  const opponentIds: OpponentId[] = ['dk', 'sk'];

  return (
    <div className="fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-8 overflow-y-auto pointer-events-none">
      {/* Top utility strip */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 pointer-events-auto shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs sm:text-sm font-medium text-pink-200 whitespace-nowrap shrink-0">
          <Trophy className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          <span className="font-mono-tabular">Victories: {victories}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInstructions}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#160e2e]/95 border border-purple-400/35 text-xs sm:text-sm font-medium text-slate-100 hover:border-pink-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-pink-400"
          >
            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-400" aria-hidden="true" />
            <span>Instructions</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Sound OFF, click to turn on' : 'Sound ON, click to mute'}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#160e2e]/95 border border-purple-400/35 text-xs sm:text-sm font-medium text-slate-100 hover:border-sky-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" aria-hidden="true" />
            )}
            <span>{muted ? 'Sound OFF' : 'Sound ON'}</span>
          </button>
        </div>
      </div>

      {/* Main Left-Third Title + Opponent Selection Column */}
      <div className="my-auto py-3 max-w-2xl w-full pointer-events-auto">
        <div className="mb-4 sm:mb-5">
          {/* Custom Inline SVG Arcade Emblem + Heading */}
          <div className="flex items-center gap-3 mb-2">
            <svg viewBox="0 0 44 44" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" aria-hidden="true">
              <circle cx="22" cy="22" r="20" fill="#1a0d36" stroke="#ec4899" strokeWidth="2.5" />
              <ellipse cx="23" cy="22" rx="11" ry="9" fill="#ec4899" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="10" y="17" width="6" height="10" rx="2" fill="#ffffff" />
            </svg>
            <span className="text-[11px] sm:text-xs font-mono-tabular tracking-widest text-sky-300 uppercase">
              Championship Boxing · Play as Rajani
            </span>
          </div>

          <h1
            className="font-display text-3xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.02] drop-shadow-[0_4px_18px_rgba(236,72,153,0.45)]"
            style={{ textWrap: 'balance' }}
          >
            RAJANI&apos;S REVENGE ARENA
          </h1>

          <p className="mt-2 text-sm sm:text-lg text-pink-100/95 font-medium max-w-xl">
            &ldquo;Sometimes, the best response is a knockout victory.&rdquo;
          </p>
        </div>

        {/* Opponent Selection Cards */}
        <div className="mb-4 sm:mb-5">
          <p className="text-xs font-semibold tracking-wider uppercase text-purple-200/80 mb-2">
            Choose Your Opponent
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {opponentIds.map((id) => {
              const opp = OPPONENTS[id];
              const isSelected = selectedOpponent === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectOpponent(id)}
                  aria-pressed={isSelected}
                  className={`group text-left p-3 sm:p-4 rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-pink-400 ${
                    isSelected
                      ? 'bg-[#190d33]/96 border-pink-500 shadow-[0_0_24px_rgba(236,72,153,0.35)]'
                      : 'bg-[#110a24]/94 border-purple-400/25 hover:border-purple-300/60 hover:bg-[#181032]/96'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CartoonAvatar character={id} className="w-12 h-12 sm:w-16 sm:h-16 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-lg sm:text-xl font-extrabold text-white">
                          {opp.name}
                        </span>
                        <span className="text-xs font-mono-tabular text-sky-300">
                          {opp.maxHp} HP
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-pink-300 truncate">
                        {opp.tagline}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300 leading-snug line-clamp-2">
                        {opp.cardBlurb}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary CTA */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            data-start="true"
            onClick={onStartFight}
            className="px-7 py-3 sm:px-8 sm:py-3.5 rounded-xl bg-pink-600 hover:bg-pink-500 active:translate-y-0.5 text-white font-display text-lg sm:text-xl font-extrabold tracking-wide shadow-[0_0_28px_rgba(236,72,153,0.55)] border border-pink-300/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            START FIGHT
          </button>

          <div className="flex items-center gap-2.5 text-sm text-purple-200/90">
            <CartoonAvatar character="rajani" className="w-10 h-10 shrink-0" />
            <div>
              <div className="font-semibold text-white">Rajani · Player 1</div>
              <div className="text-xs text-pink-300">
                Ready vs {OPPONENTS[selectedOpponent].name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Single flat bottom control hint */}
      <div className="pointer-events-none text-center sm:text-left shrink-0">
        <p className="text-[11px] sm:text-xs font-mono-tabular text-purple-200/75 truncate">
          A / D Move · W Jump · S Block · J Quick · K Heavy · L Pink Thunder · E Queen&apos;s Wrath · Space Finisher
        </p>
      </div>
    </div>
  );
}
