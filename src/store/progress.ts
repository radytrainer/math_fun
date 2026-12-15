"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Operation } from "@/types";
import {
  completeActivity,
  initialProgress,
  openChest,
  recordQuestion,
  recordStart,
  todayKey,
  type ProgressState,
  type RewardEvent,
} from "@/engine/progress-engine";
import { deviceStorage, STORAGE_KEYS } from "@/services/storage";
import { useSettings } from "./settings";

interface ProgressActions {
  startActivity: (key: string) => void;
  answerQuestion: (op: Operation, mistakes: number) => void;
  finishActivity: (key: string, result: { correct: number; wrong: number }) => RewardEvent[];
  openChest: () => string | null;
  equip: (id: ProgressState["equipped"]) => void;
  newSession: () => void;
  tickPlay: (seconds: number) => void;
  reset: () => void;
}

export const useProgress = create<ProgressState & ProgressActions>()(
  persist(
    (set, get) => ({
      ...initialProgress(),
      startActivity: (key) => set((s) => recordStart(s, key)),
      answerQuestion: (op, mistakes) => set((s) => recordQuestion(s, op, mistakes, useSettings.getState().preset)),
      finishActivity: (key, result) => {
        const { state, rewards } = completeActivity(get(), key, result, undefined, useSettings.getState().age);
        set(state);
        return rewards;
      },
      openChest: () => {
        const { state, toy } = openChest(get());
        set(state);
        return toy;
      },
      equip: (id) => set({ equipped: id }),
      newSession: () => set((s) => ({ sessions: s.sessions + 1 })),
      tickPlay: (seconds) =>
        set((s) => {
          const today = todayKey();
          return s.playDate === today
            ? { playSeconds: s.playSeconds + seconds }
            : { playDate: today, playSeconds: seconds };
        }),
      reset: () => set({ ...initialProgress(useSettings.getState().preset) }),
    }),
    {
      name: STORAGE_KEYS.progress,
      storage: createJSONStorage(() => deviceStorage),
      version: 1,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProgressState>;
        // keep defaults for any newly added fields
        return { ...current, ...p, ops: { ...current.ops, ...(p.ops ?? {}) } };
      },
    },
  ),
);
