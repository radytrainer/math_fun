"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { BigButton } from "@/components/common/Buttons";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { ObjectGroup } from "@/components/games/ObjectGroup";
import { GroupCard, Op, explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { Stage } from "../shared/Stage";

/** 1 + ? = 3 — tap or drag fruits into the empty box until both sides match, then press ✓. */
export function MissingFill({ q, flow }: ActivityProps) {
  const { t } = useT();
  const trayCount = Math.min(q.b + 2, 10);
  const [box, setBox] = useState(0);
  const kind = q.objects.kind;
  const hint = flow.hintLevel;
  useInstructionFor(["voice.fillTheBox"], q.id);

  const add = () => {
    if (box >= trayCount) return;
    const nb = box + 1;
    setBox(nb);
    audio.sfx("pop");
    void audio.say([nb]);
  };
  const remove = () => {
    if (box <= 0) return;
    setBox(box - 1);
    audio.sfx("whoosh");
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col">
      <Stage
        answers={
          <BigButton color="var(--color-success)" size="lg" aria-label={t("common.check")} data-testid="check" onClick={() => (box === q.b ? flow.correct(explainParts(q)) : flow.wrong(box < q.b ? ["voice.almost"] : ["voice.tryAgain"]))}>
            <Check size={44} strokeWidth={4} />
          </BigButton>
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <GroupCard label={<NumberDisplay value={q.a} size="md" />}>
            <ObjectGroup kind={kind} count={q.a} showNumbers={hint >= 1} scale={0.8} />
          </GroupCard>
          <Op>+</Op>
          <DropZone id="box">
            <div className="flex flex-col items-center gap-1">
              <div className="flex min-h-[clamp(80px,22vmin,120px)] min-w-[clamp(90px,26vmin,150px)] flex-wrap items-center justify-center gap-1 rounded-[24px] border-4 border-dashed border-[var(--color-grape)] bg-white/80 p-2" data-testid="fill-box">
                <AnimatePresence>
                  {Array.from({ length: box }).map((_, i) => (
                    <motion.button key={i} type="button" aria-label={t(`object.${kind}`)} onClick={remove} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ width: 40, height: 40 }}>
                      <ObjectSprite kind={kind} size="100%" />
                    </motion.button>
                  ))}
                </AnimatePresence>
                {hint >= 2 && Array.from({ length: Math.max(0, q.b - box) }).map((_, i) => <div key={`h${i}`} className="h-9 w-9 rounded-full border-[3px] border-dashed border-[var(--color-berry)]" />)}
              </div>
              <NumberDisplay value={box > 0 ? box : "?"} size="md" />
            </div>
          </DropZone>
          <Op color="var(--color-grape)">=</Op>
          <GroupCard label={<NumberDisplay value={q.answer} size="md" />}>
            <ObjectGroup kind={kind} count={q.answer} showNumbers={hint >= 1} scale={0.8} />
          </GroupCard>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-card)] bg-white/50 p-2">
          <AnimatePresence>
            {Array.from({ length: trayCount - box }).map((_, i) => (
              <DragItem key={`t${trayCount - box - i}`} label={t(`object.${kind}`)} onDrop={(z) => z === "box" && add()} onTap={add} testId="drag-item">
                <div style={{ width: "min(52px,12vmin)", height: "min(52px,12vmin)" }}>
                  <ObjectSprite kind={kind} size="100%" />
                </div>
              </DragItem>
            ))}
          </AnimatePresence>
        </div>
      </Stage>
    </DropArea>
  );
}
