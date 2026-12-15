export type Lang = "en" | "km";

export type Operation =
  | "counting"
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division";

/** 1 = tiny numbers, 4 = biggest numbers used for 3–4 year olds. */
export type Difficulty = 1 | 2 | 3 | 4;

export type ObjectKind =
  | "apple"
  | "banana"
  | "orange"
  | "strawberry"
  | "flower"
  | "star"
  | "bird"
  | "duck"
  | "ball"
  | "block"
  | "car"
  | "teddy"
  | "candy"
  | "cookie"
  | "cupcake"
  | "carrot"
  | "fish"
  | "coin"
  | "balloon"
  | "lollipop"
  | "drum"
  | "rocket"
  | "kite"
  | "gift";

export type ContainerKind = "basket" | "box" | "plate";

export type CharacterKind =
  | "rabbit"
  | "monkey"
  | "bear"
  | "panda"
  | "chick"
  | "cat"
  | "puppy"
  | "fox"
  | "pig"
  | "frog"
  | "lion"
  | "duckling";

export type Mood =
  | "idle"
  | "happy"
  | "jump"
  | "dance"
  | "laugh"
  | "celebrate"
  | "eat"
  | "walk"
  | "think"
  | "sleep";

export type OutfitId = "party-hat" | "crown" | "bow" | "glasses" | "flower-crown" | "cap";

/** Which part of the sentence the child must find. */
export type MissingPart = "answer" | "a" | "b";

export interface Question {
  id: string;
  operation: Operation;
  difficulty: Difficulty;
  /**
   * counting: a = how many
   * addition: a + b
   * subtraction: a - b
   * multiplication: a groups with b in each
   * division: a items shared between b friends
   */
  a: number;
  b: number;
  /** Always the result of the operation (sum, difference, product, share size, count). */
  answer: number;
  /** Which part is hidden. The correct choice is `target`. */
  missing: MissingPart;
  /** The value the child must find (answer, a or b depending on `missing`). */
  target: number;
  /** Three plausible choices, ascending, containing `target` exactly once. */
  choices: number[];
  objects: { kind: ObjectKind; container?: ContainerKind };
  /** Translation key for the instruction (voice + speech bubble). */
  instructionKey: string;
  /** Translation key for the explanation shown after solving. */
  explanationKey: string;
  symbol: "+" | "-" | "×" | "÷" | null;
  lang?: Lang;
}

export interface GenerateOptions {
  objects?: ObjectKind[];
  containers?: ContainerKind[];
  missing?: MissingPart;
  /** Force a number of groups (multiplication) or friends (division). */
  groups?: number;
  /** Override numeric limits for counting. */
  countRange?: [number, number];
  /** Child's age group – older ages get bigger numbers for + − × ÷ (see engine/age.ts). */
  age?: import("@/engine/age").AgeGroup;
}

export type ActivityKind =
  | "tap-count"
  | "find-group"
  | "equation-choose"
  | "drag-combine"
  | "collect"
  | "missing-fill"
  | "missing-choose"
  | "take-away"
  | "groups-count"
  | "fill-groups"
  | "share"
  | "fair-share"
  | "challenge"
  | "rain"
  | "memory"
  | "peekaboo"
  | "quick-look"
  | "picture-pick"
  | "dot-to-dot"
  | "make-it"
  | "feed"
  // Hundred Pond (counting 1–100)
  | "hop-next"
  | "count-back"
  | "skip-tens"
  | "pop-order"
  | "tens-ones"
  | "number-train"
  | "bigger"
  | "hundred-board"
  | "pond-mix"
  // older children (5+): number exercises
  | "type-answer"
  | "true-false"
  | "compare"
  | "speed-quiz";

export type ExitStyle = "eat" | "fly" | "drop" | "twinkle";

export interface ActivityDef {
  id: string;
  kind: ActivityKind;
  titleKey: string;
  instructionKey: string;
  icon: ObjectKind;
  /** Number of questions in one round. */
  rounds: number;
  /** Fixed difficulty (counting levels) – otherwise adaptive. */
  difficulty?: Difficulty;
  options?: GenerateOptions;
  exit?: ExitStyle;
  /** Show the math symbol (+ − × ÷) in this activity. */
  showSymbol?: boolean | "auto";
  /** Only shown to these age groups (indexes into AGE_GROUPS, inclusive). */
  ages?: [number, number];
}

export type WorldId = "meadow" | "garden" | "forest" | "pond" | "factory" | "party";

export interface WorldDef {
  id: WorldId;
  operation: Operation;
  character: CharacterKind;
  /** Progression level (1–9) this world belongs to (first level). */
  level: number;
  nameKey: string;
  introKey: string;
  objects: ObjectKind[];
  containers: ContainerKind[];
  theme: {
    from: string;
    to: string;
    accent: string;
    soft: string;
  };
  music: MusicTheme;
  activities: ActivityDef[];
  /** Hidden for age groups above this index (into AGE_GROUPS). */
  maxAge?: number;
}

export type MusicTheme = "meadow" | "garden" | "forest" | "pond" | "factory" | "party" | "map" | "games";

export type GameId =
  | "count-animals"
  | "fruit-basket"
  | "number-match"
  | "missing-number"
  | "find-difference"
  | "drag-drop"
  | "feed-rabbit"
  | "candy-sharing"
  | "toy-factory"
  | "treasure-hunt";

export interface GameDef {
  id: GameId;
  titleKey: string;
  instructionKey: string;
  icon: ObjectKind;
  character: CharacterKind;
  operation: Operation;
  color: string;
  rounds: number;
}
