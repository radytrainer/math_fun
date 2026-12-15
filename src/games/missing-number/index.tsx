"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { GameDef } from "@/types";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { buildChoices } from "@/engine/question-generator";
import { shuffle } from "@/engine/random";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { MiniGameShell, countMax, levelFor, rint } from "../shared/MiniGame";

const CAR_COLORS = ["#FF6B6B", "#FFC93C", "#4DD0A1", "#7CC8FF", "#9C8CFF"];

interface Round {
  id: string;
  seq: number[];
  gap: number;
  choices: number[];
}

function makeRound(): Round {
  const max = countMax(levelFor("counting"));
  const len = max <= 3 ? 3 : 4;
  const start = rint(1, Math.max(1, max - len + 1));
  const seq = Array.from({ length: len }, (_, i) => start + i);
  const gap = rint(1, len - 1); // never hide the first car
  return { id: Math.random().toString(36), seq, gap, choices: shuffle(Math.random, buildChoices(seq[gap], max + 2, Math.random, 1)) };
}

function Car({ value, color, children }: { value?: number; color: string; children?: React.ReactNode }) {
  return (
    <div className="relative flex flex-col items-center">
      <div className="grid h-[clamp(64px,18vmin,100px)] w-[clamp(64px,18vmin,100px)] place-items-center rounded-t-[22px] rounded-b-lg shadow-[var(--shadow-pop-sm)]" style={{ background: color }}>
        {children ?? (value !== undefined && <NumberDisplay value={value} size="md" color="white" />)}
      </div>
      <div className="-mt-2 flex gap-3">
        <div className="h-6 w-6 rounded-full border-4 border-[#37474F] bg-[#CFD8DC]" />
        <div className="h-6 w-6 rounded-full border-4 border-[#37474F] bg-[#CFD8DC]" />
      </div>
    </div>
  );
}

/** Number train: find the missing car number (count up 1, 2, _, 4). Drag or tap a balloon number. */
function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const { n } = useT();
  const [filled, setFilled] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [wrong, setWrong] = useState<number[]>([]);
  useInstructionFor(["voice.game.missingNumber"], round.id);
  const target = round.seq[round.gap];

  const choose = (v: number) => {
    if (filled !== null) return;
    if (v === target) {
      setFilled(v);
      setLeaving(true);
      void flow.correct(round.seq);
    } else {
      setWrong((w) => [...w, v]);
      flow.wrong();
    }
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col justify-evenly gap-3">
      <div className="flex justify-center gap-3">
        {round.choices.map((v, i) => (
          <motion.div key={v} animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }} className="flex flex-col items-center">
            {filled !== v && (
              <DragItem label={n(v)} onDrop={(z) => z === "gap" && choose(v)} onTap={() => choose(v)} testId={`balloon-${v}`} disabled={wrong.includes(v)}>
                <div className={`grid h-[clamp(70px,20vmin,100px)] w-[clamp(60px,17vmin,86px)] place-items-center rounded-[50%] font-display text-[clamp(2rem,9vmin,3rem)] font-bold text-white shadow-[var(--shadow-pop-sm)]`} style={{ background: CAR_COLORS[(i + 2) % CAR_COLORS.length] }}>
                  {n(v)}
                </div>
              </DragItem>
            )}
            <div className="h-8 w-0.5 bg-[#9E9E9E]" />
          </motion.div>
        ))}
      </div>
      <motion.div
        className="flex items-end justify-center gap-1 overflow-visible"
        animate={leaving ? { x: ["0%", "-4%", "130%"] } : { x: ["-120%", "0%"] }}
        transition={leaving ? { duration: 2.2, delay: 0.8, ease: "easeIn" } : { duration: 1.2, ease: "easeOut" }}
      >
        <svg viewBox="0 0 100 90" className="h-[clamp(80px,22vmin,120px)] w-auto shrink-0" aria-hidden>
          <rect x={10} y={30} width={70} height={46} rx={10} fill="#3FA9F5" />
          <rect x={50} y={10} width={34} height={36} rx={6} fill="#1E88E5" />
          <rect x={56} y={16} width={22} height={16} rx={4} fill="#E3F2FD" />
          <rect x={16} y={14} width={14} height={20} fill="#37474F" />
          <circle cx={28} cy={80} r={10} fill="#37474F" /><circle cx={64} cy={80} r={10} fill="#37474F" />
          <path d="M80 70l16 10H80z" fill="#FFC93C" />
        </svg>
        {round.seq.map((v, i) =>
          i === round.gap ? (
            <DropZone key={i} id="gap">
              <Car color={filled !== null ? CAR_COLORS[i % CAR_COLORS.length] : "#ffffffcc"}>
                {filled !== null ? <NumberDisplay value={filled} size="md" color="white" /> : <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="font-display text-4xl font-bold text-[var(--color-grape)]">?</motion.span>}
              </Car>
            </DropZone>
          ) : (
            <Car key={i} value={v} color={CAR_COLORS[i % CAR_COLORS.length]} />
          ),
        )}
      </motion.div>
      <div className="h-3 rounded-full bg-[#8D6E63]" aria-hidden />
      {flow.hintLevel >= 1 && (
        <div className="flex justify-center gap-2">
          {round.seq.map((v, i) => (
            <span key={i} className={`grid h-10 w-10 place-items-center rounded-full font-display text-xl font-bold ${i === round.gap ? "bg-[var(--color-berry)] text-white" : "bg-white"}`}>
              {i === round.gap && flow.hintLevel < 2 ? "?" : n(v)}
            </span>
          ))}
        </div>
      )}
    </DropArea>
  );
}

export default function MissingNumberGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
