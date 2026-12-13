/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { GameOverModal, PauseModal } from './components/EndModals';
import { FightHud } from './components/FightHud';
import { InstructionsModal } from './components/InstructionsModal';
import { TitleScreen } from './components/TitleScreen';
import { arcadeAudio } from './game/audio';
import { ARENA_HEIGHT, ARENA_WIDTH, VICTORIES_STORAGE_KEY } from './game/constants';
import { createFighter, createInitialMatchState, extractHudSnapshot, stepMatch } from './game/engine';
import { renderMatchFrame, renderTitleShowcaseFrame } from './game/renderer';
import type { GameScreenState, HudSnapshot, InputSnapshot, MatchState, MatchStats, OpponentId } from './game/types';

function readStoredVictories(): number {
  try {
    const raw = window.localStorage.getItem(VICTORIES_STORAGE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveStoredVictories(count: number): void {
  try {
    window.localStorage.setItem(VICTORIES_STORAGE_KEY, String(count));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [selectedOpponent, setSelectedOpponent] = useState<OpponentId>('dk');
  const [screen, setScreen] = useState<GameScreenState>(autostart ? 'playing' : 'title');
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [victories, setVictories] = useState<number>(() => readStoredVictories());
  const [stats, setStats] = useState<MatchStats | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() =>
    extractHudSnapshot(createInitialMatchState('dk', autostart ? 'playing' : 'title')),
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const matchRef = useRef<MatchState>(
    createInitialMatchState('dk', autostart ? 'playing' : 'title', Date.now() & 0xffff),
  );
  const showcaseFighterRef = useRef(createFighter('rajani'));
  const victoryRecordedRef = useRef(false);

  // Unified input state (keyboard + touch)
  const keysHeldRef = useRef<Set<string>>(new Set());
  const touchHeldRef = useRef<{ left: boolean; right: boolean; block: boolean }>({
    left: false,
    right: false,
    block: false,
  });
  const justPressedRef = useRef<{
    jump: boolean;
    quick: boolean;
    heavy: boolean;
    special: boolean;
    wrath: boolean;
    finisher: boolean;
  }>({
    jump: false,
    quick: false,
    heavy: false,
    special: false,
    wrath: false,
    finisher: false,
  });

  // Sync game state to body attribute for testability & clean transitions
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  const clearInputs = useCallback(() => {
    keysHeldRef.current.clear();
    touchHeldRef.current.left = false;
    touchHeldRef.current.right = false;
    touchHeldRef.current.block = false;
    justPressedRef.current = {
      jump: false,
      quick: false,
      heavy: false,
      special: false,
      wrath: false,
      finisher: false,
    };
  }, []);

  const startMatch = useCallback(
    (oppId: OpponentId) => {
      arcadeAudio.unlock();
      arcadeAudio.playUiClick();
      clearInputs();
      victoryRecordedRef.current = false;
      const fresh = createInitialMatchState(oppId, 'playing', (Date.now() ^ 0x5f3759df) >>> 0);
      matchRef.current = fresh;
      setStats(null);
      setHud(extractHudSnapshot(fresh));
      setInstructionsOpen(false);
      setScreen('playing');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      canvasRef.current?.focus();
    },
    [clearInputs],
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      arcadeAudio.setMuted(next);
      if (!next) {
        arcadeAudio.unlock();
        arcadeAudio.playUiClick();
      }
      return next;
    });
  }, []);

  const handlePauseToggle = useCallback(() => {
    setScreen((prev) => {
      if (prev === 'playing') {
        matchRef.current.screen = 'paused';
        clearInputs();
        return 'paused';
      }
      if (prev === 'paused') {
        matchRef.current.screen = 'playing';
        clearInputs();
        return 'playing';
      }
      return prev;
    });
  }, [clearInputs]);

  const handleReturnToTitle = useCallback(() => {
    arcadeAudio.playUiClick();
    clearInputs();
    matchRef.current.screen = 'title';
    setStats(null);
    setScreen('title');
  }, [clearInputs]);

  const handleTouchHold = useCallback(
    (action: 'left' | 'right' | 'block', active: boolean) => {
      arcadeAudio.unlock();
      touchHeldRef.current[action] = active;
    },
    [],
  );

  const handleTouchTap = useCallback(
    (action: 'jump' | 'quick' | 'heavy' | 'pink_thunder' | 'queens_wrath' | 'final_boss') => {
      arcadeAudio.unlock();
      if (action === 'jump') justPressedRef.current.jump = true;
      else if (action === 'quick') justPressedRef.current.quick = true;
      else if (action === 'heavy') justPressedRef.current.heavy = true;
      else if (action === 'pink_thunder') justPressedRef.current.special = true;
      else if (action === 'queens_wrath') justPressedRef.current.wrath = true;
      else if (action === 'final_boss') justPressedRef.current.finisher = true;
    },
    [],
  );

  // Global keyboard handling (prevents scroll conflicts & supports Enter/Space start)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();

      if (
        code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        e.preventDefault();
      }

      if (screen === 'title') {
        if (!instructionsOpen && (code === 'Enter' || code === 'Space')) {
          startMatch(selectedOpponent);
        } else if (instructionsOpen && code === 'Escape') {
          setInstructionsOpen(false);
        }
        return;
      }

      if (key === 'm') {
        handleToggleMute();
        return;
      }

      if (code === 'Escape' || key === 'p') {
        if (screen === 'playing' || screen === 'paused') {
          handlePauseToggle();
        }
        return;
      }

      if (key === 'r' && (screen === 'playing' || screen === 'paused')) {
        startMatch(selectedOpponent);
        return;
      }

      if (screen !== 'playing') return;
      arcadeAudio.unlock();

      if (!e.repeat) {
        if (key === 'w' || code === 'ArrowUp') justPressedRef.current.jump = true;
        if (key === 'j') justPressedRef.current.quick = true;
        if (key === 'k') justPressedRef.current.heavy = true;
        if (key === 'l') justPressedRef.current.special = true;
        if (key === 'e') justPressedRef.current.wrath = true;
        if (code === 'Space') justPressedRef.current.finisher = true;
      }

      keysHeldRef.current.add(key);
      keysHeldRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key.toLowerCase());
      keysHeldRef.current.delete(e.code);
    };

    const onBlur = () => clearInputs();

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onBlur);
    };
  }, [
    clearInputs,
    handlePauseToggle,
    handleToggleMute,
    instructionsOpen,
    screen,
    selectedOpponent,
    startMatch,
  ]);

  // Main 60 FPS Canvas Simulation & Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;
    let lastHudKey = '';

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      const timeSec = now / 1000;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const state = matchRef.current;

      if (state.screen === 'playing') {
        const held = keysHeldRef.current;
        const touch = touchHeldRef.current;
        const jp = justPressedRef.current;

        const inputSnapshot: InputSnapshot = {
          left: held.has('a') || held.has('ArrowLeft') || touch.left,
          right: held.has('d') || held.has('ArrowRight') || touch.right,
          jumpJustPressed: jp.jump,
          jumpHeld: held.has('w') || held.has('ArrowUp'),
          blockHeld: held.has('s') || held.has('ArrowDown') || touch.block,
          quickJustPressed: jp.quick,
          heavyJustPressed: jp.heavy,
          specialJustPressed: jp.special,
          wrathJustPressed: jp.wrath,
          finisherJustPressed: jp.finisher,
        };

        jp.jump = false;
        jp.quick = false;
        jp.heavy = false;
        jp.special = false;
        jp.wrath = false;
        jp.finisher = false;

        const events = stepMatch(state, dt, inputSnapshot);
        if (events.length > 0) {
          arcadeAudio.playEvents(events);
        }

        // Check transition to gameover
        if (state.koFinished && state.statsSnapshot) {
          if (state.statsSnapshot.winner === 'rajani' && !victoryRecordedRef.current) {
            victoryRecordedRef.current = true;
            setVictories((prev) => {
              const next = prev + 1;
              saveStoredVictories(next);
              return next;
            });
          }
          setStats(state.statsSnapshot);
          setScreen('gameover');
        }

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.06 || state.screen !== 'playing') {
          hudSyncAccum = 0;
          const nextHud = extractHudSnapshot(state);
          const hudKey = `${nextHud.playerHp}|${nextHud.playerStamina}|${nextHud.opponentHp}|${nextHud.opponentStamina}|${nextHud.pinkThunderCd}|${nextHud.queensWrathCd}|${nextHud.finalBossCharge}|${nextHud.comboCount}|${nextHud.elapsedSeconds}|${nextHud.bannerQuote ?? ''}`;
          if (hudKey !== lastHudKey) {
            lastHudKey = hudKey;
            setHud(nextHud);
          }
        }
      }

      if (ctx) {
        if (state.screen === 'title') {
          renderTitleShowcaseFrame(ctx, showcaseFighterRef.current, timeSec);
        } else {
          renderMatchFrame(ctx, state, timeSec);
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#080612] flex items-center justify-center">
      {/* Responsive full-bleed 16:9 fighting arena canvas */}
      <canvas
        ref={canvasRef}
        width={ARENA_WIDTH}
        height={ARENA_HEIGHT}
        tabIndex={0}
        data-testid="arena-canvas"
        aria-label="Rajani's Revenge Arena boxing ring"
        className="w-full h-full object-contain outline-none"
      />

      {screen === 'title' && (
        <TitleScreen
          selectedOpponent={selectedOpponent}
          onSelectOpponent={(id) => {
            arcadeAudio.unlock();
            arcadeAudio.playUiClick();
            setSelectedOpponent(id);
          }}
          onStartFight={() => startMatch(selectedOpponent)}
          onOpenInstructions={() => {
            arcadeAudio.unlock();
            arcadeAudio.playUiClick();
            setInstructionsOpen(true);
          }}
          muted={muted}
          onToggleMute={handleToggleMute}
          victories={victories}
        />
      )}

      {(screen === 'playing' || screen === 'paused') && (
        <FightHud
          hud={hud}
          opponentId={selectedOpponent}
          victories={victories}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePauseToggle}
          onRestart={() => startMatch(selectedOpponent)}
          onTouchHold={handleTouchHold}
          onTouchTap={handleTouchTap}
        />
      )}

      {screen === 'paused' && (
        <PauseModal
          onResume={handlePauseToggle}
          onRestart={() => startMatch(selectedOpponent)}
          onMainMenu={handleReturnToTitle}
        />
      )}

      {screen === 'gameover' && stats && (
        <GameOverModal
          stats={stats}
          victories={victories}
          onPlayAgain={() => startMatch(selectedOpponent)}
          onChooseOpponent={handleReturnToTitle}
          onMainMenu={handleReturnToTitle}
        />
      )}

      <InstructionsModal open={instructionsOpen} onClose={() => setInstructionsOpen(false)} />
    </main>
  );
}
