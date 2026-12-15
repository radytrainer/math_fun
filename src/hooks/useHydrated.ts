"use client";
import { useEffect, useState } from "react";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";

/** True once persisted state has been loaded from the device (avoids SSR mismatches). */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const check = () => useSettings.persist.hasHydrated() && useProgress.persist.hasHydrated();
    if (check()) {
      setReady(true);
      return;
    }
    const unsubs = [
      useSettings.persist.onFinishHydration(() => check() && setReady(true)),
      useProgress.persist.onFinishHydration(() => check() && setReady(true)),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);
  return ready;
}
