import { Pause, RotateCcw, Volume2, VolumeX, Zap, Sparkles, Crown } from 'lucide-react';
import { OPPONENTS } from '../game/constants';
import type { HudSnapshot, OpponentId } from '../game/types';

export type TouchAction =
  | 'left'
  | 'right'
  | 'jump'
  | 'block'
  | 'quick'
  | 'heavy'
  | 'pink_thunder'
  | 'queens_wrath'
  | 'final_boss';

interface FightHudProps {
  hud: HudSnapshot;
  opponentId: OpponentId;
  victories: number;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onTouchHold: (action: 'left' | 'right' | 'block', active: boolean) => void;
  onTouchTap: (action: 'jump' | 'quick' | 'heavy' | 'pink_thunder' | 'queens_wrath' | 'final_boss') => void;
}

export function FightHud({
  hud,
  opponentId,
  victories,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onTouchHold,
  onTouchTap,
}: FightHudProps) {
  const opp = OPPONENTS[opponentId];
  const playerHpPct = Math.max(0, Math.min(100, (hud.playerHp / hud.playerMaxHp) * 100));
  const playerStamPct = Math.max(0, Math.min(100, (hud.playerStamina / hud.playerMaxStamina) * 100));
  const oppHpPct = Math.max(0, Math.min(100, (hud.opponentHp / hud.opponentMaxHp) * 100));
  const oppStamPct = Math.max(0, Math.min(100, (hud.opponentStamina / hud.opponentMaxStamina) * 100));
  const finisherReady = hud.finalBossCharge >= 100;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4 pointer-events-none select-none">
      {/* Top Health, Stamina & Utility Cluster */}
      <div className="w-full max-w-6xl mx-auto">
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 sm:gap-5">
          {/* Player Bar (Rajani) */}
          <div className="bg-[#120a24]/92 border border-pink-500/45 rounded-xl p-2.5 sm:p-3">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="font-display text-sm sm:text-lg font-extrabold text-pink-300 tracking-wide">
                RAJANI
              </span>
              <span className="font-mono-tabular text-xs sm:text-sm font-bold text-white">
                {hud.playerHp}/{hud.playerMaxHp}
              </span>
            </div>
            <div className="h-3.5 sm:h-4 w-full rounded-full bg-[#241345] overflow-hidden border border-pink-400/25">
              <div
                className="h-full bg-gradient-to-r from-pink-600 to-pink-400"
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-[10px] font-mono-tabular text-sky-300 uppercase">STM</span>
              <div className="h-2 flex-1 rounded-full bg-[#1a1033] overflow-hidden">
                <div
                  className="h-full bg-sky-400"
                  style={{ width: `${playerStamPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center Clock, Combo & Quick Controls */}
          <div className="flex flex-col items-center gap-1.5 pointer-events-auto">
            <div className="flex items-center gap-1.5 bg-[#120a24]/95 border border-purple-400/35 rounded-xl px-2.5 py-1.5">
              <span className="font-mono-tabular text-sm sm:text-base font-bold text-white px-1.5">
                {hud.elapsedSeconds}s
              </span>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                className="p-1.5 rounded-lg hover:bg-purple-900/60 text-sky-300 cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPause();
                }}
                aria-label="Pause game"
                className="p-1.5 rounded-lg hover:bg-purple-900/60 text-white cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRestart();
                }}
                aria-label="Restart fight"
                className="p-1.5 rounded-lg hover:bg-purple-900/60 text-pink-300 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[11px] font-mono-tabular text-amber-300">
              Wins: {victories}
            </div>

            {hud.comboCount >= 2 && (
              <div className="px-3 py-0.5 rounded-lg bg-pink-600 text-white font-display text-sm font-extrabold tracking-wide shadow-[0_0_16px_rgba(236,72,153,0.6)]">
                {hud.comboCount}x COMBO!
              </div>
            )}
          </div>

          {/* Opponent Bar (DK / SK) */}
          <div className="bg-[#120a24]/92 border border-sky-400/40 rounded-xl p-2.5 sm:p-3">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="font-mono-tabular text-xs sm:text-sm font-bold text-white">
                {hud.opponentHp}/{hud.opponentMaxHp}
              </span>
              <span className="font-display text-sm sm:text-lg font-extrabold text-sky-300 tracking-wide">
                {opp.name}
              </span>
            </div>
            <div className="h-3.5 sm:h-4 w-full rounded-full bg-[#17163b] overflow-hidden border border-sky-400/25">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-sky-400 ml-auto"
                style={{ width: `${oppHpPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-[#1a1033] overflow-hidden">
                <div
                  className="h-full bg-purple-400 ml-auto"
                  style={{ width: `${oppStamPct}%` }}
                />
              </div>
              <span className="text-[10px] font-mono-tabular text-purple-300 uppercase">STM</span>
            </div>
          </div>
        </div>

        {/* Funny Quote Callout Banner */}
        {hud.bannerQuote && (
          <div className="mt-2 flex justify-center">
            <div className="px-4 py-1.5 rounded-lg bg-[#160b2e]/95 border border-pink-400/60 text-pink-100 font-display text-sm sm:text-base font-bold tracking-wide shadow-[0_4px_18px_rgba(0,0,0,0.6)]">
              &ldquo;{hud.bannerQuote}&rdquo;
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls: Clickable Touch Buttons + On-Screen Key Guide */}
      <div className="w-full max-w-6xl mx-auto flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
          {/* Movement & Defense Pad */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={() => onTouchHold('left', true)}
              onPointerUp={() => onTouchHold('left', false)}
              onPointerLeave={() => onTouchHold('left', false)}
              onPointerCancel={() => onTouchHold('left', false)}
              className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#160e2e]/95 border border-purple-400/40 active:bg-pink-600 text-white font-semibold text-xs sm:text-sm cursor-pointer"
            >
              ← Left <span className="text-purple-300 font-mono-tabular ml-1">[A]</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={() => onTouchHold('right', true)}
              onPointerUp={() => onTouchHold('right', false)}
              onPointerLeave={() => onTouchHold('right', false)}
              onPointerCancel={() => onTouchHold('right', false)}
              className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#160e2e]/95 border border-purple-400/40 active:bg-pink-600 text-white font-semibold text-xs sm:text-sm cursor-pointer"
            >
              Right → <span className="text-purple-300 font-mono-tabular ml-1">[D]</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTouchTap('jump');
              }}
              className="px-3 py-2.5 min-h-[44px] rounded-xl bg-[#160e2e]/95 border border-purple-400/40 active:bg-pink-600 text-white font-semibold text-xs sm:text-sm cursor-pointer"
            >
              Jump <span className="text-purple-300 font-mono-tabular ml-1">[W]</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={() => onTouchHold('block', true)}
              onPointerUp={() => onTouchHold('block', false)}
              onPointerLeave={() => onTouchHold('block', false)}
              onPointerCancel={() => onTouchHold('block', false)}
              className="px-3 py-2.5 min-h-[44px] rounded-xl bg-[#160e2e]/95 border border-sky-400/45 active:bg-sky-600 text-sky-100 font-semibold text-xs sm:text-sm cursor-pointer"
            >
              Block <span className="text-sky-300 font-mono-tabular ml-1">[S]</span>
            </button>
          </div>

          {/* Punch & Special Move Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTouchTap('quick');
              }}
              className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-pink-600/90 hover:bg-pink-500 active:scale-95 text-white font-bold text-xs sm:text-sm border border-pink-300/35 cursor-pointer"
            >
              Quick <span className="font-mono-tabular ml-1">[J]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTouchTap('heavy');
              }}
              className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-fuchsia-600/90 hover:bg-fuchsia-500 active:scale-95 text-white font-bold text-xs sm:text-sm border border-fuchsia-300/35 cursor-pointer"
            >
              Heavy <span className="font-mono-tabular ml-1">[K]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              disabled={hud.pinkThunderCd > 0}
              onClick={(e) => {
                e.currentTarget.blur();
                onTouchTap('pink_thunder');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl font-bold text-xs sm:text-sm border transition-colors cursor-pointer ${
                hud.pinkThunderCd > 0
                  ? 'bg-[#1a1130] border-purple-500/20 text-slate-400 cursor-not-allowed'
                  : 'bg-purple-600/90 hover:bg-purple-500 border-pink-300/45 text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-pink-300" aria-hidden="true" />
              <span>
                Pink Thunder {hud.pinkThunderCd > 0 ? `${hud.pinkThunderCd}s` : '[L]'}
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              disabled={hud.queensWrathCd > 0}
              onClick={(e) => {
                e.currentTarget.blur();
                onTouchTap('queens_wrath');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl font-bold text-xs sm:text-sm border transition-colors cursor-pointer ${
                hud.queensWrathCd > 0
                  ? 'bg-[#1a1130] border-purple-500/20 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600/90 hover:bg-indigo-500 border-sky-300/45 text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span>
                Queen&apos;s Wrath {hud.queensWrathCd > 0 ? `${hud.queensWrathCd}s` : '[E]'}
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              disabled={!finisherReady}
              onClick={(e) => {
                e.currentTarget.blur();
                onTouchTap('final_boss');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl font-extrabold text-xs sm:text-sm border transition-all cursor-pointer ${
                finisherReady
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-white shadow-[0_0_20px_rgba(250,204,21,0.65)]'
                  : 'bg-[#1a1130] border-amber-400/25 text-amber-200/70 cursor-not-allowed'
              }`}
            >
              <Crown className="w-4 h-4" aria-hidden="true" />
              <span>
                {finisherReady ? 'FINAL BOSS [SPACE]' : `Finisher ${hud.finalBossCharge}%`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
