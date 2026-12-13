import { create } from "zustand";

export type PipExpression =
  | "idle"
  | "talking"
  | "thinking"
  | "happy"
  | "oops"
  | "celebrate"
  | "sleepy"
  | "sniffing";

export interface PipMessage {
  id: number;
  text: string;
}

interface PipState {
  expression: PipExpression;
  message: PipMessage | null;
  /** The section's narrative line (from <Pip say>), used when the student asks for a hint. */
  sectionLine: string | null;
  setExpression: (e: PipExpression) => void;
  /** Show a bubble. Reactions (happy/oops/celebrate) relax back to idle on their own. */
  say: (text: string, expression?: PipExpression) => void;
  setSectionLine: (text: string | null) => void;
  dismiss: () => void;
}

let counter = 0;
let relaxTimer: ReturnType<typeof setTimeout> | null = null;

const RELAX_MS: Partial<Record<PipExpression, number>> = {
  happy: 2600,
  oops: 2600,
  celebrate: 4200,
  talking: 2200,
};

/**
 * Pip's expression + speech bubble. Engine events (action:correct,
 * action:wrong, section:complete, idle) are translated into calls here by
 * the PipDock, so widgets never touch the mascot directly.
 */
export const usePipStore = create<PipState>((set) => ({
  expression: "idle",
  message: null,
  sectionLine: null,
  setExpression: (e) => set({ expression: e }),
  say: (text, expression = "talking") => {
    if (relaxTimer) clearTimeout(relaxTimer);
    set({ expression, message: { id: ++counter, text } });
    const ms = RELAX_MS[expression];
    if (ms) relaxTimer = setTimeout(() => set({ expression: "idle" }), ms);
  },
  setSectionLine: (text) => set({ sectionLine: text }),
  dismiss: () => set({ message: null }),
}));
