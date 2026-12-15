"use client";
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

/** Speech bubble next to a character. Text is for grown-ups; children follow the voice and pictures. */
export function SpeechBubble({ children, side = "left", className = "" }: { children: ReactNode; side?: "left" | "bottom"; className?: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={typeof children === "string" ? children : undefined}
        initial={{ opacity: 0, scale: 0.8, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`relative rounded-[var(--radius-bubble)] bg-white px-4 py-2 text-[clamp(0.95rem,3.6vw,1.35rem)] font-semibold leading-snug text-[var(--color-ink)] shadow-[var(--shadow-soft)] ${className}`}
        aria-live="polite"
      >
        {children}
        <span
          className={`absolute h-4 w-4 rotate-45 bg-white ${side === "left" ? "-left-1.5 top-1/2 -translate-y-1/2" : "-bottom-1.5 left-8"}`}
          aria-hidden
        />
      </motion.div>
    </AnimatePresence>
  );
}
