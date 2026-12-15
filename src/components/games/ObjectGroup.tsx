"use client";
import { AnimatePresence, motion } from "framer-motion";
import type { ObjectKind } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { useT } from "@/hooks/useT";

export function spriteSize(count: number, base = 1): string {
  const px = count <= 2 ? 84 : count <= 3 ? 72 : count <= 5 ? 60 : count <= 8 ? 50 : 42;
  // phones: limited by width; tablets/desktops: grow with the screen height, up to 1.5× the base size
  return `min(${Math.round(px * 1.5 * base)}px, ${((px / 4.2) * base).toFixed(1)}vw, ${((px / 7) * base).toFixed(1)}vh)`;
}

/**
 * A group of objects. Optionally countable: tap each to count it (number badge appears).
 * `ghost` objects are drawn as dotted outlines (things that went away).
 */
export function ObjectGroup({
  kind,
  count,
  ghost = 0,
  counted,
  onTapItem,
  showNumbers = false,
  numberOffset = 0,
  scale = 1,
  className = "",
  pulseGhost = false,
  testId,
}: {
  kind: ObjectKind;
  count: number;
  ghost?: number;
  counted?: Map<number, number>;
  onTapItem?: (i: number) => void;
  showNumbers?: boolean;
  numberOffset?: number;
  scale?: number;
  className?: string;
  pulseGhost?: boolean;
  testId?: string;
}) {
  const { n, t } = useT();
  const size = spriteSize(count + ghost, scale);
  return (
    <div className={`flex flex-wrap items-center justify-center gap-[clamp(2px,1vmin,8px)] ${className}`} data-testid={testId}>
      <AnimatePresence>
        {Array.from({ length: count }).map((_, i) => {
          const num = counted?.get(i) ?? (showNumbers ? numberOffset + i + 1 : undefined);
          const Tag = onTapItem ? motion.button : motion.div;
          return (
            <Tag
              key={`o${i}`}
              type={onTapItem ? "button" : undefined}
              aria-label={onTapItem ? t(`object.${kind}`) : undefined}
              onClick={onTapItem ? () => onTapItem(i) : undefined}
              className={onTapItem ? "relative grid min-h-11 min-w-11 place-items-center" : "relative"}
              initial={{ scale: 0, y: -30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              whileTap={onTapItem ? { scale: 1.2 } : undefined}
              transition={{ type: "spring", stiffness: 400, damping: 16, delay: i * 0.05 }}
              data-testid={testId ? `${testId}-item` : undefined}
            >
              <motion.div animate={counted?.has(i) ? { y: [0, -14, 0] } : undefined} transition={{ duration: 0.35 }} style={{ width: size, height: size }}>
                <ObjectSprite kind={kind} size="100%" />
              </motion.div>
              {num !== undefined && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -right-1 -top-2 grid h-7 min-w-7 place-items-center rounded-full bg-[var(--color-grape)] px-1 font-display text-base font-bold text-white shadow"
                >
                  {n(num)}
                </motion.span>
              )}
            </Tag>
          );
        })}
        {Array.from({ length: ghost }).map((_, i) => (
          <motion.div
            key={`g${i}`}
            className="relative grid place-items-center rounded-2xl border-[3px] border-dashed border-[var(--color-ink-soft)]/50"
            style={{ width: size, height: size }}
            animate={pulseGhost ? { scale: [1, 1.1, 1] } : undefined}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          >
            <div className="opacity-25 grayscale" style={{ width: "80%", height: "80%" }}>
              <ObjectSprite kind={kind} size="100%" />
            </div>
            {pulseGhost && <span className="absolute -right-1 -top-2 grid h-7 w-7 place-items-center rounded-full bg-[var(--color-berry)] font-display font-bold text-white">{n(i + 1)}</span>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
