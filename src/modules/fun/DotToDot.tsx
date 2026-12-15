"use client";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { useInstructionFor } from "@/components/games/GameContext";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";

/** Connect the Stars (counting): tap the stars in order 1, 2, 3… – a line joins them into a shape. */
export function DotToDot({ q, flow }: ActivityProps) {
  const { n } = useT();
  const total = Math.min(10, Math.max(4, q.a + 1));
  const points = useMemo(() => {
    const turn = Math.random() * Math.PI * 2;
    return Array.from({ length: total }, (_, i) => {
      const angle = turn + (i * Math.PI * 2) / total;
      const r = 36 + (Math.random() * 6 - 3);
      return { x: 50 + r * Math.cos(angle), y: 50 + r * Math.sin(angle) };
    });
  }, [total]);
  const [next, setNext] = useState(0); // index of the star to tap next
  const finished = next >= total;
  useInstructionFor(["voice.dotToDot"], q.id);

  const tap = (i: number) => {
    if (finished || flow.phase !== "play") return;
    if (i === next) {
      const done = i + 1;
      setNext(done);
      audio.sfx("count", done);
      if (done === total) {
        audio.sfx("sparkle");
        void flow.correct([total]);
      } else void audio.say([done]);
    } else {
      flow.wrong(["voice.findNumber", next + 1]);
    }
  };

  const path = points.slice(0, Math.max(1, next)).map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center" data-kind="dot-to-dot" data-target={next + 1}>
      <div className="relative aspect-square h-full max-h-[min(560px,100%)] max-w-full">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          {finished && <polygon points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="#FFE58A" opacity={0.6} />}
          <polyline points={finished ? `${path} ${points[0].x},${points[0].y}` : path} fill="none" stroke="#7C6CF2" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {points.map((p, i) => {
          const done = i < next;
          const isNext = i === next && !finished;
          return (
            <motion.button
              key={i}
              type="button"
              data-testid={`dot-${i + 1}`}
              aria-label={n(i + 1)}
              onClick={() => tap(i)}
              className="absolute grid h-[clamp(66px,17vmin,96px)] w-[clamp(66px,17vmin,96px)] -translate-x-1/2 -translate-y-1/2 place-items-center"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              animate={isNext && flow.hintLevel >= 1 ? { scale: [1, 1.25, 1] } : done ? { scale: 1, rotate: 360 } : { scale: 1 }}
              transition={isNext && flow.hintLevel >= 1 ? { duration: 0.9, repeat: Infinity } : { duration: 0.4 }}
            >
              <div className={`absolute inset-0 transition ${done ? "drop-shadow-[0_0_10px_rgba(255,201,60,0.9)]" : "opacity-80 saturate-50"}`}>
                <ObjectSprite kind="star" size="100%" />
              </div>
              <span className="relative mt-2 font-display text-[clamp(1.3rem,5.5vmin,1.9rem)] font-bold text-[var(--color-ink)] [-webkit-text-stroke:3px_white] [paint-order:stroke_fill]">{n(i + 1)}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
