import type { LessonManifest, LessonSection } from "@/engine/lesson";
import { isSectionDone, useProgressStore } from "@/engine/progressStore";

export type BandState = "stained" | "flagged" | "hollow";

export interface LessonProgress {
  doneCount: number;
  total: number;
  complete: boolean;
  started: boolean;
  /** The section to resume: last visited if not done, otherwise the first unfinished one. */
  resume: LessonSection;
  /** Where the tape flag sits (last visited), if anywhere. */
  flagged: string | null;
  stateOf: (sectionId: string, currentId?: string | null) => BandState;
  isDone: (sectionId: string) => boolean;
}

export function useLessonProgress(lesson: LessonManifest): LessonProgress {
  const completed = useProgressStore((s) => s.completedSections);
  const lastSection = useProgressStore((s) => s.lastSection[lesson.slug] ?? null);

  const isDone = (id: string) => isSectionDone(completed, lesson.slug, id);
  const doneCount = lesson.sections.filter((s) => isDone(s.id)).length;
  const firstOpen = lesson.sections.find((s) => !isDone(s.id)) ?? lesson.sections[0];
  const last = lesson.sections.find((s) => s.id === lastSection);
  const resume = last && !isDone(last.id) ? last : firstOpen;
  const complete = doneCount === lesson.sections.length;

  return {
    doneCount,
    total: lesson.sections.length,
    complete,
    started: doneCount > 0 || !!last,
    resume,
    flagged: complete ? null : resume.id,
    isDone,
    stateOf: (id, currentId) => {
      if (isDone(id)) return "stained";
      if (currentId ? id === currentId : id === resume.id && (doneCount > 0 || !!last)) return "flagged";
      return "hollow";
    },
  };
}
