"use client";
import { useCallback, useEffect, useRef } from "react";
import type { MusicTheme } from "@/types";
import { audio, type VoicePart } from "@/services/audio";

/** Plays a world's background music while the component is mounted. */
export function useMusic(theme: MusicTheme) {
  useEffect(() => {
    audio.playMusic(theme);
  }, [theme]);
}

/**
 * Speaks an instruction when `parts` change (and on mount), and returns a replay function.
 * Pass `null` to stay quiet.
 */
export function useInstruction(parts: VoicePart[] | null, deps: unknown[] = []) {
  const ref = useRef(parts);
  ref.current = parts;
  const replay = useCallback(() => {
    if (ref.current) void audio.say(ref.current);
  }, []);
  useEffect(() => {
    if (!ref.current) return;
    const t = setTimeout(() => void audio.say(ref.current!), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => () => audio.stopVoice(), []);
  return replay;
}

export { audio };
