import { defineLesson } from "@/engine/lesson";

/**
 * Copy this folder to lessons/<your-slug>/, then:
 *  1. Fill in this manifest (the slug must match the folder name).
 *  2. Register it in src/app/lessons.ts. The gel, rail and overview follow from it.
 *  3. Put new algorithms in src/algorithms/ and lesson-only widgets in widgets/,
 *     then add the widgets to src/content/mdxComponents.tsx.
 *  4. Run: npm run lesson:check
 */
export default defineLesson({
  slug: "_template",
  title: "Lesson title",
  shortTitle: "Lane", // one short word: it's written on the gel
  bowColor: "#2F7FC1", // Pip's bow and the lane's well
  level: "beginner",
  minutes: 30,
  objectives: ["Say what the student can do afterwards, starting with a verb"],
  prerequisites: [],
  sections: [{ id: "intro", title: "Why this matters", short: "Intro", file: "01-intro.mdx" }],
  datasets: [],
  glossary: [],
  // Scientific articles, shown at the end of the sections they name and all together after the last one.
  // Check every link, and prefer https://doi.org/... because it won't move.
  readings: [],
});
