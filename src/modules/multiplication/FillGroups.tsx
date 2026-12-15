"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Build equal groups: put the same number of toys in every basket/box, then count them all. */
export function FillGroups({ q, flow }: ActivityProps) {
  const { t } = useT();
  const { instruct, react } = useGame();
  const groups = q.a;
  const each = q.b;
  const [pile, setPile] = useState(() => Array.from({ length: groups * each }, (_, i) => i));
  const [fill, setFill] = useState<number[]>(() => Array(groups).fill(0));
  const [shake, setShake] = useState<number | null>(null);
  const allFull = fill.every((f) => f === each);
  const container = q.objects.container ?? "box";
  useInstructionFor(["voice.putInEach", each], q.id);

  const put = (id: number, g?: number) => {
    const target = g ?? fill.findIndex((f) => f < each);
    if (target < 0) return;
    if (fill[target] >= each) {
      setShake(target);
      setTimeout(() => setShake(null), 500);
      audio.sfx("lock");
      react("think");
      void audio.say(["voice.full"]);
      return;
    }
    const nf = fill.map((f, i) => (i === target ? f + 1 : f));
    setFill(nf);
    setPile((p) => p.filter((x) => x !== id));
    audio.sfx("count", nf[target]);
    if (nf.every((f) => f === each)) setTimeout(() => instruct(["voice.howManyAltogether"]), 700);
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col">
      <Stage
        answers={
          allFull ? (
            <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />
          ) : undefined
        }
      >
        <div className="flex items-center gap-2 rounded-full bg-white/80 px-4 py-1 shadow-[var(--shadow-pop-sm)]">
          <NumberDisplay value={each} size="md" color="var(--color-orange)" />
          <div style={{ width: 36, height: 36 }}>
            <ObjectSprite kind={q.objects.kind} size="100%" />
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-center gap-[clamp(6px,2vmin,14px)]">
          {fill.map((f, g) => (
            <DropZone key={g} id={`g${g}`} className="w-[clamp(86px,26vmin,160px)]">
              <motion.div animate={shake === g ? { x: [0, -8, 8, -4, 4, 0] } : undefined}>
                <Container kind={container} done={f === each} highlight={f < each}>
                  <AnimatePresence>
                    {Array.from({ length: f }).map((_, i) => (
                      <motion.div key={i} initial={{ scale: 0, y: -40 }} animate={{ scale: 1, y: 0 }} style={{ width: 30, height: 30 }}>
                        <ObjectSprite kind={q.objects.kind} size="100%" />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </Container>
                <div className="mt-1 flex justify-center gap-1" aria-hidden>
                  {Array.from({ length: each }).map((_, i) => (
                    <div key={i} className={`h-4 w-4 rounded-full border-2 border-[var(--color-orange)] ${i < f ? "bg-[var(--color-orange)]" : "bg-white"}`} />
                  ))}
                </div>
              </motion.div>
            </DropZone>
          ))}
        </div>
        {!allFull && (
          <div className="flex max-w-xl flex-wrap items-center justify-center gap-1.5 rounded-[var(--radius-card)] bg-white/50 p-2">
            <AnimatePresence>
              {pile.map((id) => (
                <DragItem key={id} label={t(`object.${q.objects.kind}`)} onDrop={(z) => z.startsWith("g") && put(id, Number(z.slice(1)))} onTap={() => put(id)} testId="drag-item">
                  <div style={{ width: "min(48px,11vmin)", height: "min(48px,11vmin)" }}>
                    <ObjectSprite kind={q.objects.kind} size="100%" />
                  </div>
                </DragItem>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Stage>
    </DropArea>
  );
}
