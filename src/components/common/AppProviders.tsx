"use client";
import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { audio } from "@/services/audio";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { LoadingScreen } from "./LoadingScreen";
import { RestOverlay } from "./RestOverlay";

export function AppProviders({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const lang = useSettings((s) => s.lang);
  const sound = useSettings((s) => s.sound);
  const music = useSettings((s) => s.music);
  const voice = useSettings((s) => s.voice);
  const volume = useSettings((s) => s.volume);
  const muted = useSettings((s) => s.muted);

  // keep audio + document language in sync with settings
  useEffect(() => {
    audio.configure({ lang, sound, music, voice, volume, muted });
    document.documentElement.lang = lang;
  }, [lang, sound, music, voice, volume, muted]);

  // first gesture unlocks audio (browsers block autoplay – we never autoplay loud sounds)
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock);
    const onVis = () => (document.hidden ? audio.pauseAll() : audio.resumeAll());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // count play sessions + play time (for the parent dashboard / optional rest reminder)
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (!sessionStorage.getItem("lma-session")) {
        sessionStorage.setItem("lma-session", "1");
        useProgress.getState().newSession();
      }
    } catch {
      /* ignore */
    }
    const id = setInterval(() => {
      if (document.visibilityState === "visible") useProgress.getState().tickPlay(10);
    }, 10_000);
    return () => clearInterval(id);
  }, [hydrated]);

  // offline support
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {hydrated ? children : <LoadingScreen />}
      {hydrated && <RestOverlay />}
    </MotionConfig>
  );
}
