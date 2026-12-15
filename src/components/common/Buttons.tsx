"use client";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";
import { audio } from "@/services/audio";

type BigButtonProps = HTMLMotionProps<"button"> & {
  color?: string;
  children: ReactNode;
  size?: "md" | "lg" | "xl";
  sound?: boolean;
};

/** Chunky, toy-like button with press animation and tap sound. */
export function BigButton({ color = "var(--color-sun)", children, size = "lg", sound = true, className = "", onClick, style, ...rest }: BigButtonProps) {
  const pad = size === "xl" ? "min-h-[96px] px-12 text-4xl" : size === "lg" ? "min-h-[72px] px-8 text-2xl" : "min-h-[56px] px-5 text-lg";
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.94, y: 4 }}
      transition={{ type: "spring", stiffness: 500, damping: 20 }}
      className={`relative inline-flex items-center justify-center gap-3 rounded-[var(--radius-pill)] font-display font-bold text-white shadow-[var(--shadow-pop)] [text-shadow:0_2px_0_rgb(0_0_0/0.15)] disabled:opacity-50 ${pad} ${className}`}
      style={{ background: color, ...style }}
      onClick={(e) => {
        audio.unlock();
        if (sound) audio.sfx("tap");
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

type IconButtonProps = HTMLMotionProps<"button"> & { label: string; color?: string; children: ReactNode; size?: number; glow?: boolean };

export function IconButton({ label, color = "#fff", children, size = 56, glow, className = "", onClick, ...rest }: IconButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.88 }}
      animate={glow ? { scale: [1, 1.12, 1] } : undefined}
      transition={glow ? { duration: 1, repeat: Infinity } : undefined}
      className={`grid shrink-0 place-items-center rounded-full shadow-[var(--shadow-pop-sm)] ${className}`}
      style={{ width: size, height: size, background: color }}
      onClick={(e) => {
        audio.unlock();
        audio.sfx("tap");
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
