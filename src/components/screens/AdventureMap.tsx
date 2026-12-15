"use client";
import { motion } from "framer-motion";
import { Gamepad2, Gift } from "lucide-react";
import { useRouter } from "next/navigation";
import { DriftingClouds, FloatingStars } from "@/components/art/Scenery";
import { TreasureChest } from "@/components/art/TreasureChest";
import { WorldBackground } from "@/components/art/WorldBackground";
import { BigButton } from "@/components/common/Buttons";
import { StarCounter, TopBar } from "@/components/navigation/TopBar";
import { WorldCard } from "@/components/navigation/WorldCard";
import { WORLDS, worldsFor } from "@/data/worlds";
import { isWorldUnlocked, worldProgress } from "@/engine/progress-engine";
import { useInstruction, useMusic } from "@/hooks/useAudio";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { ageUnlocksAllWorlds } from "@/engine/age";

export function AdventureMap() {
  const { t } = useT();
  const router = useRouter();
  const progress = useProgress();
  const unlockAll = useSettings((s) => s.unlockAll || ageUnlocksAllWorlds(s.age));
  const modules = useSettings((s) => s.modules);
  const unlockedWorlds = useSettings((s) => s.unlockedWorlds);
  const age = useSettings((s) => s.age);
  const ageWorlds = worldsFor(age);
  useMusic("map");
  useInstruction(["voice.chooseWorld"]);
  const visible = WORLDS.map((w, i) => ({ w, i })).filter(({ w }) => modules[w.operation] && ageWorlds.includes(w));

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#C9ECFF] to-[#F2FFE9]">
      <WorldBackground world="map" />
      <DriftingClouds count={3} />
      <FloatingStars count={6} />
      <TopBar back="/" home center={<StarCounter />} />
      <div className="relative z-10 flex-1 overflow-y-auto px-[var(--space-page)] pb-36 pt-2 short:pb-6 short:pr-[200px]">
        <div className="mx-auto flex max-w-xl flex-col gap-4 short:grid short:max-w-4xl short:grid-cols-2">
          {visible.map(({ w, i }, k) => {
            const p = worldProgress(progress, w.id, age);
            return (
              <div key={w.id} className={k % 2 ? "pl-[6%] short:pl-0" : "pr-[6%] short:pr-0"}>
                <WorldCard world={w} index={k} locked={!isWorldUnlocked(progress, i, unlockAll || unlockedWorlds.includes(w.id))} done={p.done} total={p.total} stars={p.stars} onOpen={() => router.push(`/world/${w.id}`)} />
              </div>
            );
          })}
        </div>
      </div>
      <nav className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-center gap-4 bg-gradient-to-t from-white/90 to-transparent px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-6 short:left-auto short:top-[76px] short:bottom-auto short:w-[200px] short:flex-col short:items-center short:justify-start short:bg-none short:p-0">
        <BigButton color="linear-gradient(180deg,#9C8CFF,#7C6CF2)" onClick={() => router.push("/games")} aria-label={t("nav.games")} data-testid="nav-games">
          <Gamepad2 size={38} />
          <span className="text-xl">{t("nav.games")}</span>
        </BigButton>
        <motion.button
          type="button"
          onClick={() => router.push("/rewards")}
          whileTap={{ scale: 0.9 }}
          className="relative grid h-[84px] w-[96px] place-items-center rounded-[28px] bg-white shadow-[var(--shadow-pop)]"
          aria-label={t("nav.rewards")}
          data-testid="nav-rewards"
        >
          <TreasureChest size={70} />
          {progress.chests > 0 && (
            <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-[var(--color-berry)] text-white">
              <Gift size={18} />
            </motion.span>
          )}
        </motion.button>
      </nav>
    </div>
  );
}
