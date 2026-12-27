import { create } from "zustand";
import { persist } from "zustand/middleware";
import { dayKey, masteryFor, type Mastery } from "./rewards";

const SCHEMA_VERSION = 3;

export const progressKey = (lessonSlug: string, sectionId: string) => `${lessonSlug}:${sectionId}`;

/** A section the student is partway through. */
export interface Attempt {
  /** Which move they're on. */
  move: number;
  /** The step inside that move, for widgets with several. */
  step: number;
  hints: number;
  skipped: boolean;
}

const FRESH: Attempt = { move: 0, step: 0, hints: 0, skipped: false };

/** What gets saved. Record keys are `${lessonSlug}:${sectionId}` unless noted. */
export interface SavedProgress {
  /** Best mastery so far. A section with an entry here is finished. */
  mastery: Record<string, Mastery>;
  attempts: Record<string, Attempt>;
  /** lessonSlug -> the section last opened. */
  lastSection: Record<string, string>;
  /** The lesson last opened. */
  lastLesson?: string;
  /** Day ("2026-12-27") -> rounds finished. */
  rounds: Record<string, number>;
}

interface ProgressState extends SavedProgress {
  visitSection: (lessonSlug: string, sectionId: string) => void;
  /** Change the current attempt, starting one if needed. */
  updateAttempt: (key: string, change: (a: Attempt) => Partial<Attempt>) => void;
  addRound: () => void;
  /** Ends the attempt. Returns what this run earned; the saved best only ever goes up. */
  finishSection: (key: string) => Mastery;
  resetLesson: (lessonSlug: string) => void;
}

/** Bring older saves up to date. Sections finished before mastery existed count as "dug up". */
export function migrateProgress(persisted: unknown, version: number): SavedProgress {
  const old = (persisted ?? {}) as Partial<SavedProgress> & { completedSections?: Record<string, true> };
  if (version >= SCHEMA_VERSION) return old as SavedProgress;
  return {
    mastery: Object.fromEntries(Object.keys(old.completedSections ?? {}).map((k) => [k, 1 as Mastery])),
    attempts: {},
    lastSection: old.lastSection ?? {},
    rounds: {},
  };
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      mastery: {},
      attempts: {},
      lastSection: {},
      rounds: {},
      visitSection: (lessonSlug, sectionId) =>
        set((s) =>
          s.lastSection[lessonSlug] === sectionId && s.lastLesson === lessonSlug
            ? s
            : { lastLesson: lessonSlug, lastSection: { ...s.lastSection, [lessonSlug]: sectionId } }
        ),
      updateAttempt: (key, change) =>
        set((s) => {
          const now = s.attempts[key] ?? FRESH;
          return { attempts: { ...s.attempts, [key]: { ...now, ...change(now) } } };
        }),
      addRound: () =>
        set((s) => {
          const today = dayKey(new Date());
          return { rounds: { ...s.rounds, [today]: (s.rounds[today] ?? 0) + 1 } };
        }),
      finishSection: (key) => {
        const earned = masteryFor(get().attempts[key] ?? FRESH);
        get().addRound();
        set((s) => {
          const { [key]: _done, ...attempts } = s.attempts;
          const best = Math.max(earned, s.mastery[key] ?? 0) as Mastery;
          return { attempts, mastery: { ...s.mastery, [key]: best } };
        });
        return earned;
      },
      resetLesson: (lessonSlug) =>
        set((s) => {
          const keep = <T,>(rec: Record<string, T>) =>
            Object.fromEntries(Object.entries(rec).filter(([k]) => !k.startsWith(`${lessonSlug}:`)));
          const { [lessonSlug]: _last, ...lastSection } = s.lastSection;
          return { mastery: keep(s.mastery), attempts: keep(s.attempts), lastSection };
        }),
    }),
    { name: "pip-bio-garden:progress", version: SCHEMA_VERSION, migrate: migrateProgress as never }
  )
);
