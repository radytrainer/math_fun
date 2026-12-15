"use client";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Character } from "@/components/characters/Character";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { todayKey } from "@/engine/progress-engine";
import { ParentGate } from "./ParentGate";

/** Gentle "time to rest" screen when the optional daily play time is reached. No countdowns are shown. */
export function RestOverlay() {
  const { t } = useT();
  const pathname = usePathname();
  const dailyMinutes = useSettings((s) => s.dailyMinutes);
  const restOverride = useSettings((s) => s.restOverride);
  const setSettings = useSettings((s) => s.set);
  const playDate = useProgress((s) => s.playDate);
  const playSeconds = useProgress((s) => s.playSeconds);
  const [gate, setGate] = useState(false);
  const today = todayKey();
  const resting = dailyMinutes > 0 && playDate === today && playSeconds >= dailyMinutes * 60 && restOverride !== today && !pathname.startsWith("/parent");

  useEffect(() => {
    if (resting) {
      audio.stopMusic();
      void audio.say(["voice.rest"]);
    }
  }, [resting]);

  if (!resting) return null;
  return (
    <div className="fixed inset-0 z-[55] flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#2B2D6E] to-[#5B4BA8] p-6 text-center text-white">
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute right-[12%] top-[10%] h-20 w-20 rounded-full bg-[#FFF3B0] shadow-[0_0_60px_#FFF3B0]" />
      <Character kind="bear" mood="sleep" size={200} />
      <h1 className="font-display text-4xl font-bold">{t("rest.title")}</h1>
      <button type="button" onClick={() => setGate(true)} className="mt-8 rounded-full bg-white/15 px-5 py-3 text-sm">
        {t("rest.parentContinue")}
      </button>
      {gate && (
        <ParentGate
          onCancel={() => setGate(false)}
          onPass={() => {
            setSettings({ restOverride: today });
            setGate(false);
          }}
        />
      )}
    </div>
  );
}
