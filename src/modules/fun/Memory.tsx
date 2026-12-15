"use client";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { shuffle } from "@/engine/random";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { MiniPicture, questionsWithDifferentAnswers } from "./shared";

const PAIRS = 3;

/**
 * Memory Match: turn over two cards at a time to find pairs – a picture and its number.
 * Mismatches simply turn back over (no "wrong" for memory slips); the lightbulb shows all cards for a moment.
 */
export function Memory({ q, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const cards = useMemo(() => {
    const qs = questionsWithDifferentAnswers(q, PAIRS);
    return shuffle(
      Math.random,
      qs.flatMap((x, pair) => [
        { pair, face: "pic" as const, q: x },
        { pair, face: "num" as const, q: x },
      ]),
    );
  }, [q]);
  const pairs = cards.length / 2;
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [peek, setPeek] = useState(false);
  const busy = useRef(false);
  useInstructionFor(["voice.memoryFlip"], q.id);

  // lightbulb: show every card for a moment
  useEffect(() => {
    if (flow.hintLevel === 0) return;
    setPeek(true);
    const timer = setTimeout(() => setPeek(false), 1800);
    return () => clearTimeout(timer);
  }, [flow.hintLevel]);

  const tap = (i: number) => {
    if (busy.current || open.includes(i) || matched.includes(cards[i].pair) || flow.phase !== "play") return;
    audio.sfx("flap");
    if (open.length === 0) {
      setOpen([i]);
      return;
    }
    const first = open[0];
    setOpen([first, i]);
    if (cards[first].pair === cards[i].pair) {
      const done = [...matched, cards[i].pair];
      setMatched(done);
      setOpen([]);
      audio.sfx("sparkle");
      void audio.say([cards[i].q.answer]);
      if (done.length === pairs) setTimeout(() => void flow.correct(), 600);
    } else {
      busy.current = true;
      setTimeout(() => {
        setOpen([]);
        busy.current = false;
      }, 1100);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center" data-kind="memory" data-target={0}>
      <div className={`grid w-full gap-[clamp(8px,2.5vmin,18px)] ${pairs === 2 ? "max-w-md grid-cols-2 short:max-w-2xl short:grid-cols-4" : "max-w-2xl grid-cols-3 short:max-w-4xl short:grid-cols-6"}`}>
        {cards.map((c, i) => {
          const isMatched = matched.includes(c.pair);
          const faceUp = peek || isMatched || open.includes(i);
          return (
            <motion.button
              key={i}
              type="button"
              data-testid={`mem-card-${i}`}
              data-pair={c.pair}
              data-matched={isMatched}
              aria-label={faceUp ? (c.face === "num" ? String(c.q.answer) : t("activity.memory")) : t("activity.memory")}
              onClick={() => tap(i)}
              className="relative aspect-[3/4] max-h-[calc((100dvh-220px)/2)] w-full [perspective:600px] short:max-h-[calc(100dvh-110px)]"
              whileTap={{ scale: 0.95 }}
              animate={isMatched ? { scale: [1, 1.08, 1] } : undefined}
            >
              <motion.div
                className="absolute inset-0 [transform-style:preserve-3d]"
                animate={{ rotateY: faceUp ? 180 : 0 }}
                transition={{ duration: 0.35 }}
              >
                {/* back */}
                <div className="absolute inset-0 grid place-items-center rounded-[22px] border-4 border-white bg-gradient-to-br from-[#9C8CFF] to-[#7C6CF2] shadow-[var(--shadow-pop)] [backface-visibility:hidden]">
                  <div className="opacity-90">
                    <ObjectSprite kind={q.objects.kind} size="clamp(34px,10vmin,56px)" />
                  </div>
                </div>
                {/* front */}
                <div
                  className={`absolute inset-0 grid place-items-center rounded-[22px] border-4 p-1 shadow-[var(--shadow-pop)] [backface-visibility:hidden] [transform:rotateY(180deg)] ${isMatched ? "border-[var(--color-success)] bg-[var(--color-mint-soft)]" : "border-white bg-white"}`}
                >
                  {c.face === "num" ? <NumberDisplay value={c.q.answer} size="lg" /> : <MiniPicture q={c.q} showSymbol={showSymbol} />}
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
