import type { Operation, OutfitId } from "@/types";
import { BADGES, CHEST_EVERY, OUTFITS, STICKERS, STICKER_EVERY, TOYS } from "@/data/rewards";
import { WORLDS, activitiesFor } from "@/data/worlds";
import type { AgeGroup } from "../age";
import { GAME_IDS } from "@/data/games";
import { adapt, initialAdaptive, type AdaptiveState, type DifficultyPreset } from "../difficulty-engine";
import { defaultRng, pick, type Rng } from "../random";

export interface ActivityStat {
  plays: number;
  completions: number;
  correct: number;
  wrong: number;
  lastPlayed: number;
}

export interface OpStat {
  correct: number;
  wrong: number;
  questions: number;
  adaptive: AdaptiveState;
}

export interface HistoryEntry {
  key: string;
  date: number;
  attempts: number;
  correct: number;
  wrong: number;
}

export interface ProgressState {
  stars: number;
  completions: number;
  activities: Record<string, ActivityStat>;
  ops: Record<Operation, OpStat>;
  history: HistoryEntry[];
  sessions: number;
  stickers: string[];
  badges: string[];
  outfits: OutfitId[];
  equipped: OutfitId | null;
  toys: string[];
  chests: number;
  chestsEarned: number;
  playDate: string;
  playSeconds: number;
}

export type RewardEvent =
  | { type: "star"; amount: number }
  | { type: "sticker"; id: string }
  | { type: "chest" }
  | { type: "badge"; id: string }
  | { type: "outfit"; id: OutfitId };

export const OPERATIONS: Operation[] = ["counting", "addition", "subtraction", "multiplication", "division"];

export function initialProgress(preset: DifficultyPreset = "growing"): ProgressState {
  const ops = Object.fromEntries(
    OPERATIONS.map((op) => [op, { correct: 0, wrong: 0, questions: 0, adaptive: initialAdaptive(preset) }]),
  ) as Record<Operation, OpStat>;
  return {
    stars: 0,
    completions: 0,
    activities: {},
    ops,
    history: [],
    sessions: 0,
    stickers: [],
    badges: [],
    outfits: [],
    equipped: null,
    toys: [],
    chests: 0,
    chestsEarned: 0,
    playDate: "",
    playSeconds: 0,
  };
}

const emptyStat = (): ActivityStat => ({ plays: 0, completions: 0, correct: 0, wrong: 0, lastPlayed: 0 });

/** Records one finished question (with how many wrong tries it took) and adapts difficulty. */
export function recordQuestion(
  s: ProgressState,
  op: Operation,
  mistakes: number,
  preset: DifficultyPreset,
): ProgressState {
  const cur = s.ops[op] ?? { correct: 0, wrong: 0, questions: 0, adaptive: initialAdaptive(preset) };
  return {
    ...s,
    ops: {
      ...s.ops,
      [op]: {
        correct: cur.correct + 1,
        wrong: cur.wrong + mistakes,
        questions: cur.questions + 1,
        adaptive: adapt(cur.adaptive, mistakes, preset),
      },
    },
  };
}

export function recordStart(s: ProgressState, key: string): ProgressState {
  const stat = s.activities[key] ?? emptyStat();
  return { ...s, activities: { ...s.activities, [key]: { ...stat, plays: stat.plays + 1, lastPlayed: Date.now() } } };
}

/**
 * Completing an activity or mini-game always earns a star (effort is rewarded),
 * and may unlock stickers, chests, outfits and badges. Nothing is ever taken away.
 */
export function completeActivity(
  s: ProgressState,
  key: string,
  result: { correct: number; wrong: number },
  rng: Rng = defaultRng,
  age: AgeGroup | null = null,
): { state: ProgressState; rewards: RewardEvent[] } {
  const rewards: RewardEvent[] = [];
  const stat = s.activities[key] ?? emptyStat();
  const firstTime = stat.completions === 0;
  const starGain = firstTime ? 2 : 1;
  let next: ProgressState = {
    ...s,
    stars: s.stars + starGain,
    completions: s.completions + 1,
    activities: {
      ...s.activities,
      [key]: {
        ...stat,
        completions: stat.completions + 1,
        correct: stat.correct + result.correct,
        wrong: stat.wrong + result.wrong,
        lastPlayed: Date.now(),
      },
    },
    history: [
      { key, date: Date.now(), attempts: result.correct + result.wrong, correct: result.correct, wrong: result.wrong },
      ...s.history,
    ].slice(0, 300),
  };
  rewards.push({ type: "star", amount: starGain });

  // Sticker every N completions
  if (next.completions % STICKER_EVERY === 0) {
    const remaining = STICKERS.filter((st) => !next.stickers.includes(st.id));
    if (remaining.length) {
      const sticker = remaining[0].id;
      next = { ...next, stickers: [...next.stickers, sticker] };
      rewards.push({ type: "sticker", id: sticker });
    }
  }

  // Treasure chest every N stars
  const chestsDue = Math.floor(next.stars / CHEST_EVERY);
  if (chestsDue > next.chestsEarned) {
    const add = chestsDue - next.chestsEarned;
    next = { ...next, chests: next.chests + add, chestsEarned: chestsDue };
    rewards.push({ type: "chest" });
  }

  // Outfits by star thresholds
  for (const o of OUTFITS) {
    if (next.stars >= o.stars && !next.outfits.includes(o.id)) {
      next = { ...next, outfits: [...next.outfits, o.id] };
      rewards.push({ type: "outfit", id: o.id });
    }
  }

  // Badges
  const earn = (id: string) => {
    if (!next.badges.includes(id) && BADGES.some((b) => b.id === id)) {
      next = { ...next, badges: [...next.badges, id] };
      rewards.push({ type: "badge", id });
    }
  };
  earn("b-first-star");
  if (next.stars >= 10) earn("b-ten-stars");
  for (const w of WORLDS) {
    // a world badge = every game this child can see in that world played once
    const list = activitiesFor(w, age);
    if (list.length && list.every((a) => (next.activities[`${w.id}/${a.id}`]?.completions ?? 0) > 0)) earn(`b-${w.id}`);
  }
  if (GAME_IDS.every((g) => (next.activities[`games/${g}`]?.completions ?? 0) > 0)) earn("b-game-explorer");

  void rng;
  return { state: next, rewards };
}

/** Opens one treasure chest and returns the toy inside (new toys first). */
export function openChest(s: ProgressState, rng: Rng = defaultRng): { state: ProgressState; toy: string | null } {
  if (s.chests <= 0) return { state: s, toy: null };
  const fresh = TOYS.filter((t) => !s.toys.includes(t.id));
  const toy = fresh.length ? fresh[0].id : pick(rng, TOYS).id;
  return {
    state: { ...s, chests: s.chests - 1, toys: s.toys.includes(toy) ? s.toys : [...s.toys, toy] },
    toy,
  };
}

/**
 * Every game inside an open world can be played straight away – children pick whatever looks fun.
 * (Worlds themselves still open one after another; see isWorldUnlocked.)
 */
export function isActivityUnlocked(_s: ProgressState, worldId: string, index: number, _unlockAll: boolean): boolean {
  const world = WORLDS.find((w) => w.id === worldId);
  return !!world && index >= 0 && index < world.activities.length;
}

/**
 * A world opens when the world before it has at least two activities finished.
 * A world the child has already played in stays open (e.g. after a new world is inserted before it).
 */
export function isWorldUnlocked(s: ProgressState, worldIndex: number, unlockAll: boolean): boolean {
  if (unlockAll || worldIndex === 0) return true;
  const self = WORLDS[worldIndex];
  if (self && self.activities.some((a) => (s.activities[`${self.id}/${a.id}`]?.completions ?? 0) > 0)) return true;
  const prev = WORLDS[worldIndex - 1];
  const done = prev.activities.filter((a) => (s.activities[`${prev.id}/${a.id}`]?.completions ?? 0) > 0).length;
  return done >= 2;
}

export function worldProgress(s: ProgressState, worldId: string, age: AgeGroup | null = null) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return { done: 0, total: 0, stars: 0 };
  const list = activitiesFor(world, age);
  let done = 0;
  let stars = 0;
  for (const a of list) {
    const c = s.activities[`${worldId}/${a.id}`]?.completions ?? 0;
    if (c > 0) done++;
    stars += c > 0 ? 1 + c : 0;
  }
  return { done, total: list.length, stars };
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
