"use client";
import type { ReactNode } from "react";

export function Card({ title, children, className = "", testId }: { title?: ReactNode; children: ReactNode; className?: string; testId?: string }) {
  return (
    <section className={`rounded-3xl bg-white p-4 shadow-[var(--shadow-soft)] ${className}`} data-testid={testId}>
      {title && <h3 className="mb-3 text-lg font-bold text-[var(--color-ink)]">{title}</h3>}
      {children}
    </section>
  );
}

export function Stat({ label, value, color }: { label: string; value: ReactNode; color: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl p-3" style={{ background: `${color}1F` }}>
      <span className="text-3xl font-bold" style={{ color }}>
        {value}
      </span>
      <span className="text-sm font-medium text-[var(--color-ink-soft)]">{label}</span>
    </div>
  );
}

export function Toggle({ label, checked, onChange, help, testId }: { label: string; checked: boolean; onChange: (v: boolean) => void; help?: string; testId?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 py-2">
      <span className="flex flex-col">
        <span className="font-semibold">{label}</span>
        {help && <span className="text-sm text-[var(--color-ink-soft)]">{help}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-testid={testId}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? "bg-[var(--color-success)]" : "bg-slate-300"}`}
      >
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? "left-7" : "left-1"}`} />
      </button>
    </label>
  );
}

export function Segmented<T extends string | number>({ value, options, onChange, testId }: { value: T; options: Array<{ value: T; label: string }>; onChange: (v: T) => void; testId?: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" data-testid={testId}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-11 rounded-full px-4 text-sm font-semibold transition ${value === o.value ? "bg-[var(--color-grape)] text-white" : "bg-slate-100 text-[var(--color-ink)]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full" style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%`, background: color }} />
    </div>
  );
}
