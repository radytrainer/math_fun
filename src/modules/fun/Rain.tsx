"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useInstructionFor } from "@/components/games/GameContext";
import { explainParts } from "@/components/games/VisualEquation";
import { uid } from "@/engine/random";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { digitScale } from "@/components/games/NumberDisplay";
import { Prompt, SplitStage, introParts, valueBag } from "./shared";

interface Drop {
  id: string;
  value: number;
  lane: number;
}

const LANES = 4;
const FALL_SECONDS = 7.5; // slow enough for little hands
const SPAWN_MS = 1600;

/** Raining Numbers: number raindrops fall from the clouds – catch the right one before it lands. */
export function Rain({ q, flow, showSymbol }: ActivityProps) {
  const { n } = useT();
  const [drops, setDrops] = useState<Drop[]>([]);
  const [caught, setCaught] = useState<string | null>(null);
  const bag = useRef<number[]>([]);
  const lane = useRef(0);
  useInstructionFor(introParts(flow, "voice.rainTap", q), q.id);

  useEffect(() => {
    if (caught) return;
    const spawn = () => {
      if (!bag.current.length) bag.current = valueBag(q);
      const value = bag.current.pop()!;
      lane.current = (lane.current + 1 + Math.floor(Math.random() * (LANES - 1))) % LANES;
      setDrops((d) => [...d.slice(-8), { id: uid("d"), value, lane: lane.current }]);
    };
    spawn();
    const t = setInterval(spawn, SPAWN_MS);
    return () => clearInterval(t);
  }, [q, caught]);

  const tap = (d: Drop) => {
    if (caught || flow.phase !== "play") return;
    if (d.value === q.target) {
      setCaught(d.id);
      void flow.correct(explainParts(q));
    } else {
      audio.sfx("pop");
      setDrops((ds) => ds.filter((x) => x.id !== d.id));
      flow.wrong();
    }
  };

  return (
    <SplitStage kind="rain" target={q.target} prompt={<Prompt q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />}>
      <div className="relative w-full overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-b from-[#CFE9FF]/80 to-white/30 shadow-[var(--shadow-soft)]">
        {/* clouds */}
        <svg viewBox="0 0 200 30" preserveAspectRatio="none" className="absolute inset-x-0 top-0 z-10 h-10 w-full" aria-hidden>
          <path d="M0 0h200v14c-10 8-22 8-30 2-8 8-22 8-30 0-8 8-24 8-32 0-8 8-22 8-30 0-8 8-22 8-30 0-8 8-20 8-28 0z" fill="#fff" />
        </svg>
        <AnimatePresence>
          {drops.map((d) => {
            const isCaught = caught === d.id;
            const glow = flow.hintLevel >= 2 && d.value === q.target;
            return (
              <motion.button
                key={d.id}
                type="button"
                data-testid={`answer-${d.value}`}
                aria-label={n(d.value)}
                onClick={() => tap(d)}
                className="absolute z-20 -translate-x-1/2"
                style={{ left: `${14 + d.lane * (72 / (LANES - 1))}%` }}
                initial={{ top: "-18%", scale: 1 }}
                animate={isCaught ? { scale: [1, 1.4, 1.2] } : { top: "100%" }}
                exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
                transition={isCaught ? { duration: 0.5 } : { duration: FALL_SECONDS, ease: "linear" }}
                onAnimationComplete={() => {
                  if (!isCaught) setDrops((ds) => ds.filter((x) => x.id !== d.id));
                }}
              >
                <span
                  className={`grid h-[clamp(64px,17vmin,84px)] w-[clamp(58px,15vmin,76px)] place-items-center rounded-[50%_50%_50%_50%/38%_38%_62%_62%] font-display text-[clamp(1.8rem,8vmin,2.6rem)] font-bold text-white shadow-[var(--shadow-pop-sm)] [text-shadow:0_2px_0_rgb(0_0_0/0.2)] ${glow ? "ring-8 ring-[var(--color-sun)]" : ""}`}
                  style={{ background: isCaught ? "var(--color-success)" : "linear-gradient(180deg,#7CC8FF,#3D8BF2)" }}
                >
                  <span style={{ fontSize: `${digitScale(d.value)}em` }}>{n(d.value)}</span>
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 h-5 bg-[#9BDC7E]" aria-hidden />
      </div>
    </SplitStage>
  );
}
