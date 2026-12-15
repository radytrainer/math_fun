"use client";
import { motion, useAnimationControls } from "framer-motion";
import { Lock } from "lucide-react";
import type { ObjectKind } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";

/** Card for an activity or mini-game: big picture, small title (for grown-ups), stars earned, lock. */
export function GameCard({
  icon,
  title,
  color,
  number,
  completions,
  locked = false,
  onOpen,
  testId,
  index = 0,
}: {
  icon: ObjectKind;
  title: string;
  color: string;
  number?: number;
  completions: number;
  locked?: boolean;
  onOpen: () => void;
  testId?: string;
  index?: number;
}) {
  const { n, t } = useT();
  const controls = useAnimationControls();
  return (
    <motion.button
      type="button"
      data-testid={testId}
      aria-label={`${title}${locked ? ` – ${t("common.locked")}` : ""}`}
      onClick={() => {
        audio.unlock();
        if (locked) {
          audio.sfx("lock");
          void audio.say(["voice.locked"]);
          void controls.start({ rotate: [0, -6, 6, -4, 4, 0], transition: { duration: 0.5 } });
          return;
        }
        audio.sfx("pop");
        onOpen();
      }}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 260, damping: 18 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.94 }}
      className="relative flex min-h-[clamp(130px,40vmin,210px)] flex-col items-center justify-between gap-1 overflow-hidden rounded-[var(--radius-card)] border-[5px] border-white p-2 shadow-[var(--shadow-pop)]"
      style={{ background: locked ? "#E9E5F0" : color }}
    >
      <motion.div animate={controls} className="flex w-full items-center justify-between">
        {number !== undefined ? (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/90 font-display text-lg font-bold text-[var(--color-ink)]">{n(number)}</span>
        ) : (
          <span />
        )}
        <span className="flex" aria-hidden>
          {Array.from({ length: Math.min(3, completions) }).map((_, i) => (
            <svg key={i} viewBox="0 0 20 20" width={22}><path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFC93C" stroke="#fff" strokeWidth={1.2} /></svg>
          ))}
        </span>
      </motion.div>
      <motion.div className={locked ? "opacity-40 grayscale" : ""} animate={locked ? undefined : { y: [0, -6, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.2 }}>
        <ObjectSprite kind={icon} size="clamp(52px,16vmin,90px)" />
      </motion.div>
      <span className="w-full rounded-2xl bg-white/85 px-1 py-1 text-center text-[clamp(0.72rem,3vw,1rem)] font-bold leading-tight text-[var(--color-ink)] [overflow-wrap:anywhere]">{title}</span>
      {locked && (
        <div className="absolute inset-x-0 top-[28%] grid place-items-center">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-white shadow">
            <Lock size={28} className="text-[var(--color-ink-soft)]" />
          </div>
        </div>
      )}
    </motion.button>
  );
}
