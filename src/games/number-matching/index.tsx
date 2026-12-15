"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { GameDef, ObjectKind } from "@/types";
import { ObjectGroup } from "@/components/games/ObjectGroup";
import { useInstructionFor } from "@/components/games/GameContext";
import { shuffle } from "@/engine/random";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { MiniGameShell, countMax, levelFor, rint } from "../shared/MiniGame";

const KINDS: ObjectKind[] = ["star", "fish", "balloon", "flower", "ball", "cupcake"];
const COLORS = ["#FF9F1C", "#3FA9F5", "#F0549A"];

interface Round {
  id: string;
  kind: ObjectKind;
  numbers: number[]; // the groups (left), in display order
  cards: number[]; // the numerals (right), shuffled
}

function makeRound(): Round {
  const max = Math.min(countMax(levelFor("counting")), 9);
  const pool = shuffle(Math.random, Array.from({ length: max }, (_, i) => i + 1)).slice(0, 3);
  while (pool.length < 3) pool.push(pool.length + 1);
  return { id: Math.random().toString(36), kind: KINDS[rint(0, KINDS.length - 1)], numbers: pool, cards: shuffle(Math.random, pool) };
}

/** Tap a picture group, then tap its number. Matched pairs light up together. */
function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const { n } = useT();
  const [picked, setPicked] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  useInstructionFor(["voice.game.numberMatch"], round.id);

  const pickGroup = (v: number) => {
    if (matched.includes(v)) return;
    setPicked(v);
    audio.sfx("tap");
  };
  const pickNumber = (v: number) => {
    if (matched.includes(v)) return;
    if (picked === null) {
      void audio.say([v]);
      setShake(-1);
      return;
    }
    if (picked === v) {
      const m = [...matched, v];
      setMatched(m);
      setPicked(null);
      audio.sfx("sparkle");
      void audio.say([v]);
      if (m.length === round.numbers.length) void flow.correct();
    } else {
      setShake(v);
      setTimeout(() => setShake(null), 500);
      flow.wrong();
    }
  };

  const color = (v: number) => COLORS[round.numbers.indexOf(v) % COLORS.length];
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1.4fr_1fr] gap-3">
      <div className="flex flex-col justify-center gap-2">
        {round.numbers.map((v) => (
          <motion.button
            key={v}
            type="button"
            data-testid={`match-group-${v}`}
            onClick={() => pickGroup(v)}
            whileTap={{ scale: 0.96 }}
            animate={picked === v ? { scale: 1.04 } : { scale: 1 }}
            className="min-h-[clamp(70px,18vmin,110px)] rounded-[var(--radius-card)] border-[5px] bg-white/85 p-1 shadow-[var(--shadow-pop-sm)]"
            style={{ borderColor: matched.includes(v) ? color(v) : picked === v ? "var(--color-sun)" : "white", background: matched.includes(v) ? `${color(v)}33` : undefined }}
          >
            <ObjectGroup kind={round.kind} count={v} scale={0.55} showNumbers={flow.hintLevel >= 1} />
          </motion.button>
        ))}
      </div>
      <div className="flex flex-col items-center justify-center gap-2">
        {round.cards.map((v) => (
          <motion.button
            key={v}
            type="button"
            data-testid={`match-number-${v}`}
            onClick={() => pickNumber(v)}
            whileTap={{ scale: 0.9 }}
            animate={shake === v ? { x: [0, -10, 10, -6, 6, 0] } : matched.includes(v) ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : flow.hintLevel >= 2 && picked === v ? { scale: [1, 1.1, 1] } : undefined}
            transition={flow.hintLevel >= 2 && picked === v && !matched.includes(v) ? { repeat: Infinity, duration: 1 } : undefined}
            className="grid aspect-square w-[clamp(70px,22vmin,110px)] place-items-center rounded-[28px] font-display text-[clamp(2.4rem,10vmin,3.6rem)] font-bold text-white shadow-[var(--shadow-pop)]"
            style={{ background: matched.includes(v) ? color(v) : "var(--color-grape)" }}
          >
            {n(v)}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default function NumberMatchGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
