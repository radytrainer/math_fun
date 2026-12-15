"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { GameDef, ObjectKind, Question } from "@/types";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { BigButton } from "@/components/common/Buttons";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { generateQuestion } from "@/engine/question-generator";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { MiniGameShell, levelFor } from "../shared/MiniGame";

const TOYS: ObjectKind[] = ["ball", "car", "teddy", "block", "drum"];
const makeRound = (): Question => generateQuestion("multiplication", levelFor("multiplication"), { objects: TOYS, containers: ["box"] });

/** Conveyor belt: press the machine to drop toys into the box, send each box on when it has the right number. */
function Play({ q, flow }: { q: Question; flow: GameFlow }) {
  const { t } = useT();
  const { instruct, react } = useGame();
  const [current, setCurrent] = useState(0); // toys in the box under the machine
  const [sent, setSent] = useState(0); // boxes finished
  const [drop, setDrop] = useState(0);
  const [shake, setShake] = useState(0);
  const finished = sent === q.a;
  useInstructionFor(["voice.game.toyFactory", q.b], q.id);

  const press = () => {
    if (finished || current >= q.b + 2) return;
    setCurrent((c) => c + 1);
    setDrop((d) => d + 1);
    audio.sfx("drop");
    audio.sfx("count", current + 1);
  };
  const send = () => {
    if (finished) return;
    if (current !== q.b) {
      setShake((s) => s + 1);
      react("think");
      if (current > q.b) setCurrent(q.b); // extra toys hop back out
      audio.sfx("gentle");
      void audio.say([current < q.b ? "voice.almost" : "voice.tryAgain", "voice.putInEach", q.b]);
      return;
    }
    audio.sfx("whoosh");
    const s = sent + 1;
    setSent(s);
    setCurrent(0);
    if (s === q.a) setTimeout(() => instruct(["voice.howManyAltogether"]), 700);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-evenly gap-2 short:grid short:grid-cols-[auto_auto] short:place-content-center short:place-items-center short:gap-x-10 short:gap-y-3">
      {!finished ? (
        <>
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              aria-label={t(`object.${q.objects.kind}`)}
              data-testid="machine"
              onClick={press}
              whileTap={{ scale: 0.9, y: 6 }}
              className="relative grid h-[clamp(90px,24vmin,130px)] w-[clamp(110px,30vmin,160px)] place-items-center rounded-[26px] bg-gradient-to-b from-[#9FB6FF] to-[#4D7CF5] shadow-[var(--shadow-pop)]"
            >
              <div className="absolute -top-5 grid h-12 w-12 place-items-center rounded-full bg-[var(--color-coral)] shadow-[var(--shadow-pop-sm)]">
                <div className="h-5 w-5 rounded-full bg-white/60" />
              </div>
              <ObjectSprite kind={q.objects.kind} size="clamp(48px,12vmin,68px)" />
              <div className="absolute -bottom-3 h-4 w-12 rounded-b-xl bg-[#37474F]" />
            </motion.button>
            <div className="flex flex-col items-center rounded-[var(--radius-card)] bg-white/80 px-3 py-1">
              <NumberDisplay value={q.b} size="md" color="var(--color-orange)" />
              <svg viewBox="0 0 24 20" width={28} aria-hidden><path d="M2 5h20v14H2z" fill="#F7C873" /><path d="M1 2h22l-1 4H2z" fill="#FFD98A" /></svg>
            </div>
          </div>
          <div className="relative w-full max-w-xl short:w-72">
            <AnimatePresence>
              <motion.div key={drop} className="absolute left-1/2 top-0 z-10 -translate-x-1/2" initial={{ y: -80, opacity: 1 }} animate={{ y: 40, opacity: 0 }} transition={{ duration: 0.45 }}>
                {drop > 0 && <ObjectSprite kind={q.objects.kind} size={36} />}
              </motion.div>
            </AnimatePresence>
            <div className="flex items-end justify-center gap-3">
              <motion.div key={`box-${sent}`} initial={{ x: -200, opacity: 0 }} animate={shake ? { x: [0, -10, 10, -6, 6, 0], opacity: 1 } : { x: 0, opacity: 1 }} transition={{ duration: 0.5 }} className="w-[clamp(120px,34vmin,180px)]" data-testid="factory-box">
                <Container kind="box" highlight={current === q.b} done={false}>
                  {Array.from({ length: current }).map((_, i) => (
                    <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ width: 30, height: 30 }}>
                      <ObjectSprite kind={q.objects.kind} size="100%" />
                    </motion.div>
                  ))}
                </Container>
                <div className="mt-1 flex justify-center gap-1">
                  {Array.from({ length: q.b }).map((_, i) => (
                    <div key={i} className={`h-4 w-4 rounded-full border-2 border-[var(--color-orange)] ${i < current ? "bg-[var(--color-orange)]" : "bg-white"}`} />
                  ))}
                </div>
              </motion.div>
            </div>
            <div className="mt-1 h-5 rounded-full bg-[#5B6B8C]" aria-hidden />
          </div>
          <BigButton color="var(--color-success)" onClick={send} aria-label={t("common.next")} data-testid="send-box" disabled={current === 0} className="short:col-start-2 short:row-start-2">
            <ArrowRight size={40} strokeWidth={3} />
          </BigButton>
        </>
      ) : (
        <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct([q.a, "voice.groupsOf", q.b, "voice.makes", q.answer])} onWrong={() => flow.wrong()} />
      )}
      {/* finished boxes */}
      <div className="flex flex-wrap items-end justify-center gap-2 short:col-start-1 short:row-start-2">
        {Array.from({ length: sent }).map((_, g) => (
          <motion.div key={g} initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-[clamp(74px,20vmin,110px)]">
            <Container kind="box" done>
              {Array.from({ length: q.b }).map((__, i) => (
                <div key={i} className="relative" style={{ width: 22, height: 22 }}>
                  <ObjectSprite kind={q.objects.kind} size="100%" />
                  {finished && flow.hintLevel >= 1 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--color-grape)] text-[10px] font-bold text-white">{g * q.b + i + 1}</span>}
                </div>
              ))}
            </Container>
          </motion.div>
        ))}
        {Array.from({ length: q.a - sent - (finished ? 0 : 1) }).map((_, g) => (
          <div key={`e${g}`} className="h-[clamp(50px,14vmin,80px)] w-[clamp(74px,20vmin,110px)] rounded-2xl border-4 border-dashed border-[#C9A36B]/70" aria-hidden />
        ))}
      </div>
    </div>
  );
}

export default function ToyFactoryGame({ def }: { def: GameDef }) {
  const [q, setQ] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setQ(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={q.id} q={q} flow={flow} />
    </MiniGameShell>
  );
}
