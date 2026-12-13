import type { OpponentId } from './types';

export const ARENA_WIDTH = 1280;
export const ARENA_HEIGHT = 720;
export const FLOOR_Y = 560;
export const RING_LEFT = 150;
export const RING_RIGHT = 1130;
export const GRAVITY = 2150;
export const JUMP_VELOCITY = -760;

export const RAJANI_STATS = {
  maxHp: 170,
  maxStamina: 120,
  moveSpeed: 390,
  staminaRegen: 26,
};

export interface OpponentProfile {
  id: OpponentId;
  name: string;
  tagline: string;
  cardBlurb: string;
  difficultyLabel: string;
  maxHp: number;
  maxStamina: number;
  moveSpeed: number;
  staminaRegen: number;
  attackCooldownMin: number;
  attackCooldownMax: number;
  missChance: number;
  blockChance: number;
  damageMultiplier: number;
  primaryColor: string;
  accentColor: string;
  glovesColor: string;
}

export const OPPONENTS: Record<OpponentId, OpponentProfile> = {
  dk: {
    id: 'dk',
    name: 'DK',
    tagline: 'The Drama Specialist',
    cardBlurb: 'Big talk, slow punches, and dramatic stumbles when things get real.',
    difficultyLabel: 'Easy Warmup',
    maxHp: 105,
    maxStamina: 70,
    moveSpeed: 185,
    staminaRegen: 12,
    attackCooldownMin: 1.55,
    attackCooldownMax: 2.35,
    missChance: 0.42,
    blockChance: 0.08,
    damageMultiplier: 0.65,
    primaryColor: '#6366f1',
    accentColor: '#a855f7',
    glovesColor: '#38bdf8',
  },
  sk: {
    id: 'sk',
    name: 'SK',
    tagline: 'The Uninvited Challenger',
    cardBlurb: 'Shows up unannounced, swings wildly, and panics under pressure.',
    difficultyLabel: 'Playful Chaos',
    maxHp: 95,
    maxStamina: 65,
    moveSpeed: 205,
    staminaRegen: 11,
    attackCooldownMin: 1.35,
    attackCooldownMax: 2.1,
    missChance: 0.52,
    blockChance: 0.05,
    damageMultiplier: 0.6,
    primaryColor: '#14b8a6',
    accentColor: '#facc15',
    glovesColor: '#2dd4bf',
  },
};

export const QUOTES = {
  hitDK: [
    'That was your best argument?',
    'Wrong arena, DK!',
    'Actions speak louder than excuses!',
    "Try again. Oh wait, you can't!",
  ],
  hitSK: [
    'Nobody invited you to this round!',
    'Please maintain your distance!',
    'Your interference has been rejected!',
    'This conversation is over!',
  ],
  block: [
    'Boundaries activated!',
    'Not today!',
  ],
  combo: [
    'Queen mode activated!',
    'Unbothered. Unmatched. Unstoppable.',
  ],
  victory: [
    'No explanations needed. Victory delivered.',
    'She came, she fought, she conquered.',
    'Confidence is the ultimate knockout.',
    'Never underestimate a woman who knows her worth.',
  ],
};

export const COOLDOWNS = {
  pinkThunder: 4.5,
  queensWrath: 6.5,
};

export const STAMINA_COSTS = {
  quick_punch: 8,
  heavy_punch: 16,
  pink_thunder: 24,
  queens_wrath: 30,
  final_boss: 0,
  opp_jab: 12,
  opp_wild_hook: 20,
};

export const VICTORIES_STORAGE_KEY = 'rajanis_revenge_arena_victories_v1';
