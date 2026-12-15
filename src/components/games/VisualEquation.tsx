"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { CharacterKind, Question } from "@/types";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { useT } from "@/hooks/useT";
import { NumberDisplay } from "./NumberDisplay";
import { ObjectGroup, spriteSize } from "./ObjectGroup";
import { NumberSentence, isPictureFriendly } from "./NumberSentence";

export const FRIENDS: CharacterKind[] = ["cat", "puppy", "pig", "frog", "fox", "duckling"];

export function Op({ children, color = "var(--color-berry)" }: { children: ReactNode; color?: string }) {
  return (
    <span className="font-display text-[clamp(2.2rem,10vmin,3.6rem)] font-bold leading-none [-webkit-text-stroke:3px_white] [paint-order:stroke_fill]" style={{ color }} aria-hidden>
      {children}
    </span>
  );
}

export function GroupCard({ children, label, className = "" }: { children: ReactNode; label?: ReactNode; className?: string }) {
  return (
    <motion.div layout className={`flex flex-col items-center gap-1 rounded-[var(--radius-card)] bg-white/75 p-2 shadow-[var(--shadow-soft)] backdrop-blur-sm ${className}`}>
      <div className="flex min-h-[48px] items-center justify-center">{children}</div>
      {label !== undefined && <div className="leading-none">{label}</div>}
    </motion.div>
  );
}

export function MysteryBox({ children }: { children?: ReactNode }) {
  return (
    <motion.div
      className="grid min-h-[clamp(70px,20vmin,110px)] min-w-[clamp(70px,20vmin,110px)] place-items-center rounded-[24px] border-4 border-dashed border-[var(--color-grape)] bg-white/80"
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 1.6, repeat: Infinity }}
    >
      {children ?? <NumberDisplay value="?" size="lg" color="var(--color-grape)" />}
    </motion.div>
  );
}

/** Crossed-out object for "take away". */
function Crossed({ kind, size }: { kind: Question["objects"]["kind"]; size: string }) {
  return (
    <div className="relative opacity-45" style={{ width: size, height: size }}>
      <ObjectSprite kind={kind} size="100%" />
      <svg viewBox="0 0 10 10" className="absolute inset-0" aria-hidden>
        <path d="M1 1l8 8M9 1l-8 8" stroke="#F0549A" strokeWidth={1.4} strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** Draws a question as pictures (+ numbers and symbols when appropriate). */
export function VisualEquation({ q, showSymbol, hintLevel = 0 }: { q: Question; showSymbol: boolean; hintLevel?: number }) {
  const { t } = useT();
  const kind = q.objects.kind;
  const num = (v: number, hidden: boolean) => <NumberDisplay value={hidden ? "?" : v} size="md" />;
  const hint = hintLevel >= 1;
  // older age groups: numbers too big to draw → number sentence / column sum
  if (!isPictureFriendly(q)) return <NumberSentence q={q} hintLevel={hintLevel} />;

  switch (q.operation) {
    case "counting":
      return (
        <GroupCard label={num(q.a, true)}>
          <ObjectGroup kind={kind} count={q.a} showNumbers={hint} />
        </GroupCard>
      );
    case "addition": {
      const side = (v: number, part: "a" | "b" | "answer", offset = 0) =>
        q.missing === part ? (
          <MysteryBox />
        ) : (
          <GroupCard label={num(v, false)}>
            <ObjectGroup kind={kind} count={v} showNumbers={hint} numberOffset={offset} scale={0.85} />
          </GroupCard>
        );
      return (
        <div className="flex flex-wrap items-center justify-center gap-2" data-testid="equation">
          {side(q.a, "a")}
          <Op>+</Op>
          {side(q.b, "b", q.missing === "a" ? 0 : q.a)}
          <Op color="var(--color-grape)">=</Op>
          {side(q.answer, "answer")}
        </div>
      );
    }
    case "subtraction": {
      const size = spriteSize(q.a, 0.85);
      if (q.missing === "b") {
        return (
          <div className="flex flex-col items-center gap-2" data-testid="equation">
            <GroupCard>
              <ObjectGroup kind={kind} count={q.answer} ghost={q.b} pulseGhost={hint} scale={0.85} />
            </GroupCard>
            <div className="flex items-center gap-2">
              {num(q.a, false)} <Op>−</Op> <MysteryBox /> <Op color="var(--color-grape)">=</Op> {num(q.answer, false)}
            </div>
          </div>
        );
      }
      return (
        <div className="flex flex-col items-center gap-2" data-testid="equation">
          <GroupCard>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {Array.from({ length: q.answer }).map((_, i) => (
                <div key={i} className="relative" style={{ width: size, height: size }}>
                  <ObjectSprite kind={kind} size="100%" />
                  {hint && <span className="absolute -right-1 -top-2 grid h-7 w-7 place-items-center rounded-full bg-[var(--color-grape)] font-display font-bold text-white">{i + 1}</span>}
                </div>
              ))}
              {Array.from({ length: q.b }).map((_, i) => (
                <Crossed key={`x${i}`} kind={kind} size={size} />
              ))}
            </div>
          </GroupCard>
          {showSymbol && (
            <div className="flex items-center gap-2">
              {num(q.a, q.missing === "a")} <Op>−</Op> {num(q.b, false)} <Op color="var(--color-grape)">=</Op> {num(q.answer, q.missing === "answer")}
            </div>
          )}
        </div>
      );
    }
    case "multiplication": {
      const container = q.objects.container ?? "basket";
      let counter = 0;
      return (
        <div className="flex flex-col items-center gap-2" data-testid="equation">
          <div className="flex flex-wrap items-end justify-center gap-2">
            {Array.from({ length: q.a }).map((_, g) => {
              const offset = counter;
              counter += q.b;
              return (
                <Container key={g} kind={container} className="w-[clamp(84px,26vmin,150px)]">
                  {Array.from({ length: q.b }).map((__, i) => (
                    <div key={i} className="relative" style={{ width: spriteSize(q.b * 1.6, 0.7), height: spriteSize(q.b * 1.6, 0.7) }}>
                      <ObjectSprite kind={kind} size="100%" />
                      {hint && <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[var(--color-grape)] text-sm font-bold text-white">{offset + i + 1}</span>}
                    </div>
                  ))}
                </Container>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            {showSymbol ? (
              <>
                {num(q.a, q.missing === "a")} <Op>×</Op> {num(q.b, q.missing === "b")} <Op color="var(--color-grape)">=</Op> {num(q.answer, q.missing === "answer")}
              </>
            ) : (
              <span className="rounded-full bg-white/80 px-4 py-1 text-xl font-bold">{t("explain.groupsOf", { a: q.a, b: q.b })} = ?</span>
            )}
          </div>
        </div>
      );
    }
    case "division": {
      return (
        <div className="flex flex-col items-center gap-2" data-testid="equation">
          <GroupCard label={num(q.a, false)}>
            <ObjectGroup kind={kind} count={q.a} scale={0.7} />
          </GroupCard>
          <div className="flex flex-wrap items-end justify-center gap-2">
            {Array.from({ length: q.b }).map((_, f) => (
              <div key={f} className="flex flex-col items-center">
                <Character kind={FRIENDS[f % FRIENDS.length]} size="clamp(48px,13vmin,72px)" />
                <Container kind="plate" className="-mt-2 w-[clamp(70px,20vmin,110px)]">
                  {hint ? (
                    Array.from({ length: q.answer }).map((__, i) => (
                      <div key={i} className="opacity-40" style={{ width: 26, height: 26 }}>
                        <ObjectSprite kind={kind} size="100%" />
                      </div>
                    ))
                  ) : (
                    <span className="font-display text-2xl font-bold text-[var(--color-grape)]">?</span>
                  )}
                </Container>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {showSymbol ? (
              <>
                {num(q.a, false)} <Op>÷</Op> {num(q.b, false)} <Op color="var(--color-grape)">=</Op> {num(q.answer, true)}
              </>
            ) : (
              <span className="rounded-full bg-white/80 px-4 py-1 text-xl font-bold">{t("explain.sharedBy", { a: q.a, b: q.b })} = ?</span>
            )}
          </div>
        </div>
      );
    }
  }
}

/** The spoken explanation for a solved question, e.g. "two and one makes three". */
export function explainParts(q: Question): Array<string | number> {
  switch (q.operation) {
    case "counting":
      return [q.answer];
    case "addition":
      return [q.a, "voice.and", q.b, "voice.makes", q.answer];
    case "subtraction":
      return [q.a, "voice.takeAway", q.b, "voice.leaves", q.answer];
    case "multiplication":
      return [q.a, "voice.groupsOf", q.b, "voice.makes", q.answer];
    case "division":
      return [q.a, "voice.sharedBy", q.b, "voice.isEach", q.answer, "voice.each"];
  }
}
