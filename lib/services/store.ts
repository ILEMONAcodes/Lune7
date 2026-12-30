import type { AppState } from "../domain";
import { seedState } from "./seed";

/** Tiny persisted store. In mock mode this is the "database" (localStorage);
 *  with NEXT_PUBLIC_API_URL set, services call the real API instead and this
 *  store only mirrors server state for rendering. */
const KEY = "lune7-state-v1";
let state: AppState | null = null;
const listeners = new Set<() => void>();

function load(): AppState {
  if (state) return state;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed.version === 1) { state = parsed; return state; }
      }
    } catch { /* fall through to seed */ }
  }
  state = seedState();
  return state;
}

export function getState(): AppState { return load(); }

export function setState(mutator: (draft: AppState) => void): AppState {
  const next = structuredClone(load());
  mutator(next);
  state = next;
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full/blocked */ }
  }
  listeners.forEach((l) => l());
  return next;
}

export function resetState(): AppState {
  state = seedState();
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
