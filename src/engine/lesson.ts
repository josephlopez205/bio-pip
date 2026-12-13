export interface LessonSection {
  id: string;
  /** Full heading shown at the top of the section page. */
  title: string;
  /** Short label for the lane rail and band labels. */
  short: string;
  file: string;
  checkpoint?: boolean;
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

export interface LessonManifest {
  slug: string;
  title: string;
  /** One-word lane label used on the gel. */
  shortTitle: string;
  bowColor: string;
  level: "beginner" | "intermediate" | "advanced";
  minutes: number;
  objectives: string[];
  prerequisites: string[];
  sections: LessonSection[];
  datasets: string[];
  glossary: string[];
  readings: Reading[];
  /** The lesson has a free-play page, supplied in src/app/SandboxPage.tsx. */
  sandbox?: boolean;
}

/** A lesson that's planned but not written yet: shown as an unloaded well on the gel. */
export interface UpcomingLesson {
  slug: string;
  shortTitle: string;
  title: string;
}

export function defineLesson(manifest: LessonManifest): LessonManifest {
  return manifest;
}
