"use client";
import type { ReactNode } from "react";
import type { Difficulty, GameDef, Operation } from "@/types";
import { GameShell } from "@/components/games/GameShell";
import type { GameFlow } from "@/hooks/useGameFlow";
import { useMusic } from "@/hooks/useAudio";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { pictureLevelFloor } from "@/engine/age";
import { GAMES } from "@/data/games";

export function MiniGameShell({ def, flow, children, hint = true }: { def: GameDef; flow: GameFlow; children: ReactNode; hint?: boolean }) {
  useMusic("games");
  const modules = useSettings((s) => s.modules);
  const games = GAMES.filter((g) => modules[g.operation] || g.id === def.id);
  const next = games.length > 1 ? games[(games.findIndex((g) => g.id === def.id) + 1) % games.length] : null;
  return (
    <GameShell scene="games" gradient={["#FFFFFF", `${def.color}AA`]} back="/games" character={def.character} flow={flow} exitHref="/games" nextHref={next ? `/games/${next.id}` : null} hint={hint}>
      {children}
    </GameShell>
  );
}

/** Current adaptive level for an operation (falls back to 1); older children start higher. */
export function levelFor(op: Operation): Difficulty {
  const level = useProgress.getState().ops[op]?.adaptive.level ?? 1;
  return Math.max(level, pictureLevelFloor(useSettings.getState().age)) as Difficulty;
}

/** Largest count used at a level: 3, 5, 7, 10. */
export function countMax(level: Difficulty): number {
  return [3, 5, 7, 10][level - 1];
}

export const rint = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export function useRoundId() {
  return Math.random().toString(36).slice(2);
}
