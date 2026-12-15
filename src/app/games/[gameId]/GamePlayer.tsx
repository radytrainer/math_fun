"use client";
import { GAME_COMPONENTS } from "@/games/registry";
import { getGame } from "@/data/games";
import type { GameId } from "@/types";

export function GamePlayer({ id }: { id: GameId }) {
  const def = getGame(id)!;
  const Comp = GAME_COMPONENTS[id];
  return <Comp def={def} />;
}
