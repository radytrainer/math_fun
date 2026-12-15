"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/hooks/useT";

/** Font scale so 3- and 4-digit numbers still fit inside buttons made for 1–2 digits. */
export function digitScale(v: number | string): number {
  const d = String(v).replace(/[^0-9០-៩]/g, "").length;
  return d <= 2 ? 1 : d === 3 ? 0.78 : d === 4 ? 0.62 : 0.5;
}

/** Big bubbly numeral that bounces when it changes. */
export function NumberDisplay({ value, size = "lg", color = "var(--color-grape)", className = "" }: { value: number | "?"; size?: "sm" | "md" | "lg" | "xl"; color?: string; className?: string }) {
  const { n } = useT();
  const cls = { sm: "text-3xl", md: "text-[clamp(2rem,9vmin,3.2rem)]", lg: "text-[clamp(2.6rem,12vmin,4.5rem)]", xl: "text-[clamp(4rem,20vmin,7rem)]" }[size];
  return (
    <span className={`relative inline-grid place-items-center font-display font-bold leading-none ${cls} ${className}`} style={{ color }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ scale: 0.2, y: -20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.2, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="[-webkit-text-stroke:3px_white] [paint-order:stroke_fill] drop-shadow-[0_3px_0_rgba(0,0,0,0.12)]"
        >
          {value === "?" ? "?" : <span style={{ fontSize: `${Math.max(0.7, digitScale(value))}em` }}>{n(value)}</span>}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
