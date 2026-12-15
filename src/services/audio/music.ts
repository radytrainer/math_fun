import type { MusicTheme } from "@/types";

/** Gentle procedural background music – a different tune & instrument per world. */
interface Song {
  bpm: number;
  wave: OscillatorType;
  root: number; // MIDI note
  scale: number[];
  melody: number[]; // scale degrees, -1 = rest
  bass: number[]; // scale degrees per bar
}

const MAJOR_PENTA = [0, 2, 4, 7, 9];
const SONGS: Record<MusicTheme, Song> = {
  map: { bpm: 96, wave: "triangle", root: 72, scale: MAJOR_PENTA, melody: [0, 2, 4, 2, 3, 4, -1, 2, 1, 0, 1, 2, 0, -1, -1, -1], bass: [0, 3, 4, 0] },
  meadow: { bpm: 100, wave: "sine", root: 74, scale: MAJOR_PENTA, melody: [0, 1, 2, 4, 2, 1, 0, -1, 2, 3, 4, 3, 2, -1, 0, -1], bass: [0, 0, 3, 4] },
  garden: { bpm: 108, wave: "triangle", root: 72, scale: [0, 2, 4, 5, 7, 9, 11], melody: [4, 2, 0, 2, 4, 4, 4, -1, 3, 3, 3, -1, 4, 6, 6, -1], bass: [0, 3, 4, 0] },
  forest: { bpm: 88, wave: "sine", root: 69, scale: MAJOR_PENTA, melody: [0, -1, 2, 1, 0, -1, 3, -1, 4, 3, 2, -1, 1, -1, 0, -1], bass: [0, 2, 3, 0] },
  pond: { bpm: 104, wave: "sine", root: 72, scale: MAJOR_PENTA, melody: [0, 2, 4, -1, 4, 2, 4, 3, 2, -1, 1, 2, 0, -1, 4, -1], bass: [0, 3, 4, 3] },
  factory: { bpm: 120, wave: "square", root: 67, scale: [0, 2, 4, 5, 7, 9, 11], melody: [0, 2, 4, 2, 0, 2, 4, -1, 5, 4, 2, 4, 0, -1, 0, -1], bass: [0, 4, 3, 4] },
  party: { bpm: 116, wave: "triangle", root: 76, scale: [0, 2, 4, 5, 7, 9, 11], melody: [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0, -1], bass: [0, 3, 0, 4] },
  games: { bpm: 112, wave: "triangle", root: 71, scale: MAJOR_PENTA, melody: [2, 3, 4, -1, 4, 3, 2, 0, 1, 2, -1, 0, 1, -1, 0, -1], bass: [0, 3, 4, 3] },
};

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class MusicPlayer {
  private ctx: AudioContext;
  private out: GainNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextTime = 0;
  private song: Song | null = null;
  theme: MusicTheme | null = null;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(destination);
  }

  play(theme: MusicTheme, level: number) {
    if (this.theme === theme && this.timer) {
      this.setLevel(level);
      return;
    }
    this.stop(true);
    this.theme = theme;
    this.song = SONGS[theme];
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.setLevel(level);
    this.timer = setInterval(() => this.schedule(), 80);
  }

  setLevel(level: number) {
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(level, now, 0.4);
  }

  stop(immediate = false) {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.theme = null;
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, immediate ? 0.05 : 0.3);
  }

  private note(freq: number, at: number, dur: number, gain: number, wave: OscillatorType) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = wave;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(this.out);
    o.start(at);
    o.stop(at + dur + 0.05);
  }

  private schedule() {
    const song = this.song;
    if (!song) return;
    const stepDur = 60 / song.bpm / 2; // eighth notes
    while (this.nextTime < this.ctx.currentTime + 0.3) {
      const deg = song.melody[this.step % song.melody.length];
      const scaleNote = (d: number) => song.root + song.scale[d % song.scale.length] + 12 * Math.floor(d / song.scale.length);
      if (deg >= 0) this.note(midi(scaleNote(deg)), this.nextTime, stepDur * 1.6, song.wave === "square" ? 0.05 : 0.12, song.wave);
      if (this.step % 8 === 0) {
        const bar = Math.floor(this.step / 8) % song.bass.length;
        this.note(midi(scaleNote(song.bass[bar]) - 24), this.nextTime, stepDur * 7, 0.12, "sine");
      }
      this.nextTime += stepDur;
      this.step++;
    }
  }
}
