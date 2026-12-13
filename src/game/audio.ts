import type { SimEvent } from './engine';

class ArcadeAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playEvents(events: SimEvent[]): void {
    for (const ev of events) {
      this.playEvent(ev.type);
    }
  }

  public playUiClick(): void {
    this.playTone(540, 760, 0.07, 'triangle', 0.08);
  }

  public playEvent(type: SimEvent['type']): void {
    if (this.muted) return;
    switch (type) {
      case 'whoosh':
        this.playTone(320, 120, 0.09, 'sine', 0.07);
        break;
      case 'hit_light':
        this.playTone(220, 75, 0.11, 'square', 0.12);
        break;
      case 'hit_heavy':
        this.playTone(175, 42, 0.22, 'sawtooth', 0.18);
        this.playTone(95, 38, 0.2, 'triangle', 0.18);
        break;
      case 'block':
        this.playTone(460, 290, 0.1, 'triangle', 0.12);
        break;
      case 'jump':
        this.playTone(260, 520, 0.12, 'sine', 0.08);
        break;
      case 'pink_thunder':
        this.playTone(440, 880, 0.1, 'sawtooth', 0.11, 0);
        this.playTone(520, 980, 0.1, 'sawtooth', 0.11, 0.09);
        this.playTone(620, 1180, 0.12, 'sawtooth', 0.12, 0.18);
        break;
      case 'queens_wrath':
        this.playTone(720, 140, 0.3, 'sawtooth', 0.16, 0);
        this.playTone(1120, 320, 0.22, 'square', 0.1, 0.04);
        break;
      case 'final_boss':
        this.playTone(261, 523, 0.18, 'sawtooth', 0.15, 0);
        this.playTone(392, 784, 0.22, 'square', 0.15, 0.1);
        this.playTone(523, 1046, 0.35, 'triangle', 0.18, 0.2);
        break;
      case 'opp_whiff':
        this.playTone(280, 160, 0.14, 'sine', 0.06);
        break;
      case 'ko':
        // Classic boxing ring bell ding-ding-ding
        this.playTone(1320, 1300, 0.45, 'triangle', 0.16, 0);
        this.playTone(1320, 1300, 0.45, 'triangle', 0.14, 0.22);
        this.playTone(1320, 1300, 0.6, 'triangle', 0.14, 0.44);
        break;
      case 'victory':
        this.playTone(523, 523, 0.14, 'triangle', 0.12, 0);
        this.playTone(659, 659, 0.14, 'triangle', 0.12, 0.13);
        this.playTone(784, 784, 0.16, 'triangle', 0.13, 0.26);
        this.playTone(1046, 1046, 0.38, 'triangle', 0.16, 0.4);
        break;
    }
  }
}

export const arcadeAudio = new ArcadeAudioEngine();
