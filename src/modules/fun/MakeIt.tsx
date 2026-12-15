"use client";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { useInstructionFor } from "@/components/games/GameContext";
import { NumberDisplay } from "@/components/games/NumberDisplay";
import { ObjectGroup } from "@/components/games/ObjectGroup";
import { explainParts } from "@/components/games/VisualEquation";
import { CheckButton } from "@/games/shared/CheckButton";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { SplitStage, TargetPrompt, introParts } from "./shared";

const MAX = 12;

/** Make It!: instead of choosing a number, the child builds the answer – tap to add objects, tap one to take it back, then press the tick. */
export function MakeIt({ q, flow, showSymbol }: ActivityProps) {
  const { t } = useT();
  const [count, setCount] = useState(0);
  const counting = q.operation === "counting";
  useInstructionFor(counting ? introParts(flow, "voice.makeIt", q, ["voice.makeThisMany", q.a]) : introParts(flow, "voice.makeIt", q), q.id);

  const add = () => {
    if (count >= MAX || flow.phase !== "play") return;
    const next = count + 1;
    setCount(next);
    audio.sfx("count", next);
    void audio.say([next]);
  };
  const remove = () => {
    if (flow.phase !== "play") return;
    setCount((c) => Math.max(0, c - 1));
    audio.sfx("pop");
  };
  const check = () => {
    if (count === q.target) void flow.correct(explainParts(q));
    else flow.wrong(count < q.target ? ["voice.needMore"] : ["voice.tooMany"]);
  };

  return (
    <SplitStage kind="make-it" target={q.target} prompt={<TargetPrompt q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />}>
      <div className="flex w-full flex-col items-center justify-center gap-2 short:flex-row short:gap-4" data-count={count}>
        <div className="flex min-h-[clamp(96px,26vmin,170px)] w-full max-w-md flex-col items-center justify-center rounded-[var(--radius-card)] border-4 border-dashed border-[var(--color-grape)]/40 bg-white/75 p-2 short:min-h-[150px]">
          {count === 0 ? (
            <span className="text-lg font-semibold text-[var(--color-ink-soft)]">{t("common.tapToAdd")}</span>
          ) : (
            <ObjectGroup kind={q.objects.kind} count={count} onTapItem={remove} scale={0.8} showNumbers={flow.hintLevel >= 1} />
          )}
        </div>
        <div className="flex items-center gap-4 short:flex-col short:gap-2">
          <motion.button
            type="button"
            data-testid="build-add"
            aria-label={t("common.add")}
            onClick={add}
            whileTap={{ scale: 0.88 }}
            className="relative grid h-[clamp(76px,20vmin,96px)] w-[clamp(76px,20vmin,96px)] place-items-center rounded-[28px] bg-white shadow-[var(--shadow-pop)]"
          >
            <ObjectSprite kind={q.objects.kind} size="70%" />
            <span className="absolute -right-2 -top-2 grid h-9 w-9 place-items-center rounded-full bg-[var(--color-success)] text-white shadow">
              <Plus size={24} strokeWidth={4} />
            </span>
          </motion.button>
          <div className="w-14 text-center">{count > 0 && <NumberDisplay value={count} size="md" color="var(--color-orange)" />}</div>
          <CheckButton onCheck={check} disabled={count === 0} />
        </div>
      </div>
    </SplitStage>
  );
}
