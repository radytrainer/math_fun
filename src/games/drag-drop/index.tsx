"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { GameDef } from "@/types";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { MiniGameShell, countMax, levelFor, rint } from "../shared/MiniGame";
import { CheckButton } from "../shared/CheckButton";

const BLOCK_COLORS = ["#FF6B6B", "#FFC93C", "#4DD0A1", "#7CC8FF", "#9C8CFF", "#F0549A", "#FF9F1C", "#58B947"];

interface Round {
  id: string;
  target: number;
}
const makeRound = (): Round => ({ id: Math.random().toString(36), target: rint(2, Math.min(countMax(levelFor("counting")), 7)) });

/** Block tower: drag blocks onto the base to build a tower exactly N blocks tall. Tap the top block to take it off. */
function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const { t } = useT();
  const supply = round.target + 2;
  const [tower, setTower] = useState<number[]>([]);
  useInstructionFor(["voice.game.dragDrop", round.target], round.id);
  const pile = Array.from({ length: supply }, (_, i) => i).filter((i) => !tower.includes(i));

  const add = (id: number) => {
    if (tower.includes(id)) return;
    const nt = [...tower, id];
    setTower(nt);
    audio.sfx("drop");
    audio.sfx("count", nt.length);
    void audio.say([nt.length]);
  };
  const removeTop = () => {
    if (!tower.length) return;
    setTower(tower.slice(0, -1));
    audio.sfx("whoosh");
  };
  const check = () => {
    if (tower.length === round.target) void flow.correct([round.target]);
    else flow.wrong(tower.length < round.target ? ["voice.almost"] : ["voice.tryAgain"]);
  };

  const blockH = "clamp(28px, 6.5vh, 52px)";
  return (
    <DropArea className="flex min-h-0 flex-1 gap-3">
      <div className="flex w-[38%] flex-col items-center justify-center gap-2">
        <div className="flex flex-col items-center rounded-[var(--radius-card)] bg-white/80 px-4 py-2 shadow-[var(--shadow-pop-sm)]">
          <NumberDisplay value={round.target} size="lg" color="var(--color-orange)" />
          <div className="flex flex-col-reverse gap-0.5" aria-hidden>
            {flow.hintLevel >= 1 && Array.from({ length: round.target }).map((_, i) => <div key={i} className="h-3 w-10 rounded bg-[var(--color-orange)]/40" />)}
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          <AnimatePresence>
            {pile.map((id) => (
              <DragItem key={id} label="block" onDrop={(z) => z === "tower" && add(id)} onTap={() => add(id)} testId="drag-item">
                <div className="h-[clamp(40px,11vmin,58px)] w-[clamp(40px,11vmin,58px)] rounded-xl border-4 border-white/60 shadow-[var(--shadow-pop-sm)]" style={{ background: BLOCK_COLORS[id % BLOCK_COLORS.length] }} />
              </DragItem>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <DropZone id="tower" className="relative flex flex-1 flex-col items-center justify-end rounded-[var(--radius-card)] bg-white/40 pb-2">
        <div className="absolute right-3 top-3">
          <NumberDisplay value={tower.length} size="md" color="var(--color-grape)" />
        </div>
        <div className="flex flex-col-reverse items-center">
          <AnimatePresence>
            {tower.map((id, i) => (
              <motion.button
                key={id}
                type="button"
                aria-label={t("common.back")}
                onClick={i === tower.length - 1 ? removeTop : undefined}
                initial={{ y: -200, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ x: -120, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className="relative w-[clamp(90px,26vmin,150px)] rounded-lg border-4 border-white/60 shadow-[0_3px_0_rgba(0,0,0,0.15)]"
                style={{ height: blockH, background: BLOCK_COLORS[id % BLOCK_COLORS.length] }}
              >
                <span className="font-display text-xl font-bold text-white">{i + 1}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
        <div className="h-4 w-[clamp(120px,34vmin,190px)] rounded-full bg-[#8D6E63]" />
        <div className="mt-3">
          <CheckButton onCheck={check} disabled={tower.length === 0} />
        </div>
      </DropZone>
    </DropArea>
  );
}

export default function BlockTowerGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
