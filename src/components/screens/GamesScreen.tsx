"use client";
import { useRouter } from "next/navigation";
import { WorldBackground } from "@/components/art/WorldBackground";
import { FloatingStars } from "@/components/art/Scenery";
import { Character } from "@/components/characters/Character";
import { GameCard } from "@/components/navigation/GameCard";
import { StarCounter, TopBar } from "@/components/navigation/TopBar";
import { GAMES } from "@/data/games";
import { useInstruction, useMusic } from "@/hooks/useAudio";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";

export function GamesScreen() {
  const { t } = useT();
  const router = useRouter();
  const activities = useProgress((s) => s.activities);
  const modules = useSettings((s) => s.modules);
  useMusic("games");
  useInstruction(["voice.gamesIntro"]);
  const games = GAMES.filter((g) => modules[g.operation]);
  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#EFECFF] to-[#FFE9F4]">
      <WorldBackground world="games" />
      <FloatingStars count={8} />
      <TopBar back="/adventure" center={<StarCounter />} />
      <div className="relative z-10 flex items-center justify-center gap-2 px-4">
        <Character kind="frog" size="clamp(48px,16vmin,90px)" mood="dance" />
        <h1 className="font-display text-[clamp(1.8rem,8vmin,2.8rem)] font-bold text-[var(--color-grape)] [text-shadow:0_3px_0_white]">{t("nav.games")}</h1>
        <Character kind="duckling" size="clamp(48px,16vmin,90px)" mood="happy" />
      </div>
      <div className="relative z-10 flex-1 overflow-y-auto px-[var(--space-page)] pb-8 pt-3">
        <div className="mx-auto grid max-w-4xl grid-cols-3 gap-[clamp(8px,2.5vw,18px)] md:grid-cols-5">
          {games.map((g, i) => (
            <GameCard
              key={g.id}
              index={i}
              icon={g.icon}
              title={t(g.titleKey)}
              color={`linear-gradient(160deg, #ffffff, ${g.color})`}
              completions={activities[`games/${g.id}`]?.completions ?? 0}
              onOpen={() => router.push(`/games/${g.id}`)}
              testId={`game-${g.id}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
