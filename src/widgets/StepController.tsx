import type { KeyboardEvent } from "react";
import type { UseTraceResult } from "@/engine/useTrace";
import { IconBack, IconForward, IconPause, IconPlay, IconReset } from "@/lib/icons";

interface StepControllerProps<S> {
  trace: UseTraceResult<S>;
  /** The student answers to move on, so stepping is only a quiet way past and there is no autoplay. */
  selfPaced?: boolean;
}

/** Transport controls shared by every lesson widget, with one tick per step. */
export function StepController<S>({ trace, selfPaced = false }: StepControllerProps<S>) {
  const { back, forward, play, pause, reset, isPlaying, isFirst, isLast, stepIndex, total, goTo } = trace;
  return (
    <div className="steps" role="group" aria-label="Step controls">
      <div className="steps-buttons">
        <button type="button" className="btn btn--small" onClick={back} disabled={isFirst}>
          <IconBack size={18} /> Back
        </button>
        <button type="button" className={`btn btn--small ${selfPaced ? "btn--quiet" : "btn--primary"}`} onClick={forward} disabled={isLast}>
          {selfPaced ? "Skip" : "Step"} <IconForward size={18} />
        </button>
        {!selfPaced && (
          <button type="button" className="btn btn--small" onClick={isPlaying ? pause : play} disabled={isLast && !isPlaying}>
            {isPlaying ? <IconPause size={18} /> : <IconPlay size={18} />}
            {isPlaying ? "Pause" : "Play"}
          </button>
        )}
        <button type="button" className="btn btn--small btn--quiet" onClick={reset} disabled={isFirst}>
          <IconReset size={18} /> Reset
        </button>
      </div>
      <div className="steps-track">
        <div className="steps-ticks" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <button
              type="button"
              key={i}
              tabIndex={-1}
              className={`steps-tick${i < stepIndex ? " is-past" : ""}${i === stepIndex ? " is-now" : ""}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <span className="steps-count tabular" aria-live="polite">
          Step {stepIndex + 1} of {total}
        </span>
      </div>
    </div>
  );
}

/** Keyboard transport for a stage: ← → step, space plays/pauses, r resets. Ignored while typing or on buttons. */
export function stepKeys<S>(trace: UseTraceResult<S>) {
  return (e: KeyboardEvent) => {
    const el = e.target as HTMLElement;
    if (el.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") trace.forward();
    else if (e.key === "ArrowLeft") trace.back();
    else if (e.key === "r") trace.reset();
    else if (e.key === " " && !el.closest("button, [role=button]")) trace.isPlaying ? trace.pause() : trace.play();
    else return;
    e.preventDefault();
  };
}
