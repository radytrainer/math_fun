"use client";
/**
 * Hundred Pond – counting games for numbers 1–100.
 *  - HopAlong:      the frog hops on lily pads – what comes next? (also count by tens, rocket countdown)
 *  - BubblePop:     pop the bubbles in counting order
 *  - TensOnes:      tap bundles of ten, then the ones – how many?
 *  - NumberTrain:   which number fell off the train?
 *  - BiggerNumber:  which number is bigger?
 *  - HundredBoard:  find the number on the 100 board
 *  - PondMix:       a challenge mixing all of the above
 * Every activity gets its "seed" number from q.a (inside the activity's countRange).
 */
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState, type ReactNode } from "react";
import type { ActivityDef } from "@/types";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { Character } from "@/components/characters/Character";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import {
  bubbleNumbers,
  clamp,
  comparePartner,
  hopSequence,
  nearChoices,
  tensCountWords,
  tensOnesChoices,
  trainCars,
  type HopMode,
} from "@/engine/hundred";
import { shuffle } from "@/engine/random";
import type { GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio, type VoicePart } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

const RAINBOW = ["#FF6B6B", "#FF9F1C", "#FFC93C", "#7EE0A1", "#4DD0A1", "#3FA9F5", "#7C6CF2", "#A98BFF", "#F0549A", "#FF7EB6"];

/** First question: explain the game, then ask. Later questions: just ask. */
function voice(flow: GameFlow, activity: ActivityDef, ask: VoicePart[]): VoicePart[] {
  if (flow.index !== 0) return ask;
  // never say the game's instruction twice in one go
  const rest = ask.filter((p) => p !== activity.instructionKey);
  // the challenge intro is long already – keep its first bubble short enough for landscape phones
  return [activity.instructionKey, ...(activity.kind === "pond-mix" ? rest.filter((p) => typeof p === "string") : rest)];
}

const sayNumber = (v: number) => {
  audio.sfx("count", Math.min(10, (v % 10) + 1));
  void audio.say([v]);
};

/* ───────────────────────── Frog hop / count by tens / rocket countdown ───────────────────────── */

function LilyPad({ value, active, glow, children, onTap, testId }: { value: number | "?"; active?: boolean; glow?: boolean; children?: ReactNode; onTap?: () => void; testId?: string }) {
  const { n } = useT();
  return (
    <button type="button" onClick={onTap} data-testid={testId} className="relative flex flex-col items-center" aria-label={value === "?" ? "?" : String(value)}>
      <div className="relative grid h-[clamp(56px,15vmin,96px)] place-items-end">{children}</div>
      <motion.div
        animate={glow ? { scale: [1, 1.08, 1] } : undefined}
        transition={{ repeat: Infinity, duration: 1.2 }}
        className={`grid h-[clamp(54px,14vmin,88px)] w-[clamp(70px,19vmin,116px)] place-items-center rounded-[50%] border-[4px] font-display text-[clamp(1.4rem,6.5vmin,2.4rem)] font-bold shadow-[0_6px_0_rgb(0_0_0/0.12)] ${
          value === "?" ? "border-dashed border-white bg-[#B9F0C6] text-[var(--color-berry)]" : "border-[#3FA34D] bg-[#6FCF60] text-white [text-shadow:0_2px_0_rgb(0_0_0/0.25)]"
        } ${active ? "ring-4 ring-[var(--color-sun)]" : ""}`}
      >
        {value === "?" ? "?" : n(value)}
      </motion.div>
    </button>
  );
}

function HopGame({ q, flow, activity, mode }: ActivityProps & { mode: HopMode }) {
  const { react } = useGame();
  const { shown, target, step } = useMemo(() => hopSequence(q.a, mode), [q.a, mode]);
  const choices = useMemo(() => nearChoices(target, step), [target, step]);
  const [solved, setSolved] = useState(false);
  const ask = mode === "count-back" ? "voice.countBack" : mode === "skip-tens" ? "voice.skipTens" : "voice.hopNext";
  useInstructionFor(voice(flow, activity, [...shown, ask]), q.id);
  const rocket = mode === "count-back";
  const frogAt = solved ? 3 : 2;

  return (
    <Stage
      answers={
        <AnswerButtons
          choices={choices}
          target={target}
          hintLevel={flow.hintLevel}
          resetKey={q.id}
          onCorrect={() => {
            setSolved(true);
            react("jump");
            audio.sfx(rocket ? "whoosh" : "flap");
            void flow.correct(rocket ? [...shown, target, "voice.blastOff"] : [...shown, target]);
          }}
          onWrong={() => flow.wrong(["voice.tryAgain", ...shown])}
        />
      }
    >
      <div className="relative w-full max-w-2xl rounded-[40px] bg-[#7FD8EA]/70 px-2 pb-4 pt-1 shadow-[inset_0_-10px_0_rgb(0_0_0/0.06)]" data-kind={mode} data-target={target}>
        <div className="flex items-end justify-around">
          {[...shown, solved ? target : ("?" as const)].map((v, i) => (
            <LilyPad key={i} value={v} glow={!solved && i === 3 && flow.hintLevel >= 1} active={i === frogAt} onTap={() => typeof v === "number" && sayNumber(v)} testId={`pad-${i}`}>
              {i === frogAt && (
                <motion.div layoutId={`hopper-${q.id}`} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
                  {rocket ? (
                    <motion.div animate={solved ? { y: -600, rotate: -8 } : { y: [0, -4, 0] }} transition={solved ? { delay: 0.8, duration: 1.6, ease: "easeIn" } : { repeat: Infinity, duration: 0.6 }}>
                      <ObjectSprite kind="rocket" size="clamp(52px,14vmin,90px)" />
                    </motion.div>
                  ) : (
                    <motion.div animate={solved ? { y: [0, -50, 0] } : { y: [0, -6, 0] }} transition={solved ? { duration: 0.6 } : { repeat: Infinity, duration: 1.4 }}>
                      <Character kind="frog" mood={solved ? "jump" : "happy"} size="clamp(52px,14vmin,90px)" />
                    </motion.div>
                  )}
                </motion.div>
              )}
            </LilyPad>
          ))}
        </div>
      </div>
    </Stage>
  );
}

export function HopAlong(props: ActivityProps) {
  const mode: HopMode = props.activity.kind === "count-back" ? "count-back" : props.activity.kind === "skip-tens" ? "skip-tens" : "hop-next";
  return <HopGame {...props} mode={mode} />;
}

/* ───────────────────────── Bubble pop in order ───────────────────────── */

const SLOTS = Array.from({ length: 12 }, (_, i) => ({ x: 14 + (i % 4) * 24, y: 20 + Math.floor(i / 4) * 30 }));

export function BubblePop({ q, flow, activity }: ActivityProps) {
  const { n } = useT();
  const nums = useMemo(() => bubbleNumbers(q.a, 5 + Math.min(4, flow.index)), [q.a, flow.index]);
  const spots = useMemo(() => shuffle(Math.random, SLOTS).slice(0, nums.length).map((s) => ({ x: s.x + (Math.random() * 8 - 4), y: s.y + (Math.random() * 8 - 4), d: 2 + Math.random() * 2 })), [nums]);
  const [popped, setPopped] = useState(0);
  const [shake, setShake] = useState<number | null>(null);
  useInstructionFor(voice(flow, activity, ["voice.findNumber", nums[0]]), q.id);
  const next = nums[popped];

  const tap = (v: number) => {
    if (flow.phase !== "play" || popped >= nums.length) return;
    if (v === next) {
      audio.sfx("pop");
      const done = popped + 1;
      setPopped(done);
      if (done === nums.length) void flow.correct(nums);
      else void audio.say([v]);
    } else {
      setShake(v);
      flow.wrong(["voice.findNumber", next]);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2" data-kind="pop-order" data-target={next ?? nums[nums.length - 1]}>
      <div className="relative min-h-[150px] w-full flex-1">
        <AnimatePresence>
          {nums.map((v, i) =>
            i < popped ? null : (
              <motion.button
                key={v}
                type="button"
                data-testid={`bubble-${v}`}
                aria-label={String(v)}
                onClick={() => tap(v)}
                initial={{ scale: 0, opacity: 0 }}
                animate={shake === v ? { x: [0, -10, 10, -6, 6, 0], scale: 1, opacity: 1 } : { scale: 1, opacity: 1, y: [0, -10, 0] }}
                exit={{ scale: 1.8, opacity: 0, transition: { duration: 0.25 } }}
                transition={shake === v ? { duration: 0.4 } : { y: { repeat: Infinity, duration: spots[i].d, ease: "easeInOut" }, scale: { type: "spring", delay: i * 0.05 } }}
                onAnimationComplete={() => shake === v && setShake(null)}
                className={`absolute grid h-[clamp(64px,16vmin,104px)] w-[clamp(64px,16vmin,104px)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white/90 font-display text-[clamp(1.5rem,6.5vmin,2.4rem)] font-bold text-white shadow-[inset_-8px_-10px_0_rgb(255_255_255/0.25),0_6px_14px_rgb(0_0_0/0.12)] [text-shadow:0_2px_0_rgb(0_0_0/0.25)] ${
                  flow.hintLevel >= 1 && v === next ? "ring-8 ring-[var(--color-sun)]" : ""
                }`}
                style={{ left: `${spots[i].x}%`, top: `${spots[i].y}%`, background: `radial-gradient(circle at 30% 30%, #ffffffaa, ${RAINBOW[v % RAINBOW.length]} 55%)` }}
              >
                {n(v)}
              </motion.button>
            ),
          )}
        </AnimatePresence>
      </div>
      <div className="mx-auto flex min-h-[52px] flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/70 px-4 py-1.5 shadow-[var(--shadow-soft)]" aria-live="polite">
        {nums.map((v, i) => (
          <span
            key={v}
            className={`grid h-10 min-w-10 place-items-center rounded-full px-1 font-display text-xl font-bold ${i < popped ? "text-white" : "bg-white/60 text-slate-300"}`}
            style={i < popped ? { background: RAINBOW[v % RAINBOW.length] } : undefined}
          >
            {i < popped ? n(v) : "•"}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Tens and ones ───────────────────────── */

function TenBar({ tapped, onTap, index, size = 1 }: { tapped: boolean; onTap?: () => void; index: number; size?: number }) {
  return (
    <motion.button
      type="button"
      onClick={onTap}
      data-testid={`ten-${index}`}
      whileTap={{ scale: 0.9 }}
      animate={tapped ? { y: [0, -10, 0] } : undefined}
      className={`flex flex-col gap-[2px] rounded-full border-[3px] p-[3px] shadow-[0_4px_0_rgb(0_0_0/0.1)] ${tapped ? "border-[var(--color-sun)] bg-[#FFF6D6]" : "border-white bg-white/80"}`}
      aria-label="10"
    >
      {Array.from({ length: 10 }).map((_, i) => (
        <span key={i} className="block rounded-full" style={{ width: `calc(clamp(12px,3.2vmin,20px) * ${size})`, height: `calc(clamp(9px,2.4vmin,15px) * ${size})`, background: RAINBOW[index % RAINBOW.length] }} />
      ))}
    </motion.button>
  );
}

function OneDot({ tapped, onTap, index }: { tapped: boolean; onTap?: () => void; index: number }) {
  return (
    <motion.button
      type="button"
      onClick={onTap}
      data-testid={`one-${index}`}
      whileTap={{ scale: 0.8 }}
      className={`h-[clamp(24px,6.5vmin,38px)] w-[clamp(24px,6.5vmin,38px)] rounded-full border-[3px] shadow-[0_3px_0_rgb(0_0_0/0.1)] ${tapped ? "border-[var(--color-sun)]" : "border-white"}`}
      style={{ background: "#F0549A" }}
      aria-label="1"
    />
  );
}

export function TensOnes({ q, flow, activity }: ActivityProps) {
  const value = clamp(q.a, 11, 99);
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  const choices = useMemo(() => tensOnesChoices(value), [value]);
  const [tensTapped, setTensTapped] = useState<number[]>([]);
  const [onesTapped, setOnesTapped] = useState<number[]>([]);
  const total = tensTapped.length * 10 + onesTapped.length;
  useInstructionFor(voice(flow, activity, ["voice.tensOnes"]), q.id);

  const tapTen = (i: number) => {
    if (tensTapped.includes(i)) return sayNumber(10);
    const next = [...tensTapped, i];
    setTensTapped(next);
    sayNumber(next.length * 10 + onesTapped.length);
  };
  const tapOne = (i: number) => {
    if (onesTapped.includes(i)) return;
    const next = [...onesTapped, i];
    setOnesTapped(next);
    sayNumber(tensTapped.length * 10 + next.length);
  };

  return (
    <Stage
      answers={<AnswerButtons choices={choices} target={value} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(tensCountWords(value))} onWrong={() => flow.wrong(["voice.countTogether"])} />}
    >
      <div className="flex w-full max-w-2xl flex-col items-center gap-2" data-kind="tens-ones" data-target={value}>
        <div className="flex flex-wrap items-end justify-center gap-[clamp(10px,3vmin,24px)] rounded-[var(--radius-card)] bg-white/60 p-3 shadow-[var(--shadow-soft)]">
          <div className="flex items-end gap-[clamp(4px,1.4vmin,10px)]">
            {Array.from({ length: tens }).map((_, i) => (
              <TenBar key={i} index={i} tapped={tensTapped.includes(i)} onTap={() => tapTen(i)} />
            ))}
          </div>
          {ones > 0 && (
            <div className="grid grid-cols-3 gap-1.5">
              {Array.from({ length: ones }).map((_, i) => (
                <OneDot key={i} index={i} tapped={onesTapped.includes(i)} onTap={() => tapOne(i)} />
              ))}
            </div>
          )}
        </div>
        <div className="flex h-[clamp(48px,12vmin,80px)] items-center gap-3">
          {flow.hintLevel >= 1 && (
            <span className="rounded-full bg-white/80 px-3 py-1 font-display text-lg font-bold text-[var(--color-ink-soft)]">
              {tens} × 10 + {ones}
            </span>
          )}
          {total > 0 && <NumberDisplay value={total} size="lg" color="var(--color-orange)" />}
        </div>
      </div>
    </Stage>
  );
}

/* ───────────────────────── Number train ───────────────────────── */

function Engine() {
  return (
    <svg viewBox="0 0 100 90" className="h-[clamp(56px,15vmin,96px)] w-auto shrink-0" aria-hidden>
      <rect x={30} y={8} width={14} height={22} rx={3} fill="#5B6B8C" />
      <rect x={10} y={28} width={84} height={40} rx={10} fill="#F2453D" />
      <rect x={56} y={12} width={38} height={30} rx={6} fill="#F2453D" />
      <rect x={63} y={18} width={24} height={16} rx={4} fill="#CFF3FF" />
      <circle cx={28} cy={74} r={12} fill="#3A2E4F" />
      <circle cx={76} cy={74} r={12} fill="#3A2E4F" />
      <circle cx={28} cy={74} r={5} fill="#FFC93C" />
      <circle cx={76} cy={74} r={5} fill="#FFC93C" />
    </svg>
  );
}

export function NumberTrain({ q, flow, activity }: ActivityProps) {
  const { n } = useT();
  const { cars, missingIndex } = useMemo(() => trainCars(q.a), [q.a]);
  const target = cars[missingIndex];
  const choices = useMemo(() => nearChoices(target, 1), [target]);
  const [solved, setSolved] = useState(false);
  useInstructionFor(voice(flow, activity, ["voice.trainMissing"]), q.id);

  return (
    <Stage
      answers={
        <AnswerButtons
          choices={choices}
          target={target}
          hintLevel={flow.hintLevel}
          resetKey={q.id}
          onCorrect={() => {
            setSolved(true);
            audio.sfx("whoosh");
            void flow.correct(cars);
          }}
          onWrong={() => flow.wrong(["voice.countTogether", ...cars.slice(0, missingIndex)])}
        />
      }
    >
      <div className="w-full overflow-hidden" data-kind="number-train" data-target={target}>
        <motion.div
          className="mx-auto flex w-max items-end gap-1"
          initial={{ x: "-120%" }}
          animate={solved ? { x: ["0%", "-4%", "140%"] } : { x: "0%" }}
          transition={solved ? { delay: 1, duration: 2, ease: "easeIn" } : { type: "spring", stiffness: 60, damping: 14 }}
        >
          {cars.map((v, i) => {
            const missing = i === missingIndex && !solved;
            return (
              <button key={i} type="button" onClick={() => !missing && sayNumber(v)} className="flex flex-col items-center" aria-label={missing ? "?" : String(v)} data-testid={`car-${i}`}>
                <motion.div
                  animate={missing && flow.hintLevel >= 1 ? { scale: [1, 1.08, 1] } : { y: [0, -2, 0] }}
                  transition={{ repeat: Infinity, duration: missing ? 1 : 0.5 + i * 0.05 }}
                  className={`grid h-[clamp(48px,12.5vmin,80px)] w-[clamp(46px,12vmin,78px)] place-items-center rounded-xl border-[3px] font-display text-[clamp(1.3rem,6vmin,2.2rem)] font-bold ${
                    missing ? "border-dashed border-[var(--color-berry)] bg-white text-[var(--color-berry)]" : "border-white text-white [text-shadow:0_2px_0_rgb(0_0_0/0.25)]"
                  }`}
                  style={missing ? undefined : { background: RAINBOW[(i * 2 + 1) % RAINBOW.length] }}
                >
                  {missing ? "?" : n(v)}
                </motion.div>
                <div className="flex gap-3">
                  <span className="-mt-1 h-3.5 w-3.5 rounded-full bg-[#3A2E4F]" />
                  <span className="-mt-1 h-3.5 w-3.5 rounded-full bg-[#3A2E4F]" />
                </div>
              </button>
            );
          })}
          <Engine />
        </motion.div>
        <div className="mx-auto mt-1 h-2 w-full rounded-full bg-[#8A5A3B]/60" />
      </div>
    </Stage>
  );
}

/* ───────────────────────── Which is bigger? ───────────────────────── */

function MiniTens({ value }: { value: number }) {
  return (
    <div className="flex items-end justify-center gap-[2px]" aria-hidden>
      {Array.from({ length: Math.floor(value / 10) }).map((_, i) => (
        <span key={i} className="block h-8 w-2 rounded-full" style={{ background: RAINBOW[i % RAINBOW.length] }} />
      ))}
      {Array.from({ length: value % 10 }).map((_, i) => (
        <span key={`o${i}`} className="block h-2 w-2 rounded-full bg-[#F0549A]" />
      ))}
    </div>
  );
}

export function BiggerNumber({ q, flow, activity }: ActivityProps) {
  const { n } = useT();
  const { react } = useGame();
  const pair = useMemo(() => {
    const a = clamp(q.a, 1, 100);
    const b = comparePartner(a);
    return Math.random() < 0.5 ? [a, b] : [b, a];
  }, [q.a]);
  const big = Math.max(...pair);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrongs, setWrongs] = useState<number[]>([]);
  useInstructionFor(voice(flow, activity, [pair[0], pair[1], "voice.whichBigger"]), q.id);

  const choose = (v: number) => {
    if (flow.phase !== "play" || picked !== null) return;
    if (v === big) {
      setPicked(v);
      react("jump");
      void flow.correct([big]);
    } else {
      setWrongs((w) => [...w, v]);
      react("think");
      flow.wrong(["voice.tryAgain"]);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center gap-[clamp(16px,6vw,60px)]" data-kind="bigger" data-target={big}>
      {pair.map((v) => (
        <div key={v} className="flex flex-col items-center gap-2">
          <div className="h-[clamp(60px,16vmin,100px)]">
            {picked === v && (
              <motion.div initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}>
                <Character kind="frog" mood="celebrate" size="clamp(60px,16vmin,100px)" />
              </motion.div>
            )}
          </div>
          <motion.button
            type="button"
            data-testid={`answer-${v}`}
            aria-label={String(v)}
            onClick={() => {
              audio.unlock();
              choose(v);
            }}
            whileTap={{ scale: 0.92 }}
            animate={wrongs.includes(v) ? { x: [0, -12, 12, -8, 8, 0], opacity: 0.6 } : picked === v ? { scale: [1, 1.15, 1] } : undefined}
            className={`grid h-[clamp(120px,32vmin,200px)] w-[clamp(120px,32vmin,200px)] place-items-center rounded-[50%] border-[6px] border-[#3FA34D] bg-[#6FCF60] font-display text-[clamp(2.6rem,13vmin,5rem)] font-bold text-white shadow-[0_8px_0_rgb(0_0_0/0.12)] [text-shadow:0_3px_0_rgb(0_0_0/0.25)] ${
              flow.hintLevel >= 2 && v === big ? "ring-8 ring-[var(--color-sun)]" : ""
            }`}
          >
            {n(v)}
          </motion.button>
          <div className="h-10">{flow.hintLevel >= 1 && <MiniTens value={v} />}</div>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── Hundred board ───────────────────────── */

export function HundredBoard({ q, flow, activity }: ActivityProps) {
  const { n } = useT();
  const target = clamp(q.a, 1, 100);
  const [found, setFound] = useState(false);
  const [shake, setShake] = useState<number | null>(null);
  useInstructionFor(voice(flow, activity, ["voice.findNumber", target]), q.id);
  const row = Math.floor((target - 1) / 10);

  const tap = (v: number) => {
    if (flow.phase !== "play" || found) return;
    if (v === target) {
      setFound(true);
      audio.sfx("sparkle");
      void flow.correct([target]);
    } else {
      setShake(v);
      void audio.say([v]);
      flow.wrong(["voice.findNumber", target]);
    }
  };

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-2 short:flex-row short:justify-center" data-kind="hundred-board" data-target={target}>
      <div className="flex shrink-0 items-center gap-2 rounded-full bg-white/80 px-4 py-1 shadow-[var(--shadow-soft)]">
        <ObjectSprite kind="star" size="clamp(28px,7vmin,44px)" />
        <NumberDisplay value={target} size="md" color="var(--color-berry)" />
      </div>
      {/* the board measures the space that is really left (phone, tablet, computer) and stays a square inside it */}
      <div className="grid min-h-0 w-full min-w-0 flex-1 place-items-center self-stretch pb-1" style={{ containerType: "size" }}>
      <div className="grid grid-cols-10 grid-rows-10 gap-[0.6cqmin] rounded-2xl bg-white/70 p-[1.2cqmin] shadow-[var(--shadow-soft)]" style={{ width: "min(100cqw, 100cqh, 640px)", height: "min(100cqw, 100cqh, 640px)" }}>
        {Array.from({ length: 100 }, (_, i) => i + 1).map((v) => {
          const r = Math.floor((v - 1) / 10);
          const isTarget = v === target;
          const lit = (flow.hintLevel >= 1 && r === row) || (flow.hintLevel >= 2 && isTarget);
          return (
            <motion.button
              key={v}
              type="button"
              data-testid={`cell-${v}`}
              aria-label={String(v)}
              onClick={() => tap(v)}
              whileTap={{ scale: 0.85 }}
              animate={found && isTarget ? { scale: [1, 1.6, 1.15], rotate: [0, 15, 0] } : shake === v ? { x: [0, -5, 5, -3, 3, 0] } : undefined}
              onAnimationComplete={() => shake === v && setShake(null)}
              className={`relative grid min-h-0 min-w-0 place-items-center rounded-md font-display text-[clamp(0.6rem,min(3.6cqw,3.6cqh),1.5rem)] font-bold leading-none ${lit ? "ring-2 ring-[var(--color-sun)]" : ""} ${found && isTarget ? "z-10 text-white" : "text-[var(--color-ink)]"}`}
              style={{ background: found && isTarget ? "#FFC93C" : `${RAINBOW[r]}${lit ? "88" : "33"}` }}
            >
              {found && isTarget ? <ObjectSprite kind="star" size="90%" /> : n(v)}
            </motion.button>
          );
        })}
      </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Challenge: a bit of everything ───────────────────────── */

export function PondMix(props: ActivityProps) {
  switch (props.flow.index % 6) {
    case 0:
      return <HopGame {...props} mode="hop-next" />;
    case 1:
      return <NumberTrain {...props} />;
    case 2:
      return <BiggerNumber {...props} />;
    case 3:
      return <HundredBoard {...props} />;
    case 4:
      return <HopGame {...props} mode="count-back" />;
    default:
      return <TensOnes {...props} />;
  }
}
