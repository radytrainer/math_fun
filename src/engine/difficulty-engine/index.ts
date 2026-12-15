import type { Difficulty } from "@/types";

export type DifficultyPreset = "little" | "growing" | "big";

export const PRESETS: Record<DifficultyPreset, { start: Difficulty; max: Difficulty }> = {
  little: { start: 1, max: 2 },
  growing: { start: 1, max: 3 },
  big: { start: 2, max: 4 },
};

export interface AdaptiveState {
  level: Difficulty;
  /** consecutive questions solved on the first try */
  streak: number;
  /** consecutive questions that needed 2+ tries */
  struggle: number;
}

export const STEP_UP_AFTER = 4;
export const STEP_DOWN_AFTER = 2;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n)) as Difficulty;

/**
 * Updates the adaptive level after a question is finished.
 * Goes up slowly (after 4 first-try successes), down quickly (after 2 struggles).
 */
export function adapt(
  state: AdaptiveState,
  mistakes: number,
  preset: DifficultyPreset,
): AdaptiveState {
  const { max } = PRESETS[preset];
  let { level, streak, struggle } = state;
  if (mistakes === 0) {
    streak += 1;
    struggle = 0;
    if (streak >= STEP_UP_AFTER && level < max) {
      level = clamp(level + 1, 1, max);
      streak = 0;
    }
  } else if (mistakes >= 2) {
    struggle += 1;
    streak = 0;
    if (struggle >= STEP_DOWN_AFTER && level > 1) {
      level = clamp(level - 1, 1, max);
      struggle = 0;
    }
  } else {
    streak = 0;
  }
  return { level: clamp(level, 1, max), streak, struggle };
}

export function initialAdaptive(preset: DifficultyPreset): AdaptiveState {
  return { level: PRESETS[preset].start, streak: 0, struggle: 0 };
}
