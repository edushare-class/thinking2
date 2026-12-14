class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    startOffset = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playWarDrum(): void {
    this.playTone(135, 0.38, 'triangle', 0.28, 0, 52);
    this.playTone(115, 0.34, 'sine', 0.24, 0.22, 46);
    this.playTone(150, 0.55, 'triangle', 0.3, 0.44, 42);
    this.playTone(587.3, 0.5, 'sine', 0.09, 0.55, 880);
  }

  public playClick(): void {
    this.playTone(520, 0.07, 'triangle', 0.1, 0, 680);
  }

  public playLock(): void {
    this.playTone(440, 0.09, 'triangle', 0.14, 0, 440);
    this.playTone(659.25, 0.16, 'sine', 0.16, 0.08, 659.25);
  }

  public playTick(urgent = false): void {
    if (urgent) {
      this.playTone(920, 0.07, 'square', 0.07, 0, 720);
    } else {
      this.playTone(640, 0.045, 'triangle', 0.055, 0, 520);
    }
  }

  public playTimeUp(): void {
    this.playTone(520, 0.65, 'triangle', 0.2, 0, 260);
    this.playTone(392, 0.75, 'sine', 0.22, 0.12, 196);
    this.playTone(261.6, 0.85, 'sawtooth', 0.07, 0.22, 130);
  }

  public playCorrect(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.24, 'triangle', 0.14, i * 0.075));
  }

  public playWrong(): void {
    this.playTone(240, 0.22, 'sawtooth', 0.1, 0, 185);
    this.playTone(170, 0.36, 'sawtooth', 0.12, 0.18, 120);
  }

  public playHopeStar(): void {
    const notes = [587.33, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((n, i) => this.playTone(n, 0.32, 'sine', 0.13, i * 0.065));
  }

  public playVictory(): void {
    const seq: [number, number, number][] = [
      [523.25, 0.18, 0],
      [659.25, 0.18, 0.14],
      [783.99, 0.18, 0.28],
      [1046.5, 0.45, 0.42],
      [783.99, 0.18, 0.78],
      [1046.5, 0.75, 0.94],
    ];
    for (const [freq, dur, offset] of seq) {
      this.playTone(freq, dur, 'triangle', 0.15, offset);
      this.playTone(freq / 2, dur, 'sine', 0.08, offset);
    }
  }
}

export const gameAudio = new GameAudioEngine();
