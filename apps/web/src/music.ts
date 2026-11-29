/**
 * Background music from the repo's local "Bg Music" folder (git-ignored, so it is never committed
 * or published from the repo). If the folder is missing or empty, there is simply no music.
 */
const found = import.meta.glob('../../../Bg Music/*.{mp3,ogg,m4a,wav,MP3}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

interface Track {
  name: string;
  url: string;
}

const TRACKS: Track[] = Object.entries(found).map(([path, url]) => ({ name: decodeURIComponent(path.split('/').pop() ?? path), url }));

/** The first track for each moment; after it, tracks are picked at random. */
const FIRST: Record<'menu' | 'battle', RegExp> = {
  menu: /theme song/i,
  battle: /burning battle/i,
};

class Music {
  private audio: HTMLAudioElement | null = null;
  private current: Track | null = null;
  private _muted = false;
  private _volume = 0.6;
  private waitingForGesture = false;

  constructor() {
    try {
      this._muted = localStorage.getItem('pokechess.musicMuted') === '1';
    } catch {
      /* ignore */
    }
  }

  get available() {
    return TRACKS.length > 0;
  }
  get muted() {
    return this._muted;
  }
  get trackName() {
    return this.current?.name.replace(/\.[a-z0-9]+$/i, '') ?? '';
  }

  /** Master volume from the volume slider; music sits a bit under the sound effects. */
  setVolume(v: number) {
    this._volume = v;
    if (this.audio) this.audio.volume = Math.min(1, v * 0.45);
  }

  setMuted(m: boolean) {
    this._muted = m;
    try {
      localStorage.setItem('pokechess.musicMuted', m ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (!this.audio) return;
    if (m) this.audio.pause();
    else void this.tryPlay();
  }

  /** Start the playlist for a moment: its fixed first track, then random tracks. */
  start(moment: 'menu' | 'battle') {
    if (!this.available) return;
    const first = TRACKS.find((t) => FIRST[moment].test(t.name)) ?? this.randomTrack();
    this.load(first);
  }

  private randomTrack(): Track {
    const pool = TRACKS.length > 1 ? TRACKS.filter((t) => t !== this.current) : TRACKS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private load(track: Track) {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.addEventListener('ended', () => this.load(this.randomTrack()));
    }
    this.current = track;
    this.audio.src = track.url;
    this.audio.volume = Math.min(1, this._volume * 0.45);
    if (!this._muted) void this.tryPlay();
  }

  private async tryPlay() {
    if (!this.audio) return;
    try {
      await this.audio.play();
    } catch {
      // Browsers block sound until the visitor clicks or presses a key. Start on the first one.
      if (this.waitingForGesture) return;
      this.waitingForGesture = true;
      const go = () => {
        this.waitingForGesture = false;
        window.removeEventListener('pointerdown', go);
        window.removeEventListener('keydown', go);
        if (!this._muted) void this.audio?.play().catch(() => {});
      };
      window.addEventListener('pointerdown', go);
      window.addEventListener('keydown', go);
    }
  }
}

export const music = new Music();
