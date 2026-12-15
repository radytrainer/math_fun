"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { CharacterKind } from "@/types";
import { Character } from "@/components/characters/Character";
import { useInstructionFor } from "@/components/games/GameContext";
import { FRIENDS, explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { digitScale } from "@/components/games/NumberDisplay";
import { Prompt, SplitStage, introParts, valueBag } from "./shared";

const HOLES = 3;
const UP_MS = 3200;
const POP_EVERY_MS = 1300;

interface Popper {
  value: number;
  kind: CharacterKind;
  key: number;
}

/** Peek-a-boo: friends pop out of holes holding numbers – tap the one with the right answer. */
export function Peekaboo({ q, flow, showSymbol }: ActivityProps) {
  const { n } = useT();
  const [up, setUp] = useState<(Popper | null)[]>(() => Array(HOLES).fill(null));
  const [found, setFound] = useState<number | null>(null);
  const bag = useRef<number[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const counter = useRef(0);
  useInstructionFor(introParts(flow, "voice.peekTap", q), q.id);

  useEffect(() => {
    if (found !== null) return;
    const pop = () => {
      setUp((cur) => {
        const empty = cur.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
        if (!empty.length) return cur;
        const hole = empty[Math.floor(Math.random() * empty.length)];
        if (!bag.current.length) bag.current = valueBag(q);
        const key = ++counter.current;
        const next = [...cur];
        next[hole] = { value: bag.current.pop()!, kind: FRIENDS[key % FRIENDS.length], key };
        timers.current.push(setTimeout(() => setUp((c) => (c[hole]?.key === key ? c.map((p, i) => (i === hole ? null : p)) : c)), UP_MS));
        return next;
      });
    };
    pop();
    const t = setInterval(pop, POP_EVERY_MS);
    return () => {
      clearInterval(t);
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [q, found]);

  const tap = (hole: number) => {
    const p = up[hole];
    if (!p || found !== null || flow.phase !== "play") return;
    if (p.value === q.target) {
      setFound(hole);
      void flow.correct(explainParts(q));
    } else {
      audio.sfx("pop");
      setUp((c) => c.map((x, i) => (i === hole ? null : x)));
      flow.wrong();
    }
  };

  return (
    <SplitStage kind="peekaboo" target={q.target} prompt={<Prompt q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />}>
      <div className="flex w-full items-end justify-center gap-[clamp(8px,3vmin,28px)] pb-2">
        {up.map((p, hole) => (
          <div key={hole} className="relative h-[clamp(130px,32vmin,200px)] w-[clamp(92px,26vmin,150px)]">
            {/* the hole */}
            <div className="absolute inset-x-0 bottom-0 h-[30%] rounded-[50%] bg-[#6B4A2E] shadow-inner" aria-hidden />
            <div className="absolute inset-x-0 bottom-[15%] top-0 overflow-hidden">
              <AnimatePresence>
                {p && (
                  <motion.button
                    key={p.key}
                    type="button"
                    data-testid={`answer-${p.value}`}
                    aria-label={n(p.value)}
                    onClick={() => tap(hole)}
                    className="absolute inset-x-0 bottom-0 flex flex-col items-center"
                    initial={{ y: "100%" }}
                    animate={found === hole ? { y: "0%", scale: [1, 1.1, 1] } : { y: "0%" }}
                    exit={{ y: "100%", transition: { duration: 0.25 } }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  >
                    <span
                      className={`mb-[-6px] grid min-w-[clamp(52px,14vmin,70px)] place-items-center rounded-2xl border-4 px-2 font-display text-[clamp(1.7rem,7.5vmin,2.4rem)] font-bold leading-tight shadow-[var(--shadow-pop-sm)] ${found === hole ? "border-[var(--color-success)] bg-[var(--color-mint-soft)]" : flow.hintLevel >= 2 && p.value === q.target ? "border-[var(--color-sun)] bg-[var(--color-sun-soft)]" : "border-white bg-white"}`}
                    >
                      <span style={{ fontSize: `${digitScale(p.value)}em` }}>{n(p.value)}</span>
                    </span>
                    <Character kind={p.kind} mood={found === hole ? "celebrate" : "happy"} size="clamp(78px,21vmin,120px)" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
            {/* front lip of the hole, so friends look like they come out of it */}
            <div className="pointer-events-none absolute inset-x-[-6%] bottom-0 h-[16%] rounded-b-[50%] bg-[#8BC34A]" aria-hidden />
          </div>
        ))}
      </div>
    </SplitStage>
  );
}
