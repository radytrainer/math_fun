"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Cake, Lock, Play } from "lucide-react";
import { AGE_GROUPS, type AgeGroup } from "@/engine/age";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/art/Logo";
import { DriftingClouds, FloatingStars, Sun } from "@/components/art/Scenery";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { Character } from "@/components/characters/Character";
import { BigButton } from "@/components/common/Buttons";
import { SpeechBubble } from "@/components/common/SpeechBubble";
import { MuteButton } from "@/components/navigation/TopBar";
import { useMusic } from "@/hooks/useAudio";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import type { Lang } from "@/types";

/** "How old are you?" – older children get bigger numbers for + − × ÷. */
function AgePicker() {
  const { t, n } = useT();
  const age = useSettings((s) => s.age);
  const setSettings = useSettings((s) => s.set);
  const [open, setOpen] = useState(false);
  const choose = (a: AgeGroup) => {
    audio.unlock();
    audio.sfx("pop");
    setSettings({ age: a });
    setOpen(false);
    void audio.say([`voice.age.${a}`]);
  };
  const label = (a: AgeGroup) => {
    const [lo, hi] = a.split("-").map(Number);
    return `${n(lo)}–${n(hi)}`;
  };
  const chips = (big: boolean) =>
    AGE_GROUPS.map((a, i) => {
      const on = age === a;
      return (
        <motion.button
          key={a}
          type="button"
          onClick={() => choose(a)}
          whileTap={{ scale: 0.9 }}
          animate={age === null && !big ? { y: [0, -4, 0] } : { y: 0 }}
          transition={age === null && !big ? { repeat: Infinity, duration: 1.4, delay: i * 0.12 } : undefined}
          aria-pressed={on}
          aria-label={`${label(a)} ${t("welcome.ageYears")}`}
          data-testid={big ? `age-pop-${a}` : `age-${a}`}
          className={`shrink-0 whitespace-nowrap rounded-full font-display font-bold shadow-[var(--shadow-pop-sm)] transition ${
            big ? "min-h-[60px] min-w-[84px] px-3 text-2xl" : "min-h-[44px] min-w-[52px] px-2 text-lg land:min-w-[46px] land:px-1.5"
          } ${on ? "text-white" : "bg-white"}`}
          style={on ? { background: AGE_COLORS[i] } : { color: AGE_COLORS[i] }}
        >
          {label(a)}
        </motion.button>
      );
    });
  return (
    <>
      {/* roomy screens: every age as a button */}
      <div className="flex max-w-[min(94vw,560px)] flex-col items-center gap-1.5 rounded-[28px] bg-white/60 px-3 py-2 shadow-[var(--shadow-soft)] tight:hidden" role="group" aria-label={t("welcome.age")} data-testid="age-picker">
        <span className="flex items-center gap-1.5 text-base font-bold text-[var(--color-ink)]">
          <Cake size={20} className="text-[var(--color-berry)]" aria-hidden /> {t("welcome.age")}
        </span>
        <div className="flex flex-wrap justify-center gap-1.5">{chips(false)}</div>
      </div>
      {/* short screens: one button that opens the choices */}
      <motion.button
        type="button"
        onClick={() => {
          audio.unlock();
          audio.sfx("tap");
          setOpen(true);
        }}
        animate={age === null ? { scale: [1, 1.06, 1] } : undefined}
        transition={{ repeat: Infinity, duration: 1.6 }}
        className="hidden min-h-[44px] items-center gap-2 rounded-full bg-white px-4 font-bold text-[var(--color-ink)] shadow-[var(--shadow-pop-sm)] tight:flex"
        data-testid="age-open"
      >
        <Cake size={20} className="text-[var(--color-berry)]" aria-hidden />
        <span className="short:sr-only">{t("welcome.age")}</span>
        {age && (
          <span className="rounded-full px-2 font-display text-white" style={{ background: AGE_COLORS[AGE_GROUPS.indexOf(age)] }}>
            {label(age)}
          </span>
        )}
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label={t("welcome.age")}
              className="flex max-w-md flex-col items-center gap-3 rounded-[32px] bg-white p-5 shadow-[var(--shadow-pop)]"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="flex items-center gap-2 text-xl font-bold text-[var(--color-ink)]">
                <Cake size={26} className="text-[var(--color-berry)]" aria-hidden /> {t("welcome.age")}
              </span>
              <div className="flex flex-wrap justify-center gap-2">{chips(true)}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const AGE_COLORS = ["#FF9F1C", "#F0549A", "#7C6CF2", "#3FA9F5", "#2E9E6A", "#E5533C", "#5B6B8C"];

export function WelcomeScreen() {
  const { t } = useT();
  const router = useRouter();
  const lang = useSettings((s) => s.lang);
  const setSettings = useSettings((s) => s.set);
  const outfit = useProgress((s) => s.equipped);
  const [mood, setMood] = useState<"idle" | "happy" | "laugh">("happy");
  useMusic("map");

  useEffect(() => {
    const id = setTimeout(() => setMood("idle"), 2500);
    return () => clearTimeout(id);
  }, []);

  const greet = () => {
    audio.unlock();
    setMood("laugh");
    audio.sfx("pop");
    void audio.say(["voice.welcome"]);
    setTimeout(() => setMood("idle"), 2200);
  };

  const chooseLang = (l: Lang) => {
    setSettings({ lang: l });
    audio.unlock();
    audio.sfx("tap");
    setTimeout(() => void audio.say(["voice.welcome"]), 100);
  };

  return (
    <div className="relative flex h-dvh flex-col items-center overflow-hidden bg-gradient-to-b from-[#BFE6FF] via-[#E5F5FF] to-[#FFF6D6]">
      <DriftingClouds count={4} />
      <FloatingStars count={10} />
      <Sun className="absolute -right-6 -top-6" size={130} />
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 h-[34%] w-full" aria-hidden>
        <path d="M0 80C80 30 160 40 220 70s130 30 180-10v140H0z" fill="#BDEB9F" />
        <path d="M0 130c70-40 150-40 220 0s120 20 180-10v80H0z" fill="#9BDC7E" />
      </svg>

      <div className="relative z-10 flex w-full justify-end gap-2 px-[var(--space-page)] pt-[max(10px,env(safe-area-inset-top))]">
        <MuteButton />
      </div>

      <main className="relative z-10 flex w-full max-w-3xl flex-1 flex-col items-center justify-evenly gap-2 px-4 pb-[max(64px,env(safe-area-inset-bottom))] land:pb-3 land:grid land:max-w-4xl land:grid-cols-2 land:content-center land:justify-items-center land:gap-x-6 land:gap-y-3">
        <motion.div className="land:col-start-1 land:row-start-1 land:self-end" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
          <Logo />
        </motion.div>

        <div className="flex items-end justify-center gap-1 land:col-start-2 land:row-start-1 land:self-end">
          <motion.div initial={{ x: -80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
            <Character kind="chick" size="clamp(56px,15vmin,90px)" mood="dance" />
          </motion.div>
          <div className="flex flex-col items-center">
            <SpeechBubble side="bottom" className="mb-1 max-w-[70vw] text-center">{t("welcome.title")}</SpeechBubble>
            <button type="button" onClick={greet} aria-label={t("welcome.title")} data-testid="mascot">
              <Character kind="rabbit" size="min(clamp(120px,36vmin,210px), 26vh)" mood={mood} outfit={outfit} />
            </button>
          </div>
          <motion.div initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
            <Character kind="panda" size="clamp(56px,15vmin,90px)" mood="happy" />
          </motion.div>
        </div>

        <BigButton
          size="xl"
          color="linear-gradient(180deg,#FFB23F,#FF8A1F)"
          onClick={() => {
            audio.sfx("whoosh");
            router.push("/adventure");
          }}
          aria-label={t("welcome.play")}
          className="land:col-start-2 land:row-start-2 land:min-h-[72px] land:self-start land:px-9 land:text-3xl"
          data-testid="play"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          <Play size={44} fill="white" />
          <span>{t("welcome.play")}</span>
        </BigButton>

        <div className="flex flex-col items-center gap-2 land:col-start-1 land:row-start-2 land:self-start short:flex-row">
          <div className="flex items-center gap-3" role="group" aria-label={t("welcome.language")}>
            {(["en", "km"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => chooseLang(l)}
                aria-pressed={lang === l}
                data-testid={`lang-${l}`}
                className={`flex min-h-[52px] items-center gap-2 rounded-full px-5 text-xl font-bold shadow-[var(--shadow-pop-sm)] transition land:min-h-[44px] ${lang === l ? "bg-[var(--color-grape)] text-white" : "bg-white text-[var(--color-ink)]"}`}
              >
                <span className={l === "km" ? "font-[family-name:var(--font-khmer)]" : ""}>{t(`lang.${l}`)}</span>
              </button>
            ))}
          </div>
          <AgePicker />
        </div>
      </main>

      <div className="absolute bottom-[max(12px,env(safe-area-inset-bottom))] left-3 z-10 flex gap-2 land:bottom-auto land:top-[max(10px,env(safe-area-inset-top))] tight:bottom-auto tight:top-[max(10px,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={() => router.push("/parent")}
          className="flex h-12 items-center gap-2 rounded-full bg-white/70 px-4 text-sm font-semibold text-[var(--color-ink-soft)]"
          data-testid="parent-link"
        >
          <Lock size={18} /> {t("welcome.parents")}
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-[8%] right-[6%] z-0 hidden sm:block" aria-hidden>
        <ObjectSprite kind="flower" size={60} />
      </div>
    </div>
  );
}
