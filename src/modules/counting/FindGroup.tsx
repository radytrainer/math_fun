"use client";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { ObjectGroup } from "@/components/games/ObjectGroup";
import { shuffle } from "@/engine/random";
import { useT } from "@/hooks/useT";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Hear a number, tap the group that has that many. */
export function FindGroup({ q, flow }: ActivityProps) {
  const { n } = useT();
  const counts = useMemo(() => shuffle(Math.random, q.choices), [q.choices]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  useInstructionFor(["voice.findGroup", q.a], q.id);

  return (
    <Stage>
      <NumberDisplay value={q.a} size="xl" color="var(--color-orange)" />
      <div className="grid w-full max-w-3xl grid-cols-3 gap-[clamp(6px,2vmin,16px)]">
        {counts.map((c) => (
          <motion.button
            key={c}
            type="button"
            data-testid={`group-${c}`}
            aria-label={n(c)}
            onClick={() => {
              if (right !== null) return;
              if (c === q.a) {
                setRight(c);
                void flow.correct([q.a]);
              } else {
                setWrong((w) => [...w, c]);
                flow.wrong();
              }
            }}
            whileTap={{ scale: 0.95 }}
            animate={wrong.includes(c) ? { x: [0, -10, 10, -6, 6, 0] } : right === c ? { scale: [1, 1.08, 1] } : undefined}
            className={`min-h-[clamp(120px,32vmin,220px)] rounded-[var(--radius-card)] border-4 p-2 shadow-[var(--shadow-pop)] ${right === c ? "border-[var(--color-success)] bg-[var(--color-mint-soft)]" : "border-white bg-white/85"}`}
          >
            <ObjectGroup kind={q.objects.kind} count={c} showNumbers={flow.hintLevel >= 1} scale={0.7} />
          </motion.button>
        ))}
      </div>
    </Stage>
  );
}
