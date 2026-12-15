"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { Op, explainParts } from "@/components/games/VisualEquation";
import { spriteSize } from "@/components/games/ObjectGroup";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Two groups of fruit → drag (or tap) every fruit into one basket, then say how many. */
export function DragCombine({ q, flow }: ActivityProps) {
  const { t } = useT();
  const { instruct } = useGame();
  const [left, setLeft] = useState(() => Array.from({ length: q.a }, (_, i) => i));
  const [right, setRight] = useState(() => Array.from({ length: q.b }, (_, i) => i + q.a));
  const [basket, setBasket] = useState<number[]>([]);
  const allIn = basket.length === q.answer;
  useInstructionFor(["voice.dragToBasket"], q.id);

  const move = (id: number) => {
    setLeft((l) => l.filter((x) => x !== id));
    setRight((r) => r.filter((x) => x !== id));
    setBasket((b) => {
      if (b.includes(id)) return b;
      const nb = [...b, id];
      audio.sfx("count", nb.length);
      void audio.say([nb.length]);
      if (nb.length === q.answer) setTimeout(() => instruct(["voice.howManyAltogether"]), 900);
      return nb;
    });
  };

  const pile = (ids: number[]) => (
    <div className="flex min-h-[clamp(70px,18vmin,110px)] min-w-[clamp(90px,26vmin,160px)] flex-wrap items-center justify-center gap-1 rounded-[var(--radius-card)] bg-white/60 p-2">
      <AnimatePresence>
        {ids.map((id) => (
          <DragItem key={id} label={t(`object.${q.objects.kind}`)} onDrop={(z) => z === "basket" && move(id)} onTap={() => move(id)} testId="drag-item">
            <div style={{ width: spriteSize(q.answer), height: spriteSize(q.answer) }}>
              <ObjectSprite kind={q.objects.kind} size="100%" />
            </div>
          </DragItem>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col">
      <Stage
        answers={
          allIn ? (
            <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />
          ) : undefined
        }
      >
        <div className="flex items-center justify-center gap-2">
          {pile(left)}
          <Op>+</Op>
          {pile(right)}
        </div>
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 1.4, repeat: allIn ? 0 : Infinity }} aria-hidden className="text-4xl text-[var(--color-orange)]">
          ▼
        </motion.div>
        <DropZone id="basket" className="relative w-[clamp(180px,55vmin,300px)]">
          <Container kind="basket" highlight={!allIn} done={allIn}>
            <AnimatePresence>
              {basket.map((id) => (
                <motion.div key={id} initial={{ scale: 0, y: -60 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 400, damping: 15 }} style={{ width: spriteSize(q.answer, 0.6), height: spriteSize(q.answer, 0.6) }}>
                  <ObjectSprite kind={q.objects.kind} size="100%" />
                </motion.div>
              ))}
            </AnimatePresence>
          </Container>
          {basket.length > 0 && (
            <div className="absolute -right-4 -top-6 z-10 grid h-16 w-16 place-items-center rounded-full bg-white shadow-[var(--shadow-pop-sm)]">
              <NumberDisplay value={basket.length} size="md" color="var(--color-orange)" />
            </div>
          )}
        </DropZone>
      </Stage>
    </DropArea>
  );
}
