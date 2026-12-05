'use client';

export type SoundEffectType =
  | 'click'
  | 'success'
  | 'failure'
  | 'cubeTurn'
  | 'timerReady'
  | 'inspectionWarn'
  | 'pbFanfare';

interface AudioOptions {
  muted?: boolean;
  volume?: number;
}

class WebAudioService {
  private static instance: WebAudioService;
  private audioCtx: AudioContext | null = null;
  private muted = false;
  private volume = 0.8;

  private constructor() {}

  static getInstance(): WebAudioService {
    if (!WebAudioService.instance) {
      WebAudioService.instance = new WebAudioService();
    }
    return WebAudioService.instance;
  }

  configure(options: AudioOptions): void {
    if (typeof options.muted === 'boolean') {
      this.muted = options.muted;
    }
    if (typeof options.volume === 'number') {
      this.volume = Math.max(0, Math.min(1, options.volume));
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextClass) return null;

    if (!this.audioCtx) {
      this.audioCtx = new AudioContextClass();
    }

    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }

    return this.audioCtx;
  }

  playSound(type: SoundEffectType): void {
    if (this.muted || this.volume <= 0) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const masterGain = this.volume;

      switch (type) {
        case 'click': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(620, now);
          osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
          gain.gain.setValueAtTime(0.15 * masterGain, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.045);
          break;
        }

        case 'cubeTurn': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);
          gain.gain.setValueAtTime(0.12 * masterGain, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.055);
          break;
        }

        case 'success': {
          // Ascending C-major arpeggio: C5, E5, G5, C6
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.075;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.2 * masterGain, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.28);
          });
          break;
        }

        case 'failure': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(185, now);
          osc.frequency.exponentialRampToValueAtTime(82, now + 0.25);
          gain.gain.setValueAtTime(0.16 * masterGain, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
          break;
        }

        case 'timerReady': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1174.66, now + 0.04);
          gain.gain.setValueAtTime(0.16 * masterGain, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.14);
          break;
        }

        case 'inspectionWarn': {
          for (const offset of [0, 0.14]) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + offset;
            osc.type = 'square';
            osc.frequency.setValueAtTime(740, start);
            gain.gain.setValueAtTime(0.12 * masterGain, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.09);
          }
          break;
        }

        case 'pbFanfare': {
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.085;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.22 * masterGain, start + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.42);
          });
          break;
        }
      }
    } catch {
      // Silently ignore Web Audio unlock errors before first user gesture
    }
  }
}

export const audioService = WebAudioService.getInstance();
export default audioService;
