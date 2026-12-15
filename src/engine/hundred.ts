/**
 * Number helpers for Hundred Pond (counting 1–100).
 * Pure functions so every puzzle can be unit tested.
 */
import { defaultRng, shuffle, type Rng } from "./random";

export const MIN = 1;
export const MAX = 100;

export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(n)));

export type HopMode = "hop-next" | "count-back" | "skip-tens";

/** Three numbers the frog has already hopped on, and the next one to find. */
export function hopSequence(seed: number, mode: HopMode): { shown: number[]; target: number; step: number } {
  if (mode === "skip-tens") {
    const k = clamp(seed, 1, 7);
    return { shown: [k * 10, k * 10 + 10, k * 10 + 20], target: k * 10 + 30, step: 10 };
  }
  if (mode === "count-back") {
    const s = clamp(seed, 4, MAX);
    return { shown: [s, s - 1, s - 2], target: s - 3, step: 1 };
  }
  const s = clamp(seed, 1, MAX - 3);
  return { shown: [s, s + 1, s + 2], target: s + 3, step: 1 };
}

/**
 * Three answer choices in counting order: the target plus two "almost right" numbers
 * (one more / one less, or ten more / ten less when counting by tens), all within 1–100.
 */
export function nearChoices(target: number, step = 1, rng: Rng = defaultRng): number[] {
  const near = step === 10 ? [target - 10, target + 10, target - 20, target + 20] : [target - 1, target + 1, target + 10, target - 10, target + 2];
  const pool = Array.from(new Set(near)).filter((v) => v >= MIN && v <= MAX && v !== target);
  // usually the two closest numbers; sometimes one close and one "ten away" for variety
  const close = shuffle(rng, pool.slice(0, 2));
  const far = pool.slice(2);
  const others = far.length && rng() < 0.4 ? [close[0], far[Math.floor(rng() * far.length)]] : close;
  return [target, ...others].sort((a, b) => a - b);
}

/** Choices for "how many tens and ones": includes the swapped-digits mistake (34 ↔ 43). */
export function tensOnesChoices(n: number, rng: Rng = defaultRng): number[] {
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const swapped = ones * 10 + tens;
  const pool = [swapped, n + 10, n - 10, n + 1, n - 1].filter((v, i, a) => v >= MIN && v <= MAX && v !== n && a.indexOf(v) === i);
  const first = pool[0] === swapped && ones > 0 ? [swapped] : [];
  const rest = shuffle(rng, pool.filter((v) => !first.includes(v)));
  return [n, ...first, ...rest].slice(0, 3).sort((a, b) => a - b);
}

/** Another number to compare with `a` – sometimes in the same ten (harder), sometimes far away. */
export function comparePartner(a: number, rng: Rng = defaultRng): number {
  const n = clamp(a, MIN, MAX);
  const decade = Math.floor((n - 1) / 10) * 10;
  const sameTen = Array.from({ length: 10 }, (_, i) => decade + 1 + i).filter((v) => v !== n);
  const far = Array.from({ length: MAX }, (_, i) => i + 1).filter((v) => Math.abs(v - n) >= 10);
  const pool = rng() < 0.4 && sameTen.length ? sameTen : far.length ? far : sameTen;
  return pool[Math.floor(rng() * pool.length)];
}

/** Consecutive numbers for the bubbles, kept inside 1–100. */
export function bubbleNumbers(start: number, count: number): number[] {
  const c = clamp(count, 2, 12);
  const s = clamp(start, MIN, MAX - c + 1);
  return Array.from({ length: c }, (_, i) => s + i);
}

/** Five train cars with consecutive numbers; one (not the first) is missing. */
export function trainCars(start: number, rng: Rng = defaultRng): { cars: number[]; missingIndex: number } {
  const s = clamp(start, MIN, MAX - 4);
  return { cars: [s, s + 1, s + 2, s + 3, s + 4], missingIndex: 1 + Math.floor(rng() * 4) };
}

/** "ten, twenty, thirty … 34" – the skip count a child hears when counting tens then ones. */
export function tensCountWords(n: number): number[] {
  const tens = Math.floor(n / 10);
  const out = Array.from({ length: tens }, (_, i) => (i + 1) * 10);
  if (n % 10) out.push(n);
  return out;
}
