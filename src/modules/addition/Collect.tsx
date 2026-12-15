"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Help the rabbit: it already has some, it needs more. Give exactly enough; the "still needed" number counts down. */
export function Collect({ q, flow }: ActivityProps) {
  const { t } = useT();
  const { react } = useGame();
  const extra = 2;
  const [pile, setPile] = useState(() => Array.from({ length: q.b + extra }, (_, i) => i));
  const [given, setGiven] = useState(0);
  const remaining = q.b - given;
  const kind = q.objects.kind;
  useInstructionFor(["voice.helpRabbit", q.answer], q.id);
  const size = useMemo(() => `min(56px, 13vmin)`, []);

  const give = (id: number) => {
    if (remaining <= 0 || flow.phase !== "play") return;
    setPile((p) => p.filter((x) => x !== id));
    const g = given + 1;
    setGiven(g);
    audio.sfx("count", q.a + g);
    react("eat", 700);
    if (g === q.b) void flow.correct(explainParts(q));
    else void audio.say([q.a + g]);
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col">
      <Stage>
        <div className="flex items-end justify-center gap-3">
          <DropZone id="rabbit" className="flex flex-col items-center">
            <Character kind="rabbit" mood={remaining === 0 ? "celebrate" : "happy"} size="clamp(90px,26vmin,150px)" />
            <Container kind="basket" className="-mt-6 w-[clamp(150px,44vmin,240px)]" highlight={remaining > 0} done={remaining === 0}>
              {Array.from({ length: q.a + given }).map((_, i) => (
                <motion.div key={i} initial={{ scale: 0, y: -40 }} animate={{ scale: 1, y: 0 }} style={{ width: 34, height: 34 }}>
                  <ObjectSprite kind={kind} size="100%" />
                </motion.div>
              ))}
              {Array.from({ length: remaining }).map((_, i) => (
                <div key={`e${i}`} className="h-[30px] w-[30px] rounded-full border-[3px] border-dashed border-[#B8763E]/70" />
              ))}
            </Container>
          </DropZone>
          {/* how many are still needed */}
          <motion.div
            key={remaining}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            className="mb-10 flex flex-col items-center rounded-[var(--radius-card)] bg-white/90 px-3 py-2 shadow-[var(--shadow-soft)]"
            data-testid="remaining"
          >
            <NumberDisplay value={remaining} size="lg" color={remaining === 0 ? "var(--color-success)" : "var(--color-berry)"} />
            <div style={{ width: 36, height: 36 }}>
              <ObjectSprite kind={kind} size="100%" />
            </div>
          </motion.div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-card)] bg-white/50 p-2">
          <AnimatePresence>
            {pile.map((id) => (
              <DragItem key={id} label={t(`object.${kind}`)} onDrop={(z) => z === "rabbit" && give(id)} onTap={() => give(id)} disabled={remaining === 0} testId="drag-item">
                <div style={{ width: size, height: size }}>
                  <ObjectSprite kind={kind} size="100%" />
                </div>
              </DragItem>
            ))}
          </AnimatePresence>
        </div>
      </Stage>
    </DropArea>
  );
}
