"use client";
import { useT } from "@/hooks/useT";
import { useProgress } from "@/store/progress";
import { Card } from "./ui";
import { titleKeyFor } from "./helpers";

export function History() {
  const { t, n, lang } = useT();
  const history = useProgress((s) => s.history);
  const fmt = new Intl.DateTimeFormat(lang === "km" ? "km-KH" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  return (
    <Card testId="history">
      {history.length === 0 ? (
        <p className="text-[var(--color-ink-soft)]">{t("parent.history.empty")}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b text-[var(--color-ink-soft)]">
                <th className="py-2">{t("parent.history.activity")}</th>
                <th>{t("parent.history.date")}</th>
                <th className="text-right">{t("parent.history.attempts")}</th>
                <th className="text-right">{t("parent.history.correct")}</th>
              </tr>
            </thead>
            <tbody>
              {history.slice(0, 100).map((h, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="py-2 font-semibold">{t(titleKeyFor(h.key))}</td>
                  <td>{fmt.format(new Date(h.date))}</td>
                  <td className="text-right">{n(h.attempts)}</td>
                  <td className="text-right">{n(h.correct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
