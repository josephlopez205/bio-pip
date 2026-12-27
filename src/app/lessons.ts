import type { LessonManifest, LessonSection, UpcomingLesson } from "@/engine/lesson";
import phylogeneticTrees from "../../lessons/phylogenetic-trees/lesson.config";
import rFirstWords from "../../lessons/r-first-words/lesson.config";

/** Registry of lesson manifests. A new lesson adds one line here. */
export const lessons: LessonManifest[] = [phylogeneticTrees, rFirstWords];

/** Planned lessons (PLAN.md section 6). They grow in the garden, marked as planned. */
export const upcoming: UpcomingLesson[] = [
  {
    slug: "pairwise-alignment",
    shortTitle: "Alignment",
    title: "Pairwise alignment",
    question: "How do two sequences line up?",
    blurb: "Slide two strands past each other, and decide where a gap makes a better match.",
    plant: "vines",
  },
  {
    slug: "blast",
    shortTitle: "BLAST",
    title: "BLAST: seeds and extension",
    question: "Has anyone seen this DNA before?",
    blurb: "Search a huge library fast: find a tiny match, then stretch it both ways.",
    plant: "dandelion",
  },
  {
    slug: "genome-assembly",
    shortTitle: "Assembly",
    title: "De Bruijn genome assembly",
    question: "How do you rebuild a genome from scraps?",
    blurb: "Use the overlaps between short scraps to put a whole genome back in order.",
    plant: "leaf",
  },
  {
    slug: "gene-finding",
    shortTitle: "Genes",
    title: "Gene finding with HMMs",
    question: "Where are the genes hiding?",
    blurb: "Read the clues along a strand to work out which parts are probably genes.",
    plant: "peas",
  },
  {
    slug: "r-tables",
    shortTitle: "R tables",
    title: "R 2: tables",
    question: "How do I keep all my samples straight?",
    blurb: "Put weights, coats and genes side by side in one table, and pick out the rows you need.",
    plant: "trellis",
  },
  {
    slug: "r-plots",
    shortTitle: "R plots",
    title: "R 3: plots",
    question: "What does my data look like?",
    blurb: "Turn columns of numbers into pictures, and choose the picture that answers your question.",
    plant: "tulips",
  },
  {
    slug: "r-functions",
    shortTitle: "R functions",
    title: "R 4: your own functions",
    question: "How do I stop repeating myself?",
    blurb: "Wrap the lines you keep typing into a function of your own, and use it on any sample.",
    plant: "pitcher",
  },
];

export function getLesson(slug: string): LessonManifest | undefined {
  return lessons.find((l) => l.slug === slug);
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
