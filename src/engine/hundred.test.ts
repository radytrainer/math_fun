import { describe, expect, it } from "vitest";
import { createRng } from "./random";
import { bubbleNumbers, comparePartner, hopSequence, nearChoices, tensCountWords, tensOnesChoices, trainCars } from "./hundred";
import { generateQuestion } from "./question-generator";
import { validateQuestion } from "./answer-validator";
import { WORLDS } from "@/data/worlds";

const inRange = (n: number) => Number.isInteger(n) && n >= 1 && n <= 100;

describe("Hundred Pond numbers", () => {
  it("hop sequences stay within 1–100 and the target continues the pattern", () => {
    for (let seed = -5; seed <= 110; seed++) {
      for (const mode of ["hop-next", "count-back", "skip-tens"] as const) {
        const { shown, target, step } = hopSequence(seed, mode);
        const dir = mode === "count-back" ? -1 : 1;
        expect([...shown, target].every(inRange)).toBe(true);
        expect(shown[1] - shown[0]).toBe(dir * step);
        expect(target - shown[2]).toBe(dir * step);
      }
    }
  });

  it("choices are three distinct numbers in 1–100 containing the target", () => {
    const rng = createRng(7);
    for (let t = 1; t <= 100; t++) {
      for (const step of [1, 10]) {
        if (step === 10 && t % 10) continue;
        for (let i = 0; i < 20; i++) {
          const c = nearChoices(t, step, rng);
          expect(c).toHaveLength(3);
          expect(new Set(c).size).toBe(3);
          expect(c.filter((x) => x === t)).toHaveLength(1);
          expect(c.every(inRange)).toBe(true);
          expect([...c].sort((a, b) => a - b)).toEqual(c);
        }
      }
    }
  });

  it("tens & ones choices include the swapped-digits mistake when it exists", () => {
    const rng = createRng(3);
    for (let n = 11; n <= 99; n++) {
      const c = tensOnesChoices(n, rng);
      expect(c).toHaveLength(3);
      expect(new Set(c).size).toBe(3);
      expect(c).toContain(n);
      expect(c.every(inRange)).toBe(true);
      const swapped = (n % 10) * 10 + Math.floor(n / 10);
      if (n % 10 && swapped !== n) expect(c).toContain(swapped);
    }
    expect(tensCountWords(34)).toEqual([10, 20, 30, 34]);
    expect(tensCountWords(40)).toEqual([10, 20, 30, 40]);
  });

  it("compare partners differ and stay in range", () => {
    const rng = createRng(11);
    for (let a = 1; a <= 100; a++) for (let i = 0; i < 10; i++) {
      const b = comparePartner(a, rng);
      expect(b).not.toBe(a);
      expect(inRange(b)).toBe(true);
    }
  });

  it("bubbles and trains are consecutive and inside 1–100", () => {
    const rng = createRng(5);
    for (let s = 1; s <= 100; s++) {
      const b = bubbleNumbers(s, 9);
      expect(b.every(inRange)).toBe(true);
      expect(b[b.length - 1] - b[0]).toBe(b.length - 1);
      const { cars, missingIndex } = trainCars(s, rng);
      expect(cars.every(inRange)).toBe(true);
      expect(missingIndex).toBeGreaterThanOrEqual(1);
      expect(missingIndex).toBeLessThanOrEqual(4);
    }
  });

  it("every Hundred Pond activity can generate valid questions from its range", () => {
    const pond = WORLDS.find((w) => w.id === "pond")!;
    expect(pond.level).toBe(6);
    const rng = createRng(1);
    for (const a of pond.activities) {
      for (let i = 0; i < 50; i++) {
        const q = generateQuestion("counting", a.difficulty ?? 4, { ...a.options }, rng);
        expect(validateQuestion(q).errors).toEqual([]);
        const [lo, hi] = a.options!.countRange!;
        expect(q.a).toBeGreaterThanOrEqual(lo);
        expect(q.a).toBeLessThanOrEqual(hi);
      }
    }
  });
});
