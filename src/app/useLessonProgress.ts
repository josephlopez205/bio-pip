import type { LessonManifest, LessonSection } from "@/engine/lesson";
import { progressKey, useProgressStore } from "@/engine/progressStore";
import type { Mastery } from "@/engine/rewards";

export interface LessonProgress {
  doneCount: number;
  total: number;
  complete: boolean;
  started: boolean;
  /** The section to resume: last visited if not done, otherwise the first unfinished one. */
  resume: LessonSection;
  masteryOf: (sectionId: string) => Mastery | undefined;
}

export function useLessonProgress(lesson: LessonManifest): LessonProgress {
  const mastery = useProgressStore((s) => s.mastery);
  const lastSection = useProgressStore((s) => s.lastSection[lesson.slug]);

  const masteryOf = (id: string): Mastery | undefined => mastery[progressKey(lesson.slug, id)];
  const doneCount = lesson.sections.filter((s) => masteryOf(s.id)).length;
  const last = lesson.sections.find((s) => s.id === lastSection);

  return {
    doneCount,
    total: lesson.sections.length,
    complete: doneCount === lesson.sections.length,
    started: doneCount > 0 || !!last,
    resume: last && !masteryOf(last.id) ? last : lesson.sections.find((s) => !masteryOf(s.id)) ?? lesson.sections[0],
    masteryOf,
  };
}
