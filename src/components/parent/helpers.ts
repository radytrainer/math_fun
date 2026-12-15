import { GAMES } from "@/data/games";
import { WORLDS } from "@/data/worlds";

/** Translation key for an activity/game progress key like "garden/count-add" or "games/fruit-basket". */
export function titleKeyFor(key: string): string {
  const [scope, id] = key.split("/");
  if (scope === "games") return GAMES.find((g) => g.id === id)?.titleKey ?? key;
  return WORLDS.find((w) => w.id === scope)?.activities.find((a) => a.id === id)?.titleKey ?? key;
}

export const OP_COLORS = {
  counting: "#58B947",
  addition: "#FF8A3D",
  subtraction: "#2E9E6A",
  multiplication: "#4D7CF5",
  division: "#F0549A",
} as const;
