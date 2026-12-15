"use client";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { Op, explainParts } from "@/components/games/VisualEquation";
import { spriteSize } from "@/components/games/ObjectGroup";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** Equal groups: tap each basket/plate to count its objects, keep counting across groups. */
export function GroupsCount({ q, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const [counted, setCounted] = useState<number[]>([]); // group indexes in tap order
  const busy = useRef(false);
  const container = q.objects.container ?? "basket";
  useInstructionFor(["voice.countAllGroups", "voice.howManyAltogether"], q.id);
  const total = counted.length * q.b;
  const startOf = (g: number) => counted.indexOf(g) * q.b;

  const tapGroup = (g: number) => {
    if (busy.current || counted.includes(g)) return;
    busy.current = true;
    const start = counted.length * q.b;
    setCounted((c) => [...c, g]);
    for (let i = 1; i <= q.b; i++) setTimeout(() => audio.sfx("count", start + i), (i - 1) * 260);
    void audio.say(Array.from({ length: q.b }, (_, i) => start + i + 1));
    setTimeout(() => (busy.current = false), q.b * 260);
  };

  const showAll = flow.hintLevel >= 1;
  const s = spriteSize(q.b * 1.6, 0.75);
  return (
    <Stage answers={<AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />}>
      <div className="flex flex-wrap items-end justify-center gap-[clamp(6px,2vmin,14px)]">
        {Array.from({ length: q.a }).map((_, g) => {
          const isCounted = counted.includes(g);
          return (
            <motion.button
              key={g}
              type="button"
              aria-label={t(`object.${q.objects.kind}`)}
              onClick={() => tapGroup(g)}
              whileTap={{ scale: 0.95 }}
              className="w-[clamp(92px,28vmin,170px)]"
              data-testid="group"
            >
              <Container kind={container} done={isCounted}>
                {Array.from({ length: q.b }).map((__, i) => (
                  <motion.div key={i} className="relative" style={{ width: s, height: s }} animate={isCounted ? { y: [0, -10, 0] } : undefined} transition={{ delay: i * 0.26 }}>
                    <ObjectSprite kind={q.objects.kind} size="100%" />
                    {(isCounted || showAll) && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: isCounted ? i * 0.26 : 0 }}
                        className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-[var(--color-grape)] px-1 text-sm font-bold text-white"
                      >
                        {isCounted ? startOf(g) + i + 1 : g * q.b + i + 1}
                      </motion.span>
                    )}
                  </motion.div>
                ))}
              </Container>
            </motion.button>
          );
        })}
      </div>
      <div className="flex min-h-14 items-center gap-2">
        {showSymbol ? (
          <>
            <NumberDisplay value={q.a} size="md" /> <Op>×</Op> <NumberDisplay value={q.b} size="md" /> <Op color="var(--color-grape)">=</Op>
            <NumberDisplay value={total > 0 ? total : "?"} size="md" color="var(--color-orange)" />
          </>
        ) : (
          <>
            <span className="rounded-full bg-white/80 px-4 py-1 text-xl font-bold">{t("explain.groupsOf", { a: q.a, b: q.b })}</span>
            {total > 0 && <NumberDisplay value={total} size="md" color="var(--color-orange)" />}
          </>
        )}
      </div>
    </Stage>
  );
}
