"use client";
import { AnimatePresence, motion, type TargetAndTransition } from "framer-motion";
import { useEffect, useState } from "react";
import type { ExitStyle } from "@/types";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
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

const EXIT: Record<ExitStyle, TargetAndTransition> = {
  eat: { x: 160, y: 60, scale: 0.1, opacity: 0, transition: { duration: 0.5 } },
  fly: { x: [0, 40, 160], y: [0, -120, -420], rotate: [0, -10, 10], opacity: [1, 1, 0], transition: { duration: 1.1 } },
  drop: { y: 160, scale: 0.4, opacity: 0, transition: { duration: 0.5, ease: "easeIn" } },
  twinkle: { scale: [1, 1.5, 0], rotate: 180, opacity: [1, 1, 0], transition: { duration: 0.8 } },
};

/** Take some away (monkey eats, birds fly, apples drop, stars twinkle off) – then count what is left. */
export function TakeAway({ q, activity, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const { react, instruct } = useGame();
  const style: ExitStyle = activity.exit ?? "drop";
  const [removed, setRemoved] = useState<number[]>([]);
  const done = removed.length >= q.b;
  const auto = style === "twinkle";
  const size = spriteSize(q.a, 1);
  useInstructionFor(auto ? ["voice.watchStars"] : [activity.instructionKey, q.b], q.id);

  const remove = (i: number) => {
    if (done || removed.includes(i)) return;
    setRemoved((r) => [...r, i]);
    if (style === "eat") {
      audio.sfx("chomp");
      react("eat", 900);
    } else if (style === "fly") audio.sfx("flap");
    else if (style === "drop") audio.sfx("drop");
    else audio.sfx("sparkle");
  };

  // stars go to sleep by themselves, one by one
  useEffect(() => {
    if (!auto) return;
    const timers = Array.from({ length: q.b }, (_, k) => setTimeout(() => remove(q.a - 1 - k), 2600 + k * 900));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.id]);

  useEffect(() => {
    if (done) {
      const tm = setTimeout(() => instruct(["voice.howManyLeft"]), 700);
      return () => clearTimeout(tm);
    }
  }, [done, instruct]);

  const target = style === "eat" ? "monkey" : style === "drop" ? "bin" : "sky";
  return (
    <DropArea className="flex min-h-0 flex-1 flex-col">
      <Stage
        answers={
          done ? (
            <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />
          ) : undefined
        }
      >
        {style === "fly" && <DropZone id="sky" className="h-12 w-3/4 rounded-full bg-white/30" />}
        <div className="flex w-full items-center justify-center gap-2">
          <div className="flex max-w-xl flex-wrap items-center justify-center gap-[clamp(4px,1.5vmin,10px)] rounded-[var(--radius-card)] bg-white/55 p-3 shadow-[var(--shadow-soft)]">
            {Array.from({ length: q.a }).map((_, i) => {
              const gone = removed.includes(i);
              const leftIndex = Array.from({ length: i + 1 }).filter((__, k) => !removed.includes(k)).length;
              return (
                <div key={i} className="relative" style={{ width: size, height: size }}>
                  {gone && <div className="absolute inset-1 rounded-2xl border-[3px] border-dashed border-[var(--color-ink-soft)]/35" />}
                  <AnimatePresence>
                    {!gone &&
                      (done || auto ? (
                        <motion.div key="o" exit={EXIT[style]} className="h-full w-full">
                          <ObjectSprite kind={q.objects.kind} size="100%" />
                          {done && flow.hintLevel >= 1 && (
                            <span className="absolute -right-1 -top-2 grid h-7 w-7 place-items-center rounded-full bg-[var(--color-grape)] font-display font-bold text-white">{leftIndex}</span>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div key="o" exit={EXIT[style]} className="h-full w-full">
                          <DragItem label={t(`object.${q.objects.kind}`)} onDrop={(z) => z === target && remove(i)} onTap={() => remove(i)} testId="take-item">
                            <div style={{ width: size, height: size }}>
                              <ObjectSprite kind={q.objects.kind} size="100%" />
                            </div>
                          </DragItem>
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          {style === "eat" && (
            <DropZone id="monkey" className="shrink-0">
              <Character kind="monkey" mood={done ? "happy" : "idle"} size="clamp(80px,22vmin,130px)" />
            </DropZone>
          )}
        </div>
        {style === "drop" && (
          <DropZone id="bin" className="w-[clamp(110px,30vmin,170px)]">
            <Container kind="basket" highlight={!done}>
              {removed.map((r) => (
                <div key={r} style={{ width: 30, height: 30 }}>
                  <ObjectSprite kind={q.objects.kind} size="100%" />
                </div>
              ))}
            </Container>
          </DropZone>
        )}
        <div className="flex h-16 items-center gap-2">
          {!done && !auto && (
            <div className="flex items-center gap-1" aria-hidden>
              {Array.from({ length: q.b }).map((_, k) => (
                <div key={k} className={`h-6 w-6 rounded-full border-[3px] ${k < removed.length ? "border-[var(--color-berry)] bg-[var(--color-berry)]" : "border-[var(--color-berry)] bg-white"}`} />
              ))}
            </div>
          )}
          {done && showSymbol && (
            <>
              <NumberDisplay value={q.a} size="md" /> <Op>−</Op> <NumberDisplay value={q.b} size="md" /> <Op color="var(--color-grape)">=</Op> <NumberDisplay value="?" size="md" />
            </>
          )}
        </div>
      </Stage>
    </DropArea>
  );
}
