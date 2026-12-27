/** One name R has stored, ready to draw. */
export interface Stored {
  name: string;
  kind: "number" | "text" | "yesno" | "other";
  /** Each value as R would write it, without quotes. */
  values: string[];
  /** Set when the values have names of their own. */
  labels?: string[];
}

/** A bar plot R was asked to draw, as the values and words that went into it. */
export interface Plotted {
  values: number[];
  labels: string[];
  title: string;
  side: string;
}

/** What happened when a line was run. */
export interface RResult {
  /** What R printed, exactly. Empty when it only stored something. */
  printed: string;
  warnings: string[];
  /** R's own error message, without the "Error:" in front. */
  error?: string;
  /** Everything R remembers afterwards. */
  stored: Stored[];
  plot?: Plotted;
  /** The picture itself. Only a browser can hold one, so saved answers never do. */
  image?: ImageBitmap;
  /** Did it do what the task asked? False when there was nothing to check. */
  passed: boolean;
}

export interface RRequest {
  code: string;
  /** Run quietly first, to give R something to remember. */
  setup?: string;
  /** An R expression that is TRUE when the task is done. `.value` is the last result. */
  check?: string;
}
