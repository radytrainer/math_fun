"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["#FF6B6B", "#FFC93C", "#4DD0A1", "#7CC8FF", "#7C6CF2", "#F0549A", "#FF9F1C"];

/** Burst of confetti + stars from the centre. Lightweight (DOM transforms only). */
export function Confetti({ count = 28, origin = { x: 50, y: 45 } }: { count?: number; origin?: { x: number; y: number } }) {
  const reduce = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: reduce ? 8 : count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 120 + Math.random() * 180;
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 60,
          rotate: Math.random() * 720 - 360,
          color: COLORS[i % COLORS.length],
          star: i % 4 === 0,
          size: 10 + Math.random() * 10,
          delay: Math.random() * 0.1,
        };
      }),
    [count, reduce],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: `${origin.x}%`, top: `${origin.y}%` }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={reduce ? { opacity: [1, 0], scale: 1, x: p.x * 0.4, y: p.y * 0.4 } : { x: p.x, y: [0, p.y, p.y + 260], scale: 1, rotate: p.rotate, opacity: [1, 1, 0] }}
          transition={{ duration: reduce ? 0.8 : 1.6, delay: p.delay, ease: "easeOut" }}
        >
          {p.star ? (
            <svg width={p.size * 1.6} height={p.size * 1.6} viewBox="0 0 20 20"><path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFC93C" /></svg>
          ) : (
            <div style={{ width: p.size, height: p.size * 0.6, background: p.color, borderRadius: 3 }} />
          )}
        </motion.div>
      ))}
    </div>
  );
}

/** A star that flies from a point up to the top bar (progress). */
export function FlyingStar({ onDone }: { onDone?: () => void }) {
  return (
    <motion.svg
      viewBox="0 0 20 20"
      width={56}
      className="pointer-events-none fixed left-1/2 top-1/2 z-50"
      initial={{ x: "-50%", y: 0, scale: 0.4, opacity: 0 }}
      animate={{ y: ["0vh", "-10vh", "-45vh"], scale: [0.4, 1.6, 0.6], opacity: [0, 1, 0], rotate: [0, 180, 360] }}
      transition={{ duration: 1.2, ease: "easeInOut" }}
      onAnimationComplete={onDone}
      aria-hidden
    >
      <path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFC93C" stroke="#F5A623" strokeWidth={1} />
    </motion.svg>
  );
}
