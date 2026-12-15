"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Lang, Operation, WorldId } from "@/types";
import type { DifficultyPreset } from "@/engine/difficulty-engine";
import type { AgeGroup } from "@/engine/age";
import { deviceStorage, STORAGE_KEYS } from "@/services/storage";

export interface SettingsState {
  lang: Lang;
  sound: boolean;
  music: boolean;
  voice: boolean;
  volume: number;
  /** quick mute from the child screens */
  muted: boolean;
  preset: DifficultyPreset;
  /** child's age group, chosen on the home screen (null = not chosen yet → plays as 3–4) */
  age: AgeGroup | null;
  dailyMinutes: number;
  modules: Record<Operation, boolean>;
  unlockAll: boolean;
  /** worlds a parent opened individually */
  unlockedWorlds: WorldId[];
  khmerDigits: boolean;
  /** date key on which a parent chose "keep playing" after the rest screen */
  restOverride: string;
  set: (patch: Partial<Omit<SettingsState, "set" | "toggleModule" | "toggleWorld">>) => void;
  toggleModule: (op: Operation) => void;
  toggleWorld: (id: WorldId) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      lang: "en",
      sound: true,
      music: true,
      voice: true,
      volume: 0.8,
      muted: false,
      preset: "growing",
      age: null,
      dailyMinutes: 0,
      modules: { counting: true, addition: true, subtraction: true, multiplication: true, division: true },
      unlockAll: false,
      unlockedWorlds: [],
      khmerDigits: true,
      restOverride: "",
      set: (patch) => set(patch),
      toggleModule: (op) => set((s) => ({ modules: { ...s.modules, [op]: !s.modules[op] } })),
      toggleWorld: (id) =>
        set((s) => ({ unlockedWorlds: s.unlockedWorlds.includes(id) ? s.unlockedWorlds.filter((w) => w !== id) : [...s.unlockedWorlds, id] })),
    }),
    { name: STORAGE_KEYS.settings, storage: createJSONStorage(() => deviceStorage), version: 1 },
  ),
);
