"use client";
import { motion } from "framer-motion";

/** Row of stars showing how many rounds are done – fills up, never empties. */
export function ProgressStars({ total, done }: { total: number; done: number }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 shadow-[var(--shadow-pop-sm)]" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 20 20"
          className="h-[clamp(20px,5.5vmin,28px)] w-[clamp(20px,5.5vmin,28px)]"
          initial={false}
          animate={i < done ? { scale: [1, 1.5, 1], rotate: [0, 30, 0] } : { scale: 1 }}
          transition={{ duration: 0.5 }}
          aria-hidden
        >
          <path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill={i < done ? "#FFC93C" : "#E8E2F0"} stroke={i < done ? "#F5A623" : "#D5CCE3"} strokeWidth={1} />
        </motion.svg>
      ))}
    </div>
  );
}
