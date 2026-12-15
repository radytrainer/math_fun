import type { StateStorage } from "zustand/middleware";

/**
 * Storage adapter. Today everything stays on the device (localStorage).
 * To sync with a future backend, implement this interface and swap it in `activeAdapter`.
 */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const memory = new Map<string, string>();

const localAdapter: StorageAdapter = {
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memory.get(key) ?? null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memory.set(key, value); // private mode / quota: keep playing in memory
    }
  },
  removeItem(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      memory.delete(key);
    }
  },
};

const activeAdapter: StorageAdapter = localAdapter;

export const STORAGE_KEYS = {
  settings: "lma-settings-v1",
  progress: "lma-progress-v1",
} as const;

/** zustand-compatible storage that is safe during server rendering. */
export const deviceStorage: StateStorage = {
  getItem: (k) => (typeof window === "undefined" ? null : activeAdapter.getItem(k)),
  setItem: (k, v) => {
    if (typeof window !== "undefined") activeAdapter.setItem(k, v);
  },
  removeItem: (k) => {
    if (typeof window !== "undefined") activeAdapter.removeItem(k);
  },
};
