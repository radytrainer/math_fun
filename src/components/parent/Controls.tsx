"use client";
import { useState } from "react";
import { LEVELS, WORLDS } from "@/data/worlds";
import { OPERATIONS } from "@/engine/progress-engine";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import type { WorldId } from "@/types";
import { Card, Toggle } from "./ui";

export function Controls() {
  const { t } = useT();
  const s = useSettings();
  const reset = useProgress((p) => p.reset);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title={t("parent.controls.modules")}>
        <p className="mb-2 text-sm text-[var(--color-ink-soft)]">{t("parent.controls.modulesHelp")}</p>
        {OPERATIONS.map((op) => (
          <Toggle key={op} label={t(`module.${op}`)} checked={s.modules[op]} onChange={() => s.toggleModule(op)} testId={`module-${op}`} />
        ))}
      </Card>
      <Card title={t("parent.controls.levels")}>
        <Toggle label={t("parent.controls.unlockAll")} help={t("parent.controls.unlockAllHelp")} checked={s.unlockAll} onChange={(v) => s.set({ unlockAll: v })} testId="unlock-all" />
        <p className="mb-1 mt-3 text-sm text-[var(--color-ink-soft)]">{t("parent.controls.levelsHelp")}</p>
        {WORLDS.map((w) => {
          const levels = LEVELS.filter((l) => l.target === w.id || l.target.startsWith(`${w.id}/`)).map((l) => t(l.titleKey).split(/[:៖]/)[0]);
          return (
            <Toggle
              key={w.id}
              label={`${levels.join(", ")} – ${t(w.nameKey)}`}
              checked={s.unlockAll || s.unlockedWorlds.includes(w.id as WorldId)}
              onChange={() => s.toggleWorld(w.id)}
              testId={`unlock-${w.id}`}
            />
          );
        })}
      </Card>
      <Card title={t("parent.controls.reset")} className="sm:col-span-2">
        <p className="mb-3 text-sm text-[var(--color-ink-soft)]">{t("parent.controls.resetHelp")}</p>
        {!confirm ? (
          <button type="button" onClick={() => setConfirm(true)} className="rounded-full bg-[var(--color-coral-soft)] px-5 py-3 font-semibold text-[var(--color-coral)]" data-testid="reset">
            {t("parent.controls.reset")}
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3" role="alertdialog">
            <span className="font-semibold">{t("parent.controls.resetConfirm")}</span>
            <button
              type="button"
              className="rounded-full bg-[var(--color-coral)] px-5 py-2 font-semibold text-white"
              data-testid="reset-confirm"
              onClick={() => {
                reset();
                setConfirm(false);
                setDone(true);
              }}
            >
              {t("common.yes")}
            </button>
            <button type="button" className="rounded-full bg-slate-100 px-5 py-2 font-semibold" onClick={() => setConfirm(false)}>
              {t("common.cancel")}
            </button>
          </div>
        )}
        {done && <p className="mt-2 text-sm font-semibold text-[var(--color-success)]">{t("parent.controls.resetDone")}</p>}
      </Card>
    </div>
  );
}
