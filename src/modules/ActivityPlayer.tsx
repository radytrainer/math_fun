"use client";
import { useCallback, useRef, useState, type ComponentType } from "react";
import type { ActivityDef, ActivityKind, GenerateOptions, Question, WorldDef } from "@/types";
import { GameShell } from "@/components/games/GameShell";
import { generateQuestion, questionKey, similarQuestion } from "@/engine/question-generator";
import { defaultRng } from "@/engine/random";
import { useGameFlow } from "@/hooks/useGameFlow";
import { useMusic } from "@/hooks/useAudio";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { ageIndex, pictureLevelFloor, usesAgeRanges } from "@/engine/age";
import { activitiesFor } from "@/data/worlds";
import type { ActivityProps } from "./types";
import { TapCount } from "./counting/TapCount";
import { FindGroup } from "./counting/FindGroup";
import { EquationChoose } from "./shared/EquationChoose";
import { DragCombine } from "./addition/DragCombine";
import { Collect } from "./addition/Collect";
import { MissingFill } from "./addition/MissingFill";
import { TakeAway } from "./subtraction/TakeAway";
import { GroupsCount } from "./multiplication/GroupsCount";
import { FillGroups } from "./multiplication/FillGroups";
import { Share } from "./division/Share";
import { FairShare } from "./division/FairShare";
import { Rain } from "./fun/Rain";
import { Memory } from "./fun/Memory";
import { Peekaboo } from "./fun/Peekaboo";
import { QuickLook } from "./fun/QuickLook";
import { PicturePick } from "./fun/PicturePick";
import { DotToDot } from "./fun/DotToDot";
import { MakeIt } from "./fun/MakeIt";
import { Feed } from "./fun/Feed";
import { CompareExpr, SpeedQuiz, TrueFalse, TypeAnswer } from "./older";
import { BiggerNumber, BubblePop, HopAlong, HundredBoard, NumberTrain, PondMix, TensOnes } from "./hundred";

const COMPONENTS: Record<ActivityKind, ComponentType<ActivityProps>> = {
  "tap-count": TapCount,
  "find-group": FindGroup,
  "equation-choose": EquationChoose,
  "drag-combine": DragCombine,
  collect: Collect,
  "missing-fill": MissingFill,
  "missing-choose": EquationChoose,
  "take-away": TakeAway,
  "groups-count": GroupsCount,
  "fill-groups": FillGroups,
  share: Share,
  "fair-share": FairShare,
  challenge: EquationChoose,
  rain: Rain,
  memory: Memory,
  peekaboo: Peekaboo,
  "quick-look": QuickLook,
  "picture-pick": PicturePick,
  "dot-to-dot": DotToDot,
  "make-it": MakeIt,
  feed: Feed,
  "hop-next": HopAlong,
  "count-back": HopAlong,
  "skip-tens": HopAlong,
  "pop-order": BubblePop,
  "tens-ones": TensOnes,
  "number-train": NumberTrain,
  bigger: BiggerNumber,
  "hundred-board": HundredBoard,
  "pond-mix": PondMix,
  "type-answer": TypeAnswer,
  "true-false": TrueFalse,
  compare: CompareExpr,
  "speed-quiz": SpeedQuiz,
};

/**
 * Activities that show the question as a picture sentence + number answers.
 * These can grow to big numbers for older children (pictures turn into numbers / column sums).
 * All other activities let the child drag or tap every object, so they keep picture-sized numbers.
 */
const NUMBER_FRIENDLY = new Set<ActivityKind>(["equation-choose", "challenge", "missing-choose", "feed", "rain", "peekaboo", "quick-look", "type-answer", "true-false", "compare", "speed-quiz"]);

/** Options for question number `index` – challenges mix question formats. */
function optionsFor(activity: ActivityDef, world: WorldDef, index: number): GenerateOptions {
  const age = useSettings.getState().age ?? undefined;
  const base: GenerateOptions = {
    objects: world.objects,
    containers: world.containers,
    ...activity.options,
    ...(NUMBER_FRIENDLY.has(activity.kind) && usesAgeRanges(age, world.operation) ? { age } : {}),
  };
  if (activity.kind === "challenge" && (world.operation === "addition" || world.operation === "subtraction")) {
    return { ...base, missing: index % 3 === 2 ? "b" : "answer" };
  }
  return base;
}

/** × and ÷ symbols appear only after the child has explored groups / sharing with pictures. */
export function useSymbolUnlocked(world: WorldDef, activity: ActivityDef): boolean {
  const activities = useProgress((s) => s.activities);
  const older = useSettings((s) => ageIndex(s.age) >= 2);
  if (activity.showSymbol === true || older) return true;
  if (activity.showSymbol !== "auto") return false;
  const done = world.activities.reduce((sum, a) => sum + (activities[`${world.id}/${a.id}`]?.completions ?? 0), 0);
  return done >= 2;
}

export function ActivityPlayer({ world, activity }: { world: WorldDef; activity: ActivityDef }) {
  useMusic(world.music);
  const used = useRef(new Set<string>());
  const make = useCallback(
    (index: number, prev?: Question, prevMistakes = 0): Question => {
      const opts = optionsFor(activity, world, index);
      // struggling? repeat a similar question with a different picture
      if (prev && prevMistakes >= 2) return similarQuestion(prev, opts, defaultRng);
      const adaptive = useProgress.getState().ops[world.operation]?.adaptive.level ?? 1;
      // picture games: older children start at a higher picture level
      const level = activity.difficulty ?? (opts.age ? adaptive : (Math.max(adaptive, pictureLevelFloor(useSettings.getState().age)) as typeof adaptive));
      const q = generateQuestion(world.operation, level, opts, defaultRng, used.current);
      used.current.add(questionKey(q));
      return q;
    },
    [activity, world],
  );
  const [q, setQ] = useState<Question>(() => make(0));
  const qRef = useRef(q);
  qRef.current = q;
  const flow = useGameFlow({
    progressKey: `${world.id}/${activity.id}`,
    op: world.operation,
    rounds: activity.rounds,
    onAdvance: (next, mistakes) => {
      if (next === 0) used.current.clear();
      setQ(make(next, next === 0 ? undefined : qRef.current, mistakes));
    },
  });
  const showSymbol = useSymbolUnlocked(world, activity);
  const Comp = COMPONENTS[activity.kind];
  const list = activitiesFor(world, useSettings((s) => s.age));
  const idx = list.findIndex((a) => a.id === activity.id);
  const nextActivity = idx >= 0 ? list[idx + 1] : undefined;

  return (
    <GameShell scene={world.id} gradient={[world.theme.from, world.theme.to]} back={`/world/${world.id}`} character={world.character} flow={flow} exitHref={`/world/${world.id}`} nextHref={nextActivity ? `/play/${world.id}/${nextActivity.id}` : null}>
      <Comp key={q.id} q={q} activity={activity} world={world} flow={flow} showSymbol={showSymbol} />
    </GameShell>
  );
}
