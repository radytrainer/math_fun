"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { GameDef } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { validPairs } from "@/engine/question-generator";
import { useGameFlow, type GameFlow } from "@/hooks/useGameFlow";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { MiniGameShell, levelFor, rint } from "../shared/MiniGame";
import { CheckButton } from "../shared/CheckButton";

interface Round {
  id: string;
  ate: number; // already eaten before
  more: number; // how many more the child gives
}
function makeRound(): Round {
  const pairs = validPairs("addition", levelFor("addition"));
  const [a, b] = pairs[rint(0, pairs.length - 1)];
  return { id: Math.random().toString(36), ate: a, more: b };
}

/** Rabbit already ate some carrots and wants more. Feed it the right number (drag to its mouth), then press ✓. */
function Play({ round, flow }: { round: Round; flow: GameFlow }) {
  const { t } = useT();
  const { react } = useGame();
  const [eaten, setEaten] = useState(0);
  const [mood, setMood] = useState<"idle" | "eat" | "laugh">("idle");
  const supply = round.more + 3;
  const total = round.ate + round.more;
  useInstructionFor(["voice.game.feedRabbit", round.more], round.id);

  const feed = () => {
    if (eaten >= supply) return;
    setEaten((e) => e + 1);
    setMood("eat");
    react("happy", 600);
    audio.sfx("chomp");
    void audio.say([eaten + 1]);
    setTimeout(() => setMood("idle"), 700);
  };
  const check = () => {
    if (eaten === round.more) {
      setMood("laugh");
      void flow.correct([round.ate, "voice.and", round.more, "voice.makes", total]);
    } else if (eaten < round.more) flow.wrong(["voice.almost"]);
    else {
      setEaten(0); // the rabbit politely gives the extra carrots back
      flow.wrong(["voice.notHungry", "voice.tryAgain"]);
    }
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col items-center justify-evenly gap-2">
      <div className="flex items-end gap-3">
        <div className="flex flex-col items-center rounded-[var(--radius-card)] bg-white/80 p-2 shadow-[var(--shadow-soft)]">
          <NumberDisplay value={round.more} size="lg" color="var(--color-orange)" />
          <ObjectSprite kind="carrot" size={40} />
        </div>
        <DropZone id="mouth" className="relative">
          <Character kind="rabbit" mood={mood} size="clamp(130px,36vmin,200px)" />
        </DropZone>
        <div className="flex max-w-[30vmin] flex-col items-center gap-1 rounded-[var(--radius-card)] bg-white/70 p-2">
          <div className="flex flex-wrap justify-center gap-0.5">
            {Array.from({ length: round.ate }).map((_, i) => (
              <div key={i} className="opacity-50" style={{ width: 22, height: 22 }}>
                <ObjectSprite kind="carrot" size="100%" />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-0.5" data-testid="eaten">
            {Array.from({ length: eaten }).map((_, i) => (
              <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ width: 26, height: 26 }}>
                <ObjectSprite kind="carrot" size="100%" />
              </motion.div>
            ))}
          </div>
          {flow.hintLevel >= 1 && <NumberDisplay value={eaten} size="sm" />}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-card)] bg-white/50 p-2">
        <AnimatePresence>
          {Array.from({ length: supply - eaten }).map((_, i) => (
            <DragItem key={`c${supply - eaten - i}`} label={t("object.carrot")} onDrop={(z) => z === "mouth" && feed()} onTap={feed} testId="drag-item">
              <div style={{ width: "min(56px,13vmin)", height: "min(56px,13vmin)" }}>
                <ObjectSprite kind="carrot" size="100%" />
              </div>
            </DragItem>
          ))}
        </AnimatePresence>
      </div>
      <CheckButton onCheck={check} disabled={eaten === 0} />
    </DropArea>
  );
}

export default function FeedRabbitGame({ def }: { def: GameDef }) {
  const [round, setRound] = useState(makeRound);
  const flow = useGameFlow({ progressKey: `games/${def.id}`, op: def.operation, rounds: def.rounds, onAdvance: () => setRound(makeRound()) });
  return (
    <MiniGameShell def={def} flow={flow}>
      <Play key={round.id} round={round} flow={flow} />
    </MiniGameShell>
  );
}
