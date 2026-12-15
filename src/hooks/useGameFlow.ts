"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Operation } from "@/types";
import type { RewardEvent } from "@/engine/progress-engine";
import { audio, type VoicePart } from "@/services/audio";
import { useProgress } from "@/store/progress";
import { NEXT_QUESTION_DELAY } from "@/styles/tokens";

export type Phase = "play" | "correct" | "done";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Shared round logic for activities and mini-games:
 * - counts rounds, mistakes and hints
 * - celebrates correct answers, gives gentle hints for wrong ones
 * - feeds the adaptive difficulty engine and saves progress
 * - always rewards completion
 */
export function useGameFlow({
  progressKey,
  op,
  rounds,
  onAdvance,
}: {
  progressKey: string;
  op: Operation;
  rounds: number;
  /** called before moving to round `nextIndex`, with the mistakes made on the finished round */
  onAdvance?: (nextIndex: number, mistakes: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [phase, setPhase] = useState<Phase>("play");
  const [rewards, setRewards] = useState<RewardEvent[]>([]);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [wrongKey, setWrongKey] = useState(0);
  const totals = useRef({ correct: 0, wrong: 0 });
  const phaseRef = useRef<Phase>("play");
  const indexRef = useRef(0);
  const mistakesRef = useRef(0);
  const mounted = useRef(true);
  const started = useRef<string | null>(null);
  const advanceRef = useRef(onAdvance);
  advanceRef.current = onAdvance;

  useEffect(() => {
    mounted.current = true;
    if (started.current !== progressKey) {
      started.current = progressKey;
      useProgress.getState().startActivity(progressKey);
    }
    return () => {
      mounted.current = false;
    };
  }, [progressKey]);

  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  const correct = useCallback(
    async (explain: VoicePart[] = []) => {
      if (phaseRef.current !== "play") return;
      setPhaseBoth("correct");
      audio.sfx("correct");
      setCelebrateKey((k) => k + 1);
      useProgress.getState().answerQuestion(op, mistakesRef.current);
      totals.current.correct += 1;
      const startedAt = Date.now();
      const praise = `voice.praise${1 + Math.floor(Math.random() * 6)}`;
      await Promise.race([audio.say([praise, ...explain]), sleep(5500)]);
      await sleep(Math.max(0, NEXT_QUESTION_DELAY - (Date.now() - startedAt)));
      if (!mounted.current) return;
      const next = indexRef.current + 1;
      if (next >= rounds) {
        const r = useProgress.getState().finishActivity(progressKey, totals.current);
        setRewards(r);
        setPhaseBoth("done");
        audio.sfx("reward");
        void audio.say(["voice.allDone"]);
      } else {
        advanceRef.current?.(next, mistakesRef.current);
        indexRef.current = next;
        mistakesRef.current = 0;
        setIndex(next);
        setMistakes(0);
        setHintLevel(0);
        setPhaseBoth("play");
      }
    },
    [op, progressKey, rounds],
  );

  const wrong = useCallback((voice: VoicePart[] = ["voice.tryAgain"]) => {
    if (phaseRef.current !== "play") return;
    mistakesRef.current += 1;
    totals.current.wrong += 1;
    setMistakes(mistakesRef.current);
    setHintLevel((h) => Math.max(h, Math.min(2, mistakesRef.current)));
    setWrongKey((k) => k + 1);
    audio.sfx("gentle");
    void audio.say(voice);
  }, []);

  const hint = useCallback(() => {
    setHintLevel((h) => Math.min(2, h + 1));
    audio.sfx("sparkle");
    void audio.say(["voice.countTogether"]);
  }, []);

  const restart = useCallback(() => {
    totals.current = { correct: 0, wrong: 0 };
    indexRef.current = 0;
    mistakesRef.current = 0;
    setIndex(0);
    setMistakes(0);
    setHintLevel(0);
    setRewards([]);
    advanceRef.current?.(0, 0);
    setPhaseBoth("play");
    useProgress.getState().startActivity(progressKey);
  }, [progressKey]);

  return { index, rounds, mistakes, hintLevel, phase, rewards, celebrateKey, wrongKey, correct, wrong, hint, restart };
}

export type GameFlow = ReturnType<typeof useGameFlow>;
