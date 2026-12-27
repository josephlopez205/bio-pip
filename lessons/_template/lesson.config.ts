import { defineLesson } from "@/engine/lesson";

/**
 * Copy this folder to lessons/<your-slug>/, then:
 *  1. Fill in this manifest (the slug must match the folder name).
 *  2. Register it in src/app/lessons.ts. The garden, burrow, finds and overview follow from it.
 *  3. Put new algorithms in src/algorithms/ and lesson-only widgets in widgets/,
 *     then add the widgets to src/content/mdxComponents.tsx.
 *  4. Run: npm run lesson:check
 */
export default defineLesson({
  slug: "_template",
  title: "Lesson title",
  shortTitle: "Topic", // one or two short words, for its sign in the garden
  question: "What does this lesson answer?",
  blurb: "One sentence on what the student does to answer it.",
  plant: "tree", // draw it a plant of its own in src/widgets/Plant.tsx
  bowColor: "#2F7FC1", // Pip's bow
  level: "beginner",
  minutes: 30,
  finale: "Every room is dug. Say what the student can do now.",
  objectives: ["Say what the student can do afterwards, starting with a verb"],
  prerequisites: [],
  // Top to bottom, from easiest to hardest. Each section names the layer it's in.
  layers: [{ name: "Topsoil", about: "What it covers" }],
  sections: [
    {
      id: "intro",
      title: "Why this matters",
      short: "Intro",
      file: "01-intro.mdx",
      layer: 0,
      // What Pip digs up at the end. The drawings are in src/widgets/FindArt.tsx.
      find: { art: "compass", name: "Old Compass", line: "One short fact about this section's idea." },
      // boss: true marks a challenge: a section that only uses what's been taught already.
    },
  ],
  datasets: [],
  glossary: [],
  // Scientific articles, shown at the end of the sections they name and all together after the last one.
  // Check every link, and prefer https://doi.org/... because it won't move.
  readings: [],
});
