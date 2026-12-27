import type { RResult } from "./types";

/**
 * How much help a task gives, from most to least. Every new idea goes through all
 * three in this order, after the student has watched it once in <RWatch>.
 */
export const MODES = ["tiles", "gap", "type"] as const;
export type Mode = (typeof MODES)[number];

export const GAP = "____";

export interface RTask {
  id: string;
  mode: Mode;
  /** The goal, as a question or request about the pups. */
  ask: string;
  /** Ideas it needs, by id (see the lesson's ideas.ts). */
  uses: string[];
  /** Run quietly first. The student sees what it stored, not the code. */
  setup?: string;
  /** A broken line to mend, already typed in. */
  starter?: string;
  /** The solution with one part swapped for ____. Typing tasks need one too: it's their easier version. */
  gap?: string;
  solution: string;
  /** Extra tiles that don't belong. Each is a mistake worth making. */
  decoys?: string[];
  /** Other lines the tiles can make, right or wrong. R's answers to them are saved in outcomes.json. */
  tries?: string[];
  /** TRUE in R when the goal is met. It looks at results, never at how the line was written. */
  check: string;
  /** The task is to make R complain. */
  breaks?: boolean;
  /** Points at the idea, not the answer. */
  hint: string;
  /** Said when it's right: why it worked. */
  yes: string;
}

/** A line to watch, with each part explained. */
export interface RExample {
  id: string;
  ask: string;
  setup?: string;
  code: string;
  parts: Array<{ code: string; means: string }>;
  /** Shown once it has run. */
  after: string;
}

/** What R said to every line we know in advance, written by `npm run r:outcomes`. */
export interface Outcome {
  /** What R remembers before the student starts. */
  before: RResult["stored"];
  lines: Record<string, RResult>;
}
export type Outcomes = Record<string, Outcome>;

const TOKEN = /"[^"]*"?|[=<>!]=|\d+(?:\.\d+)?|[A-Za-z.][\w.]*\(?|<-|\S/g;

/** Cut a line into tiles. A function keeps its opening bracket: `c(`. */
export const toTiles = (code: string): string[] => code.match(TOKEN) ?? [];

/** Put tiles back together with R's usual spacing. */
export function fromTiles(tiles: string[]): string {
  return tiles.reduce((line, t) => {
    const tight = line === "" || /[([]$/.test(line) || /^[,)[\]]/.test(t);
    return line + (tight ? "" : " ") + t;
  }, "");
}

/** The missing part of a gap line. */
export function gapAnswer(task: Pick<RTask, "gap" | "solution">): string {
  const [before, after] = task.gap!.split(GAP);
  return task.solution.slice(before.length, task.solution.length - after.length);
}

/** The tiles for a task: just the missing part if it has a gap, or else the whole line. */
export function tilesFor(task: RTask): string[] {
  const right = toTiles(task.gap ? gapAnswer(task) : task.solution);
  return [...right, ...(task.decoys ?? [])];
}
