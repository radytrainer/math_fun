"use client";
import { motion } from "framer-motion";
import { Map as MapIcon, RotateCcw, Gift, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { CharacterKind } from "@/types";
import type { RewardEvent } from "@/engine/progress-engine";
import { Character } from "@/components/characters/Character";
import { TreasureChest } from "@/components/art/TreasureChest";
import { Confetti } from "@/components/animations/Confetti";
import { BigButton } from "@/components/common/Buttons";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { STICKERS } from "@/data/rewards";
import { useProgress } from "@/store/progress";
import { Badge } from "./Badge";

/** RewardAnimation: shown after finishing an activity or mini-game. */
export function RewardScreen({ rewards, character, exitHref, nextHref, onReplay }: { rewards: RewardEvent[]; character: CharacterKind; exitHref: string; nextHref?: string | null; onReplay: () => void }) {
  const { t } = useT();
  const router = useRouter();
  const outfit = useProgress((s) => s.equipped);
  const stars = rewards.find((r) => r.type === "star");
  const extras = rewards.filter((r) => r.type !== "star");

  useEffect(() => {
    const voices = extras.map((r) => (r.type === "sticker" ? "voice.newSticker" : r.type === "badge" ? "voice.newBadge" : r.type === "outfit" ? "voice.newOutfit" : "voice.chest"));
    const tm = setTimeout(() => void audio.say(["voice.allDone", ...new Set(voices)]), 400);
    return () => clearTimeout(tm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-gradient-to-b from-[#FFF6D6]/95 to-[#FFD9EC]/95 p-5 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="reward-screen"
    >
      <Confetti count={40} origin={{ x: 50, y: 30 }} />
      <Character kind={character} mood="dance" size="clamp(120px, 36vmin, 190px)" outfit={outfit} />
      <motion.div
        className="flex items-center gap-2"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.3 }}
      >
        {Array.from({ length: stars?.type === "star" ? stars.amount : 1 }).map((_, i) => (
          <motion.svg key={i} viewBox="0 0 20 20" width={84} animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} aria-hidden>
            <path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFC93C" stroke="#F5A623" strokeWidth={0.8} />
          </motion.svg>
        ))}
        <span className="font-display text-5xl font-bold text-[var(--color-orange)]">{t("rewards.starsEarned", { n: stars?.type === "star" ? stars.amount : 1 })}</span>
      </motion.div>
      {extras.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {extras.map((r, i) => (
            <motion.div
              key={i}
              className="flex flex-col items-center gap-1 rounded-[var(--radius-card)] bg-white p-3 shadow-[var(--shadow-soft)]"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", delay: 0.7 + i * 0.3 }}
            >
              {r.type === "sticker" && (
                <>
                  <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-white shadow" style={{ background: STICKERS.find((s) => s.id === r.id)?.bg }}>
                    <Character kind={STICKERS.find((s) => s.id === r.id)!.animal} size={64} mood="happy" />
                  </div>
                  <span className="text-sm font-bold">{t("rewards.newSticker")}</span>
                </>
              )}
              {r.type === "badge" && (
                <>
                  <Badge id={r.id} size={80} />
                  <span className="text-sm font-bold">{t(`rewards.badge.${r.id}`)}</span>
                </>
              )}
              {r.type === "outfit" && (
                <>
                  <Character kind="rabbit" size={80} outfit={r.id} mood="happy" />
                  <span className="text-sm font-bold">{t("rewards.newOutfit")}</span>
                </>
              )}
              {r.type === "chest" && (
                <>
                  <TreasureChest size={80} />
                  <span className="text-sm font-bold">{t("rewards.newChest")}</span>
                </>
              )}
            </motion.div>
          ))}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
        <BigButton color="var(--color-sky)" onClick={onReplay} aria-label={t("common.playAgain")} data-testid="play-again">
          <RotateCcw size={36} />
        </BigButton>
        {extras.some((r) => r.type === "chest") && (
          <BigButton color="var(--color-berry)" onClick={() => router.push("/rewards")} aria-label={t("nav.rewards")}>
            <Gift size={36} />
          </BigButton>
        )}
        <BigButton color="var(--color-success)" onClick={() => router.push(exitHref)} aria-label={t("common.continue")} data-testid="reward-continue">
          <MapIcon size={36} />
        </BigButton>
        {nextHref && (
          <BigButton color="var(--color-orange)" onClick={() => router.push(nextHref)} aria-label={t("common.next")} data-testid="reward-next">
            <ArrowRight size={36} />
          </BigButton>
        )}
      </div>
    </motion.div>
  );
}
