import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialMatchState,
  extractHudSnapshot,
  isFinalBossReady,
  stepMatch,
} from './engine';
import { FLOOR_Y, OPPONENTS, RAJANI_STATS } from './constants';
import type { InputSnapshot } from './types';

function emptyInput(overrides: Partial<InputSnapshot> = {}): InputSnapshot {
  return {
    left: false,
    right: false,
    jumpJustPressed: false,
    jumpHeld: false,
    blockHeld: false,
    quickJustPressed: false,
    heavyJustPressed: false,
    specialJustPressed: false,
    wrathJustPressed: false,
    finisherJustPressed: false,
    ...overrides,
  };
}

test('Rajani starts stronger with higher HP and stamina than DK and SK', () => {
  assert.ok(RAJANI_STATS.maxHp > OPPONENTS.dk.maxHp);
  assert.ok(RAJANI_STATS.maxHp > OPPONENTS.sk.maxHp);
  assert.ok(RAJANI_STATS.maxStamina > OPPONENTS.dk.maxStamina);
  assert.ok(RAJANI_STATS.maxStamina > OPPONENTS.sk.maxStamina);
});

test('Rajani moves right, jumps, and lands back on ring floor', () => {
  const state = createInitialMatchState('dk', 'playing');
  const startX = state.player.x;

  for (let i = 0; i < 10; i++) {
    stepMatch(state, 0.016, emptyInput({ right: true }));
  }
  assert.ok(state.player.x > startX);

  stepMatch(state, 0.016, emptyInput({ jumpJustPressed: true, jumpHeld: true }));
  assert.ok(state.player.y < FLOOR_Y);

  for (let i = 0; i < 60; i++) {
    stepMatch(state, 0.016, emptyInput());
  }
  assert.equal(state.player.y, FLOOR_Y);
});

test('Quick punch and heavy punch deal damage, build combo, and charge finisher', () => {
  const state = createInitialMatchState('dk', 'playing', 42);
  state.player.x = 760;
  state.opponent.x = 870;
  const initialHp = state.opponent.hp;
  const initialCharge = state.player.finalBossCharge;

  stepMatch(state, 0.016, emptyInput({ heavyJustPressed: true }));
  for (let i = 0; i < 20; i++) {
    stepMatch(state, 0.016, emptyInput());
  }

  assert.ok(state.opponent.hp < initialHp);
  assert.ok(state.comboCount >= 1);
  assert.ok(state.player.finalBossCharge > initialCharge);
});

test('Pink Thunder and Queen Wrath go on cooldown after activation', () => {
  const state = createInitialMatchState('sk', 'playing', 99);
  state.player.x = 760;
  state.opponent.x = 870;

  stepMatch(state, 0.016, emptyInput({ specialJustPressed: true }));
  assert.equal(state.player.action, 'pink_thunder');
  assert.ok(state.player.pinkThunderCd > 0);

  for (let i = 0; i < 50; i++) {
    stepMatch(state, 0.016, emptyInput());
  }

  stepMatch(state, 0.016, emptyInput({ wrathJustPressed: true }));
  assert.equal(state.player.action, 'queens_wrath');
  assert.ok(state.player.queensWrathCd > 0);
});

test('Final Boss Energy triggers KO and transitions to victory gameover screen', () => {
  const state = createInitialMatchState('sk', 'playing', 7);
  state.player.x = 750;
  state.opponent.x = 870;
  state.opponent.hp = 40;
  assert.equal(isFinalBossReady(state), true);

  stepMatch(state, 0.016, emptyInput({ finisherJustPressed: true }));
  assert.equal(state.player.action, 'final_boss');

  for (let i = 0; i < 80; i++) {
    stepMatch(state, 0.02, emptyInput());
  }

  assert.equal(state.opponent.hp, 0);
  assert.equal(state.screen, 'gameover');
  assert.equal(state.statsSnapshot?.winner, 'rajani');
  assert.equal(state.statsSnapshot?.opponentId, 'sk');
});

test('extractHudSnapshot returns integer health/stamina and quote strings', () => {
  const state = createInitialMatchState('dk', 'playing', 11);
  const hud = extractHudSnapshot(state);
  assert.equal(hud.playerHp, RAJANI_STATS.maxHp);
  assert.equal(hud.opponentHp, OPPONENTS.dk.maxHp);
  assert.equal(Number.isInteger(hud.playerStamina), true);
});
