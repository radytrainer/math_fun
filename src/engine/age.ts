/**
 * Age groups: the same games, harder numbers for older children.
 * Each age has four adaptive levels (1 easiest – 4 hardest) for + − × ÷.
 * "3-4" is the original game and keeps the original, picture-sized ranges (see ranges.ts).
 */
import type { Difficulty, Operation } from "@/types";
import { defaultRng, type Rng } from "./random";

export const AGE_GROUPS = ["3-4", "4-5", "5-6", "6-7", "7-8", "8-9", "9-10"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];
export const DEFAULT_AGE: AgeGroup = "3-4";

export const ageIndex = (age: AgeGroup | null | undefined) => Math.max(0, AGE_GROUPS.indexOf(age ?? DEFAULT_AGE));

/** Older children can open every world straight away. */
export const ageUnlocksAllWorlds = (age: AgeGroup | null | undefined) => ageIndex(age) >= 2;

/**
 * Hands-on picture games (drag / tap each object) can't show big numbers,
 * so older children start them at a higher picture level instead.
 */
export function pictureLevelFloor(age: AgeGroup | null | undefined): Difficulty {
  const i = ageIndex(age);
  return i === 0 ? 1 : i === 1 ? 2 : 4;
}

/** Largest number in a sum / subtraction, per age (index) and level. */
const ADD_MAX: number[][] = [
  [3, 5, 7, 10], // 3-4 (unused: original ranges)
  [5, 8, 10, 10], // 4-5
  [10, 15, 20, 20], // 5-6
  [20, 40, 60, 100], // 6-7
  [50, 100, 200, 500], // 7-8
  [100, 500, 1000, 1000], // 8-9
  [500, 1000, 5000, 9999], // 9-10
];

const r = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
interface MulSpec {
  /** first factor: number of groups (×) or number of friends (÷) */
  a: number[];
  /** second factor: items in each group (×) or each friend's share (÷) */
  b: [number, number];
}
const MUL: MulSpec[][] = [
  [], // 3-4 (unused)
  [{ a: [2], b: [1, 3] }, { a: [2, 3], b: [1, 4] }, { a: [2, 3, 4], b: [1, 5] }, { a: r(2, 5), b: [1, 5] }],
  [{ a: [2], b: [1, 5] }, { a: [2, 5, 10], b: [1, 5] }, { a: [2, 5, 10], b: [1, 10] }, { a: [2, 3, 4, 5, 10], b: [1, 10] }],
  [{ a: [2, 5, 10], b: [2, 10] }, { a: [2, 3, 4, 5, 10], b: [2, 10] }, { a: [...r(2, 6), 10], b: [2, 10] }, { a: r(2, 10), b: [2, 10] }],
  [{ a: [...r(2, 5), 10], b: [2, 10] }, { a: r(2, 10), b: [2, 10] }, { a: r(2, 10), b: [2, 10] }, { a: r(2, 12), b: [2, 12] }],
  [{ a: r(2, 10), b: [2, 10] }, { a: r(2, 12), b: [2, 12] }, { a: r(3, 12), b: [3, 12] }, { a: r(2, 9), b: [11, 30] }],
  [{ a: r(2, 12), b: [2, 12] }, { a: r(2, 9), b: [11, 50] }, { a: r(2, 9), b: [11, 99] }, { a: r(2, 9), b: [100, 999] }],
];

const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

/** Does this age use its own (bigger) number ranges? */
export const usesAgeRanges = (age: AgeGroup | null | undefined, op: Operation) => op !== "counting" && ageIndex(age) > 0;

/** One random valid (a, b) pair for an operation at an age and level. */
export function agePair(op: Operation, level: Difficulty, age: AgeGroup, rng: Rng = defaultRng, groups?: number): [number, number] {
  const i = ageIndex(age);
  const d = level - 1;
  switch (op) {
    case "addition": {
      const max = ADD_MAX[i][d];
      const lo = max >= 20 ? Math.floor(ADD_MAX[i][Math.max(0, d - 1)] * (d ? 0.6 : 0.3)) : 2;
      const sum = randInt(rng, Math.max(2, lo), max);
      const a = randInt(rng, 1, sum - 1);
      return [a, sum - a];
    }
    case "subtraction": {
      const max = ADD_MAX[i][d];
      const lo = max >= 20 ? Math.floor(ADD_MAX[i][Math.max(0, d - 1)] * (d ? 0.6 : 0.3)) : 2;
      const a = randInt(rng, Math.max(2, lo), max);
      const minResult = max <= 10 ? 0 : 1;
      return [a, randInt(rng, 1, a - minResult)];
    }
    case "multiplication":
    case "division": {
      const spec = MUL[i][d];
      const pool = groups !== undefined && spec.a.includes(groups) ? [groups] : spec.a;
      const f = pool[Math.floor(rng() * pool.length)];
      const e = randInt(rng, spec.b[0], spec.b[1]);
      return op === "multiplication" ? [f, e] : [f * e, f];
    }
    default:
      return [randInt(rng, 1, 10), 0];
  }
}

/** Largest number a child of this age meets for an operation (answer choices, display). */
export function ageMax(op: Operation, age: AgeGroup): number {
  const i = ageIndex(age);
  if (op === "multiplication" || op === "division") {
    const spec = MUL[i][3];
    return Math.max(...spec.a) * spec.b[1];
  }
  return ADD_MAX[i][3];
}

/**
 * Answer choices for bigger numbers: the target plus "almost right" numbers
 * (one more / one less, ten more / ten less), never negative, in counting order.
 */
export function ageChoices(target: number, rng: Rng = defaultRng, min = 0): number[] {
  const near = target >= 20 ? [target - 1, target + 1, target - 10, target + 10, target + 2, target - 2] : [target - 1, target + 1, target + 2, target - 2, target + 3];
  const pool = near.filter((v, k, all) => v >= min && v !== target && all.indexOf(v) === k);
  const close = pool.slice(0, 2).sort(() => rng() - 0.5);
  const far = pool.slice(2);
  const others = far.length && rng() < 0.5 ? [close[0], far[Math.floor(rng() * far.length)]] : close;
  return [target, ...others].sort((x, y) => x - y);
}
