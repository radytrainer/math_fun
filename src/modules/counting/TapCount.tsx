"use client";
import { useState } from "react";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { ObjectGroup } from "@/components/games/ObjectGroup";
import { GroupCard, MysteryBox, Op, explainParts } from "@/components/games/VisualEquation";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Tap each object to count it (counting), or count two groups together (count and add). */
export function TapCount({ q, flow }: ActivityProps) {
  const isAdd = q.operation === "addition";
  const [left, setLeft] = useState(new Map<number, number>());
  const [right, setRight] = useState(new Map<number, number>());
  const total = left.size + right.size;
  useInstructionFor(isAdd ? ["voice.countAndAdd", "voice.howManyAltogether"] : ["voice.tapToCount", "voice.howMany"], q.id);

  const tap = (side: "l" | "r") => (i: number) => {
    const map = side === "l" ? left : right;
    if (map.has(i)) {
      void audio.say([map.get(i)!]);
      return;
    }
    const next = total + 1;
    const copy = new Map(map).set(i, next);
    if (side === "l") setLeft(copy);
    else setRight(copy);
    audio.sfx("count", next);
    void audio.say([next]);
  };

  const hint = flow.hintLevel >= 1;
  return (
    <Stage
      answers={<AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />}
    >
      {isAdd ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <GroupCard label={<NumberDisplay value={q.a} size="md" />}>
            <ObjectGroup kind={q.objects.kind} count={q.a} counted={left} onTapItem={tap("l")} showNumbers={hint} testId="count-left" />
          </GroupCard>
          <Op>+</Op>
          <GroupCard label={<NumberDisplay value={q.b} size="md" />}>
            <ObjectGroup kind={q.objects.kind} count={q.b} counted={right} onTapItem={tap("r")} showNumbers={hint} numberOffset={q.a} testId="count-right" />
          </GroupCard>
          <Op color="var(--color-grape)">=</Op>
          <MysteryBox>{total > 0 ? <NumberDisplay value={total} size="lg" /> : undefined}</MysteryBox>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-3">
          <div className="w-full max-w-xl rounded-[var(--radius-card)] bg-white/60 p-3 shadow-[var(--shadow-soft)]">
            <ObjectGroup kind={q.objects.kind} count={q.a} counted={left} onTapItem={tap("l")} showNumbers={hint} scale={1.15} testId="count" />
          </div>
          <div className="h-16">{total > 0 && <NumberDisplay value={total} size="lg" color="var(--color-orange)" />}</div>
        </div>
      )}
    </Stage>
  );
}
