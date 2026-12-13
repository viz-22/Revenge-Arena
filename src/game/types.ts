export type OpponentId = 'dk' | 'sk';

export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type FighterAction =
  | 'idle'
  | 'walk_forward'
  | 'walk_backward'
  | 'jump'
  | 'block'
  | 'quick_punch'
  | 'heavy_punch'
  | 'pink_thunder'
  | 'queens_wrath'
  | 'final_boss'
  | 'hit_stun'
  | 'confused'
  | 'stumble'
  | 'ko_down'
  | 'victory';

export type AttackKind =
  | 'quick_punch'
  | 'heavy_punch'
  | 'pink_thunder'
  | 'queens_wrath'
  | 'final_boss'
  | 'opp_jab'
  | 'opp_wild_hook';

export interface FighterState {
  id: 'rajani' | OpponentId;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  ghostHp: number;
  stamina: number;
  maxStamina: number;
  action: FighterAction;
  actionTimer: number;
  actionDuration: number;
  hasHitCurrentSwing: boolean;
  multiHitCount: number;
  hitFlashTimer: number;
  squashX: number;
  squashY: number;
  walkCycle: number;
  blocking: boolean;
  invulnTimer: number;
  speechText: string | null;
  speechTimer: number;
  // Cooldowns in seconds
  pinkThunderCd: number;
  queensWrathCd: number;
  finalBossCharge: number; // 0..100
  // AI specific state
  aiThinkTimer: number;
  aiWhiffCount: number;
  aiNextDelay: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'spark' | 'star' | 'lightning' | 'sweat' | 'ring';
}

export interface FloatingNumber {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface LightningArc {
  active: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface InputSnapshot {
  left: boolean;
  right: boolean;
  jumpJustPressed: boolean;
  jumpHeld: boolean;
  blockHeld: boolean;
  quickJustPressed: boolean;
  heavyJustPressed: boolean;
  specialJustPressed: boolean;
  wrathJustPressed: boolean;
  finisherJustPressed: boolean;
}

export interface MatchStats {
  winner: 'rajani' | OpponentId;
  opponentId: OpponentId;
  elapsedSeconds: number;
  maxCombo: number;
  damageDealt: number;
  damageTaken: number;
  specialsLanded: number;
  victoryMessage: string;
}

export interface MatchState {
  opponentId: OpponentId;
  screen: GameScreenState;
  player: FighterState;
  opponent: FighterState;
  elapsedSeconds: number;
  comboCount: number;
  comboTimer: number;
  maxCombo: number;
  damageDealt: number;
  damageTaken: number;
  specialsLanded: number;
  hitstopTimer: number;
  shakeTrauma: number;
  ropeBounceLeft: number;
  ropeBounceRight: number;
  bannerQuote: string | null;
  bannerQuoteTimer: number;
  koSlowmoTimer: number;
  koFinished: boolean;
  finisherFlashTimer: number;
  statsSnapshot: MatchStats | null;
  rngState: number;
  particles: Particle[];
  floatingNumbers: FloatingNumber[];
  lightningArcs: LightningArc[];
}

export interface HudSnapshot {
  playerHp: number;
  playerMaxHp: number;
  playerStamina: number;
  playerMaxStamina: number;
  opponentHp: number;
  opponentMaxHp: number;
  opponentStamina: number;
  opponentMaxStamina: number;
  pinkThunderCd: number;
  queensWrathCd: number;
  finalBossCharge: number;
  comboCount: number;
  elapsedSeconds: number;
  bannerQuote: string | null;
}
