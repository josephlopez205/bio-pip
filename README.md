# Pip's Bio Garden

Hands-on bioinformatics lessons for biology students, guided by Pip, a very
small Maltese. See [PLAN.md](PLAN.md) for the full design and
[PRODUCT.md](PRODUCT.md) for the audience and brand.

## Running it

```
npm install
npm run dev            # http://localhost:5173
npm test               # all unit and content tests
npm run lesson:check   # only the lesson content checks, with every R exercise run in real R
npm run r:outcomes     # after changing an R exercise: ask real R again and save its answers
npm run build          # type-check and production build
```

## Layout

- `src/algorithms/`: pure TypeScript. Distances, UPGMA and NJ step traces,
  bootstrap, and tree comparison.
- `src/engine/`: saved progress, mastery and daily goals, settings, Pip's state, the
  event bus, and `useTrace` (back/step/play over any trace).
- `src/widgets/`: shared interactive pieces (pair table, tunnels, trees, sequences,
  plot) and drawings (animals, finds, plants).
- `src/content/`: components lesson authors use in MDX, the glossary, and Pip's
  lines (`pip-lines/default.json`).
- `src/r/`: real R in the browser (webR), its error messages in plain words, and the
  shape of an R exercise.
- `src/pip/`: the mascot, as one SVG with CSS-animated parts, and the sandbox dock.
- `src/app/`: pages and routing. Home is the garden, one plant per lesson; a lesson's
  map is at `/lessons/<slug>/burrow`. `src/theme/`: design tokens and styles.
- `lessons/<slug>/`: one lesson: manifest, MDX sections, datasets, own widgets.

The look is a dig: **depth is time**. Today is the grass, and ancestors lie
deeper the older they are. Yellow means "do this next" and nothing else. Colors,
type and spacing live in `src/theme/tokens.css`.

## How a section works

A section is one `<Dig>` holding 3 to 6 `<Move>`s and one `<Checkpoint>`, the
reward screen. Each move fills the screen and has one main button.

- `<Pick>` asks one question. Every wrong option carries a `note` saying what it
  misses.
- A widget either takes over the main button with `useRunBar` (see
  `src/content/runContext.ts`), or emits `action:correct` with `final: true` to
  unlock a move that has a `task`.
- Students who are stuck get a hint, then "Show me" or "Skip ahead".

`npm run lesson:check` checks all of this.

Finishing a section digs up its find. No hints makes it Polished, one or two
Brushed, more (or skipping) Dug up. It only ever improves, and wrong tries don't
count. The rules are in `src/engine/rewards.ts`.

Add `?step=4` to a UPGMA or Neighbor-Joining section URL to open it at that step.

## R exercises

An R lesson keeps its exercises in `tasks.ts` and names them in MDX: `<RWatch id="..." />`
to watch a line, `<RTasks ids="one two" />` to write some. Every new
idea goes through the same three steps, set by an exercise's `mode`: `tiles`, `gap`, `type`.
Checks look at the result in R, never at how the line was written.

- Tile exercises use answers saved in `outcomes.json`, so they work before R is loaded.
- Typing uses real R. It starts by itself when a section or the practice yard of a lesson
  with `coding: true` opens, and downloads about 15 MB the first time. If it can't load,
  every lesson exercise falls back to tiles.
- `tests/r-tasks.test.ts` fails if an exercise needs an idea that hasn't been taught,
  if a new idea skips a step from tiles to gap to typing, or if a section has fewer than
  six exercises.
- The practice yard (`drills.ts`) makes new questions without end.

## Further reading

Each lesson lists its scientific articles under `readings` in `lesson.config.ts`.
They show on the reward screen of the sections they name, and all together after
the last section. Check every link before adding one.

## Adding a lesson

Copy `lessons/_template/`, follow the steps in its `lesson.config.ts`, and run
`npm run lesson:check`.

## Not done yet

- Sound effects, and dragging Pip to another corner
- Playwright end-to-end tests, and accessibility checks in CI
- Translation support: text still lives in components and MDX
- Quiz question types beyond multiple choice, and a printable lesson summary
- The three R lessons after "Talking to R": tables, plots, and your own functions
- Pairwise alignment, and deployment
- A biology instructor's content review and student usability tests
