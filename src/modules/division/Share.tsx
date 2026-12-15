"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { FRIENDS, Op, explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Equal sharing: drag (or tap) treats to each friend. Friends who have enough politely say so. */
export function Share({ q, activity, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const { instruct, react } = useGame();
  const friends = q.b;
  const each = q.answer;
  const baskets = activity.options?.containers?.includes("basket");
  const [pile, setPile] = useState(() => Array.from({ length: q.a }, (_, i) => i));
  const [got, setGot] = useState<number[]>(() => Array(friends).fill(0));
  const [next, setNext] = useState(0);
  const [moodOf, setMoodOf] = useState<number | null>(null);
  const done = pile.length === 0;
  useInstructionFor([activity.instructionKey], q.id);

  const give = (id: number, f?: number) => {
    let target = f;
    if (target === undefined) {
      for (let k = 0; k < friends; k++) {
        const c = (next + k) % friends;
        if (got[c] < each) {
          target = c;
          break;
        }
      }
    }
    if (target === undefined) return;
    if (got[target] >= each) {
      audio.sfx("lock");
      react("think");
      void audio.say(["voice.full"]);
      return;
    }
    const ng = got.map((g, i) => (i === target ? g + 1 : g));
    setGot(ng);
    setPile((p) => p.filter((x) => x !== id));
    setNext((target + 1) % friends);
    setMoodOf(target);
    setTimeout(() => setMoodOf(null), 700);
    audio.sfx("pop");
    if (ng.every((g) => g === each)) setTimeout(() => instruct(["voice.howManyEach"]), 700);
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col">
      <Stage
        answers={
          done ? (
            <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />
          ) : undefined
        }
      >
        {!done && (
          <div className="flex max-w-xl flex-wrap items-center justify-center gap-1.5 rounded-[var(--radius-card)] bg-white/60 p-2 shadow-[var(--shadow-soft)]">
            <AnimatePresence>
              {pile.map((id) => (
                <DragItem key={id} label={t(`object.${q.objects.kind}`)} onDrop={(z) => z.startsWith("f") && give(id, Number(z.slice(1)))} onTap={() => give(id)} testId="drag-item">
                  <div style={{ width: "min(50px,11vmin)", height: "min(50px,11vmin)" }}>
                    <ObjectSprite kind={q.objects.kind} size="100%" />
                  </div>
                </DragItem>
              ))}
            </AnimatePresence>
          </div>
        )}
        <div className="flex flex-wrap items-end justify-center gap-[clamp(4px,2vmin,14px)]">
          {got.map((g, f) => (
            <DropZone key={f} id={`f${f}`} className="flex flex-col items-center">
              {!baskets && <Character kind={FRIENDS[f % FRIENDS.length]} mood={moodOf === f ? "happy" : g === each ? "laugh" : "idle"} size="clamp(56px,16vmin,96px)" />}
              <Container kind={baskets ? "basket" : "plate"} className={`${baskets ? "" : "-mt-3"} w-[clamp(76px,22vmin,130px)]`} done={g === each}>
                <AnimatePresence>
                  {Array.from({ length: g }).map((_, i) => (
                    <motion.div key={i} initial={{ scale: 0, y: -50 }} animate={{ scale: 1, y: 0 }} style={{ width: 28, height: 28 }}>
                      <ObjectSprite kind={q.objects.kind} size="100%" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </Container>
              {flow.hintLevel >= 1 && done && <NumberDisplay value={g} size="sm" />}
            </DropZone>
          ))}
        </div>
        {done && showSymbol && (
          <div className="flex items-center gap-2">
            <NumberDisplay value={q.a} size="md" /> <Op>÷</Op> <NumberDisplay value={q.b} size="md" /> <Op color="var(--color-grape)">=</Op> <NumberDisplay value="?" size="md" />
          </div>
        )}
      </Stage>
    </DropArea>
  );
}
