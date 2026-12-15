"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { digitScale } from "./NumberDisplay";

const COLORS = ["#FF9F1C", "#3FA9F5", "#F0549A", "#58B947"];

/** A single big answer button. */
export function AnswerButton({
  value,
  color,
  state,
  glow,
  onPress,
  disabled,
}: {
  value: number;
  color: string;
  state: "idle" | "wrong" | "right";
  glow?: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { n } = useT();
  return (
    <motion.button
      type="button"
      data-testid={`answer-${value}`}
      aria-label={String(value)}
      disabled={disabled}
      onClick={() => {
        audio.unlock();
        onPress();
      }}
      whileTap={{ scale: 0.9, y: 4 }}
      animate={
        state === "wrong"
          ? { x: [0, -12, 12, -8, 8, 0], opacity: 0.55 }
          : state === "right"
            ? { scale: [1, 1.25, 1.1], rotate: [0, -6, 6, 0] }
            : glow
              ? { scale: [1, 1.1, 1], boxShadow: ["0 6px 0 rgba(0,0,0,.14)", "0 0 0 10px rgba(255,201,60,.7)", "0 6px 0 rgba(0,0,0,.14)"] }
              : { scale: 1, opacity: 1 }
      }
      transition={glow && state === "idle" ? { duration: 1.1, repeat: Infinity } : { duration: 0.45 }}
      className="grid aspect-square w-[clamp(84px,26vmin,128px)] place-items-center rounded-[30px] font-display text-[clamp(2.6rem,12vmin,4rem)] font-bold text-white shadow-[var(--shadow-pop)] [text-shadow:0_3px_0_rgb(0_0_0/0.18)]"
      style={{ background: state === "right" ? "var(--color-success)" : color }}
    >
      <span style={{ fontSize: `${digitScale(value)}em` }}>{n(value)}</span>
    </motion.button>
  );
}

/** Three big number choices. Wrong picks wiggle gently; hint level 2 makes the right one glow. */
export function AnswerButtons({
  choices,
  target,
  onCorrect,
  onWrong,
  hintLevel = 0,
  disabled,
  resetKey,
}: {
  choices: number[];
  target: number;
  onCorrect: () => void;
  onWrong: () => void;
  hintLevel?: number;
  disabled?: boolean;
  resetKey?: string | number;
}) {
  const [tried, setTried] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  useEffect(() => {
    setTried([]);
    setRight(false);
  }, [resetKey]);

  // keyboard: press a digit to answer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const v = Number(e.key);
      if (!Number.isNaN(v) && choices.includes(v)) press(v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const press = (v: number) => {
    if (disabled || right) return;
    if (v === target) {
      setRight(true);
      onCorrect();
    } else {
      setTried((t) => (t.includes(v) ? t : [...t, v]));
      onWrong();
    }
  };

  return (
    <div className="flex items-center justify-center gap-[clamp(10px,4vmin,28px)]" role="group">
      {choices.map((c, i) => (
        <AnswerButton
          key={`${resetKey}-${c}`}
          value={c}
          color={COLORS[i % COLORS.length]}
          state={right && c === target ? "right" : tried.includes(c) ? "wrong" : "idle"}
          glow={hintLevel >= 2 && c === target}
          onPress={() => press(c)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
