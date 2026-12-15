"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { GameDef } from "@/types";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { FRIENDS } from "@/components/games/VisualEquation";
import { generateQuestion } from "@/engine/question-generator";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { Question } from "@/types";
import { MiniGameShell, levelFor } from "../shared/MiniGame";

const makeRound = (): Question => generateQuestion("division", levelFor("division"), { objects: ["candy"] });

/** Dealing: tap the candy jar – one candy goes to each friend in turn – then say how many each got. */
function Play({ q, flow }: { q: Question; flow: GameFlow }) {
  const { t } = useT();
  const { instruct } = useGame();
  const [dealt, setDealt] = useState(0);
  const [jarShake, setJarShake] = useState(0);
  const left = q.a - dealt;
  const per = (f: number) => Math.floor(dealt / q.b) + (f < dealt % q.b ? 1 : 0);
  const turn = dealt % q.b;
  useInstructionFor(["voice.game.candySharing"], q.id);

  const deal = () => {
    if (left <= 0) return;
    const d = dealt + 1;
    setDealt(d);
    setJarShake((k) => k + 1);
    audio.sfx("pop");
    if (d === q.a) setTimeout(() => instruct(["voice.howManyEach"]), 700);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-evenly gap-2">
      <motion.button
        type="button"
        aria-label={t("object.candy")}
        data-testid="candy-jar"
        onClick={deal}
        disabled={left === 0}
        key={jarShake}
        animate={jarShake ? { rotate: [0, -8, 8, 0] } : undefined}
        whileTap={{ scale: 0.92 }}
        className="relative grid place-items-center"
      >
        <svg viewBox="0 0 120 130" className="h-[clamp(110px,26vh,170px)] w-auto" aria-hidden>
          <rect x={30} y={6} width={60} height={16} rx={6} fill="#F0549A" />
          <path d="M24 28h72c10 0 14 8 14 18v60c0 12-8 20-20 20H30c-12 0-20-8-20-20V46c0-10 4-18 14-18z" fill="#E8F7FF" stroke="#BEE3F8" strokeWidth={4} />
        </svg>
        <div className="absolute inset-x-[18%] bottom-[14%] top-[30%] flex flex-wrap content-end justify-center gap-0.5">
          {Array.from({ length: left }).map((_, i) => (
            <div key={i} style={{ width: 22, height: 22 }}>
              <ObjectSprite kind="candy" size="100%" />
            </div>
          ))}
        </div>
        {left > 0 && (
          <motion.span className="absolute -right-3 top-2 rounded-full bg-[var(--color-berry)] px-3 py-1 font-display text-lg font-bold text-white" animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
            👆
          </motion.span>
        )}
      </motion.button>
      <div className="flex flex-wrap items-end justify-center gap-[clamp(4px,2vmin,14px)]">
        {Array.from({ length: q.b }).map((_, f) => (
          <div key={f} className="flex flex-col items-center">
            <Character kind={FRIENDS[f % FRIENDS.length]} mood={left > 0 && turn === f ? "happy" : left === 0 ? "laugh" : "idle"} size="clamp(54px,15vmin,90px)" />
            <Container kind="plate" className="-mt-3 w-[clamp(74px,21vmin,120px)]">
              <AnimatePresence>
                {Array.from({ length: per(f) }).map((__, i) => (
                  <motion.div key={i} initial={{ y: -160, scale: 0.4 }} animate={{ y: 0, scale: 1 }} transition={{ type: "spring", damping: 14 }} style={{ width: 26, height: 26 }}>
                    <ObjectSprite kind="candy" size="100%" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </Container>
            {left === 0 && flow.hintLevel >= 1 && <NumberDisplay value={per(f)} size="sm" />}
          </div>
        ))}
      </div>
      {left === 0 && (
        <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct([q.a, "voice.sharedBy", q.b, "voice.isEach", q.answer, "voice.each"])} onWrong={() => flow.wrong()} />
      )}
    </div>
  );
}

export default function CandySharingGame({ def }: { def: GameDef }) {
  const [q, setQ] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setQ(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={q.id} q={q} flow={flow} />
    </MiniGameShell>
  );
}
