"use client";
import { useRouter } from "next/navigation";
import type { WorldDef } from "@/types";
import { WorldBackground } from "@/components/art/WorldBackground";
import { Character } from "@/components/characters/Character";
import { SpeechBubble } from "@/components/common/SpeechBubble";
import { GameCard } from "@/components/navigation/GameCard";
import { StarCounter, TopBar } from "@/components/navigation/TopBar";
import { isActivityUnlocked, worldProgress } from "@/engine/progress-engine";
import { activitiesFor } from "@/data/worlds";
import { useInstruction, useMusic } from "@/hooks/useAudio";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { ageUnlocksAllWorlds } from "@/engine/age";

export function WorldScreen({ world }: { world: WorldDef }) {
  const { t, n } = useT();
  const router = useRouter();
  const progress = useProgress();
  const unlockAll = useSettings((s) => s.unlockAll || ageUnlocksAllWorlds(s.age) || s.unlockedWorlds.includes(world.id));
  useMusic(world.music);
  const age = useSettings((s) => s.age);
  const p = worldProgress(progress, world.id, age);
  const activities = activitiesFor(world, age);

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden" style={{ background: `linear-gradient(180deg, ${world.theme.soft}, ${world.theme.to})` }}>
      <WorldBackground world={world.id} />
      <TopBar back="/adventure" center={<StarCounter />} />
      <IntroSpeaker world={world} />
      <div className="relative z-10 flex items-center gap-2 px-[var(--space-page)]">
        <Character kind={world.character} size="clamp(64px,26vmin,140px)" mood="happy" outfit={world.character === "rabbit" ? progress.equipped : null} />
        <div className="flex min-w-0 flex-1 flex-col gap-2 short:gap-1">
          <h1 className="font-display text-[clamp(1.6rem,7vmin,2.6rem)] font-bold leading-tight text-[var(--color-ink)] [text-shadow:0_2px_0_white]">{t(world.nameKey)}</h1>
          <SpeechBubble className="short:py-1 short:text-base">{t(world.introKey)}</SpeechBubble>
          <div className="flex items-center gap-2" aria-label={`${p.done}/${p.total}`}>
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-white/80">
              <div className="h-full rounded-full transition-all" style={{ width: `${(p.done / p.total) * 100}%`, background: world.theme.accent }} />
            </div>
            <span className="font-display text-lg font-bold">
              {n(p.done)}/{n(p.total)}
            </span>
          </div>
        </div>
      </div>
      <div className="relative z-10 flex-1 overflow-y-auto px-[var(--space-page)] pb-6 pt-3">
        <div className="mx-auto grid max-w-3xl grid-cols-3 gap-[clamp(8px,2.5vw,18px)] sm:grid-cols-3 lg:grid-cols-6 short:max-w-5xl short:grid-cols-6">
          {activities.map((a, i) => (
            <GameCard
              key={a.id}
              index={i}
              icon={a.icon}
              title={t(a.titleKey)}
              color={`linear-gradient(160deg, ${world.theme.from}, ${world.theme.accent})`}
              number={i + 1}
              completions={progress.activities[`${world.id}/${a.id}`]?.completions ?? 0}
              locked={!isActivityUnlocked(progress, world.id, i, unlockAll)}
              onOpen={() => router.push(`/play/${world.id}/${a.id}`)}
              testId={`activity-${a.id}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Speaks the world introduction (text lives in the world.* keys, spoken by TTS / recorded clip). */
function IntroSpeaker({ world }: { world: WorldDef }) {
  useInstruction([`voice.world.${world.id}`]);
  return null;
}
