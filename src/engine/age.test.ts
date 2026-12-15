import { describe, expect, it } from "vitest";
import type { Difficulty, MissingPart, Operation } from "@/types";
import { AGE_GROUPS, ageMax, ageUnlocksAllWorlds, pictureLevelFloor } from "./age";
import { createRng } from "./random";
import { generateQuestion, validPairs } from "./question-generator";
import { validateQuestion } from "./answer-validator";
import { numberWords } from "@/services/translation/numberWords";
import { WORLDS, activitiesFor, worldsFor } from "@/data/worlds";

const OPS: Operation[] = ["addition", "subtraction", "multiplication", "division"];
const LEVELS: Difficulty[] = [1, 2, 3, 4];

describe("age groups", () => {
  it("every age, operation and level makes valid questions with sensible choices", () => {
    const rng = createRng(2026);
    for (const age of AGE_GROUPS)
      for (const op of OPS)
        for (const d of LEVELS)
          for (const missing of ["answer", "a", "b"] as MissingPart[])
            for (let i = 0; i < 60; i++) {
              const q = generateQuestion(op, d, { age, missing }, rng);
              expect(validateQuestion(q).errors, `${age} ${op} L${d}`).toEqual([]);
              expect(Math.max(q.a, q.b, q.answer)).toBeLessThanOrEqual(age === "3-4" ? 12 : Math.max(ageMax(op, age), 10000));
              expect(q.choices.every((c) => c >= 0)).toBe(true);
            }
  });

  it("older children get bigger numbers", () => {
    const rng = createRng(9);
    const biggest = (age: (typeof AGE_GROUPS)[number], op: Operation) =>
      Math.max(...Array.from({ length: 200 }, () => generateQuestion(op, 4, { age }, rng)).map((q) => (op === "division" ? q.a : q.answer)));
    for (const op of OPS) {
      expect(biggest("9-10", op)).toBeGreaterThan(biggest("5-6", op));
      expect(biggest("5-6", op)).toBeGreaterThanOrEqual(biggest("3-4", op));
    }
  });

  it("3–4 year olds keep the original picture-sized questions", () => {
    const rng = createRng(4);
    for (const op of OPS)
      for (const d of LEVELS) {
        const keys = new Set(validPairs(op, d).map(([a, b]) => `${a},${b}`));
        for (let i = 0; i < 50; i++) {
          const q = generateQuestion(op, d, { age: "3-4" }, rng);
          expect(keys.has(`${q.a},${q.b}`)).toBe(true);
        }
      }
  });

  it("older children start picture games higher and see every world", () => {
    expect(pictureLevelFloor("3-4")).toBe(1);
    expect(pictureLevelFloor("9-10")).toBe(4);
    expect(ageUnlocksAllWorlds("3-4")).toBe(false);
    expect(ageUnlocksAllWorlds(null)).toBe(false);
    expect(ageUnlocksAllWorlds("6-7")).toBe(true);
  });
});

describe("games per age", () => {
  it("little children keep every game; older children get harder exercises instead of picture games", () => {
    const garden = WORLDS.find((w) => w.id === "garden")!;
    const kinds = (age: (typeof AGE_GROUPS)[number] | null) => activitiesFor(garden, age).map((a) => a.kind);
    // 3–4 and not chosen: exactly the original games
    expect(activitiesFor(garden, null)).toEqual(garden.activities.filter((a) => !a.ages));
    expect(kinds("3-4")).not.toContain("type-answer");
    // 5–6: everything plus the new exercises
    expect(kinds("5-6")).toEqual(expect.arrayContaining(["drag-combine", "type-answer", "true-false", "compare", "speed-quiz"]));
    // 6–7 and up: no hands-on picture games
    for (const age of ["6-7", "9-10"] as const) {
      expect(kinds(age)).not.toContain("drag-combine");
      expect(kinds(age)).not.toContain("collect");
      expect(kinds(age)).toEqual(expect.arrayContaining(["type-answer", "true-false", "compare", "speed-quiz", "equation-choose"]));
    }
  });

  it("counting worlds are for younger children", () => {
    const ids = (age: (typeof AGE_GROUPS)[number] | null) => worldsFor(age).map((w) => w.id);
    expect(ids(null)).toEqual(WORLDS.map((w) => w.id));
    expect(ids("5-6")).not.toContain("meadow");
    expect(ids("5-6")).toContain("pond");
    expect(ids("7-8")).toEqual(["garden", "forest", "factory", "party"]);
    for (const age of AGE_GROUPS) for (const w of worldsFor(age)) expect(activitiesFor(w, age).length).toBeGreaterThan(4);
  });
});

describe("number words", () => {
  it("speaks big numbers in English and Khmer", () => {
    expect(numberWords(47, "en")).toBe("forty-seven");
    expect(numberWords(345, "en")).toBe("three hundred forty-five");
    expect(numberWords(2004, "en")).toBe("two thousand four");
    expect(numberWords(345, "km")).toBe("បីរយសែសិបប្រាំ");
    expect(numberWords(1000, "km")).toBe("មួយពាន់");
    expect(numberWords(9999, "km")).toBe("ប្រាំបួនពាន់ប្រាំបួនរយកៅសិបប្រាំបួន");
  });
});
