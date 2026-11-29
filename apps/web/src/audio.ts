/**
 * Game sounds. Board sounds and the fallback cries are synthesized live with the Web Audio API:
 * each cry is a few "syllables", a pitch glide through a vowel-ish filter.
 *
 * Recorded Pokémon voice clips are optional. They are read from the local, git-ignored
 * "Bg Music/sfx" folder, named "<face>-move.mp3" and "<face>-capture.mp3" (e.g. "torchic-move.mp3").
 * A piece with no clip, such as the King, uses its synthesized cry instead.
 */
import type { FaceId } from './theme';

export type VoiceKind = 'move' | 'capture';

const clipFiles = import.meta.glob('../../../Bg Music/sfx/*.{mp3,ogg,m4a,wav}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const CLIPS = new Map<string, string>(
  Object.entries(clipFiles).map(([path, url]) => [(path.split('/').pop() ?? path).replace(/\.[^.]+$/, '').toLowerCase(), url]),
);

type Wave = OscillatorType;
interface Syl {
  /** start and end pitch in Hz, optional mid pitch */
  f: [number, number] | [number, number, number];
  d: number; // seconds
  w?: Wave;
  vib?: number; // vibrato depth in Hz
  rate?: number; // vibrato rate
  gap?: number; // silence after
  q?: number; // filter resonance
  formant?: number; // bandpass centre
  noise?: number; // 0..1 mix of breath/noise
  g?: number; // gain
}

const CRIES: Record<FaceId, Syl[]> = {
  pawniard: [{ f: [1800, 1500], d: 0.06, w: 'square', g: 0.5, gap: 0.03 }, { f: [1400, 900], d: 0.12, w: 'sawtooth', formant: 1600 }],
  bisharp: [{ f: [900, 1300], d: 0.08, w: 'sawtooth', gap: 0.02 }, { f: [1500, 700], d: 0.18, w: 'square', formant: 1400, vib: 30, rate: 30 }],
  kingambit: [{ f: [260, 300], d: 0.16, w: 'sawtooth', formant: 700, gap: 0.04 }, { f: [200, 330, 180], d: 0.42, w: 'sawtooth', formant: 600, vib: 12, rate: 7, noise: 0.15 }],
  torchic: [{ f: [1600, 2100], d: 0.07, w: 'sine', gap: 0.04 }, { f: [2200, 1700], d: 0.12, w: 'triangle' }],
  combusken: [{ f: [800, 1300], d: 0.08, w: 'square', formant: 1500, gap: 0.03 }, { f: [1200, 900], d: 0.08, w: 'square', formant: 1400, gap: 0.03 }, { f: [1500, 1900, 1100], d: 0.2, w: 'sawtooth', formant: 1800 }],
  blaziken: [{ f: [300, 500], d: 0.1, w: 'sawtooth', formant: 900, gap: 0.02 }, { f: [600, 900, 420], d: 0.5, w: 'sawtooth', formant: 1100, vib: 25, rate: 9, noise: 0.35, g: 0.9 }],
  froakie: [{ f: [500, 320], d: 0.1, w: 'sine', gap: 0.05 }, { f: [700, 1100], d: 0.12, w: 'triangle' }],
  frogadier: [{ f: [600, 380], d: 0.07, w: 'triangle', gap: 0.03 }, { f: [800, 500], d: 0.07, w: 'triangle', gap: 0.03 }, { f: [900, 1300], d: 0.12, w: 'sine' }],
  greninja: [{ f: [500, 700], d: 0.08, w: 'sawtooth', formant: 1000, gap: 0.02 }, { f: [1300, 1600], d: 0.08, w: 'square', formant: 1700, gap: 0.02 }, { f: [900, 500], d: 0.18, w: 'sawtooth', formant: 900, noise: 0.5 }],
  gastly: [{ f: [180, 260, 150], d: 0.7, w: 'triangle', vib: 40, rate: 5, noise: 0.4, formant: 500 }],
  haunter: [{ f: [500, 450], d: 0.07, w: 'triangle', gap: 0.05 }, { f: [520, 470], d: 0.07, w: 'triangle', gap: 0.05 }, { f: [560, 480], d: 0.08, w: 'triangle', gap: 0.05 }, { f: [380, 600, 260], d: 0.3, w: 'sawtooth', formant: 800, vib: 20, rate: 8 }],
  gengar: [{ f: [220, 200], d: 0.08, w: 'sawtooth', formant: 600, gap: 0.05 }, { f: [230, 210], d: 0.08, w: 'sawtooth', formant: 600, gap: 0.05 }, { f: [250, 220], d: 0.09, w: 'sawtooth', formant: 600, gap: 0.06 }, { f: [180, 320, 140], d: 0.4, w: 'sawtooth', formant: 700, vib: 15, rate: 6 }],
  pichu: [{ f: [1500, 1900], d: 0.06, w: 'triangle', gap: 0.04 }, { f: [1700, 2300, 1600], d: 0.18, w: 'triangle', vib: 40, rate: 14 }],
  pikachu: [{ f: [1000, 1250], d: 0.07, w: 'square', formant: 1400, gap: 0.03 }, { f: [1150, 900], d: 0.09, w: 'square', formant: 1300, gap: 0.07 }, { f: [1000, 1250], d: 0.07, w: 'square', formant: 1400, gap: 0.03 }, { f: [1150, 900], d: 0.11, w: 'square', formant: 1300 }],
  raichu: [{ f: [500, 750], d: 0.12, w: 'sawtooth', formant: 1000, gap: 0.03 }, { f: [800, 1150, 600], d: 0.34, w: 'sawtooth', formant: 1200, vib: 20, rate: 9, noise: 0.15 }],
  ash: [{ f: [1300, 1300], d: 0.1, w: 'sine', gap: 0.03 }, { f: [1750, 1750], d: 0.18, w: 'sine', vib: 10, rate: 6 }],
  kalosash: [{ f: [1170, 1170], d: 0.09, w: 'sine', gap: 0.02 }, { f: [1470, 1470], d: 0.09, w: 'sine', gap: 0.02 }, { f: [1750, 1750], d: 0.2, w: 'sine', vib: 12, rate: 6 }],
  championash: [{ f: [1050, 1050], d: 0.09, w: 'sine', gap: 0.02 }, { f: [1320, 1320], d: 0.09, w: 'sine', gap: 0.02 }, { f: [1570, 1570], d: 0.09, w: 'sine', gap: 0.02 }, { f: [2100, 2100], d: 0.3, w: 'sine', vib: 14, rate: 6 }],
};

class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private _volume = 0.6;
  private _muted = false;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private voiceSrc: AudioBufferSourceNode | null = null;

  constructor() {
    try {
      const v = localStorage.getItem('pokechess.volume');
      const m = localStorage.getItem('pokechess.muted');
      if (v !== null) this._volume = Number(v);
      if (m !== null) this._muted = m === '1';
    } catch {
      /* storage blocked: use defaults */
    }
  }

  get volume() {
    return this._volume;
  }
  get muted() {
    return this._muted;
  }
  setVolume(v: number) {
    this._volume = v;
    this.apply();
    try {
      localStorage.setItem('pokechess.volume', String(v));
    } catch {
      /* ignore */
    }
  }
  setMuted(m: boolean) {
    this._muted = m;
    this.apply();
    try {
      localStorage.setItem('pokechess.muted', m ? '1' : '0');
    } catch {
      /* ignore */
    }
  }
  private apply() {
    if (this.master) this.master.gain.value = this._muted ? 0 : this._volume * 0.5;
  }

  private ac(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.apply();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private noiseBuffer(ctx: AudioContext): AudioBuffer {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private syl(ctx: AudioContext, s: Syl, t: number) {
    const out = ctx.createGain();
    const peak = (s.g ?? 0.7) * 0.5;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.015, s.d / 4));
    out.gain.setValueAtTime(peak, t + s.d * 0.7);
    out.gain.exponentialRampToValueAtTime(0.0001, t + s.d);

    let dest: AudioNode = out;
    if (s.formant) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = s.formant;
      bp.Q.value = s.q ?? 1.2;
      bp.connect(out);
      dest = bp;
    }

    const osc = ctx.createOscillator();
    osc.type = s.w ?? 'sine';
    const [a, b, c] = s.f;
    osc.frequency.setValueAtTime(a, t);
    if (c !== undefined) {
      osc.frequency.linearRampToValueAtTime(b, t + s.d * 0.45);
      osc.frequency.linearRampToValueAtTime(c, t + s.d);
    } else {
      osc.frequency.linearRampToValueAtTime(b, t + s.d);
    }
    if (s.vib) {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = s.rate ?? 6;
      lg.gain.value = s.vib;
      lfo.connect(lg).connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + s.d);
    }
    const og = ctx.createGain();
    og.gain.value = 1 - (s.noise ?? 0);
    osc.connect(og).connect(dest);
    osc.start(t);
    osc.stop(t + s.d + 0.02);

    if (s.noise) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer(ctx);
      const ng = ctx.createGain();
      ng.gain.value = s.noise * 0.6;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = (a + b) * 1.5;
      n.connect(hp).connect(ng).connect(dest);
      n.start(t);
      n.stop(t + s.d);
    }
    out.connect(this.master!);
  }

  private seq(syls: Syl[], delay = 0) {
    const ctx = this.ac();
    if (!ctx || this._muted) return;
    let t = ctx.currentTime + 0.01 + delay;
    for (const s of syls) {
      this.syl(ctx, s, t);
      t += s.d + (s.gap ?? 0);
    }
  }

  cry(id: FaceId, delay = 0) {
    this.seq(CRIES[id], delay);
  }

  /** True when recorded voice clips were found. */
  get hasClips() {
    return CLIPS.size > 0;
  }

  private clip(key: string): Promise<AudioBuffer | null> {
    const url = CLIPS.get(key);
    const ctx = this.ac();
    if (!url || !ctx) return Promise.resolve(null);
    let p = this.buffers.get(key);
    if (!p) {
      p = fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null);
      this.buffers.set(key, p);
    }
    return p;
  }

  /** Fetch and decode every voice clip ahead of time, so the first move is not late. */
  preload() {
    for (const key of CLIPS.keys()) void this.clip(key);
  }

  /** A piece's voice for a move or a capture: its recorded clip if there is one, else its synthesized cry. */
  voice(id: FaceId, kind: VoiceKind, delay = 0) {
    const key = `${id}-${kind}`;
    if (!CLIPS.has(key)) {
      this.cry(id, delay);
      return;
    }
    const ctx = this.ac();
    if (!ctx || this._muted) return;
    const when = ctx.currentTime + delay;
    void this.clip(key).then((buf) => {
      const at = Math.max(when, ctx.currentTime);
      if (!buf) {
        this.cry(id, at - ctx.currentTime);
        return;
      }
      // One voice at a time: a new move cuts off the previous Pokémon.
      try {
        this.voiceSrc?.stop(at);
      } catch {
        /* already stopped */
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = 0.9;
      src.connect(g).connect(this.master!);
      src.start(at);
      this.voiceSrc = src;
    });
  }

  move() {
    const ctx = this.ac();
    if (!ctx || this._muted) return;
    const t = ctx.currentTime + 0.005;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 900;
    bp.Q.value = 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    n.connect(bp).connect(g).connect(this.master!);
    n.start(t);
    n.stop(t + 0.08);
  }

  capture() {
    this.seq([
      { f: [900, 300], d: 0.12, w: 'square', g: 0.6, formant: 1200 },
      { f: [1600, 2400], d: 0.18, w: 'sine', g: 0.35 },
    ]);
  }

  check() {
    this.seq([
      { f: [880, 880], d: 0.09, w: 'square', g: 0.4, gap: 0.04 },
      { f: [660, 660], d: 0.14, w: 'square', g: 0.4 },
    ]);
  }

  evolve(delay = 0) {
    const notes = [523, 659, 784, 1047, 1319, 1568];
    this.seq(
      notes.map((n, i) => ({ f: [n, n] as [number, number], d: i === notes.length - 1 ? 0.35 : 0.08, w: 'triangle' as Wave, g: 0.5, vib: i === notes.length - 1 ? 8 : 0, rate: 7 })),
      delay,
    );
  }

  power() {
    this.seq([{ f: [400, 1600], d: 0.16, w: 'sine', g: 0.35, vib: 30, rate: 20 }]);
  }

  lowTime() {
    this.seq([{ f: [1200, 1200], d: 0.06, w: 'square', g: 0.25 }]);
  }

  gameOver(win: boolean) {
    const notes = win ? [784, 988, 1175, 1568] : [523, 466, 392, 262];
    this.seq(notes.map((n, i) => ({ f: [n, n] as [number, number], d: i === 3 ? 0.4 : 0.14, w: 'triangle' as Wave, g: 0.5, gap: 0.02 })));
  }
}

export const sound = new Sound();
