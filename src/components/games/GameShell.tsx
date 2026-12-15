"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { CharacterKind, Mood, WorldId } from "@/types";
import { Character } from "@/components/characters/Character";
import { WorldBackground } from "@/components/art/WorldBackground";
import { IconButton } from "@/components/common/Buttons";
import { SpeechBubble } from "@/components/common/SpeechBubble";
import { Confetti } from "@/components/animations/Confetti";
import { MuteButton } from "@/components/navigation/TopBar";
import { useT } from "@/hooks/useT";
import { audio, type VoicePart } from "@/services/audio";
import { useProgress } from "@/store/progress";
import type { GameFlow } from "@/hooks/useGameFlow";
import { GameContext, type GameCtx } from "./GameContext";
import { ProgressStars } from "./ProgressStars";
import { RewardScreen } from "@/components/rewards/RewardScreen";

/** Replay-voice button (VoiceInstruction). */
export function VoiceInstruction({ onReplay }: { onReplay: () => void }) {
  const { t } = useT();
  return (
    <IconButton label={t("common.replay")} onClick={onReplay} data-testid="replay">
      <svg viewBox="0 0 24 24" width={32} aria-hidden>
        <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#7C6CF2" />
        <path d="M10 7.5v6l5-3z" fill="#fff" />
      </svg>
    </IconButton>
  );
}

export function GameShell({
  scene,
  gradient,
  back,
  character,
  flow,
  exitHref,
  nextHref,
  children,
  hint = true,
}: {
  scene: WorldId | "games";
  gradient: [string, string];
  back: string;
  character: CharacterKind;
  flow: GameFlow;
  exitHref: string;
  /** Where the "next game" button on the reward screen goes; hidden when absent. */
  nextHref?: string | null;
  children: ReactNode;
  hint?: boolean;
}) {
  const { t, n } = useT();
  const router = useRouter();
  const outfit = useProgress((s) => s.equipped);
  const [parts, setParts] = useState<VoicePart[]>([]);
  const [tempMood, setTempMood] = useState<Mood | null>(null);
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const partsRef = useRef<VoicePart[]>([]);

  const react = useCallback((mood: Mood, ms = 1400) => {
    clearTimeout(moodTimer.current);
    setTempMood(mood);
    moodTimer.current = setTimeout(() => setTempMood(null), ms);
  }, []);

  const instruct = useCallback((p: VoicePart[], speak = true) => {
    partsRef.current = p;
    setParts(p);
    if (speak) setTimeout(() => partsRef.current === p && void audio.say(p), 300);
  }, []);

  const ctx = useMemo<GameCtx>(() => ({ instruct, react }), [instruct, react]);

  useEffect(() => {
    if (flow.wrongKey) react("think", 1600);
  }, [flow.wrongKey, react]);
  useEffect(() => () => {
    clearTimeout(moodTimer.current);
    audio.stopVoice();
  }, []);

  const caption = parts
    .map((p) => (typeof p === "number" ? n(p) : t(p.startsWith("voice.") ? p : `voice.${p}`)))
    .filter(Boolean)
    .join(" ");
  const mood: Mood = flow.phase === "correct" ? "celebrate" : flow.phase === "done" ? "dance" : tempMood ?? (flow.hintLevel > 0 ? "think" : "idle");
  const done = flow.index + (flow.phase !== "play" ? 1 : 0);

  return (
    <GameContext.Provider value={ctx}>
      <div className="relative flex h-dvh flex-col overflow-hidden" style={{ background: `linear-gradient(180deg, ${gradient[0]}, ${gradient[1]})` }}>
        <WorldBackground world={scene} />
        {/* One DOM, two layouts: stacked rows normally; a single row on short (landscape phone) screens. */}
        <header className="relative z-20 flex flex-wrap items-center gap-x-2 gap-y-1 px-[var(--space-page)] pt-[max(10px,env(safe-area-inset-top))] short:flex-nowrap short:pt-[max(6px,env(safe-area-inset-top))]">
          <IconButton label={t("nav.back")} onClick={() => router.push(back)} data-testid="back" className="order-1">
            <ArrowLeft size={30} className="text-[var(--color-orange)]" />
          </IconButton>
          <div className="order-2 ml-auto flex items-center gap-2 short:order-4 short:ml-0">
            {hint && (
              <IconButton label={t("common.hint")} onClick={flow.hint} glow={flow.mistakes >= 1 && flow.hintLevel < 2} data-testid="hint">
                <Lightbulb size={28} className="text-[var(--color-orange)]" />
              </IconButton>
            )}
            <VoiceInstruction onReplay={() => void audio.say(partsRef.current)} />
            <MuteButton />
          </div>
          <div className="order-3 -mt-1 flex basis-full justify-center short:mt-0 short:basis-auto">
            <ProgressStars total={flow.rounds} done={done} />
          </div>
          <div className="order-4 flex min-w-0 basis-full items-center gap-2 short:order-2 short:flex-1 short:basis-auto">
            <button type="button" aria-label={t("common.replay")} onClick={() => void audio.say(partsRef.current)} className="shrink-0">
              <Character kind={character} mood={mood} size="min(clamp(64px, 19vw, 120px), max(46px, 13vh))" outfit={character === "rabbit" || character === "chick" ? outfit : null} />
            </button>
            {caption && <SpeechBubble className="min-w-0 flex-1 short:px-3 short:py-1 short:text-[0.95rem] short:leading-tight">{caption}</SpeechBubble>}
          </div>
        </header>
        <main className="relative z-10 flex min-h-0 flex-1 flex-col px-[var(--space-page)] pb-[max(14px,env(safe-area-inset-bottom))] short:pb-[max(6px,env(safe-area-inset-bottom))]">
          {children}
        </main>
        <AnimatePresence>
          {flow.phase === "correct" && (
            <motion.div key={flow.celebrateKey} className="pointer-events-none fixed inset-0 z-40" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Confetti />
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {flow.phase === "done" && (
            <RewardScreen
              rewards={flow.rewards}
              character={character}
              exitHref={exitHref}
              nextHref={nextHref}
              onReplay={() => {
                audio.sfx("tap");
                flow.restart();
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </GameContext.Provider>
  );
}

