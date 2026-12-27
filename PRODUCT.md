# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Undergraduate biology students who know evolution and DNA but are new to algorithms and have never coded. The R lessons start from there; the others need no code. They work through lessons self-paced on their own devices (laptops and phones), usually outside class, after an instructor points them to the site.

## Product Purpose

Pip's Bio Garden is an interactive bioinformatics tutorial site. Each lesson teaches one algorithm by having the student act at every step (pick, dig, fill in). Success: after Lesson 1 a student can build a UPGMA tree by hand, explain the molecular-clock assumption, and say why Neighbor-Joining fixes it.

## Positioning

The algorithms run for real on the page: every matrix, tree, and support value the student sees is computed live from step traces, not drawn as static figures. A guide character, Pip, coaches the student through each step.

## Operating Context

- Self-paced study on personal laptops and phones; no accounts, progress saved in the browser.
- Lessons are MDX sections made of 3 to 6 full-screen moves with one button each, optional "Dig deeper" math, and a reward. Three sections are challenges, including a final check.
- Motivation without pressure: visible mastery that only improves, a find per section, a daily goal of 3 rounds, and this week's walks. No lives, timers, leaderboards or streaks to lose.
- Lesson 1 (phylogenetic trees: p-distance, Jukes–Cantor, UPGMA, Neighbor-Joining, bootstrap) is complete. "Talking to R" (R basics, the first of four R lessons) is complete too: twelve sections, from a first sum to a labelled bar plot. More lessons are planned. The home page is the whole garden, one plant per lesson, with planned ones marked "Planned"; each lesson's map of sections (its burrow) is a page of its own.

## Capabilities and Constraints

- React + Vite + TypeScript, D3 for math/layout, MDX content, KaTeX math, Zustand state. Static hosting, no backend.
- R runs in the browser through webR, loaded on demand from its CDN, only in R lessons. It starts by itself when a section or the practice yard opens; the lesson page says how big the download is.
- Datasets are small and simplified for teaching; they must be labeled as such.
- Undecided: final site name, whether a classroom/projector mode is needed later, sound effects.

## Brand Commitments

- Name: "Pip's Bio Garden" (working name).
- Mascot (binding): Pip, a small, round, fluffy white Maltese with a top-knot bow whose color changes per lesson (green for the trees lesson). Big dark eyes and a black button nose are the only strong-contrast features so Pip reads at 32px. Pip is the logo, the guide, and reacts to progress (idle, talking, thinking, happy, oops, celebrate, sleepy, sniffing).
- Voice: warm, short, a little silly, never mocking; at most ~25 words per bubble. Wrong answers are met gently, never with "fail" framing.
- Playful styling goes around the data, never into it. Data colors stay separate from decorative colors.
- PLAN.md section 2's palette and fonts are a starting point, not binding.

## Evidence on Hand

- Full product plan: PLAN.md.
- Lesson 1 content: lessons/phylogenetic-trees/*.mdx, datasets in lessons/phylogenetic-trees/datasets/.
- No testimonials, usage data, or institutional endorsements exist; do not invent any.

## Product Principles

1. The student acts at every step; text is short and sits next to the visual it explains.
2. Whimsy never hides the science: the matrix, sequence, and tree stay clear and legible.
3. Mistakes are safe: specific, kind feedback and a path forward.
4. Every new lesson reuses the same shell, engine, mascot, and widgets.

## Accessibility & Inclusion

WCAG 2.1 AA. Full keyboard use, respect for prefers-reduced-motion (animations become fades, no confetti), Pip can be minimized, color never the only signal (bases also carry letters), readable at a grade-10 reading level.
