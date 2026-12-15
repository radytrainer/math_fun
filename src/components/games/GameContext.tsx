"use client";
import { createContext, useContext, useEffect, useRef } from "react";
import type { Mood } from "@/types";
import type { VoicePart } from "@/services/audio";

export interface GameCtx {
  /** set + speak the current instruction (replayable from the top bar) */
  instruct: (parts: VoicePart[], speak?: boolean) => void;
  /** make the host character react for a moment */
  react: (mood: Mood, ms?: number) => void;
}

export const GameContext = createContext<GameCtx>({ instruct: () => undefined, react: () => undefined });

export function useGame() {
  return useContext(GameContext);
}

/** Speaks an instruction whenever `key` changes. */
export function useInstructionFor(parts: VoicePart[], key: string | number) {
  const { instruct } = useGame();
  const ref = useRef(parts);
  ref.current = parts;
  useEffect(() => {
    instruct(ref.current);
  }, [key, instruct]);
}
