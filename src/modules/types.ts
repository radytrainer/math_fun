import type { ActivityDef, Question, WorldDef } from "@/types";
import type { GameFlow } from "@/hooks/useGameFlow";

export interface ActivityProps {
  q: Question;
  activity: ActivityDef;
  world: WorldDef;
  flow: GameFlow;
  showSymbol: boolean;
}
