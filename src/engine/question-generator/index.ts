import type {
  ContainerKind,
  Difficulty,
  GenerateOptions,
  MissingPart,
  ObjectKind,
  Operation,
  Question,
} from "@/types";
import { defaultRng, pick, randInt, shuffle, uid, type Rng } from "../random";
import { validateQuestion } from "../answer-validator";
import { computeAnswer, maxNumber, validPairs } from "./ranges";
import { agePair, ageChoices, usesAgeRanges } from "../age";

export { validPairs, computeAnswer } from "./ranges";

export const DEFAULT_OBJECTS: Record<Operation, ObjectKind[]> = {
  counting: ["duck", "star", "balloon", "fish", "flower"],
  addition: ["apple", "banana", "orange", "strawberry", "flower", "star"],
  subtraction: ["banana", "apple", "bird", "duck", "star"],
  multiplication: ["ball", "block", "car", "teddy", "flower", "cookie"],
  division: ["candy", "cookie", "apple", "lollipop", "flower", "cupcake"],
};

const DEFAULT_CONTAINERS: Record<Operation, ContainerKind[]> = {
  counting: ["basket"],
  addition: ["basket"],
  subtraction: ["basket"],
  multiplication: ["basket", "box", "plate"],
  division: ["plate", "basket"],
};

const SYMBOLS: Record<Operation, Question["symbol"]> = {
  counting: null,
  addition: "+",
  subtraction: "-",
  multiplication: "×",
  division: "÷",
};

const INSTRUCTIONS: Record<Operation, Record<MissingPart, string>> = {
  counting: { answer: "voice.howMany", a: "voice.howMany", b: "voice.howMany" },
  addition: { answer: "voice.howManyAltogether", a: "voice.howManyMissing", b: "voice.howManyMissing" },
  subtraction: { answer: "voice.howManyLeft", a: "voice.howManyMissing", b: "voice.howManyGone" },
  multiplication: { answer: "voice.countAllGroups", a: "voice.howManyGroups", b: "voice.howManyEach" },
  division: { answer: "voice.howManyEach", a: "voice.howManyAltogether", b: "voice.howManyFriends" },
};

/** Position (0 left, 1 middle, 2 right) of the previous answer – used to avoid the same spot twice in a row. */
let lastPosition = -1;

/**
 * Builds three plausible choices: consecutive numbers around the target, in counting order
 * (never negative, never duplicated). The target's position – left, middle or right – is random,
 * so children can't learn "the answer is always in the middle".
 */
export function buildChoices(target: number, max: number, rng: Rng = defaultRng, min = 0): number[] {
  const lo = Math.max(Math.min(min, target), 0);
  const hi = Math.max(max, target + 2, lo + 2);
  // positions where a run of three consecutive numbers fits inside [lo, hi]
  const fits = [0, 1, 2].filter((pos) => target - pos >= lo && target - pos + 2 <= hi);
  if (fits.length === 0) return [lo, lo + 1, lo + 2]; // unreachable: hi >= lo + 2 and target is in range
  const fresh = fits.length > 1 ? fits.filter((p) => p !== lastPosition) : fits;
  const pos = fresh[Math.floor(rng() * fresh.length)];
  lastPosition = pos;
  const start = target - pos;
  return [start, start + 1, start + 2];
}

export function questionKey(q: Pick<Question, "operation" | "a" | "b" | "missing">): string {
  return `${q.operation}:${q.a}:${q.b}:${q.missing}`;
}

export function buildQuestion(
  op: Operation,
  difficulty: Difficulty,
  a: number,
  b: number,
  opts: GenerateOptions = {},
  rng: Rng = defaultRng,
): Question {
  const missing: MissingPart = op === "counting" ? "answer" : opts.missing ?? "answer";
  const answer = computeAnswer(op, a, b);
  const target = missing === "answer" ? answer : missing === "a" ? a : b;
  const objects = opts.objects?.length ? opts.objects : DEFAULT_OBJECTS[op];
  const containers = opts.containers?.length ? opts.containers : DEFAULT_CONTAINERS[op];
  const minChoice = op === "counting" || op === "multiplication" || op === "division" || missing !== "answer" ? 1 : 0;
  const q: Question = {
    id: uid(op.slice(0, 3)),
    operation: op,
    difficulty,
    a,
    b,
    answer,
    missing,
    target,
    choices: usesAgeRanges(opts.age, op) ? ageChoices(target, rng, minChoice) : buildChoices(target, maxNumber(op, difficulty), rng, minChoice),
    objects: { kind: pick(rng, objects), container: pick(rng, containers) },
    instructionKey: INSTRUCTIONS[op][missing],
    explanationKey: `explain.${op}`,
    symbol: SYMBOLS[op],
  };
  return q;
}

/**
 * Generates one validated random question.
 * `avoid` holds question keys already used in this short challenge.
 */
export function generateQuestion(
  op: Operation,
  difficulty: Difficulty,
  opts: GenerateOptions = {},
  rng: Rng = defaultRng,
  avoid: Set<string> = new Set(),
): Question {
  const missingPart: MissingPart = op === "counting" ? "answer" : opts.missing ?? "answer";
  if (usesAgeRanges(opts.age, op)) {
    // big ranges: sample instead of listing every pair, avoiding questions already used
    let last: Question | null = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const [a, b] = agePair(op, difficulty, opts.age!, rng, opts.groups);
      const q = buildQuestion(op, difficulty, a, b, opts, rng);
      if (!validateQuestion(q).valid) continue;
      last = q;
      if (!avoid.has(questionKey({ operation: op, a, b, missing: missingPart }))) return q;
    }
    if (last) return last;
  }
  let pairs = validPairs(op, difficulty, opts.groups);
  if (op === "counting" && opts.countRange) {
    const [lo, hi] = opts.countRange;
    pairs = Array.from({ length: hi - lo + 1 }, (_, i) => [lo + i, 0] as [number, number]);
  }
  const missing: MissingPart = op === "counting" ? "answer" : opts.missing ?? "answer";
  const fresh = pairs.filter(([a, b]) => !avoid.has(questionKey({ operation: op, a, b, missing })));
  const pool = fresh.length ? fresh : pairs;
  for (let attempt = 0; attempt < 20; attempt++) {
    const [a, b] = pool[randInt(rng, 0, pool.length - 1)];
    const q = buildQuestion(op, difficulty, a, b, opts, rng);
    if (validateQuestion(q).valid) return q;
  }
  throw new Error(`Could not generate a valid ${op} question at difficulty ${difficulty}`);
}

/** A short set of questions with no duplicates (when enough variety exists). */
export function generateSet(
  op: Operation,
  difficulty: Difficulty,
  count: number,
  opts: GenerateOptions = {},
  rng: Rng = defaultRng,
): Question[] {
  const used = new Set<string>();
  const out: Question[] = [];
  let lastKey = "";
  for (let i = 0; i < count; i++) {
    let q = generateQuestion(op, difficulty, opts, rng, used);
    // if the pool is exhausted at least avoid the same question twice in a row
    for (let t = 0; t < 5 && questionKey(q) === lastKey && validPairs(op, difficulty).length > 1; t++) {
      q = generateQuestion(op, difficulty, opts, rng, new Set([lastKey]));
    }
    lastKey = questionKey(q);
    used.add(lastKey);
    out.push(q);
  }
  return out;
}

/** "Repeat similar": same numbers, a different picture. */
export function similarQuestion(q: Question, opts: GenerateOptions = {}, rng: Rng = defaultRng): Question {
  const objects = (opts.objects?.length ? opts.objects : DEFAULT_OBJECTS[q.operation]).filter(
    (o) => o !== q.objects.kind,
  );
  return buildQuestion(q.operation, q.difficulty, q.a, q.b, { ...opts, missing: q.missing, objects: objects.length ? objects : undefined }, rng);
}

/** Every distinct numeric question form available (used by tests and the parent dashboard). */
export function questionBankSize(op: Operation, formats: MissingPart[] = ["answer"]): number {
  return validPairs(op, 4).length * formats.length;
}
