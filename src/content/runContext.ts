import { createContext, useContext, useEffect, useRef } from "react";
import type { LessonManifest, LessonSection } from "@/engine/lesson";

/** Which section the page is showing. */
export const SectionContext = createContext<{ lesson: LessonManifest; section: LessonSection } | null>(null);

export type Tone = "ok" | "no" | "hint";

/** What the bottom bar does while a widget or question is in charge of it. */
export interface RunBar {
  label: string;
  /** Is there an answer to act on? The button still works when not, and says what's missing. */
  ready: boolean;
  onPress: () => void;
  /** Heading and instruction, when they change from step to step. */
  title?: string;
  ask?: string;
  /** Changes whenever the student faces a new question. */
  screen: string;
  hint?: string;
  /** Fills in the answer. Offered after the hint. */
  showMe?: () => void;
  /** How far through this move, 0 to 1. */
  progress?: number;
}

export interface RunControls {
  setBar: (bar: RunBar | null) => void;
  say: (tone: Tone, text: string) => void;
  hush: () => void;
  next: () => void;
  /** Extra help was used. It counts like a hint. */
  countHelp: () => void;
  /** Saved step inside this move, so leaving partway loses nothing. */
  savedStep: number;
  saveStep: (step: number) => void;
}

export const RunContext = createContext<RunControls | null>(null);

export function useRun(): RunControls {
  const run = useContext(RunContext);
  if (!run) throw new Error("This only works inside a <Move>.");
  return run;
}

/** Take over the bottom bar for as long as the component is on screen. */
export function useRunBar(bar: RunBar) {
  const { setBar } = useRun();
  const latest = useRef(bar);
  latest.current = bar;
  const { label, ready, title, ask, screen, hint, progress } = bar;
  const canShow = !!bar.showMe;
  useEffect(() => {
    setBar({
      label,
      ready,
      title,
      ask,
      screen,
      hint,
      progress,
      onPress: () => latest.current.onPress(),
      showMe: canShow ? () => latest.current.showMe?.() : undefined,
    });
  }, [setBar, label, ready, title, ask, screen, hint, progress, canShow]);
  useEffect(() => () => setBar(null), [setBar]);
}
