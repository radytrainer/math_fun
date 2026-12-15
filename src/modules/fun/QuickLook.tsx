"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";
import { Prompt, introParts } from "./shared";

/** Quick Look: the picture shows for a moment, then hides under a cloud. How many? (Builds "seeing" small numbers at a glance.) */
export function QuickLook({ q, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const [showing, setShowing] = useState(true);
  const [peeks, setPeeks] = useState(0);
  useInstructionFor(introParts(flow, "voice.quickLook", q), q.id);

  const total = q.operation === "counting" ? q.a : q.a + (q.operation === "multiplication" ? q.a * q.b : q.b);
  useEffect(() => {
    setShowing(true);
    const ms = 1600 + 260 * Math.min(12, total) + peeks * 400;
    const timer = setTimeout(() => {
      setShowing(false);
      audio.sfx("whoosh");
    }, ms);
    return () => clearTimeout(timer);
  }, [q.id, peeks, total]);

  // hints: show the picture again
  useEffect(() => {
    if (flow.hintLevel > 0) setPeeks((p) => p + 1);
  }, [flow.hintLevel]);

  return (
    <Stage
      answers={
        !showing ? (
          <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />
        ) : undefined
      }
    >
      <div className="relative" data-kind="quick-look" data-target={q.target}>
        <Prompt q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />
        <AnimatePresence>
          {!showing && (
            <motion.div
              className="absolute -inset-3 z-10 flex flex-col items-center justify-center gap-2 rounded-[32px] bg-gradient-to-b from-white to-[#E6F5FF] shadow-[var(--shadow-soft)]"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
            >
              <svg viewBox="0 0 120 60" className="w-[min(60%,160px)]" aria-hidden>
                <path d="M25 55a20 20 0 0 1 2-38 26 26 0 0 1 48-6 22 22 0 0 1 30 22 16 16 0 0 1-6 22z" fill="#CFE9FF" />
                <text x="60" y="44" textAnchor="middle" fontSize="30" fontWeight="bold" fill="#7C6CF2" fontFamily="var(--font-display)">?</text>
              </svg>
              <button
                type="button"
                onClick={() => {
                  audio.sfx("tap");
                  setPeeks((p) => p + 1);
                }}
                className="flex min-h-12 items-center gap-2 rounded-full bg-white px-4 font-bold text-[var(--color-grape)] shadow-[var(--shadow-pop-sm)]"
                aria-label={t("common.peek")}
                data-testid="peek"
              >
                <Eye size={24} /> {t("common.peek")}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Stage>
  );
}
