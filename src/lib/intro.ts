import { useSyncExternalStore } from "react";

export type IntroState = "idle" | "playing" | "paused";

// The player sits in the layout and the "Play intro" button in a page, so they share this.
let state: IntroState = "idle";
let toggle = () => {};
const listeners = new Set<() => void>();

export const intro = {
  set(next: IntroState) {
    state = next;
    listeners.forEach((l) => l());
  },
  get: () => state,
  toggle: () => toggle(),
  onToggle(fn: () => void) {
    toggle = fn;
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useIntro = (): IntroState => useSyncExternalStore(subscribe, intro.get, () => "idle");
