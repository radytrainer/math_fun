"use client";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { CharacterKind, GameDef } from "@/types";
import { Character } from "@/components/characters/Character";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { buildChoices } from "@/engine/question-generator";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { MiniGameShell, countMax, levelFor, rint } from "../shared/MiniGame";

const ANIMALS: CharacterKind[] = ["duckling", "cat", "puppy", "frog", "pig", "rabbit", "chick"];

interface Round {
  id: string;
  kind: CharacterKind;
  count: number;
  spots: Array<{ x: number; y: number; from: number }>;
  choices: number[];
}

function makeRound(): Round {
  const max = Math.min(countMax(levelFor("counting")), 8);
  const count = rint(Math.min(2, max), max);
  // spread animals on a loose grid so they never overlap
  const cols = count <= 4 ? count : Math.ceil(count / 2);
  const rows = count <= 4 ? 1 : 2;
  const spots = Array.from({ length: count }, (_, i) => ({
    x: ((i % cols) + 0.5) / cols * 100 + rint(-4, 4),
    y: (Math.floor(i / cols) + 0.5) / rows * 100 + rint(-6, 6),
    from: i % 2 ? 120 : -120,
  }));
  return { id: Math.random().toString(36), kind: ANIMALS[rint(0, ANIMALS.length - 1)], count, spots, choices: buildChoices(count, 10, Math.random, 1) };
}

function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const { t } = useT();
  const [counted, setCounted] = useState<Map<number, number>>(new Map());
  useInstructionFor(["voice.game.countAnimals", "voice.howMany"], round.id);
  const tap = (i: number) => {
    if (counted.has(i)) return void audio.say([counted.get(i)!]);
    const n = counted.size + 1;
    setCounted(new Map(counted).set(i, n));
    audio.sfx("count", n);
    void audio.say([n]);
  };
  const size = useMemo(() => (round.count <= 4 ? "clamp(70px,20vmin,130px)" : "clamp(56px,15vmin,100px)"), [round.count]);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="relative min-h-0 flex-1 rounded-[var(--radius-card)] bg-gradient-to-b from-[#DFF7FF]/70 to-[#B8EBA0]/80 shadow-[var(--shadow-soft)]">
        {round.spots.map((s, i) => (
          <motion.button
            key={i}
            type="button"
            aria-label={t(`animal.${round.kind}`)}
            data-testid="animal"
            onClick={() => tap(i)}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            initial={{ x: s.from * 3, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.35, duration: 0.9, type: "spring", damping: 16 }}
          >
            <Character kind={round.kind} size={size} mood={counted.has(i) ? "happy" : "walk"} />
            {counted.has(i) && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 right-0 grid h-9 w-9 place-items-center rounded-full bg-[var(--color-grape)] font-display text-xl font-bold text-white shadow">
                {counted.get(i)}
              </motion.span>
            )}
            {!counted.has(i) && flow.hintLevel >= 1 && (
              <span className="absolute -top-2 right-0 grid h-9 w-9 place-items-center rounded-full border-2 border-dashed border-[var(--color-grape)] bg-white/80 font-display text-xl font-bold text-[var(--color-grape)]">{i + 1}</span>
            )}
          </motion.button>
        ))}
        {counted.size > 0 && (
          <div className="absolute bottom-2 right-3">
            <NumberDisplay value={counted.size} size="lg" color="var(--color-orange)" />
          </div>
        )}
      </div>
      <AnswerButtons choices={round.choices} target={round.count} hintLevel={flow.hintLevel} resetKey={round.id} onCorrect={() => flow.correct([round.count])} onWrong={() => flow.wrong()} />
    </div>
  );
}

export default function CountAnimalsGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
