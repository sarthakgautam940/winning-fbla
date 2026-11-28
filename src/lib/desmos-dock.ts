"use client";

import { useSyncExternalStore } from "react";

// The Desmos dock: one graphing calculator for the whole app, opened from any
// question. Its width (a share of the window, 25 to 70 percent) is remembered.

export const DOCK_MIN = 0.25;
export const DOCK_MAX = 0.7;
const DEFAULT = 0.4;
const KEY = "wf-desmos-width";

type DockState = { open: boolean; frac: number };

let state: DockState = { open: false, frac: DEFAULT };
let loaded = false;
const listeners = new Set<() => void>();

export function clampFrac(f: number): number {
  return Math.min(DOCK_MAX, Math.max(DOCK_MIN, Number.isFinite(f) ? f : DEFAULT));
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = Number(window.localStorage.getItem(KEY));
    if (saved) state = { ...state, frac: clampFrac(saved) };
  } catch {
    // storage blocked: use the default width
  }
}

function set(next: Partial<DockState>) {
  state = { ...state, ...next };
  for (const l of listeners) l();
}

export function toggleDock(open?: boolean) {
  load();
  set({ open: open ?? !state.open });
}

export function setDockWidth(frac: number, persist = true) {
  const f = clampFrac(frac);
  set({ frac: f });
  if (!persist) return;
  try {
    window.localStorage.setItem(KEY, String(f));
  } catch {
    // storage blocked: the width lasts for this visit
  }
}

const SERVER: DockState = { open: false, frac: DEFAULT };

export function useDock(): DockState {
  return useSyncExternalStore(
    (cb) => {
      load();
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => SERVER,
  );
}
