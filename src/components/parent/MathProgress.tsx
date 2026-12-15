"use client";
import { questionBankSize } from "@/engine/question-generator";
import { OPERATIONS } from "@/engine/progress-engine";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { Bar, Card } from "./ui";
import { OP_COLORS } from "./helpers";

export function MathProgress() {
  const { t, n } = useT();
  const ops = useProgress((s) => s.ops);
  const modules = useSettings((s) => s.modules);
  const maxQ = Math.max(1, ...OPERATIONS.map((op) => ops[op]?.questions ?? 0));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {OPERATIONS.map((op) => {
        const s = ops[op];
        const color = OP_COLORS[op];
        const formats = op === "addition" || op === "subtraction" ? (["answer", "b"] as const) : (["answer"] as const);
        return (
          <Card key={op} testId={`math-${op}`} title={<span style={{ color }}>{t(`module.${op}`)}</span>}>
            {!modules[op] && <p className="mb-2 text-sm font-semibold text-[var(--color-coral)]">{t("parent.math.disabled")}</p>}
            {s && s.questions > 0 ? (
              <div className="grid gap-2">
                <div className="flex justify-between text-sm">
                  <span>{t("parent.math.correct")}</span>
                  <b>{n(s.questions)}</b>
                </div>
                <Bar value={s.questions} max={maxQ} color={color} />
                <div className="flex justify-between text-sm">
                  <span>{t("parent.math.tries")}</span>
                  <b>{n(s.wrong)}</b>
                </div>
                <Bar value={s.wrong} max={Math.max(maxQ, s.wrong)} color="#C9C1D6" />
                <div className="flex justify-between text-sm">
                  <span>{t("parent.math.level")}</span>
                  <b>{t("parent.math.levelN", { n: s.adaptive.level })}</b>
                </div>
              </div>
            ) : (
              <p className="text-[var(--color-ink-soft)]">{t("parent.math.notStarted")}</p>
            )}
            <p className="mt-2 text-xs text-[var(--color-ink-soft)]">{t("parent.math.bank", { n: questionBankSize(op, [...formats]) })}</p>
          </Card>
        );
      })}
    </div>
  );
}
