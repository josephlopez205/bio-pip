# Pip's Bio Garden

Hands-on bioinformatics lessons for biology students, guided by Pip, a very
small Maltese. See [PLAN.md](PLAN.md) for the full design and
[PRODUCT.md](PRODUCT.md) for the audience and brand.

## Running it

```
npm install
npm run dev            # http://localhost:5173
npm test               # all unit and content tests
npm run lesson:check   # only the lesson content checks
npm run build          # type-check and production build
```

## Layout

- `src/algorithms/`: pure TypeScript. Distances, UPGMA and NJ step traces,
  bootstrap, and tree comparison.
- `src/engine/`: lesson position, saved progress, settings, Pip's state, the
  event bus, and `useTrace` (back/step/play over any trace).
- `src/widgets/`: shared interactive pieces (matrix, trees, sequences, plot).
- `src/content/`: components lesson authors use in MDX, the glossary, and Pip's
  lines (`pip-lines/default.json`).
- `src/pip/`: the mascot, as one SVG with CSS-animated parts, and the dock.
- `src/app/`: pages and routing. `src/theme/`: design tokens and styles.
- `lessons/<slug>/`: one lesson: manifest, MDX sections, datasets, own widgets.

The front page opens on a playable demo (`src/app/LivingTree.tsx`): change a letter
of DNA and the family tree is recalculated with the same UPGMA code the lesson
teaches.

The look is a "gel run": each lesson is a lane on an agarose gel, and each
finished section is a band that runs into place.

## How a section gets completed

A widget emits `action:correct` with `final: true` on the event bus. The
section's `<Checkpoint>` hears it and marks the section done. Students can also
finish any section by hand. Every section needs exactly one `<Checkpoint>`, and
`npm run lesson:check` enforces that.

Add `?step=4` to a UPGMA or Neighbor-Joining section URL to open it at that step.

## Further reading

Each lesson lists its scientific articles under `readings` in `lesson.config.ts`.
They show at the end of the sections they name, and all together after the last
section. Check every link before adding one.

## Adding a lesson

Copy `lessons/_template/`, follow the steps in its `lesson.config.ts`, and run
`npm run lesson:check`.

## Not done yet

- Sound effects, and dragging Pip to another corner
- Playwright end-to-end tests, and accessibility checks in CI
- Translation support: text still lives in components and MDX
- Quiz question types beyond multiple choice, and a printable lesson summary
- Lesson 2 (pairwise alignment), and deployment
- A biology instructor's content review and student usability tests
