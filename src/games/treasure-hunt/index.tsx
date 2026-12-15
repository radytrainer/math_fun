"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { GameDef, Operation, Question } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { TreasureChest } from "@/components/art/TreasureChest";
import { Character } from "@/components/characters/Character";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { VisualEquation, explainParts } from "@/components/games/VisualEquation";
import { generateQuestion } from "@/engine/question-generator";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useSettings } from "@/store/settings";
import { audio } from "@/services/audio";
import { MiniGameShell, levelFor } from "../shared/MiniGame";

const STOPS = [
  { x: 8, y: 78 },
  { x: 30, y: 60 },
  { x: 54, y: 74 },
  { x: 74, y: 52 },
  { x: 58, y: 28 },
  { x: 84, y: 16 },
];

function makeQuestion(index: number): Question {
  const enabled = useSettings.getState().modules;
  const ops = (["counting", "addition", "subtraction"] as Operation[]).filter((o) => enabled[o]);
  const op = ops.length ? ops[index % ops.length] : "counting";
  return generateQuestion(op, Math.min(levelFor(op), 3) as 1 | 2 | 3, { objects: ["coin", "star", "gift", "fish"] });
}

/** Five clues along a treasure map – each right answer moves Monkey one step closer to the chest. */
function Board({ step, opening }: { step: number; opening: boolean }) {
  const pos = STOPS[Math.min(step, STOPS.length - 1)];
  return (
    <div className="relative h-[clamp(120px,24vh,200px)] w-full short:h-[84px] overflow-hidden rounded-[var(--radius-card)] border-4 border-[#E7C9A0] bg-[#FFF1D6] shadow-[var(--shadow-soft)]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d={`M${STOPS.map((s) => `${s.x} ${s.y}`).join(" L")}`} stroke="#C98140" strokeWidth={1.6} strokeDasharray="3 3" fill="none" />
        <path d="M0 95c20-8 40-2 60-6s30-8 40-4v15H0z" fill="#9FD8F2" opacity={0.6} />
        <circle cx={20} cy={20} r={8} fill="#B6E388" /><circle cx={40} cy={30} r={5} fill="#B6E388" />
      </svg>
      {STOPS.slice(0, -1).map((s, i) => (
        <div key={i} className={`absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${i < step ? "bg-[var(--color-success)]" : "bg-[#E7C9A0]"}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} />
      ))}
      <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${STOPS[5].x}%`, top: `${STOPS[5].y + 10}%` }}>
        <TreasureChest size={64} open={opening} />
      </div>
      <motion.div className="absolute -translate-x-1/2 -translate-y-[85%]" animate={{ left: `${pos.x}%`, top: `${pos.y}%` }} transition={{ duration: 0.9, type: "spring", damping: 14 }}>
        <Character kind="monkey" size={56} mood={opening ? "celebrate" : "walk"} />
      </motion.div>
      {opening && (
        <motion.div className="absolute" style={{ left: `${STOPS[5].x - 8}%`, top: "0%" }} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <ObjectSprite kind="coin" size={36} />
        </motion.div>
      )}
    </div>
  );
}

function Clue({ q, flow, onRight }: { q: Question; flow: GameFlow; onRight: () => void }) {
  useInstructionFor(flow.index === 0 ? ["voice.game.treasureHunt", q.instructionKey] : [q.instructionKey], q.id);
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 short:flex-row short:gap-8">
      <VisualEquation q={q} showSymbol hintLevel={flow.hintLevel} />
      <AnswerButtons
        choices={q.choices}
        target={q.target}
        hintLevel={flow.hintLevel}
        resetKey={q.id}
        onCorrect={() => {
          onRight();
          void flow.correct(explainParts(q));
        }}
        onWrong={() => flow.wrong()}
      />
    </div>
  );
}

export default function TreasureHuntGame({ def }: { def: GameDef }) {
  const [q, setQ] = useState(() => makeQuestion(0));
  const [step, setStep] = useState(0);
  const flow = useGameFlow({
    progressKey: `games/${def.id}`,
    op: def.operation,
    rounds: def.rounds,
    onAdvance: (i) => {
      if (i === 0) setStep(0);
      setQ(makeQuestion(i));
    },
  });
  const opening = step >= def.rounds;
  return (
    <MiniGameShell def={def} flow={flow}>
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <Board step={step} opening={opening} />
        <Clue
          key={q.id}
          q={q}
          flow={flow}
          onRight={() => {
            const s = step + 1;
            setStep(s);
            if (s >= def.rounds) setTimeout(() => audio.sfx("chest"), 500);
          }}
        />
      </div>
    </MiniGameShell>
  );
}
