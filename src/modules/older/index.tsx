"use client";
/**
 * Exercises for older children (5+). Numbers come from the child's age (engine/age.ts).
 *  - TypeAnswer:  work it out, type the answer on a number pad (no choices to guess from)
 *  - TrueFalse:   "47 + 38 = 86" – right or wrong?
 *  - CompareExpr: which of two sums is more?
 *  - SpeedQuiz:   answer before the clock runs out for a ⚡ (never a penalty)
 */
import { AnimatePresence, motion } from "framer-motion";
import { Check, Delete, X, Zap } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/types";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberSentence } from "@/components/games/NumberSentence";
import { VisualEquation, explainParts } from "@/components/games/VisualEquation";
import { ageIndex } from "@/engine/age";
import { buildQuestion, generateQuestion } from "@/engine/question-generator";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { useSettings } from "@/store/settings";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

const SYMBOL: Record<Question["operation"], string> = { counting: "", addition: "+", subtraction: "−", multiplication: "×", division: "÷" };

/** First question: explain the game, then ask. */
function intro(index: number, key: string, ask: Array<string | number> = []) {
  return index === 0 ? [key, ...ask] : ask.length ? ask : [key];
}

/** "47 + 38" or "47 + 38 = 85" as one line of big text (wraps on narrow phones). */
function Expr({ q, shown, className = "" }: { q: Question; shown?: number | "?"; className?: string }) {
  const { n } = useT();
  // long numbers get a smaller font so the whole sum fits on a phone
  const longest = Math.max(String(q.a).length, String(q.b).length, String(shown ?? "").length);
  const scale = longest <= 2 ? 1 : longest === 3 ? 0.85 : 0.72;
  return (
    <span className={`inline-flex flex-wrap items-center justify-center gap-x-[0.25em] font-display font-bold leading-tight ${className}`} style={{ fontSize: `${scale}em` }}>
      <span>{n(q.a)}</span>
      <span className="text-[var(--color-berry)]">{SYMBOL[q.operation]}</span>
      <span>{n(q.b)}</span>
      {shown !== undefined && (
        <>
          <span className="text-[var(--color-grape)]">=</span>
          <span>{shown === "?" ? "?" : n(shown)}</span>
        </>
      )}
    </span>
  );
}

/* ───────────────────────── Type the answer ───────────────────────── */

export function TypeAnswer({ q, flow, showSymbol }: ActivityProps) {
  const { n } = useT();
  const [value, setValue] = useState("");
  const [shake, setShake] = useState(0);
  const [done, setDone] = useState(false);
  const target = q.target;
  const maxLen = String(target).length + 1;
  useInstructionFor(intro(flow.index, "voice.typeAnswer"), q.id);

  const press = (k: string) => {
    if (done || flow.phase !== "play") return;
    audio.unlock();
    if (k === "del") return setValue((v) => v.slice(0, -1));
    if (k === "ok") {
      if (!value) return;
      if (Number(value) === target) {
        setDone(true);
        void flow.correct(explainParts(q));
      } else {
        setShake((s) => s + 1);
        setValue("");
        flow.wrong();
      }
      return;
    }
    audio.sfx("tap");
    setValue((v) => (v.length < maxLen ? (v === "0" ? k : v + k) : v));
  };
  const pressRef = useRef(press);
  pressRef.current = press;
  // keyboard: digits, Backspace, Enter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) pressRef.current(e.key);
      else if (e.key === "Backspace") pressRef.current("del");
      else if (e.key === "Enter") pressRef.current("ok");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"];
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 short:flex-row short:gap-6" data-kind="keypad" data-target={target}>
      <div className="flex flex-col items-center gap-2">
        <VisualEquation q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />
        <motion.div
          key={shake}
          animate={shake ? { x: [0, -12, 12, -8, 8, 0] } : undefined}
          className={`grid h-[clamp(56px,13vmin,76px)] min-w-[clamp(150px,40vmin,240px)] place-items-center rounded-2xl border-4 bg-white px-4 font-display text-[clamp(2rem,9vmin,3rem)] font-bold ${done ? "border-[var(--color-success)] text-[var(--color-success)]" : "border-[var(--color-grape)] text-[var(--color-ink)]"}`}
          data-testid="keypad-value"
          aria-live="polite"
        >
          {value ? n(Number(value)) : flow.hintLevel >= 2 ? <span className="tracking-[0.3em] text-slate-300">{"_".repeat(String(target).length)}</span> : " "}
        </motion.div>
      </div>
      <div className="grid w-[min(92vw,320px)] grid-cols-3 gap-2 short:w-[260px]">
        {keys.map((k) => (
          <motion.button
            key={k}
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => press(k)}
            data-testid={`key-${k}`}
            aria-label={k === "del" ? "Delete" : k === "ok" ? "OK" : k}
            className={`grid h-[clamp(46px,9vh,62px)] place-items-center rounded-2xl font-display text-[clamp(1.5rem,6vmin,2rem)] font-bold shadow-[var(--shadow-pop-sm)] ${
              k === "ok" ? "bg-[var(--color-success)] text-white" : k === "del" ? "bg-[var(--color-coral-soft)] text-[var(--color-coral)]" : "bg-white text-[var(--color-ink)]"
            }`}
          >
            {k === "del" ? <Delete /> : k === "ok" ? <Check size={30} strokeWidth={3} /> : n(Number(k))}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── True or false ───────────────────────── */

function nearWrong(answer: number): number {
  const opts = [answer + 1, answer - 1, answer + 10, answer - 10, answer + 2].filter((v) => v >= 0 && v !== answer);
  return opts[Math.floor(Math.random() * opts.length)];
}

export function TrueFalse({ q, flow }: ActivityProps) {
  const { react } = useGame();
  const { shown, isTrue } = useMemo(() => {
    const t = Math.random() < 0.5;
    return { isTrue: t, shown: t ? q.answer : nearWrong(q.answer) };
  }, [q.answer]);
  const [picked, setPicked] = useState<"yes" | "no" | null>(null);
  const [tried, setTried] = useState<Array<"yes" | "no">>([]);
  useInstructionFor(intro(flow.index, "voice.trueFalse"), q.id);
  const right = isTrue ? "yes" : "no";

  const choose = (c: "yes" | "no") => {
    if (picked || flow.phase !== "play") return;
    audio.unlock();
    if (c === right) {
      setPicked(c);
      react("jump");
      void flow.correct(explainParts(q));
    } else {
      setTried((t) => [...t, c]);
      react("think");
      flow.wrong();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[clamp(12px,4vh,32px)] short:flex-row" data-kind="true-false" data-target={right}>
      <div className="relative rounded-[var(--radius-card)] bg-white/90 px-[clamp(14px,4vw,32px)] py-3 text-[clamp(2rem,9vmin,3.6rem)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]">
        <Expr q={q} shown={shown} />
        <AnimatePresence>
          {picked && !isTrue && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-center text-[0.6em] text-[var(--color-success)]">
              <Expr q={q} shown={q.answer} />
            </motion.div>
          )}
        </AnimatePresence>
        {flow.hintLevel >= 1 && !picked && (
          <div className="mt-2 flex justify-center text-base">
            <NumberSentence q={{ ...q, missing: "answer" }} hintLevel={1} />
          </div>
        )}
      </div>
      <div className="flex gap-[clamp(16px,6vw,48px)]">
        {(["yes", "no"] as const).map((c) => (
          <motion.button
            key={c}
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => choose(c)}
            animate={tried.includes(c) ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.5 } : picked === c ? { scale: [1, 1.2, 1.1] } : flow.hintLevel >= 2 && c === right ? { scale: [1, 1.08, 1] } : undefined}
            transition={flow.hintLevel >= 2 && c === right && !picked ? { repeat: Infinity, duration: 1 } : undefined}
            data-testid={`tf-${c}`}
            aria-label={c === "yes" ? "True" : "False"}
            className={`grid h-[clamp(88px,24vmin,130px)] w-[clamp(88px,24vmin,130px)] place-items-center rounded-[32px] text-white shadow-[var(--shadow-pop)] ${c === "yes" ? "bg-[var(--color-success)]" : "bg-[var(--color-coral)]"}`}
          >
            {c === "yes" ? <Check size={64} strokeWidth={4} /> : <X size={64} strokeWidth={4} />}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Which is more? ───────────────────────── */

export function CompareExpr({ q, flow }: ActivityProps) {
  const { n } = useT();
  const { react } = useGame();
  const pair = useMemo(() => {
    const age = useSettings.getState().age ?? undefined;
    let other = q;
    for (let i = 0; i < 40 && other.answer === q.answer; i++) other = generateQuestion(q.operation, q.difficulty, { age, objects: [q.objects.kind] });
    // still the same answer (tiny ranges): one more than the first sum
    if (other.answer === q.answer) other = buildQuestion(q.operation, q.difficulty, q.operation === "division" ? q.a + q.b : q.a + 1, q.b, { age });
    return Math.random() < 0.5 ? [q, other] : [other, q];
  }, [q]);
  const big = pair[0].answer > pair[1].answer ? 0 : 1;
  const [picked, setPicked] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  useInstructionFor(intro(flow.index, "voice.compareMore"), q.id);

  const choose = (i: number) => {
    if (picked !== null || flow.phase !== "play") return;
    audio.unlock();
    if (i === big) {
      setPicked(i);
      react("jump");
      void flow.correct([pair[0].answer, pair[1].answer]);
    } else {
      setTried((t) => [...t, i]);
      react("think");
      flow.wrong();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 sm:flex-row short:flex-row" data-kind="compare" data-target={big}>
      {pair.map((x, i) => (
        <div key={x.id + i} className="flex flex-col items-center gap-3 sm:flex-row short:flex-row">
          {i === 1 && <span className="grid h-12 w-12 place-items-center rounded-full bg-white/80 font-display text-3xl font-bold text-[var(--color-grape)] shadow-[var(--shadow-soft)]" aria-hidden>?</span>}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => choose(i)}
            animate={tried.includes(i) ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.55 } : picked === i ? { scale: [1, 1.1, 1.05] } : flow.hintLevel >= 2 && i === big ? { scale: [1, 1.05, 1] } : undefined}
            transition={flow.hintLevel >= 2 && i === big && picked === null ? { repeat: Infinity, duration: 1 } : undefined}
            data-testid={`cmp-${i}`}
            className={`flex min-h-[clamp(110px,26vmin,170px)] min-w-[min(80vw,240px)] flex-col items-center justify-center gap-1 rounded-[32px] border-[5px] bg-white px-4 py-3 text-[clamp(2rem,8.5vmin,3.4rem)] text-[var(--color-ink)] shadow-[var(--shadow-pop)] ${
              picked === i ? "border-[var(--color-success)]" : "border-white"
            }`}
          >
            <Expr q={x} />
            {(picked !== null || flow.hintLevel >= 1) && (
              <span className={`text-[0.55em] font-bold ${picked !== null ? "text-[var(--color-grape)]" : "text-slate-400"}`}>= {picked !== null ? n(x.answer) : "?"}</span>
            )}
          </motion.button>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── Beat the clock ───────────────────────── */

export function SpeedQuiz({ q, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const age = useSettings((s) => s.age);
  const seconds = [12, 12, 12, 10, 9, 8, 7][ageIndex(age)];
  const [timeUp, setTimeUp] = useState(false);
  const [fast, setFast] = useState(false);
  const started = useRef(Date.now());
  useInstructionFor(intro(flow.index, "voice.speedQuiz", [q.instructionKey]), q.id);
  useEffect(() => {
    started.current = Date.now();
    const id = setTimeout(() => setTimeUp(true), seconds * 1000);
    return () => clearTimeout(id);
  }, [q.id, seconds]);

  return (
    <Stage
      answers={
        <AnswerButtons
          choices={q.choices}
          target={q.target}
          hintLevel={flow.hintLevel}
          resetKey={q.id}
          onCorrect={() => {
            const quick = Date.now() - started.current < seconds * 1000;
            setFast(quick);
            if (quick) audio.sfx("sparkle");
            void flow.correct(quick ? ["voice.superFast", ...explainParts(q)] : explainParts(q));
          }}
          onWrong={() => flow.wrong()}
        />
      }
    >
      <div className="flex w-full max-w-xl flex-col items-center gap-3" data-kind="speed" data-target={q.target}>
        <div className="relative h-5 w-full overflow-hidden rounded-full bg-white/70 shadow-[var(--shadow-soft)]" aria-hidden>
          <motion.div
            key={q.id}
            className="h-full rounded-full"
            initial={{ width: "100%", background: "#58B947" }}
            animate={flow.phase === "play" ? { width: "0%", background: ["#58B947", "#FFC93C", "#FF6B6B"] } : undefined}
            transition={{ duration: seconds, ease: "linear" }}
          />
          <Zap size={16} className="absolute left-1.5 top-0.5 text-white" fill="white" />
        </div>
        <VisualEquation q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />
        <div className="h-10">
          <AnimatePresence>
            {fast && (
              <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className="flex items-center gap-1 rounded-full bg-[var(--color-sun)] px-4 py-1 font-display text-2xl font-bold text-white shadow-[var(--shadow-pop-sm)]">
                <Zap fill="white" /> {t("voice.superFast")}
              </motion.span>
            )}
            {timeUp && !fast && flow.phase === "play" && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} className="text-3xl">⏰</motion.span>}
          </AnimatePresence>
        </div>
      </div>
    </Stage>
  );
}
