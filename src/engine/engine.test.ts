import { describe, expect, it } from "vitest";
import type { Difficulty, Operation } from "@/types";
import { createRng } from "./random";
import {
  buildChoices,
  generateQuestion,
  generateSet,
  questionBankSize,
  questionKey,
  similarQuestion,
  validPairs,
} from "./question-generator";
import { isCorrect, validateQuestion } from "./answer-validator";
import { adapt, initialAdaptive } from "./difficulty-engine";
import { completeActivity, initialProgress, isActivityUnlocked, isWorldUnlocked, openChest, recordQuestion } from "./progress-engine";
import { WORLDS } from "@/data/worlds";

const OPS: Operation[] = ["counting", "addition", "subtraction", "multiplication", "division"];
const LEVELS: Difficulty[] = [1, 2, 3, 4];

describe("question generator", () => {
  it("generates thousands of valid, mathematically correct questions", () => {
    const rng = createRng(42);
    for (const op of OPS)
      for (const d of LEVELS)
        for (const missing of ["answer", "a", "b"] as const)
          for (let i = 0; i < 300; i++) {
            const q = generateQuestion(op, d, { missing }, rng);
            const v = validateQuestion(q);
            expect(v.errors).toEqual([]);
            expect(isCorrect(q, q.target)).toBe(true);
            if (op === "addition") expect(q.answer).toBe(q.a + q.b);
            if (op === "subtraction") {
              expect(q.answer).toBe(q.a - q.b);
              expect(q.answer).toBeGreaterThanOrEqual(0);
            }
            if (op === "multiplication") expect(q.answer).toBe(q.a * q.b);
            if (op === "division") {
              expect(q.a % q.b).toBe(0);
              expect(q.answer * q.b).toBe(q.a);
            }
            expect(q.choices).toContain(q.target);
            expect(new Set(q.choices).size).toBe(3);
            expect(q.choices.every((c) => c >= 0)).toBe(true);
          }
  });

  it("never generates negative subtraction at any level", () => {
    for (const d of LEVELS) for (const [a, b] of validPairs("subtraction", d)) expect(a - b).toBeGreaterThanOrEqual(0);
  });

  it("starts addition with numbers 1–3", () => {
    for (const [a, b] of validPairs("addition", 1)) expect(a + b).toBeLessThanOrEqual(3);
  });

  it("uses numbers 1–10 for addition and has 50+ variations", () => {
    for (const [a, b] of validPairs("addition", 4)) {
      expect(a).toBeGreaterThanOrEqual(1);
      expect(a + b).toBeLessThanOrEqual(10);
    }
    expect(questionBankSize("addition", ["answer", "b"])).toBeGreaterThanOrEqual(50);
  });

  it("has 50+ subtraction variations", () => {
    expect(questionBankSize("subtraction")).toBeGreaterThanOrEqual(50);
  });

  it("has 30+ visual grouping and sharing challenges", () => {
    // distinct number pairs × picture scenes (object kinds × containers)
    const multScenes = 6 * 3;
    const divScenes = 6 * 2;
    expect(validPairs("multiplication", 4).length * multScenes).toBeGreaterThanOrEqual(30);
    expect(validPairs("division", 4).length * divScenes).toBeGreaterThanOrEqual(30);
  });

  it("only uses equal sharing for division", () => {
    for (const d of LEVELS) for (const [total, friends] of validPairs("division", d)) expect(total % friends).toBe(0);
  });

  it("respects forced group counts", () => {
    const rng = createRng(7);
    for (let i = 0; i < 50; i++) expect(generateQuestion("multiplication", 3, { groups: 2 }, rng).a).toBe(2);
  });

  it("avoids duplicates within a short challenge when possible", () => {
    const rng = createRng(3);
    const set = generateSet("addition", 4, 5, {}, rng);
    expect(new Set(set.map(questionKey)).size).toBe(5);
    const tiny = generateSet("addition", 1, 5, {}, rng);
    for (let i = 1; i < tiny.length; i++) expect(questionKey(tiny[i])).not.toBe(questionKey(tiny[i - 1]));
  });

  it("builds plausible choices near the answer", () => {
    const rng = createRng(1);
    for (let t = 0; t <= 12; t++) {
      const c = buildChoices(t, 12, rng);
      expect(c).toContain(t);
      expect(Math.max(...c) - Math.min(...c)).toBeLessThanOrEqual(4);
    }
  });

  it("puts the right answer on the left, middle and right about equally often", () => {
    const rng = createRng(7);
    const seen = [0, 0, 0];
    let repeats = 0;
    let prev = -1;
    for (let i = 0; i < 900; i++) {
      const t = 2 + (i % 6); // targets with room on both sides
      const c = buildChoices(t, 12, rng, 1);
      expect(c).toEqual([c[0], c[0] + 1, c[0] + 2]);
      const pos = c.indexOf(t);
      seen[pos]++;
      if (pos === prev) repeats++;
      prev = pos;
    }
    for (const n of seen) expect(n).toBeGreaterThan(200);
    expect(repeats).toBe(0);
    // edges still work: smallest and largest answers
    expect(buildChoices(1, 10, rng, 1)).toEqual([1, 2, 3]);
    expect(buildChoices(0, 10, rng, 0)).toEqual([0, 1, 2]);
    expect(buildChoices(10, 10, rng, 1)).toContain(10);
  });

  it("similar question keeps the numbers but changes the picture", () => {
    const rng = createRng(9);
    const q = generateQuestion("addition", 2, {}, rng);
    const s = similarQuestion(q, {}, rng);
    expect([s.a, s.b, s.answer]).toEqual([q.a, q.b, q.answer]);
    expect(s.objects.kind).not.toBe(q.objects.kind);
  });
});

describe("difficulty engine", () => {
  it("steps up slowly and down quickly, within parent limits", () => {
    let s = initialAdaptive("growing");
    for (let i = 0; i < 3; i++) s = adapt(s, 0, "growing");
    expect(s.level).toBe(1);
    s = adapt(s, 0, "growing");
    expect(s.level).toBe(2);
    s = adapt(s, 2, "growing");
    s = adapt(s, 3, "growing");
    expect(s.level).toBe(1);
    for (let i = 0; i < 40; i++) s = adapt(s, 0, "little");
    expect(s.level).toBe(2);
  });
});

describe("progress engine", () => {
  it("always rewards completion and never removes stars", () => {
    let s = initialProgress();
    s = recordQuestion(s, "addition", 3, "growing");
    const r = completeActivity(s, "garden/count-add", { correct: 5, wrong: 9 });
    expect(r.state.stars).toBeGreaterThan(s.stars);
    expect(r.rewards[0]).toEqual({ type: "star", amount: 2 });
    expect(r.state.badges).toContain("b-first-star");
  });

  it("gives stickers, chests, outfits and world badges", () => {
    let s = initialProgress();
    for (const a of WORLDS[0].activities) s = completeActivity(s, `meadow/${a.id}`, { correct: 5, wrong: 0 }).state;
    expect(s.badges).toContain("b-meadow");
    // a sticker every 5 completions
    expect(s.stickers.length).toBe(Math.floor(WORLDS[0].activities.length / 5));
    const r = completeActivity(s, "garden/count-add", { correct: 5, wrong: 0 });
    expect(r.state.chests).toBeGreaterThanOrEqual(1);
    expect(r.state.outfits).toContain("party-hat");
    const opened = openChest(r.state);
    expect(opened.toy).toBeTruthy();
    expect(opened.state.chests).toBe(r.state.chests - 1);
  });

  it("opens every game in a world from the start, and worlds in order", () => {
    let s = initialProgress();
    WORLDS[0].activities.forEach((_, i) => expect(isActivityUnlocked(s, "meadow", i, false)).toBe(true));
    expect(isWorldUnlocked(s, 1, false)).toBe(false);
    expect(isWorldUnlocked(s, 1, true)).toBe(true);
    s = completeActivity(s, "meadow/count-3", { correct: 5, wrong: 0 }).state;
    s = completeActivity(s, "meadow/count-5", { correct: 5, wrong: 0 }).state;
    expect(isWorldUnlocked(s, 1, false)).toBe(true);
  });
});
