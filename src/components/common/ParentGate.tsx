"use client";
import { motion } from "framer-motion";
import { Delete, Lock, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/hooks/useT";

/** Simple adult check: a multiplication question a young child cannot read or solve. */
export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel?: () => void }) {
  const { t } = useT();
  const [q] = useState(() => ({ a: 3 + Math.floor(Math.random() * 7), b: 6 + Math.floor(Math.random() * 4) }));
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const answer = q.a * q.b;
  // grown-ups can also close with Esc or by clicking outside the box
  useEffect(() => {
    if (!onCancel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  const keys = useMemo(() => ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"], []);

  const press = (k: string) => {
    setWrong(false);
    if (k === "del") return setValue((v) => v.slice(0, -1));
    if (k === "ok") {
      if (Number(value) === answer) onPass();
      else {
        setWrong(true);
        setValue("");
      }
      return;
    }
    setValue((v) => (v.length < 3 ? v + k : v));
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[#3A2E4F]/60 p-4 backdrop-blur-sm short:p-2" role="dialog" aria-modal="true" aria-labelledby="gate-title" onClick={(e) => e.target === e.currentTarget && onCancel?.()} data-testid="gate-backdrop">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="parent-area relative w-full max-w-sm rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)] short:grid short:max-w-2xl short:grid-cols-2 short:content-start short:gap-x-5 short:p-4">
        {onCancel && (
          <button type="button" onClick={onCancel} className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-slate-100 hover:bg-slate-200" aria-label={t("common.close")} data-testid="gate-close">
            <X />
          </button>
        )}
        <div className="mb-3 flex items-center gap-2 text-[var(--color-grape)]">
          <Lock size={22} />
          <h2 id="gate-title" className="text-xl font-bold">{t("parent.gateTitle")}</h2>
        </div>
        <p className="mb-3 text-lg text-[var(--color-ink)]">{t("parent.gateQuestion", { a: q.a, b: q.b })}</p>
        <motion.div
          animate={wrong ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
          className="mb-1 h-14 rounded-2xl border-2 border-slate-200 bg-slate-50 text-center text-3xl font-bold leading-[3.2rem] tracking-widest"
          aria-live="polite"
          data-testid="gate-value"
        >
          {value || " "}
        </motion.div>
        <p className="mb-2 h-6 text-sm text-[var(--color-coral)]">{wrong ? t("parent.gateWrong") : ""}</p>
        <div className="grid grid-cols-3 gap-2 short:col-start-2 short:row-span-4 short:row-start-1 short:mt-12">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              className={`h-14 short:h-12 rounded-2xl text-2xl font-bold active:scale-95 ${k === "ok" ? "bg-[var(--color-grape)] text-white text-lg" : "bg-slate-100"}`}
              aria-label={k === "del" ? "Delete" : k === "ok" ? t("parent.gateEnter") : k}
              data-testid={`gate-key-${k}`}
            >
              {k === "del" ? <Delete className="mx-auto" /> : k === "ok" ? t("parent.gateEnter") : k}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
