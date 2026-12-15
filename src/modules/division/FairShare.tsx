"use client";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { FRIENDS, explainParts } from "@/components/games/VisualEquation";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Equal or unequal? Two tables share the same treats – tap the one where everyone got the same. */
export function FairShare({ q, flow }: ActivityProps) {
  const fair = useMemo(() => Array(q.b).fill(q.answer) as number[], [q]);
  const unfair = useMemo(() => {
    const u = [...fair];
    u[0] += 1;
    u[1] -= 1;
    return u;
  }, [fair]);
  const fairFirst = useMemo(() => Math.random() < 0.5, []);
  const options = fairFirst ? [fair, unfair] : [unfair, fair];
  const [wrong, setWrong] = useState<number | null>(null);
  const [right, setRight] = useState<number | null>(null);
  useInstructionFor(["voice.isItFair"], q.id);

  return (
    <Stage>
      <div className="grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((dist, oi) => {
          const isFair = dist === fair;
          return (
            <motion.button
              key={oi}
              type="button"
              data-testid={isFair ? "fair" : "unfair"}
              aria-label={isFair ? "fair" : "not fair"}
              onClick={() => {
                if (right !== null) return;
                if (isFair) {
                  setRight(oi);
                  void flow.correct(explainParts(q));
                } else {
                  setWrong(oi);
                  flow.wrong();
                }
              }}
              whileTap={{ scale: 0.97 }}
              animate={wrong === oi ? { x: [0, -10, 10, -6, 6, 0] } : right === oi ? { scale: [1, 1.05, 1] } : undefined}
              className={`flex flex-wrap items-end justify-center gap-1 rounded-[var(--radius-card)] border-4 p-2 shadow-[var(--shadow-pop)] ${right === oi ? "border-[var(--color-success)] bg-[var(--color-mint-soft)]" : "border-white bg-white/80"}`}
            >
              {dist.map((count, f) => (
                <div key={f} className="flex flex-col items-center">
                  <Character kind={FRIENDS[f % FRIENDS.length]} mood={right === oi ? "laugh" : "idle"} size="clamp(44px,12vmin,72px)" />
                  <Container kind="plate" className="-mt-2 w-[clamp(64px,18vmin,100px)]">
                    {Array.from({ length: count }).map((_, i) => (
                      <div key={i} style={{ width: 24, height: 24 }}>
                        <ObjectSprite kind={q.objects.kind} size="100%" />
                      </div>
                    ))}
                  </Container>
                  {flow.hintLevel >= 1 && <NumberDisplay value={count} size="sm" color={isFair ? "var(--color-success)" : "var(--color-berry)"} />}
                </div>
              ))}
            </motion.button>
          );
        })}
      </div>
    </Stage>
  );
}
