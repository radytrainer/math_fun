"use client";
import { Lightbulb } from "lucide-react";
import { GAMES } from "@/data/games";
import { OPERATIONS, worldProgress } from "@/engine/progress-engine";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { Card } from "./ui";

/** Recommendations based on what the child has played and how it went. */
export function Tips() {
  const { t } = useT();
  const p = useProgress();
  const tips: string[] = [];
  const meadow = worldProgress(p, "meadow");
  const garden = worldProgress(p, "garden");
  const forest = worldProgress(p, "forest");
  const factory = worldProgress(p, "factory");
  const party = worldProgress(p, "party");
  const counting = p.ops.counting;

  if (meadow.done < 3 || (counting.questions >= 5 && counting.wrong > counting.questions)) tips.push(t("parent.tips.countingFirst"));
  else if (garden.done === 0) tips.push(t("parent.tips.tryAddition"));
  else if (garden.done >= 3 && forest.done === 0) tips.push(t("parent.tips.trySubtraction"));
  else if (forest.done >= 3 && factory.done === 0) tips.push(t("parent.tips.tryGroups"));
  else if (factory.done >= 3 && party.done === 0) tips.push(t("parent.tips.trySharing"));

  for (const op of OPERATIONS) {
    const s = p.ops[op];
    if (s && s.questions >= 5 && s.wrong > s.questions) tips.push(t("parent.tips.struggling", { module: t(`module.${op}`) }));
  }
  const unplayed = GAMES.find((g) => !p.activities[`games/${g.id}`]);
  if (unplayed) tips.push(t("parent.tips.tryGames", { game: t(unplayed.titleKey) }));
  tips.push(t("parent.tips.playTogether"), t("parent.tips.short"), t("parent.tips.praise"));

  return (
    <Card testId="tips">
      <ul className="grid gap-3">
        {tips.map((tip, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-[var(--color-sun-soft)] p-3">
            <Lightbulb className="mt-0.5 shrink-0 text-[var(--color-orange)]" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
