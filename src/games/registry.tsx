"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { GameDef, GameId } from "@/types";
import { LoadingScreen } from "@/components/common/LoadingScreen";

const load = (fn: () => Promise<{ default: ComponentType<{ def: GameDef }> }>) => dynamic(fn, { loading: () => <LoadingScreen /> });

/** Each mini-game is its own code-split module. */
export const GAME_COMPONENTS: Record<GameId, ComponentType<{ def: GameDef }>> = {
  "count-animals": load(() => import("./animal-counting")),
  "fruit-basket": load(() => import("./fruit-basket")),
  "number-match": load(() => import("./number-matching")),
  "missing-number": load(() => import("./missing-number")),
  "find-difference": load(() => import("./find-difference")),
  "drag-drop": load(() => import("./drag-drop")),
  "feed-rabbit": load(() => import("./feed-rabbit")),
  "candy-sharing": load(() => import("./candy-sharing")),
  "toy-factory": load(() => import("./toy-factory")),
  "treasure-hunt": load(() => import("./treasure-hunt")),
};
