import { useCallback, useEffect, useRef, useState } from "react";
import type { Step } from "@/algorithms/types";

export interface UseTraceOptions {
  playIntervalMs?: number;
  /** 0-based step to open on (from a shared link). */
  initialStep?: number;
}

export interface UseTraceResult<S> {
  step: Step<S>;
  stepIndex: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
  isPlaying: boolean;
  /** True once the student has changed step themselves, so a link to the last step doesn't count as finishing. */
  moved: boolean;
  back: () => void;
  forward: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  goTo: (index: number) => void;
}

/** Reads `?step=5` (1-based, as shown on screen) so teachers can share an exact moment. */
export function stepFromUrl(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(new URLSearchParams(window.location.search).get("step"));
  return Number.isInteger(n) && n > 0 ? n - 1 : 0;
}

/**
 * Drives a precomputed algorithm trace (back / forward / play / reset),
 * shared by every lesson's StepController per PLAN.md 5.5.
 */
export function useTrace<S>(
  trace: Step<S>[],
  options: UseTraceOptions = {}
): UseTraceResult<S> {
  const { playIntervalMs = 1200, initialStep = 0 } = options;
  const [start] = useState(() => Math.max(0, Math.min(trace.length - 1, initialStep)));
  const [stepIndex, setStepIndex] = useState(start);
  const moved = useRef(false);
  if (stepIndex !== start) moved.current = true;
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clamp = useCallback((i: number) => Math.max(0, Math.min(trace.length - 1, i)), [trace.length]);

  const goTo = useCallback((index: number) => setStepIndex(clamp(index)), [clamp]);
  const back = useCallback(() => setStepIndex((i) => clamp(i - 1)), [clamp]);
  const forward = useCallback(() => setStepIndex((i) => clamp(i + 1)), [clamp]);
  const reset = useCallback(() => setStepIndex(0), []);
  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);

  useEffect(() => {
    if (!isPlaying) return;
    timerRef.current = setInterval(() => {
      setStepIndex((i) => {
        const next = i + 1;
        if (next >= trace.length) {
          setIsPlaying(false);
          return i;
        }
        return next;
      });
    }, playIntervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playIntervalMs, trace.length]);

  return {
    step: trace[stepIndex],
    stepIndex,
    total: trace.length,
    isFirst: stepIndex === 0,
    isLast: stepIndex === trace.length - 1,
    isPlaying,
    moved: moved.current,
    back,
    forward,
    play,
    pause,
    reset,
    goTo,
  };
}
