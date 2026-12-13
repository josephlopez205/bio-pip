import type { LessonManifest, LessonSection, UpcomingLesson } from "@/engine/lesson";
import phylogeneticTrees from "../../lessons/phylogenetic-trees/lesson.config";

/** Registry of lesson manifests. A new lesson adds one line here. */
export const lessons: LessonManifest[] = [phylogeneticTrees];

/** Planned lessons (PLAN.md section 6), shown as unloaded wells on the gel. */
export const upcoming: UpcomingLesson[] = [
  { slug: "pairwise-alignment", shortTitle: "Align", title: "Pairwise alignment" },
  { slug: "blast", shortTitle: "BLAST", title: "BLAST: seeds and extension" },
  { slug: "genome-assembly", shortTitle: "Genome", title: "De Bruijn genome assembly" },
  { slug: "gene-finding", shortTitle: "HMM", title: "Gene finding with HMMs" },
];

export function getLesson(slug: string): LessonManifest | undefined {
  return lessons.find((l) => l.slug === slug);
}

/** The section that has to be finished before the lesson's sandbox opens, if it has one. */
export function sandboxGate(lesson: LessonManifest): LessonSection | undefined {
  return lesson.sections.find((s) => s.unlocks?.includes("sandbox"));
}

export function sectionIndex(lesson: LessonManifest, sectionId: string): number {
  return lesson.sections.findIndex((s) => s.id === sectionId);
}

export function neighbors(
  lesson: LessonManifest,
  sectionId: string
): { prev: LessonSection | null; next: LessonSection | null } {
  const i = sectionIndex(lesson, sectionId);
  return {
    prev: i > 0 ? lesson.sections[i - 1] : null,
    next: i >= 0 && i < lesson.sections.length - 1 ? lesson.sections[i + 1] : null,
  };
}
