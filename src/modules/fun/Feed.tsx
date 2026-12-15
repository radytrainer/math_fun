"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Character } from "@/components/characters/Character";
import { DragItem, DropArea, DropZone } from "@/components/games/DragDrop";
import { useGame, useInstructionFor } from "@/components/games/GameContext";
import { FRIENDS, explainParts } from "@/components/games/VisualEquation";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import type { ActivityProps } from "../types";
import { digitScale } from "@/components/games/NumberDisplay";
import { Prompt, introParts } from "./shared";

const COOKIE = ["#FFB74D", "#F48FB1", "#81D4FA"];

/** Feed the Friend: drag the cookie with the right number to the hungry friend (or tap it). */
export function Feed({ q, flow, showSymbol }: ActivityProps) {
  const { n } = useT();
  const { react } = useGame();
  const friend = useMemo(() => FRIENDS[Math.floor(Math.random() * FRIENDS.length)], []);
  const [eaten, setEaten] = useState<number | null>(null);
  const [nope, setNope] = useState(0);
  useInstructionFor(introParts(flow, "voice.feedFriend", q), q.id);

  const give = (v: number) => {
    if (eaten !== null || flow.phase !== "play") return;
    if (v === q.target) {
      setEaten(v);
      audio.sfx("chomp");
      void flow.correct(explainParts(q));
    } else {
      setNope((k) => k + 1);
      react("think");
      flow.wrong(["voice.notThatOne"]);
    }
  };

  return (
    <DropArea className="flex min-h-0 flex-1 flex-col items-center justify-evenly gap-2 short:flex-row" >
      <div className="flex shrink-0 justify-center short:w-[46%]" data-kind="feed" data-target={q.target}>
        <Prompt q={q} showSymbol={showSymbol} hintLevel={flow.hintLevel} />
      </div>
      <div className="flex flex-col items-center gap-2">
        <DropZone id="friend" className="relative grid place-items-center rounded-full bg-white/50 p-2">
          <motion.div key={nope} animate={nope ? { rotate: [0, -8, 8, -5, 5, 0] } : undefined} transition={{ duration: 0.5 }}>
            <Character kind={friend} mood={eaten !== null ? "eat" : "happy"} size="clamp(96px,26vmin,160px)" />
          </motion.div>
        </DropZone>
        <div className="flex items-center gap-[clamp(10px,4vmin,24px)]">
          <AnimatePresence>
            {q.choices.map((v, i) =>
              eaten === v ? null : (
                <DragItem key={`${q.id}-${v}`} testId={`answer-${v}`} label={n(v)} onDrop={(z) => z === "friend" && give(v)} onTap={() => give(v)}>
                  <span
                    className={`grid h-[clamp(68px,18vmin,92px)] w-[clamp(68px,18vmin,92px)] place-items-center rounded-full border-[5px] border-[#8D5A2B]/30 font-display text-[clamp(2rem,9vmin,3rem)] font-bold text-white shadow-[var(--shadow-pop)] [text-shadow:0_2px_0_rgb(0_0_0/0.2)] ${flow.hintLevel >= 2 && v === q.target ? "ring-8 ring-[var(--color-sun)]" : ""}`}
                    style={{ background: COOKIE[i % COOKIE.length] }}
                  >
                    <span style={{ fontSize: `${digitScale(v)}em` }}>{n(v)}</span>
                  </span>
                </DragItem>
              ),
            )}
          </AnimatePresence>
        </div>
      </div>
    </DropArea>
  );
}
