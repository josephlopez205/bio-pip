import type { FindArtId } from "@/widgets/FindArt";

/** What Pip digs up at the end of a section. */
export interface Find {
  /** Which drawing to use. */
  art: FindArtId;
  name: string;
  /** One sentence: the idea of the section, told through the object. */
  line: string;
}

export interface LessonSection {
  id: string;
  /** Full name, shown while the section runs and on its room. */
  title: string;
  /** Short name for buttons and tight spaces. */
  short: string;
  file: string;
  /** Which of the lesson's layers its room is in: 0 is nearest the surface. */
  layer: number;
  find: Find;
  /** A challenge: the student works from what earlier sections taught, with help only on request. */
  boss?: boolean;
}

/** A scientific article worth reading after the lesson. */
export interface Reading {
  /** What it's about, for the full list at the end of the lesson. */
  topic: string;
  title: string;
  authors: string;
  year: number;
  /** Journal or book, with volume and pages where known. */
  source: string;
  url: string;
  /** One sentence: why a student would open it. */
  why: string;
  /** Section ids it belongs to. Empty: only listed at the end of the lesson. */
  sections: string[];
}

/** The drawings in src/widgets/Plant.tsx. Each lesson gets its own. */
export type PlantName =
  | "tree"
  | "vines"
  | "dandelion"
  | "leaf"
  | "peas"
  | "sunflower"
  | "trellis"
  | "tulips"
  | "pitcher";

export interface LessonManifest {
  slug: string;
  title: string;
  /** One or two words, for its sign in the garden. */
  shortTitle: string;
  /** The question it answers, as a student would ask it. */
  question: string;
  /** One sentence: what the student does to answer it. */
  blurb: string;
  plant: PlantName;
  bowColor: string;
  level: "beginner" | "intermediate" | "advanced";
  minutes: number;
  objectives: string[];
  prerequisites: string[];
  /** Soil layers, from the surface down. Up to four. */
  layers: Array<{ name: string; about: string }>;
  sections: LessonSection[];
  datasets: string[];
  glossary: string[];
  readings: Reading[];
  /** Students write code in it, so it never says "no coding". */
  coding?: boolean;
  /** What the student can do now, said when the last section is finished. */
  finale: string;
  /** The lesson has a free-play page, supplied in src/app/SandboxPage.tsx. */
  sandbox?: boolean;
}

/** A lesson that's planned but not written yet: it grows in the garden with a "Planned" sign. */
export interface UpcomingLesson {
  slug: string;
  shortTitle: string;
  title: string;
  question: string;
  blurb: string;
  plant: PlantName;
}

/** The map of a lesson's sections. */
export const burrowPath = (slug: string) => `/lessons/${slug}/burrow`;

export function defineLesson(manifest: LessonManifest): LessonManifest {
  return manifest;
}
