"use client";
/**
 * Centralised audio service.
 *  - Sound effects: synthesised with Web Audio (always available offline).
 *  - Music: procedural, gentle, per-world tunes.
 *  - Voice: recorded clips first (public/sounds/voice/<lang>/<key>.mp3),
 *    then the device's speech synthesis, otherwise silent (the game stays fully playable).
 * Nothing plays before the first user gesture, and levels are kept soft.
 */
import type { Lang, MusicTheme } from "@/types";
import { translate } from "@/services/translation";
import { numberWords } from "@/services/translation/numberWords";
import manifest from "@/data/voice-manifest.json";
import { playSfx, type SfxName } from "./sfx";
import { MusicPlayer } from "./music";

export type { SfxName } from "./sfx";

/** A spoken part: a voice key ("voice.howMany" or "howMany") or a number. */
export type VoicePart = string | number;

interface AudioConfig {
  sound: boolean;
  music: boolean;
  voice: boolean;
  volume: number;
  muted: boolean;
  lang: Lang;
}

const MUSIC_LEVEL = 0.18; // relative to master – music is always quiet
const recorded: Record<Lang, Set<string>> = {
  en: new Set((manifest as Record<string, string[]>).en ?? []),
  km: new Set((manifest as Record<string, string[]>).km ?? []),
};

export function clipId(key: string): string {
  return key.replace(/^voice\./, "").replace(/\./g, "-");
}

type CaptionListener = (text: string | null) => void;

class AudioService {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private music: MusicPlayer | null = null;
  private wantedTheme: MusicTheme | null = null;
  private cfg: AudioConfig = { sound: true, music: true, voice: true, volume: 0.8, muted: false, lang: "en" };
  private token = 0;
  private currentAudio: HTMLAudioElement | null = null;
  private clipCache = new Map<string, HTMLAudioElement>();
  private captionListeners = new Set<CaptionListener>();
  private unlocked = false;
  speaking = false;

  /** Must be called from a user gesture (tap / click / key). */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.effectiveVolume;
        this.master.connect(this.ctx.destination);
        this.sfxBus = this.ctx.createGain();
        this.sfxBus.connect(this.master);
        this.music = new MusicPlayer(this.ctx, this.master);
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === "suspended") void this.ctx.resume().catch(() => undefined);
    if (!this.unlocked) {
      this.unlocked = true;
      // iOS needs a speech call inside a gesture once
      try {
        if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
      } catch {
        /* ignore */
      }
      if (this.wantedTheme) this.playMusic(this.wantedTheme);
    }
  }

  get isUnlocked() {
    return this.unlocked;
  }

  configure(cfg: Partial<AudioConfig>) {
    const prevLang = this.cfg.lang;
    this.cfg = { ...this.cfg, ...cfg };
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.effectiveVolume, this.ctx.currentTime, 0.05);
    if (!this.cfg.music || this.cfg.muted) this.music?.stop();
    else if (this.wantedTheme && this.unlocked) this.playMusic(this.wantedTheme);
    if (!this.cfg.voice || this.cfg.muted || prevLang !== this.cfg.lang) this.stopVoice();
  }

  private get effectiveVolume() {
    return this.cfg.muted ? 0 : this.cfg.volume;
  }

  sfx(name: SfxName, n = 1) {
    if (!this.cfg.sound || this.cfg.muted || !this.ctx || !this.sfxBus) return;
    try {
      playSfx(this.ctx, this.sfxBus, name, n);
    } catch {
      /* audio is optional */
    }
  }

  playMusic(theme: MusicTheme) {
    this.wantedTheme = theme;
    if (!this.cfg.music || this.cfg.muted || !this.music || !this.unlocked) return;
    // duck music while speaking
    this.music.play(theme, this.speaking ? MUSIC_LEVEL * 0.4 : MUSIC_LEVEL);
  }

  stopMusic() {
    this.wantedTheme = null;
    this.music?.stop();
  }

  pauseAll() {
    this.music?.stop();
    this.stopVoice();
  }

  resumeAll() {
    if (this.wantedTheme) this.playMusic(this.wantedTheme);
  }

  onCaption(fn: CaptionListener) {
    this.captionListeners.add(fn);
    return () => {
      this.captionListeners.delete(fn);
    };
  }

  private emitCaption(text: string | null) {
    this.captionListeners.forEach((fn) => fn(text));
  }

  hasRecorded(lang: Lang) {
    return recorded[lang].size > 0;
  }

  private voicesFor(lang: Lang): SpeechSynthesisVoice[] {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
    return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(lang));
  }

  /**
   * A natural-sounding device voice (neural / online / premium), e.g. Edge "Microsoft Ava Online (Natural)",
   * "Microsoft Sreymom Online (Natural) – Khmer", Google voices on Android/Chrome, Apple Samantha / enhanced voices.
   * When one exists it sounds warmer than the bundled clips, so it is used first.
   */
  naturalVoice(lang: Lang): SpeechSynthesisVoice | null {
    const matches = this.voicesFor(lang);
    const rank = (v: SpeechSynthesisVoice) => {
      const n = v.name.toLowerCase();
      if (/zira|david|mark|espeak/.test(n)) return -1; // older robotic desktop voices
      if (/natural|neural/.test(n)) return 4;
      if (/premium|enhanced|siri/.test(n)) return 3;
      if (/google/.test(n)) return 2;
      if (/samantha|karen|moira|tessa/.test(n)) return 1;
      return -1;
    };
    const femaleFirst = (v: SpeechSynthesisVoice) => (/ava|aria|jenny|emma|ana|sreymom|female|samantha/i.test(v.name) ? 0.5 : 0);
    const best = matches.map((v) => ({ v, r: rank(v) + femaleFirst(v) })).filter((x) => x.r >= 1).sort((a, b) => b.r - a.r)[0];
    return best?.v ?? null;
  }

  speechVoice(lang: Lang): SpeechSynthesisVoice | null {
    const natural = this.naturalVoice(lang);
    if (natural) return natural;
    const matches = this.voicesFor(lang);
    if (!matches.length) return null;
    return matches.find((m) => m.localService) ?? matches[0];
  }

  canSpeak(lang: Lang): boolean {
    return this.hasRecorded(lang) || this.speechVoice(lang) !== null;
  }

  stopVoice() {
    this.token++;
    this.speaking = false;
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    this.emitCaption(null);
  }

  /** Speak a sequence of phrases/numbers. Resolves when finished (or interrupted). */
  async say(parts: VoicePart[], opts: { caption?: string } = {}): Promise<void> {
    this.stopVoice();
    const token = this.token;
    const lang = this.cfg.lang;
    // numbers 0–100 have their own phrases (and recorded clips); bigger numbers are spelled out
    const items: Array<{ key?: string; text: string; num: boolean }> = parts
      .map((p) => {
        if (typeof p === "number") {
          const v = Math.max(0, Math.round(p));
          return v <= 100 ? { key: `voice.n${v}`, text: translate(lang, `voice.n${v}`), num: true } : { text: numberWords(v, lang), num: true };
        }
        const key = p.startsWith("voice.") ? p : `voice.${p}`;
        return { key, text: translate(lang, key), num: false };
      })
      .filter((it) => it.text.trim().length > 0);
    const caption = opts.caption ?? items.map((it) => it.text).join(" ");
    this.emitCaption(caption);
    if (!this.cfg.voice || this.cfg.muted || !this.unlocked) {
      return;
    }
    this.speaking = true;
    if (this.wantedTheme && this.cfg.music) this.music?.setLevel(MUSIC_LEVEL * 0.4);

    // Bundled natural (neural) clips first – same warm voice on every device, also offline.
    // Any phrase without a clip uses the device voice (natural voices preferred).
    const segments: Array<{ clip?: string; text?: string; num?: boolean }> = [];
    for (const it of items) {
      const id = it.key ? clipId(it.key) : "";
      const isNum = it.num;
      if (id && recorded[lang].has(id)) segments.push({ clip: id });
      else {
        const text = it.text;
        const last = segments[segments.length - 1];
        // counting "one, two, three" gets small pauses between numbers
        if (last && last.text !== undefined) last.text += (last.num && isNum ? ", " : " ") + text;
        else segments.push({ text });
        segments[segments.length - 1].num = isNum;
      }
    }
    try {
      for (const seg of segments) {
        if (token !== this.token) return;
        if (seg.clip) {
          await this.playClip(lang, seg.clip, token);
          await new Promise((r) => setTimeout(r, 140)); // short breath between clips
        }
        else if (seg.text) await this.speakText(seg.text, lang, token);
      }
    } finally {
      if (token === this.token) {
        this.speaking = false;
        if (this.wantedTheme && this.cfg.music) this.music?.setLevel(MUSIC_LEVEL);
      }
    }
  }

  private playClip(lang: Lang, id: string, token: number): Promise<void> {
    return new Promise((resolve) => {
      const src = `/sounds/voice/${lang}/${id}.mp3`;
      let el = this.clipCache.get(src);
      if (!el) {
        el = new Audio(src);
        el.preload = "auto";
        this.clipCache.set(src, el);
      }
      if (token !== this.token) return resolve();
      el.currentTime = 0;
      el.volume = Math.min(1, this.effectiveVolume + 0.1);
      this.currentAudio = el;
      const done = () => {
        el!.onended = null;
        el!.onerror = null;
        resolve();
      };
      el.onended = done;
      el.onerror = done;
      el.play().catch(done);
    });
  }

  private speakText(text: string, lang: Lang, token: number): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve();
      const voice = this.speechVoice(lang);
      if (!voice || token !== this.token) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = lang === "km" ? 0.8 : 0.85; // slow and clear for little ears
      u.pitch = 1.1;
      u.volume = Math.min(1, this.effectiveVolume + 0.1);
      const timeout = setTimeout(resolve, 2500 + text.length * 120); // never hang the game
      u.onend = () => {
        clearTimeout(timeout);
        resolve();
      };
      u.onerror = () => {
        clearTimeout(timeout);
        resolve();
      };
      window.speechSynthesis.speak(u);
    });
  }
}

export const audio = new AudioService();
