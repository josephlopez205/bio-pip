import { create } from "zustand";
import { persist } from "zustand/middleware";

const SCHEMA_VERSION = 2;

const key = (lessonSlug: string, id: string) => `${lessonSlug}:${id}`;

interface ProgressState {
  schemaVersion: number;
  completedCheckpoints: Record<string, true>; // `${lessonSlug}:${checkpointId}`
  completedSections: Record<string, true>; // `${lessonSlug}:${sectionId}`
  lastSection: Record<string, string>; // lessonSlug -> sectionId the student last opened
  hintUsage: Record<string, number>; // section/checkpoint id -> times "show me" used
  quizScores: Record<string, number>; // lessonSlug -> fraction correct
  completeCheckpoint: (lessonSlug: string, checkpointId: string, sectionId?: string | null) => void;
  completeSection: (lessonSlug: string, sectionId: string) => void;
  visitSection: (lessonSlug: string, sectionId: string) => void;
  recordHintUsed: (id: string) => void;
  recordQuizScore: (lessonSlug: string, score: number) => void;
  isCheckpointComplete: (lessonSlug: string, checkpointId: string) => boolean;
  resetLesson: (lessonSlug: string) => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      schemaVersion: SCHEMA_VERSION,
      completedCheckpoints: {},
      completedSections: {},
      lastSection: {},
      hintUsage: {},
      quizScores: {},
      completeCheckpoint: (lessonSlug, checkpointId, sectionId) =>
        set((s) => ({
          completedCheckpoints: { ...s.completedCheckpoints, [key(lessonSlug, checkpointId)]: true },
          completedSections: sectionId
            ? { ...s.completedSections, [key(lessonSlug, sectionId)]: true }
            : s.completedSections,
        })),
      completeSection: (lessonSlug, sectionId) =>
        set((s) =>
          s.completedSections[key(lessonSlug, sectionId)]
            ? s
            : { completedSections: { ...s.completedSections, [key(lessonSlug, sectionId)]: true } }
        ),
      visitSection: (lessonSlug, sectionId) =>
        set((s) =>
          s.lastSection[lessonSlug] === sectionId
            ? s
            : { lastSection: { ...s.lastSection, [lessonSlug]: sectionId } }
        ),
      recordHintUsed: (id) =>
        set((s) => ({ hintUsage: { ...s.hintUsage, [id]: (s.hintUsage[id] ?? 0) + 1 } })),
      recordQuizScore: (lessonSlug, score) =>
        set((s) => ({ quizScores: { ...s.quizScores, [lessonSlug]: score } })),
      isCheckpointComplete: (lessonSlug, checkpointId) =>
        !!get().completedCheckpoints[key(lessonSlug, checkpointId)],
      resetLesson: (lessonSlug) =>
        set((s) => {
          const drop = <T,>(rec: Record<string, T>) =>
            Object.fromEntries(Object.entries(rec).filter(([k]) => !k.startsWith(`${lessonSlug}:`)));
          const lastSection = { ...s.lastSection };
          delete lastSection[lessonSlug];
          const quizScores = { ...s.quizScores };
          delete quizScores[lessonSlug];
          return {
            completedCheckpoints: drop(s.completedCheckpoints) as Record<string, true>,
            completedSections: drop(s.completedSections) as Record<string, true>,
            lastSection,
            quizScores,
          };
        }),
    }),
    {
      name: "pip-bio-garden:progress",
      version: SCHEMA_VERSION,
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Partial<ProgressState>;
        if (version < 2) {
          return { ...old, completedSections: {}, lastSection: {}, schemaVersion: SCHEMA_VERSION } as ProgressState;
        }
        return old as ProgressState;
      },
    }
  )
);

/** Selector helper: is a section done? */
export function isSectionDone(
  completed: Record<string, true>,
  lessonSlug: string,
  sectionId: string
): boolean {
  return !!completed[key(lessonSlug, sectionId)];
}
