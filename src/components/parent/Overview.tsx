"use client";
import { Check, Circle, CircleDot } from "lucide-react";
import { BADGES, STICKERS, TOYS } from "@/data/rewards";
import { LEVELS, WORLDS } from "@/data/worlds";
import { GAMES } from "@/data/games";
import { OPERATIONS, todayKey, worldProgress } from "@/engine/progress-engine";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { Card, Stat } from "./ui";
import { titleKeyFor } from "./helpers";

export function levelStatus(p: ReturnType<typeof useProgress.getState>, target: string): "done" | "playing" | "new" {
  if (target === "games") {
    const played = GAMES.filter((g) => (p.activities[`games/${g.id}`]?.completions ?? 0) > 0).length;
    return played >= GAMES.length ? "done" : played > 0 ? "playing" : "new";
  }
  if (target.includes("/")) {
    const s = p.activities[target];
    return (s?.completions ?? 0) > 0 ? "done" : (s?.plays ?? 0) > 0 ? "playing" : "new";
  }
  const wp = worldProgress(p, target);
  return wp.done >= wp.total ? "done" : wp.done > 0 || WORLDS.find((w) => w.id === target)!.activities.some((a) => (p.activities[`${target}/${a.id}`]?.plays ?? 0) > 0) ? "playing" : "new";
}

export function Overview() {
  const { t, n } = useT();
  const p = useProgress();
  const completed = Object.values(p.activities).reduce((s, a) => s + a.completions, 0);
  const questions = OPERATIONS.reduce((s, op) => s + (p.ops[op]?.questions ?? 0), 0);
  const wrong = OPERATIONS.reduce((s, op) => s + (p.ops[op]?.wrong ?? 0), 0);
  const accuracy = questions + wrong > 0 ? Math.round((questions / (questions + wrong)) * 100) : 0;
  const minutes = p.playDate === todayKey() ? Math.round(p.playSeconds / 60) : 0;
  const favorites = Object.entries(p.activities)
    .filter(([, s]) => s.plays > 0)
    .sort((a, b) => b[1].plays - a[1].plays)
    .slice(0, 3);

  return (
    <div className="grid gap-4">
      <Card testId="overview-stats">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label={t("parent.overview.activities")} value={n(completed)} color="#7C6CF2" />
          <Stat label={t("parent.overview.sessions")} value={n(p.sessions)} color="#3FA9F5" />
          <Stat label={t("parent.overview.stars")} value={n(p.stars)} color="#F5A623" />
          <Stat label={t("parent.overview.questions")} value={n(questions)} color="#58B947" />
          <Stat label={t("parent.overview.accuracy")} value={`${n(accuracy)}%`} color="#F0549A" />
          <Stat label={t("parent.overview.today")} value={t("parent.overview.playMinutes", { n: minutes })} color="#FF8A3D" />
        </div>
      </Card>
      <Card title={t("parent.overview.levels")}>
        <ol className="grid gap-2">
          {LEVELS.map((l) => {
            const st = levelStatus(p, l.target);
            return (
              <li key={l.level} className="flex items-center gap-3">
                {st === "done" ? <Check className="text-[var(--color-success)]" /> : st === "playing" ? <CircleDot className="text-[var(--color-orange)]" /> : <Circle className="text-slate-300" />}
                <span className="flex-1">{t(l.titleKey)}</span>
                <span className="text-sm text-[var(--color-ink-soft)]">{t(st === "done" ? "parent.overview.statusDone" : st === "playing" ? "parent.overview.statusPlaying" : "parent.overview.statusNew")}</span>
              </li>
            );
          })}
        </ol>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title={t("parent.overview.favorite")}>
          {favorites.length ? (
            <ol className="grid gap-1">
              {favorites.map(([key, s]) => (
                <li key={key} className="flex justify-between">
                  <span>{t(titleKeyFor(key))}</span>
                  <span className="text-[var(--color-ink-soft)]">×{n(s.plays)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[var(--color-ink-soft)]">{t("parent.overview.noFavorite")}</p>
          )}
        </Card>
        <Card title={t("parent.overview.rewards")}>
          <ul className="grid gap-1">
            <li className="flex justify-between"><span>{t("parent.overview.stickers")}</span><span>{n(p.stickers.length)}/{n(STICKERS.length)}</span></li>
            <li className="flex justify-between"><span>{t("parent.overview.badges")}</span><span>{n(p.badges.length)}/{n(BADGES.length)}</span></li>
            <li className="flex justify-between"><span>{t("parent.overview.toys")}</span><span>{n(p.toys.length)}/{n(TOYS.length)}</span></li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
