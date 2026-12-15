"use client";
import { motion, useAnimationControls } from "framer-motion";
import { Lock } from "lucide-react";
import type { WorldDef } from "@/types";
import { Character } from "@/components/characters/Character";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";

export function WorldCard({ world, locked, done, total, stars, onOpen, index }: { world: WorldDef; locked: boolean; done: number; total: number; stars: number; onOpen: () => void; index: number }) {
  const { t, n } = useT();
  const controls = useAnimationControls();
  const click = () => {
    audio.unlock();
    if (locked) {
      audio.sfx("lock");
      void audio.say(["voice.locked"]);
      void controls.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.5 } });
      return;
    }
    audio.sfx("pop");
    onOpen();
  };
  return (
    <motion.button
      type="button"
      onClick={click}
      animate={controls}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileTap={{ scale: 0.96 }}
      transition={{ delay: index * 0.08 }}
      aria-label={`${t(world.nameKey)}${locked ? ` – ${t("common.locked")}` : ""}`}
      data-testid={`world-${world.id}`}
      className={`relative w-full overflow-hidden rounded-[32px] border-[5px] border-white text-left shadow-[var(--shadow-pop)] ${locked ? "saturate-[0.35]" : ""}`}
      style={{ background: `linear-gradient(135deg, ${world.theme.from}, ${world.theme.to})` }}
    >
      <div className="flex items-center gap-3 p-3">
        <div className="relative shrink-0">
          <Character kind={world.character} size="clamp(64px,24vmin,120px)" mood={locked ? "sleep" : "happy"} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white font-display text-lg font-bold" style={{ color: world.theme.accent }}>
              {n(index + 1)}
            </span>
            <h2 className="font-display text-[clamp(1.25rem,5.5vw,1.9rem)] font-bold leading-tight text-[var(--color-ink)]">{t(world.nameKey)}</h2>
          </div>
          <div className="flex gap-1">
            {world.objects.slice(0, 4).map((o) => (
              <ObjectSprite key={o} kind={o} size="clamp(28px,8vmin,42px)" />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-white/70">
              <motion.div className="h-full rounded-full" style={{ background: world.theme.accent }} initial={{ width: 0 }} animate={{ width: `${(done / total) * 100}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
            </div>
            <span className="flex items-center gap-0.5 font-display text-lg font-bold text-[var(--color-ink)]">
              <svg viewBox="0 0 20 20" width={22} aria-hidden><path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFC93C" /></svg>
              {n(stars)}
            </span>
          </div>
        </div>
      </div>
      {locked && (
        <div className="absolute inset-0 bg-white/25">
          <div className="absolute right-3 top-3 grid h-12 w-12 place-items-center rounded-full bg-white shadow-[var(--shadow-pop-sm)]">
            <Lock size={26} className="text-[var(--color-ink-soft)]" />
          </div>
        </div>
      )}
    </motion.button>
  );
}
