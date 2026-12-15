"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { GameDef, ObjectKind } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { validPairs } from "@/engine/question-generator";
import { buildChoices } from "@/engine/question-generator";
import { shuffle } from "@/engine/random";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { audio } from "@/services/audio";
import { MiniGameShell, levelFor, rint } from "../shared/MiniGame";

const KINDS: ObjectKind[] = ["bird", "fish", "duck", "balloon", "star"];

interface Round {
  id: string;
  kind: ObjectKind;
  total: number;
  gone: number[];
  choices: number[];
}

function makeRound(): Round {
  const pairs = validPairs("subtraction", levelFor("subtraction")).filter(([a, b]) => a - b >= 1);
  const [total, away] = pairs[rint(0, pairs.length - 1)];
  const gone = shuffle(Math.random, Array.from({ length: total }, (_, i) => i)).slice(0, away);
  return { id: Math.random().toString(36), kind: KINDS[rint(0, KINDS.length - 1)], total, gone, choices: buildChoices(away, 8, Math.random, 1) };
}

/** Before / after pictures: spot how many went away. Tap the empty spots to check them. */
function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const [found, setFound] = useState<number[]>([]);
  useInstructionFor(["voice.game.findDifference"], round.id);
  const cols = round.total <= 4 ? round.total : Math.ceil(round.total / 2);

  const panel = (after: boolean) => (
    <div className={`grid flex-1 place-items-center rounded-[var(--radius-card)] border-[5px] p-2 shadow-[var(--shadow-soft)] ${after ? "border-[var(--color-berry)] bg-[#FFF4FA]" : "border-[var(--color-sky)] bg-[#F2FAFF]"}`}>
      <div className="grid gap-[clamp(2px,1.5vmin,10px)]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: round.total }).map((_, i) => {
          const isGone = after && round.gone.includes(i);
          const size = "min(60px, 13vmin)";
          if (!isGone)
            return (
              <div key={i} style={{ width: size, height: size }}>
                <ObjectSprite kind={round.kind} size="100%" />
              </div>
            );
          const revealed = found.includes(i) || flow.hintLevel >= 1;
          return (
            <motion.button
              key={i}
              type="button"
              aria-label="empty spot"
              data-testid="gap-spot"
              onClick={() => {
                if (!found.includes(i)) {
                  setFound((f) => [...f, i]);
                  audio.sfx("count", found.length + 1);
                  void audio.say([found.length + 1]);
                }
              }}
              className={`relative grid place-items-center rounded-2xl ${revealed ? "border-[3px] border-dashed border-[var(--color-berry)]" : ""}`}
              style={{ width: size, height: size }}
              animate={revealed ? { scale: [1, 1.08, 1] } : undefined}
              transition={{ repeat: Infinity, duration: 1.4 }}
            >
              {revealed && <div className="h-3/4 w-3/4 opacity-25 grayscale"><ObjectSprite kind={round.kind} size="100%" /></div>}
              {found.includes(i) && <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[var(--color-berry)] text-sm font-bold text-white">{found.indexOf(i) + 1}</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex min-h-0 flex-1 flex-col gap-2 sm:flex-row">
        {panel(false)}
        <div className="text-center font-display text-3xl text-[var(--color-berry)] sm:self-center" aria-hidden>➜</div>
        {panel(true)}
      </div>
      <AnswerButtons choices={round.choices} target={round.gone.length} hintLevel={flow.hintLevel} resetKey={round.id} onCorrect={() => flow.correct([round.total, "voice.takeAway", round.gone.length, "voice.leaves", round.total - round.gone.length])} onWrong={() => flow.wrong()} />
    </div>
  );
}

export default function FindDifferenceGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
