import {
  COOLDOWNS,
  FLOOR_Y,
  GRAVITY,
  JUMP_VELOCITY,
  OPPONENTS,
  QUOTES,
  RAJANI_STATS,
  RING_LEFT,
  RING_RIGHT,
  STAMINA_COSTS,
} from './constants';
import type {
  FighterAction,
  FighterState,
  FloatingNumber,
  HudSnapshot,
  InputSnapshot,
  LightningArc,
  MatchState,
  OpponentId,
  Particle,
} from './types';

export interface SimEvent {
  type:
    | 'whoosh'
    | 'hit_light'
    | 'hit_heavy'
    | 'block'
    | 'jump'
    | 'pink_thunder'
    | 'queens_wrath'
    | 'final_boss'
    | 'opp_whiff'
    | 'ko'
    | 'victory';
}

const PARTICLE_POOL_SIZE = 96;
const FLOATING_POOL_SIZE = 24;
const ARC_POOL_SIZE = 16;

function createEmptyParticles(): Particle[] {
  return Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    color: '#ec4899',
    life: 0,
    maxLife: 0.4,
    shape: 'spark',
  }));
}

function createEmptyFloatingNumbers(): FloatingNumber[] {
  return Array.from({ length: FLOATING_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -60,
    text: '',
    color: '#ffffff',
    scale: 1,
    life: 0,
    maxLife: 0.75,
  }));
}

function createEmptyArcs(): LightningArc[] {
  return Array.from({ length: ARC_POOL_SIZE }, () => ({
    active: false,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    color: '#f472b6',
    life: 0,
    maxLife: 0.25,
  }));
}

export function nextRand(state: MatchState): number {
  state.rngState = (state.rngState * 1664525 + 1013904223) >>> 0;
  return state.rngState / 4294967296;
}

function pickFrom<T>(state: MatchState, items: readonly T[]): T {
  const idx = Math.floor(nextRand(state) * items.length);
  return items[Math.min(idx, items.length - 1)];
}

function spawnParticle(
  state: MatchState,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  color: string,
  maxLife: number,
  shape: Particle['shape'] = 'spark',
): void {
  const pool = state.particles;
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) {
      const p = pool[i];
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.size = size;
      p.color = color;
      p.life = maxLife;
      p.maxLife = maxLife;
      p.shape = shape;
      return;
    }
  }
}

function spawnFloatingText(
  state: MatchState,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
): void {
  const pool = state.floatingNumbers;
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) {
      const f = pool[i];
      f.active = true;
      f.x = x;
      f.y = y;
      f.vy = -85;
      f.text = text;
      f.color = color;
      f.scale = scale;
      f.life = 0.8;
      f.maxLife = 0.8;
      return;
    }
  }
}

function spawnArc(
  state: MatchState,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = '#f472b6',
): void {
  const pool = state.lightningArcs;
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) {
      const a = pool[i];
      a.active = true;
      a.x1 = x1;
      a.y1 = y1;
      a.x2 = x2;
      a.y2 = y2;
      a.color = color;
      a.life = 0.24;
      a.maxLife = 0.24;
      return;
    }
  }
}

function spawnBurst(
  state: MatchState,
  x: number,
  y: number,
  count: number,
  colors: string[],
  speedMin: number,
  speedMax: number,
  shape: Particle['shape'] = 'spark',
): void {
  for (let i = 0; i < count; i++) {
    const angle = nextRand(state) * Math.PI * 2;
    const speed = speedMin + nextRand(state) * (speedMax - speedMin);
    const color = colors[Math.floor(nextRand(state) * colors.length)];
    spawnParticle(
      state,
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - 60,
      3 + nextRand(state) * 5,
      color,
      0.28 + nextRand(state) * 0.26,
      shape,
    );
  }
}

export function createFighter(id: 'rajani' | OpponentId): FighterState {
  if (id === 'rajani') {
    return {
      id: 'rajani',
      name: 'Rajani',
      x: 410,
      y: FLOOR_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      hp: RAJANI_STATS.maxHp,
      maxHp: RAJANI_STATS.maxHp,
      ghostHp: RAJANI_STATS.maxHp,
      stamina: RAJANI_STATS.maxStamina,
      maxStamina: RAJANI_STATS.maxStamina,
      action: 'idle',
      actionTimer: 0,
      actionDuration: 0,
      hasHitCurrentSwing: false,
      multiHitCount: 0,
      hitFlashTimer: 0,
      squashX: 1,
      squashY: 1,
      walkCycle: 0,
      blocking: false,
      invulnTimer: 0,
      speechText: null,
      speechTimer: 0,
      pinkThunderCd: 0,
      queensWrathCd: 0,
      finalBossCharge: 40,
      aiThinkTimer: 0,
      aiWhiffCount: 0,
      aiNextDelay: 0,
    };
  }

  const profile = OPPONENTS[id];
  return {
    id,
    name: profile.name,
    x: 870,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    facing: -1,
    hp: profile.maxHp,
    maxHp: profile.maxHp,
    ghostHp: profile.maxHp,
    stamina: profile.maxStamina,
    maxStamina: profile.maxStamina,
    action: 'idle',
    actionTimer: 0,
    actionDuration: 0,
    hasHitCurrentSwing: false,
    multiHitCount: 0,
    hitFlashTimer: 0,
    squashX: 1,
    squashY: 1,
    walkCycle: 0,
    blocking: false,
    invulnTimer: 0,
    speechText: null,
    speechTimer: 0,
    pinkThunderCd: 0,
    queensWrathCd: 0,
    finalBossCharge: 0,
    aiThinkTimer: 1.1,
    aiWhiffCount: 0,
    aiNextDelay: 1.5,
  };
}

export function createInitialMatchState(
  opponentId: OpponentId,
  screen: MatchState['screen'] = 'playing',
  seed = 1337,
): MatchState {
  return {
    opponentId,
    screen,
    player: createFighter('rajani'),
    opponent: createFighter(opponentId),
    elapsedSeconds: 0,
    comboCount: 0,
    comboTimer: 0,
    maxCombo: 0,
    damageDealt: 0,
    damageTaken: 0,
    specialsLanded: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    ropeBounceLeft: 0,
    ropeBounceRight: 0,
    bannerQuote: null,
    bannerQuoteTimer: 0,
    koSlowmoTimer: 0,
    koFinished: false,
    finisherFlashTimer: 0,
    statsSnapshot: null,
    rngState: seed >>> 0 || 1,
    particles: createEmptyParticles(),
    floatingNumbers: createEmptyFloatingNumbers(),
    lightningArcs: createEmptyArcs(),
  };
}

export function isAttackingAction(action: FighterAction): boolean {
  return (
    action === 'quick_punch' ||
    action === 'heavy_punch' ||
    action === 'pink_thunder' ||
    action === 'queens_wrath' ||
    action === 'final_boss'
  );
}

export function isLockedAction(action: FighterAction): boolean {
  return (
    isAttackingAction(action) ||
    action === 'hit_stun' ||
    action === 'confused' ||
    action === 'stumble' ||
    action === 'ko_down' ||
    action === 'victory'
  );
}

export function isFinalBossReady(state: MatchState): boolean {
  const oppRatio = state.opponent.hp / state.opponent.maxHp;
  return state.player.finalBossCharge >= 100 || oppRatio <= 0.45;
}

export function tryStartPlayerAttack(
  state: MatchState,
  kind: 'quick_punch' | 'heavy_punch' | 'pink_thunder' | 'queens_wrath' | 'final_boss',
  events: SimEvent[],
): boolean {
  const p = state.player;
  if (isLockedAction(p.action) || p.hp <= 0 || state.opponent.hp <= 0) {
    return false;
  }

  if (kind === 'pink_thunder') {
    if (p.pinkThunderCd > 0 || p.stamina < STAMINA_COSTS.pink_thunder) return false;
    p.stamina -= STAMINA_COSTS.pink_thunder;
    p.pinkThunderCd = COOLDOWNS.pinkThunder;
    p.action = 'pink_thunder';
    p.actionDuration = 0.68;
    p.actionTimer = 0;
    p.hasHitCurrentSwing = false;
    p.multiHitCount = 0;
    p.blocking = false;
    p.vx = p.facing * 290;
    p.speechText = 'PINK THUNDER!';
    p.speechTimer = 1.2;
    events.push({ type: 'pink_thunder' });
    return true;
  }

  if (kind === 'queens_wrath') {
    if (p.queensWrathCd > 0 || p.stamina < STAMINA_COSTS.queens_wrath) return false;
    p.stamina -= STAMINA_COSTS.queens_wrath;
    p.queensWrathCd = COOLDOWNS.queensWrath;
    p.action = 'queens_wrath';
    p.actionDuration = 0.62;
    p.actionTimer = 0;
    p.hasHitCurrentSwing = false;
    p.multiHitCount = 0;
    p.blocking = false;
    p.vx = p.facing * 360;
    p.speechText = "QUEEN'S WRATH!";
    p.speechTimer = 1.3;
    events.push({ type: 'queens_wrath' });
    return true;
  }

  if (kind === 'final_boss') {
    if (!isFinalBossReady(state)) return false;
    p.finalBossCharge = 0;
    p.action = 'final_boss';
    p.actionDuration = 0.82;
    p.actionTimer = 0;
    p.hasHitCurrentSwing = false;
    p.multiHitCount = 0;
    p.blocking = false;
    p.invulnTimer = 0.85;
    p.vx = p.facing * 520;
    p.speechText = 'FINAL BOSS ENERGY!';
    p.speechTimer = 1.6;
    state.finisherFlashTimer = 0.45;
    events.push({ type: 'final_boss' });
    return true;
  }

  const cost = STAMINA_COSTS[kind];
  if (p.stamina < cost) return false;
  p.stamina -= cost;
  p.action = kind;
  p.actionDuration = kind === 'quick_punch' ? 0.24 : 0.42;
  p.actionTimer = 0;
  p.hasHitCurrentSwing = false;
  p.multiHitCount = 0;
  p.blocking = false;
  p.vx = p.facing * (kind === 'quick_punch' ? 95 : 150);
  p.squashX = 1.12;
  p.squashY = 0.92;
  events.push({ type: 'whoosh' });
  return true;
}

function getAttackRangeAndWindow(action: FighterAction): {
  reach: number;
  startFrac: number;
  endFrac: number;
  damage: number;
  knockback: number;
  hitstop: number;
  shake: number;
} {
  switch (action) {
    case 'quick_punch':
      return { reach: 142, startFrac: 0.22, endFrac: 0.68, damage: 13, knockback: 190, hitstop: 0.03, shake: 0.22 };
    case 'heavy_punch':
      return { reach: 162, startFrac: 0.34, endFrac: 0.72, damage: 25, knockback: 360, hitstop: 0.06, shake: 0.52 };
    case 'pink_thunder':
      return { reach: 195, startFrac: 0.14, endFrac: 0.88, damage: 11, knockback: 95, hitstop: 0.025, shake: 0.28 };
    case 'queens_wrath':
      return { reach: 215, startFrac: 0.38, endFrac: 0.75, damage: 40, knockback: 460, hitstop: 0.075, shake: 0.72 };
    case 'final_boss':
      return { reach: 310, startFrac: 0.24, endFrac: 0.85, damage: 75, knockback: 620, hitstop: 0.09, shake: 0.95 };
    default:
      return { reach: 0, startFrac: 1, endFrac: 1, damage: 0, knockback: 0, hitstop: 0, shake: 0 };
  }
}

export function checkHitboxOverlap(attacker: FighterState, defender: FighterState, reach: number): boolean {
  const dx = defender.x - attacker.x;
  const inFront = attacker.facing === 1 ? dx >= -35 && dx <= reach : dx <= 35 && dx >= -reach;
  const dy = Math.abs(defender.y - attacker.y);
  return inFront && dy <= 105;
}

function applyDamageToOpponent(
  state: MatchState,
  rawDamage: number,
  knockback: number,
  hitstop: number,
  shake: number,
  isSpecial: boolean,
  isFinisher: boolean,
  events: SimEvent[],
): void {
  const opp = state.opponent;
  const p = state.player;
  const blocked = opp.blocking && !isFinisher;
  const finalDmg = blocked ? Math.max(3, Math.round(rawDamage * 0.35)) : rawDamage;

  opp.hp = Math.max(0, opp.hp - finalDmg);
  opp.hitFlashTimer = 0.09;
  opp.vx = p.facing * (blocked ? knockback * 0.4 : knockback);
  opp.squashX = 0.82;
  opp.squashY = 1.18;

  state.damageDealt += finalDmg;
  if (isSpecial) state.specialsLanded += 1;

  state.comboCount += 1;
  state.comboTimer = 2.1;
  if (state.comboCount > state.maxCombo) {
    state.maxCombo = state.comboCount;
  }

  p.finalBossCharge = Math.min(100, p.finalBossCharge + (isSpecial ? 14 : 15));

  state.hitstopTimer = Math.max(state.hitstopTimer, hitstop);
  state.shakeTrauma = Math.min(1, state.shakeTrauma + shake);

  const hitX = (p.x + opp.x) / 2 + p.facing * 20;
  const hitY = opp.y - 105;

  spawnFloatingText(
    state,
    opp.x + (nextRand(state) - 0.5) * 32,
    opp.y - 155,
    blocked ? `${finalDmg} GUARD CRACK!` : `-${finalDmg}`,
    isFinisher ? '#facc15' : isSpecial ? '#f472b6' : '#ffffff',
    isFinisher ? 1.55 : isSpecial ? 1.3 : 1.05,
  );

  spawnBurst(
    state,
    hitX,
    hitY,
    isFinisher ? 28 : isSpecial ? 20 : 12,
    isFinisher
      ? ['#f472b6', '#facc15', '#38bdf8', '#ffffff']
      : ['#ec4899', '#f472b6', '#c084fc', '#ffffff'],
    140,
    460,
    isSpecial || isFinisher ? 'star' : 'spark',
  );

  // Sweat drops for goofy opponents
  spawnBurst(state, opp.x, opp.y - 140, 4, ['#38bdf8', '#e0f2fe'], 90, 220, 'sweat');

  if (isSpecial || isFinisher) {
    for (let i = 0; i < (isFinisher ? 5 : 3); i++) {
      spawnArc(
        state,
        p.x + p.facing * 45,
        p.y - 105 + (nextRand(state) - 0.5) * 40,
        opp.x + (nextRand(state) - 0.5) * 35,
        opp.y - 95 + (nextRand(state) - 0.5) * 55,
        isFinisher ? '#facc15' : '#f472b6',
      );
    }
  }

  if (opp.hp <= 0) {
    opp.action = 'ko_down';
    opp.actionTimer = 0;
    opp.actionDuration = 1.1;
    opp.vx = p.facing * 520;
    opp.vy = -420;
    opp.speechText = opp.id === 'dk' ? 'Wait... timeout!!' : 'I was just leaving!';
    opp.speechTimer = 1.6;
    p.action = 'victory';
    p.actionTimer = 0;
    p.actionDuration = 99;
    p.vx = 0;
    state.koSlowmoTimer = 0.52;
    state.bannerQuote = 'KNOCKOUT!';
    state.bannerQuoteTimer = 1.8;
    events.push({ type: 'ko' });
    return;
  }

  // Opponent hit reaction: DK often stumbles or gets confused; SK gets rattled
  const roll = nextRand(state);
  if (roll < 0.34) {
    opp.action = 'confused';
    opp.actionTimer = 0;
    opp.actionDuration = 0.58;
    opp.speechText = opp.id === 'dk' ? 'Huh?!' : 'Whoa!!';
    opp.speechTimer = 0.8;
  } else if (opp.id === 'dk' && roll < 0.62) {
    opp.action = 'stumble';
    opp.actionTimer = 0;
    opp.actionDuration = 0.52;
    opp.vx = p.facing * 320;
  } else {
    opp.action = 'hit_stun';
    opp.actionTimer = 0;
    opp.actionDuration = 0.32;
  }
  opp.blocking = false;

  // Funny quotes when Rajani lands hits or builds combos
  if (state.comboCount >= 3 && state.comboCount % 3 === 0) {
    const q = pickFrom(state, QUOTES.combo);
    state.bannerQuote = q;
    state.bannerQuoteTimer = 1.85;
    p.speechText = q;
    p.speechTimer = 1.4;
  } else if (!state.bannerQuoteTimer || state.bannerQuoteTimer <= 0.1) {
    const pool = opp.id === 'dk' ? QUOTES.hitDK : QUOTES.hitSK;
    const q = pickFrom(state, pool);
    state.bannerQuote = q;
    state.bannerQuoteTimer = 1.7;
    p.speechText = q;
    p.speechTimer = 1.3;
  }

  events.push({ type: hitstop >= 0.05 ? 'hit_heavy' : 'hit_light' });
}

function stepOpponentAI(state: MatchState, dt: number, events: SimEvent[]): void {
  const opp = state.opponent;
  const p = state.player;
  const profile = OPPONENTS[state.opponentId];

  if (opp.hp <= 0 || p.hp <= 0) return;

  if (isLockedAction(opp.action)) {
    if (opp.action === 'quick_punch' || opp.action === 'heavy_punch') {
      const progress = opp.actionTimer / Math.max(0.01, opp.actionDuration);
      if (!opp.hasHitCurrentSwing && progress >= 0.45 && progress <= 0.72) {
        opp.hasHitCurrentSwing = true;
        // Intentional goofiness: chance to completely whiff even when close
        const whiff = nextRand(state) < profile.missChance;
        const reach = opp.action === 'quick_punch' ? 125 : 140;
        if (!whiff && checkHitboxOverlap(opp, p, reach) && p.invulnTimer <= 0) {
          const baseDmg = opp.action === 'quick_punch' ? 8 : 13;
          const scaled = Math.max(2, Math.round(baseDmg * profile.damageMultiplier));
          if (p.blocking) {
            const chip = Math.max(1, Math.round(scaled * 0.15));
            p.hp = Math.max(0, p.hp - chip);
            state.damageTaken += chip;
            p.vx = opp.facing * 90;
            const bq = pickFrom(state, QUOTES.block);
            p.speechText = bq;
            p.speechTimer = 1.25;
            state.bannerQuote = bq;
            state.bannerQuoteTimer = 1.5;
            spawnFloatingText(state, p.x, p.y - 150, `BLOCKED! -${chip}`, '#38bdf8', 1.05);
            spawnBurst(state, p.x + p.facing * 35, p.y - 105, 8, ['#38bdf8', '#f472b6'], 80, 220, 'ring');
            events.push({ type: 'block' });
          } else {
            p.hp = Math.max(0, p.hp - scaled);
            state.damageTaken += scaled;
            p.hitFlashTimer = 0.08;
            p.vx = opp.facing * 140;
            p.action = 'hit_stun';
            p.actionTimer = 0;
            p.actionDuration = 0.18;
            state.comboCount = 0;
            spawnFloatingText(state, p.x, p.y - 150, `-${scaled}`, '#fb7185', 0.95);
            spawnBurst(state, p.x, p.y - 105, 7, ['#fb7185', '#ffffff'], 80, 220, 'spark');
            events.push({ type: 'hit_light' });
            if (p.hp <= 0) {
              p.action = 'ko_down';
              p.actionTimer = 0;
              p.actionDuration = 1.1;
              opp.action = 'victory';
              state.koSlowmoTimer = 0.6;
              events.push({ type: 'ko' });
            }
          }
        } else {
          // Whiffed swing! Goofy feedback
          opp.aiWhiffCount += 1;
          spawnFloatingText(state, opp.x, opp.y - 155, 'WHIFF!', '#94a3b8', 0.9);
          events.push({ type: 'opp_whiff' });
        }
      }
    }
    return;
  }

  opp.facing = p.x >= opp.x ? 1 : -1;
  const dist = Math.abs(p.x - opp.x);
  opp.aiThinkTimer -= dt;

  // Rarely blocks if Rajani is mid-attack
  if (isAttackingAction(p.action) && dist < 175 && nextRand(state) < profile.blockChance * dt * 6) {
    opp.blocking = true;
    opp.action = 'block';
    opp.actionTimer = 0;
    opp.actionDuration = 0.35;
    return;
  }

  opp.blocking = false;

  if (dist > 135) {
    // Slow goofy approach
    opp.vx = opp.facing * profile.moveSpeed;
    opp.action = 'walk_forward';
    opp.walkCycle += Math.abs(opp.vx) * dt * 0.025;
  } else if (dist < 78) {
    // Awkwardly backs up a step
    opp.vx = -opp.facing * profile.moveSpeed * 0.7;
    opp.action = 'walk_backward';
    opp.walkCycle += Math.abs(opp.vx) * dt * 0.025;
  } else {
    opp.vx = 0;
    opp.action = 'idle';
  }

  // Decide when to swing (deliberately slow & telegraphed)
  if (opp.aiThinkTimer <= 0 && dist <= 145) {
    const heavy = nextRand(state) < 0.32;
    const cost = heavy ? STAMINA_COSTS.opp_wild_hook : STAMINA_COSTS.opp_jab;
    if (opp.stamina >= cost) {
      opp.stamina -= cost;
      opp.action = heavy ? 'heavy_punch' : 'quick_punch';
      opp.actionDuration = heavy ? 0.72 : 0.56;
      opp.actionTimer = 0;
      opp.hasHitCurrentSwing = false;
      opp.vx = 0;
      opp.speechText = opp.id === 'sk' && nextRand(state) < 0.5 ? 'Watch out!' : null;
      opp.speechTimer = 0.65;
      events.push({ type: 'whoosh' });
    }
    opp.aiThinkTimer =
      profile.attackCooldownMin +
      nextRand(state) * (profile.attackCooldownMax - profile.attackCooldownMin);
  }
}

function updateFighterPhysics(
  state: MatchState,
  f: FighterState,
  dt: number,
  isOpponent: boolean,
): void {
  f.hitFlashTimer = Math.max(0, f.hitFlashTimer - dt);
  f.invulnTimer = Math.max(0, f.invulnTimer - dt);
  f.speechTimer = Math.max(0, f.speechTimer - dt);
  if (f.speechTimer <= 0) f.speechText = null;

  f.pinkThunderCd = Math.max(0, f.pinkThunderCd - dt);
  f.queensWrathCd = Math.max(0, f.queensWrathCd - dt);

  // Delayed ghost HP bar
  if (f.ghostHp > f.hp) {
    f.ghostHp = Math.max(f.hp, f.ghostHp - 38 * dt);
  } else {
    f.ghostHp = f.hp;
  }

  // Stamina regen when not attacking
  if (!isAttackingAction(f.action) && f.action !== 'ko_down') {
    const regen =
      isOpponent && (f.id === 'dk' || f.id === 'sk')
        ? OPPONENTS[f.id].staminaRegen
        : RAJANI_STATS.staminaRegen;
    f.stamina = Math.min(f.maxStamina, f.stamina + regen * dt);
  }

  // Spring squash back to 1
  const damp = 1 - Math.exp(-14 * dt);
  f.squashX += (1 - f.squashX) * damp;
  f.squashY += (1 - f.squashY) * damp;

  // Action timer
  if (f.actionDuration > 0) {
    f.actionTimer += dt;
    if (f.actionTimer >= f.actionDuration && f.action !== 'ko_down' && f.action !== 'victory') {
      f.action = 'idle';
      f.actionTimer = 0;
      f.actionDuration = 0;
      f.blocking = false;
    }
  }

  // Friction when locked
  if (isLockedAction(f.action) && f.action !== 'ko_down') {
    f.vx *= Math.exp(-8.5 * dt);
  }

  // Integrate position
  f.x += f.vx * dt;
  if (f.y < FLOOR_Y || f.vy < 0) {
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
      f.squashX = 1.22;
      f.squashY = 0.78;
      if (f.action === 'jump') {
        f.action = 'idle';
      }
    }
  }

  // Ring bounds & rope bounce
  if (f.x < RING_LEFT) {
    f.x = RING_LEFT;
    if (Math.abs(f.vx) > 120) state.ropeBounceLeft = 1;
    f.vx = 0;
  } else if (f.x > RING_RIGHT) {
    f.x = RING_RIGHT;
    if (Math.abs(f.vx) > 120) state.ropeBounceRight = 1;
    f.vx = 0;
  }
}

export function stepMatch(
  state: MatchState,
  rawDt: number,
  input: InputSnapshot,
): SimEvent[] {
  const events: SimEvent[] = [];
  if (state.screen !== 'playing') return events;

  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  // Decay visual timers in real dt even during hitstop
  state.shakeTrauma = Math.max(0, state.shakeTrauma - 2.4 * dt);
  state.ropeBounceLeft = Math.max(0, state.ropeBounceLeft - 4.2 * dt);
  state.ropeBounceRight = Math.max(0, state.ropeBounceRight - 4.2 * dt);
  state.finisherFlashTimer = Math.max(0, state.finisherFlashTimer - dt);

  if (state.bannerQuoteTimer > 0) {
    state.bannerQuoteTimer -= dt;
    if (state.bannerQuoteTimer <= 0) state.bannerQuote = null;
  }

  // Update pooled particles, numbers, arcs
  for (let i = 0; i < state.particles.length; i++) {
    const pt = state.particles[i];
    if (!pt.active) continue;
    pt.life -= dt;
    if (pt.life <= 0) {
      pt.active = false;
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 460 * dt;
  }

  for (let i = 0; i < state.floatingNumbers.length; i++) {
    const fn = state.floatingNumbers[i];
    if (!fn.active) continue;
    fn.life -= dt;
    if (fn.life <= 0) {
      fn.active = false;
      continue;
    }
    fn.y += fn.vy * dt;
    fn.vy *= Math.exp(-3 * dt);
  }

  for (let i = 0; i < state.lightningArcs.length; i++) {
    const arc = state.lightningArcs[i];
    if (!arc.active) continue;
    arc.life -= dt;
    if (arc.life <= 0) arc.active = false;
  }

  // Hitstop freeze for heavy punch impact
  if (state.hitstopTimer > 0) {
    state.hitstopTimer -= dt;
    return events;
  }

  // KO dramatic slow-mo before gameover screen
  const simScale = state.koSlowmoTimer > 0 ? 0.38 : 1;
  if (state.koSlowmoTimer > 0) {
    state.koSlowmoTimer -= dt;
    if (state.koSlowmoTimer <= 0 && !state.koFinished) {
      state.koFinished = true;
      state.screen = 'gameover';
      const winner = state.opponent.hp <= 0 ? 'rajani' : state.opponentId;
      state.statsSnapshot = {
        winner,
        opponentId: state.opponentId,
        elapsedSeconds: Math.round(state.elapsedSeconds),
        maxCombo: state.maxCombo,
        damageDealt: state.damageDealt,
        damageTaken: state.damageTaken,
        specialsLanded: state.specialsLanded,
        victoryMessage: pickFrom(state, QUOTES.victory),
      };
      if (winner === 'rajani') {
        events.push({ type: 'victory' });
      }
      return events;
    }
  }

  const simDt = dt * simScale;
  if (state.player.hp > 0 && state.opponent.hp > 0) {
    state.elapsedSeconds += simDt;
  }

  if (state.comboTimer > 0) {
    state.comboTimer -= simDt;
    if (state.comboTimer <= 0) state.comboCount = 0;
  }

  const p = state.player;
  const opp = state.opponent;

  // Player controls (when alive & not KO sequence)
  if (p.hp > 0 && opp.hp > 0) {
    if (!isLockedAction(p.action)) {
      p.facing = opp.x >= p.x ? 1 : -1;

      if (input.finisherJustPressed && isFinalBossReady(state)) {
        tryStartPlayerAttack(state, 'final_boss', events);
      } else if (input.wrathJustPressed) {
        tryStartPlayerAttack(state, 'queens_wrath', events);
      } else if (input.specialJustPressed) {
        if (!tryStartPlayerAttack(state, 'pink_thunder', events)) {
          tryStartPlayerAttack(state, 'queens_wrath', events);
        }
      } else if (input.heavyJustPressed) {
        tryStartPlayerAttack(state, 'heavy_punch', events);
      } else if (input.quickJustPressed) {
        tryStartPlayerAttack(state, 'quick_punch', events);
      } else if (input.blockHeld && p.y >= FLOOR_Y) {
        p.blocking = true;
        p.action = 'block';
        p.vx = 0;
      } else {
        p.blocking = false;
        const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        p.vx = moveDir * RAJANI_STATS.moveSpeed;
        if (p.y >= FLOOR_Y) {
          if (moveDir !== 0) {
            p.action = moveDir === p.facing ? 'walk_forward' : 'walk_backward';
            p.walkCycle += Math.abs(p.vx) * simDt * 0.025;
          } else {
            p.action = 'idle';
          }
        }
        if (input.jumpJustPressed && p.y >= FLOOR_Y - 2) {
          p.vy = JUMP_VELOCITY;
          p.y = FLOOR_Y - 3;
          p.action = 'jump';
          p.squashX = 0.85;
          p.squashY = 1.18;
          events.push({ type: 'jump' });
        }
      }
    } else if (p.action === 'jump') {
      // Variable jump height cut
      if (!input.jumpHeld && p.vy < -180) {
        p.vy *= 0.65;
      }
    }

    // Player attack hit detection
    if (isAttackingAction(p.action)) {
      const progress = p.actionTimer / Math.max(0.01, p.actionDuration);
      const spec = getAttackRangeAndWindow(p.action);
      if (p.action === 'pink_thunder') {
        // Multi-hit rapid flurry (4 hits across active window)
        const targetHits = Math.floor(
          ((progress - spec.startFrac) / (spec.endFrac - spec.startFrac)) * 4,
        );
        if (
          progress >= spec.startFrac &&
          progress <= spec.endFrac &&
          p.multiHitCount < Math.min(4, targetHits + 1) &&
          checkHitboxOverlap(p, opp, spec.reach)
        ) {
          p.multiHitCount += 1;
          applyDamageToOpponent(
            state,
            spec.damage,
            spec.knockback,
            spec.hitstop,
            spec.shake,
            true,
            false,
            events,
          );
        }
      } else if (!p.hasHitCurrentSwing && progress >= spec.startFrac && progress <= spec.endFrac) {
        if (checkHitboxOverlap(p, opp, spec.reach)) {
          p.hasHitCurrentSwing = true;
          const isFinisher = p.action === 'final_boss';
          const isSpecial = p.action === 'queens_wrath' || isFinisher;
          // Final Boss Energy guarantees a dramatic KO if opponent is at <= 70 HP
          const dmg = isFinisher ? Math.max(spec.damage, Math.min(opp.hp, 85)) : spec.damage;
          applyDamageToOpponent(
            state,
            dmg,
            spec.knockback,
            spec.hitstop,
            spec.shake,
            isSpecial,
            isFinisher,
            events,
          );
        }
      }
    }
  }

  stepOpponentAI(state, simDt, events);
  updateFighterPhysics(state, p, simDt, false);
  updateFighterPhysics(state, opp, simDt, true);

  // Prevent fighters from phasing past each other when at similar height
  if (p.hp > 0 && opp.hp > 0 && Math.abs(p.y - opp.y) < 55) {
    const dx = opp.x - p.x;
    const minSep = 74;
    if (Math.abs(dx) < minSep) {
      const push = (minSep - Math.abs(dx)) * 0.5;
      const sign = dx >= 0 ? 1 : -1;
      p.x = Math.max(RING_LEFT, p.x - sign * push);
      opp.x = Math.min(RING_RIGHT, opp.x + sign * push);
      if (isAttackingAction(p.action) && Math.sign(p.vx) === sign) {
        p.vx = 0;
      }
    }
  }

  return events;
}

export function extractHudSnapshot(state: MatchState): HudSnapshot {
  return {
    playerHp: Math.round(state.player.hp),
    playerMaxHp: state.player.maxHp,
    playerStamina: Math.round(state.player.stamina),
    playerMaxStamina: state.player.maxStamina,
    opponentHp: Math.round(state.opponent.hp),
    opponentMaxHp: state.opponent.maxHp,
    opponentStamina: Math.round(state.opponent.stamina),
    opponentMaxStamina: state.opponent.maxStamina,
    pinkThunderCd: Number(state.player.pinkThunderCd.toFixed(1)),
    queensWrathCd: Number(state.player.queensWrathCd.toFixed(1)),
    finalBossCharge: isFinalBossReady(state) ? 100 : Math.round(state.player.finalBossCharge),
    comboCount: state.comboCount,
    elapsedSeconds: Math.round(state.elapsedSeconds),
    bannerQuote: state.bannerQuote,
  };
}
