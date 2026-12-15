import type { Difficulty, Operation } from "@/types";

/**
 * Every valid (a, b) pair for an operation at a difficulty.
 * The generator only ever picks from these lists, so every question
 * is valid by construction (and validated again afterwards).
 */
export function validPairs(op: Operation, d: Difficulty, groups?: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  switch (op) {
    case "counting": {
      const max = [3, 5, 10, 10][d - 1];
      const min = d === 4 ? 4 : 1;
      for (let a = min; a <= max; a++) out.push([a, 0]);
      break;
    }
    case "addition": {
      const maxSum = [3, 5, 7, 10][d - 1];
      for (let a = 1; a <= maxSum - 1; a++)
        for (let b = 1; a + b <= maxSum; b++) out.push([a, b]);
      break;
    }
    case "subtraction": {
      const maxA = [3, 5, 7, 10][d - 1];
      // Easy levels always leave at least one object; harder ones may reach zero.
      const minResult = d <= 2 ? 1 : 0;
      for (let a = 2; a <= maxA; a++)
        for (let b = 1; a - b >= minResult; b++) out.push([a, b]);
      break;
    }
    case "multiplication": {
      // a = number of groups, b = items in each group
      const cfg = [
        { g: [2, 2], s: [1, 2] },
        { g: [2, 3], s: [1, 2] },
        { g: [2, 3], s: [1, 3] },
        { g: [2, 4], s: [1, 4] },
      ][d - 1];
      for (let a = cfg.g[0]; a <= cfg.g[1]; a++)
        for (let b = cfg.s[0]; b <= cfg.s[1]; b++) if (a * b <= 12) out.push([a, b]);
      break;
    }
    case "division": {
      // a = total, b = friends; only equal sharing
      const cfg = [
        { f: [2, 2], e: [1, 2] },
        { f: [2, 2], e: [1, 3] },
        { f: [2, 3], e: [1, 3] },
        { f: [2, 4], e: [1, 3] },
      ][d - 1];
      for (let f = cfg.f[0]; f <= cfg.f[1]; f++)
        for (let e = cfg.e[0]; e <= cfg.e[1]; e++) if (f * e <= 12) out.push([f * e, f]);
      break;
    }
  }
  if (groups !== undefined && (op === "multiplication" || op === "division")) {
    const filtered = out.filter(([a, b]) => (op === "multiplication" ? a === groups : b === groups));
    if (filtered.length) return filtered;
  }
  return out;
}

export function computeAnswer(op: Operation, a: number, b: number): number {
  switch (op) {
    case "counting":
      return a;
    case "addition":
      return a + b;
    case "subtraction":
      return a - b;
    case "multiplication":
      return a * b;
    case "division":
      return a / b;
  }
}

/** Largest number a child sees at a difficulty (used to bound answer choices). */
export function maxNumber(op: Operation, d: Difficulty): number {
  if (op === "multiplication" || op === "division") return 12;
  return [3, 5, 7, 10][d - 1] + (op === "counting" && d >= 3 ? 3 : 0);
}
