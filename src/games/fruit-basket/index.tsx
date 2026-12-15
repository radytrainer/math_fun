"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { GameDef, ObjectKind } from "@/types";
import { Container } from "@/components/art/Container";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { buildChoices } from "@/engine/question-generator";
import { shuffle } from "@/engine/random";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { MiniGameShell, countMax, levelFor, rint } from "../shared/MiniGame";

const PAIRS: Array<[ObjectKind, ObjectKind]> = [
  ["apple", "banana"],
  ["orange", "strawberry"],
  ["apple", "orange"],
  ["banana", "strawberry"],
  ["carrot", "apple"],
];

interface Round {
  id: string;
  kinds: [ObjectKind, ObjectKind];
  items: Array<{ id: number; kind: ObjectKind }>;
  ask: 0 | 1;
  counts: [number, number];
  choices: number[];
}

function makeRound(): Round {
  const max = Math.min(countMax(levelFor("counting")), 6);
  const kinds = PAIRS[rint(0, PAIRS.length - 1)];
  const counts: [number, number] = [rint(1, max), rint(1, Math.max(1, max - 1))];
  const items = shuffle(Math.random, [
    ...Array.from({ length: counts[0] }, () => kinds[0]),
    ...Array.from({ length: counts[1] }, () => kinds[1]),
  ]).map((kind, id) => ({ id, kind }));
  const ask = rint(0, 1) as 0 | 1;
  return { id: Math.random().toString(36), kinds, items, ask, counts, choices: buildChoices(counts[ask], 10, Math.random, 1) };
}

/** Sort mixed fruit into the right baskets, then count one basket. */
function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const { t } = useT();
  const { instruct, react } = useGame();
  const [left, setLeft] = useState(round.items);
  const [baskets, setBaskets] = useState<[number, number]>([0, 0]);
  const [shake, setShake] = useState<number | null>(null);
  const sorted = left.length === 0;
  useInstructionFor(["voice.dragToBasket"], round.id);

  const drop = (id: number, basket: number) => {
    const item = left.find((x) => x.id === id);
    if (!item) return;
    if (item.kind !== round.kinds[basket]) {
      setShake(basket);
      setTimeout(() => setShake(null), 500);
      audio.sfx("gentle");
      react("think");
      return;
    }
    const nb: [number, number] = [...baskets] as [number, number];
    nb[basket] += 1;
    setBaskets(nb);
    setLeft((l) => l.filter((x) => x !== item));
    audio.sfx("count", nb[basket]);
    if (left.length === 1) setTimeout(() => instruct(["voice.howMany"]), 600);
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex min-h-[90px] flex-wrap items-center justify-center gap-1.5 rounded-[var(--radius-card)] bg-white/60 p-2">
        <AnimatePresence>
          {left.map((it) => (
            <DragItem
              key={it.id}
              label={t(`object.${it.kind}`)}
              onDrop={(z) => drop(it.id, z === "b0" ? 0 : 1)}
              onTap={() => drop(it.id, it.kind === round.kinds[0] ? 0 : 1)}
              testId="drag-item"
            >
              <motion.div initial={{ y: -120 }} animate={{ y: 0 }} transition={{ type: "spring", damping: 12, delay: it.id * 0.08 }} style={{ width: "min(56px,13vmin)", height: "min(56px,13vmin)" }}>
                <ObjectSprite kind={it.kind} size="100%" />
              </motion.div>
            </DragItem>
          ))}
        </AnimatePresence>
      </div>
      <div className="flex flex-1 items-center justify-center gap-4">
        {([0, 1] as const).map((b) => (
          <DropZone key={b} id={`b${b}`} className="flex w-[clamp(130px,40vmin,220px)] flex-col items-center">
            <motion.div animate={shake === b ? { x: [0, -10, 10, -5, 5, 0] } : sorted && round.ask === b ? { scale: [1, 1.06, 1] } : undefined} transition={sorted && round.ask === b ? { repeat: Infinity, duration: 1.2 } : undefined} className="w-full">
              <div className="mx-auto -mb-2 grid h-14 w-14 place-items-center rounded-full bg-white shadow">
                <ObjectSprite kind={round.kinds[b]} size={40} />
              </div>
              <Container kind="basket" highlight={sorted && round.ask === b} done={sorted && round.ask !== b}>
                {Array.from({ length: baskets[b] }).map((_, i) => (
                  <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative" style={{ width: 32, height: 32 }}>
                    <ObjectSprite kind={round.kinds[b]} size="100%" />
                    {flow.hintLevel >= 1 && sorted && round.ask === b && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[var(--color-grape)] text-xs font-bold text-white">{i + 1}</span>}
                  </motion.div>
                ))}
              </Container>
            </motion.div>
          </DropZone>
        ))}
      </div>
      {sorted && (
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2 rounded-full bg-white/80 px-4">
            <ObjectSprite kind={round.kinds[round.ask]} size={40} />
            <NumberDisplay value="?" size="md" />
          </div>
          <AnswerButtons
            choices={round.choices}
            target={round.counts[round.ask]}
            hintLevel={flow.hintLevel}
            resetKey={round.id}
            onCorrect={() => flow.correct([round.counts[round.ask]])}
            onWrong={() => flow.wrong()}
          />
        </div>
      )}
    </DropArea>
  );
}

export default function FruitBasketGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
