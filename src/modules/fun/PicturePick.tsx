"use client";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useInstructionFor } from "@/components/games/GameContext";
import { ObjectGroup } from "@/components/games/ObjectGroup";
import { explainParts } from "@/components/games/VisualEquation";
import { shuffle } from "@/engine/random";
import { useT } from "@/hooks/useT";
import type { ActivityProps } from "../types";
import { SplitStage, TargetPrompt, introParts } from "./shared";

/** Which Picture?: the answers are pictures instead of numbers – pick the group that shows the answer. */
export function PicturePick({ q, flow, showSymbol }: ActivityProps) {
  const { n } = useT();
  const counts = useMemo(() => shuffle(Math.random, q.choices), [q.choices]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  useInstructionFor(introParts(flow, "voice.whichPicture", q), q.id);

  return (
    <SplitStage kind="picture-pick" target={q.target} prompt={<TargetPrompt q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />}>
      <div className="grid w-full max-w-3xl grid-cols-3 gap-[clamp(6px,2vmin,16px)] self-center">
        {counts.map((c) => (
          <motion.button
            key={c}
            type="button"
            data-testid={`pick-${c}`}
            aria-label={n(c)}
            onClick={() => {
              if (right !== null) return;
              if (c === q.target) {
                setRight(c);
                void flow.correct(explainParts(q));
              } else {
                setWrong((w) => [...w, c]);
                flow.wrong();
              }
            }}
            whileTap={{ scale: 0.95 }}
            animate={
              wrong.includes(c)
                ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.6 }
                : right === c || (flow.hintLevel >= 2 && c === q.target)
                  ? { scale: [1, 1.08, 1] }
                  : undefined
            }
            transition={flow.hintLevel >= 2 && right === null && c === q.target ? { duration: 1, repeat: Infinity } : undefined}
            className={`grid min-h-[clamp(110px,28vmin,200px)] max-h-[260px] place-items-center rounded-[var(--radius-card)] border-4 p-2 shadow-[var(--shadow-pop)] ${right === c ? "border-[var(--color-success)] bg-[var(--color-mint-soft)]" : "border-white bg-white/85"}`}
          >
            <ObjectGroup kind={q.objects.kind} count={c} showNumbers={flow.hintLevel >= 1} scale={0.7} />
          </motion.button>
        ))}
      </div>
    </SplitStage>
  );
}
