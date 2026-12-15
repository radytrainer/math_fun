"use client";
import type { ReactNode } from "react";
import type { Question } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { Op, VisualEquation } from "@/components/games/VisualEquation";
import type { GameFlow } from "@/hooks/useGameFlow";
import { generateQuestion } from "@/engine/question-generator";
import { shuffle } from "@/engine/random";
import type { VoicePart } from "@/services/audio";

/** The question as pictures (counting: a group to count; other operations: the picture sentence). */
export function Prompt({ q, showSymbol, hintLevel }: { q: Question; showSymbol: boolean; hintLevel: number }) {
  return <VisualEquation q={q} showSymbol={showSymbol || q.operation === "addition" || q.missing !== "answer"} hintLevel={hintLevel} />;
}

/** The question as a target: a big number for counting, the picture sentence otherwise. */
export function TargetPrompt({ q, showSymbol, hintLevel }: { q: Question; showSymbol: boolean; hintLevel: number }) {
  if (q.operation === "counting") return <NumberDisplay value={q.a} size="xl" color="var(--color-orange)" />;
  return <Prompt q={q} showSymbol={showSymbol} hintLevel={hintLevel} />;
}

/** First question: explain the game, then ask. Later questions: just ask. */
export function introParts(flow: GameFlow, gameKey: string, q: Question, ask: VoicePart[] = [q.instructionKey]): VoicePart[] {
  return flow.index === 0 ? [gameKey, ...ask] : ask;
}

/** A shuffled "bag" of values to show next – the right answer appears twice per bag so it never takes long to come. */
export function valueBag(q: Question): number[] {
  return shuffle(Math.random, [...q.choices, q.target]);
}

/** Extra questions of the same kind with different answers (memory cards, etc.). */
export function questionsWithDifferentAnswers(q: Question, count: number): Question[] {
  const out = [q];
  const seen = new Set([q.answer]);
  const opts = { objects: [q.objects.kind], containers: q.objects.container ? [q.objects.container] : undefined };
  for (let i = 0; i < 90 && out.length < count; i++) {
    // easiest levels have few different answers – borrow from the next level if needed
    const level = (i < 40 ? q.difficulty : Math.min(4, q.difficulty + 1)) as Question["difficulty"];
    const x = generateQuestion(q.operation, level, opts);
    if (!seen.has(x.answer)) {
      seen.add(x.answer);
      out.push(x);
    }
  }
  return out;
}

function Sprites({ kind, count, size, crossed = 0 }: { kind: Question["objects"]["kind"]; count: number; size: number; crossed?: number }) {
  return (
    <div className="flex max-w-[110px] flex-wrap items-center justify-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => {
        const x = i >= count - crossed;
        return (
          <div key={i} className={`relative ${x ? "opacity-40" : ""}`} style={{ width: size, height: size }}>
            <ObjectSprite kind={kind} size="100%" />
            {x && (
              <svg viewBox="0 0 10 10" className="absolute inset-0" aria-hidden>
                <path d="M1 1l8 8M9 1l-8 8" stroke="#F0549A" strokeWidth={1.6} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}

const small = (n: number) => (n <= 3 ? 26 : n <= 6 ? 20 : 15);

/** A tiny picture of a question – used on memory cards. */
export function MiniPicture({ q, showSymbol }: { q: Question; showSymbol: boolean }) {
  const k = q.objects.kind;
  const sym = (c: ReactNode) => <span className="font-display text-2xl font-bold text-[var(--color-berry)]">{c}</span>;
  switch (q.operation) {
    case "counting":
      return <Sprites kind={k} count={q.a} size={small(q.a) + 6} />;
    case "addition":
      return (
        <div className="flex items-center gap-1">
          <Sprites kind={k} count={q.a} size={small(q.a + q.b)} />
          {sym("+")}
          <Sprites kind={k} count={q.b} size={small(q.a + q.b)} />
        </div>
      );
    case "subtraction":
      return <Sprites kind={k} count={q.a} size={small(q.a)} crossed={q.b} />;
    case "multiplication":
      return (
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex max-w-[120px] flex-wrap justify-center gap-1">
            {Array.from({ length: q.a }).map((_, g) => (
              <div key={g} className="rounded-lg border-2 border-[#C9A36B] bg-[#FFF1D6] p-0.5">
                <Sprites kind={k} count={q.b} size={q.a * q.b > 6 ? 11 : 15} />
              </div>
            ))}
          </div>
          {showSymbol && <span className="text-sm font-bold">{q.a} × {q.b}</span>}
        </div>
      );
    case "division":
      return (
        <div className="flex flex-col items-center gap-1">
          <Sprites kind={k} count={q.a} size={q.a > 6 ? 13 : 17} />
          <div className="flex gap-1">
            {Array.from({ length: q.b }).map((_, f) => (
              <div key={f} className="h-4 w-6 rounded-[50%] border-2 border-[#E0D6EA] bg-white" />
            ))}
          </div>
          {showSymbol && <span className="text-sm font-bold">{q.a} ÷ {q.b}</span>}
        </div>
      );
  }
}

/** Layout used by most new games: the question on top (left on landscape phones), the play area below. */
export function SplitStage({ prompt, children, target, kind }: { prompt: ReactNode; children: ReactNode; target: number; kind: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 short:flex-row" data-kind={kind} data-target={target}>
      <div className="flex shrink-0 items-center justify-center short:w-[46%]">{prompt}</div>
      <div className="relative flex min-h-[170px] flex-1 short:min-h-0">{children}</div>
    </div>
  );
}

export { Op };
