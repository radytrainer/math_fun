"use client";
/**
 * Questions with numbers too big to draw as pictures (older age groups).
 *  - up to two digits: a number sentence "47 + 38 = ?" (hint: tens & ones blocks / dot arrays)
 *  - three digits or more: a column sum like on paper (hint: each place gets its own colour)
 */
import { motion } from "framer-motion";
import type { Question } from "@/types";
import { useT } from "@/hooks/useT";
import { NumberDisplay } from "./NumberDisplay";

const SYMBOL: Record<Question["operation"], string> = { counting: "", addition: "+", subtraction: "−", multiplication: "×", division: "÷" };
/** ones, tens, hundreds, thousands … */
const PLACE = ["#F0549A", "#3FA9F5", "#58B947", "#FF9F1C", "#7C6CF2"];

/** Can this question still be drawn with one picture per object? */
export function isPictureFriendly(q: Question): boolean {
  switch (q.operation) {
    case "counting":
      return true;
    case "addition":
    case "subtraction":
      return Math.max(q.a, q.b, q.answer) <= 10;
    case "multiplication":
      return q.a <= 5 && q.b <= 5 && q.answer <= 20;
    case "division":
      return q.a <= 20 && q.b <= 4 && q.answer <= 5;
  }
}

function Op({ children }: { children: string }) {
  return (
    <span className="font-display text-[clamp(2rem,9vmin,3.2rem)] font-bold leading-none text-[var(--color-berry)] [-webkit-text-stroke:3px_white] [paint-order:stroke_fill]" aria-hidden>
      {children}
    </span>
  );
}

function Hidden({ wide = false }: { wide?: boolean }) {
  return (
    <motion.span
      className={`grid h-[clamp(56px,15vmin,84px)] place-items-center rounded-2xl border-4 border-dashed border-[var(--color-grape)] bg-white/85 font-display text-[clamp(2rem,9vmin,3.2rem)] font-bold text-[var(--color-grape)] ${wide ? "w-full" : "min-w-[clamp(64px,17vmin,96px)]"}`}
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 1.6, repeat: Infinity }}
    >
      ?
    </motion.span>
  );
}

/** Tens as bars, ones as dots (hint for numbers up to 100). */
function PlaceBlocks({ value }: { value: number }) {
  const hundreds = Math.floor(value / 100);
  const tens = Math.floor((value % 100) / 10);
  const ones = value % 10;
  return (
    <div className="flex max-w-[44vw] flex-wrap items-end justify-center gap-[3px]" aria-hidden>
      {Array.from({ length: hundreds }).map((_, i) => (
        <span key={`h${i}`} className="block h-8 w-8 rounded-sm" style={{ background: PLACE[2] }} />
      ))}
      {Array.from({ length: tens }).map((_, i) => (
        <span key={`t${i}`} className="block h-8 w-2 rounded-full" style={{ background: PLACE[1] }} />
      ))}
      {Array.from({ length: ones }).map((_, i) => (
        <span key={`o${i}`} className="block h-2 w-2 rounded-full" style={{ background: PLACE[0] }} />
      ))}
    </div>
  );
}

/** rows × cols dots – shows "groups of" for × and fair shares for ÷. */
function DotArray({ rows, cols, hideCols = false }: { rows: number; cols: number; hideCols?: boolean }) {
  const size = `min(${Math.max(8, 22 - Math.max(rows, cols))}px, ${(60 / Math.max(rows, cols)).toFixed(1)}vw)`;
  return (
    <div className="flex flex-col gap-[3px] rounded-xl bg-white/70 p-2" aria-hidden>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-[3px]">
          {Array.from({ length: cols }).map((__, c) => (
            <span key={c} className="block rounded-full" style={{ width: size, height: size, background: PLACE[r % PLACE.length], opacity: hideCols ? 0.35 : 1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** A column sum: numbers right-aligned digit under digit. */
function Column({ q, hint }: { q: Question; hint: boolean }) {
  const { n } = useT();
  // × is written with the big number on top: 47 × 3
  const [top, bottom, topPart, bottomPart] = q.operation === "multiplication" && q.a < q.b ? [q.b, q.a, "b", "a"] as const : [q.a, q.b, "a", "b"] as const;
  const rows = [
    { op: "", v: top, hidden: q.missing === topPart },
    { op: SYMBOL[q.operation], v: bottom, hidden: q.missing === bottomPart },
  ];
  const width = Math.max(...[top, bottom, q.answer].map((v) => String(v).length));
  const digitRow = (v: number) => {
    const s = String(v).padStart(width, " ");
    return s.split("").map((ch, i) => {
      const place = width - 1 - i;
      return (
        <span key={i} className="grid place-items-center rounded-md" style={hint && ch !== " " ? { background: `${PLACE[place % PLACE.length]}33`, color: PLACE[place % PLACE.length] } : undefined}>
          {ch === " " ? "" : n(Number(ch))}
        </span>
      );
    });
  };
  return (
    <div
      className="grid items-center gap-x-[2px] gap-y-1 rounded-[var(--radius-card)] bg-white/85 px-4 py-3 font-display text-[clamp(2rem,9vmin,3.4rem)] font-bold leading-none text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
      style={{ gridTemplateColumns: `auto repeat(${width}, 0.8em)` }}
      data-testid="equation"
    >
      {rows.map((r, k) => (
        <div key={k} className="contents">
          <span className="pr-2 text-[var(--color-berry)]">{r.op}</span>
          {r.hidden ? (
            <span style={{ gridColumn: `span ${width}` }}>
              <Hidden wide />
            </span>
          ) : (
            digitRow(r.v)
          )}
        </div>
      ))}
      <span className="col-span-full my-1 h-1.5 rounded-full bg-[var(--color-ink)]" />
      <span />
      {q.missing === "answer" ? (
        <span style={{ gridColumn: `span ${width}` }}>
          <Hidden wide />
        </span>
      ) : (
        digitRow(q.answer)
      )}
    </div>
  );
}

export function NumberSentence({ q, hintLevel = 0 }: { q: Question; hintLevel?: number }) {
  const hint = hintLevel >= 1;
  const big = Math.max(q.a, q.b) >= 100 && q.operation !== "division";
  if (big) return <Column q={q} hint={hint} />;

  const part = (v: number, hidden: boolean) => (hidden ? <Hidden /> : <NumberDisplay value={v} size="lg" />);
  const blocks = hint && (q.operation === "addition" || q.operation === "subtraction") && Math.max(q.a, q.b) <= 100;
  return (
    <div className="flex flex-col items-center gap-2" data-testid="equation">
      <div className="flex flex-wrap items-center justify-center gap-[clamp(6px,2vmin,14px)] rounded-[var(--radius-card)] bg-white/75 px-3 py-2 shadow-[var(--shadow-soft)]">
        <div className="flex flex-col items-center gap-1">
          {part(q.a, q.missing === "a")}
          {blocks && q.missing !== "a" && <PlaceBlocks value={q.a} />}
        </div>
        <Op>{SYMBOL[q.operation]}</Op>
        <div className="flex flex-col items-center gap-1">
          {part(q.b, q.missing === "b")}
          {blocks && q.missing !== "b" && <PlaceBlocks value={q.b} />}
        </div>
        <Op>=</Op>
        {part(q.answer, q.missing === "answer")}
      </div>
      {hint && q.operation === "multiplication" && q.a <= 12 && q.b <= 12 && <DotArray rows={q.a} cols={q.b} />}
      {hint && q.operation === "division" && q.b <= 12 && q.answer <= 12 && <DotArray rows={q.b} cols={q.answer} hideCols={hintLevel < 2} />}
    </div>
  );
}
