# PLAN.md — "Pip's Bio Garden"
### A whimsical, interactive bioinformatics tutorial site, guided by a Maltese dog

---

## 0. Decisions so far

| Topic | Decision |
|---|---|
| First lesson | **Phylogenetic tree building** (distance methods: UPGMA → Neighbor-Joining) |
| Audience | **Biology students**: they know evolution and DNA but are new to algorithms. No coding needed |
| Mascot | **Pip, a Maltese dog**. Pip is the logo, the **guide** (hint bubbles) and **reacts to progress** (cheers, tilts head, sniffs around) |
| Stack | **React + D3** (Vite + TypeScript), lessons written in **MDX** |

Working name: **Pip's Bio Garden**. The garden idea fits the first lesson: trees grow from seeds (sequences), and every lesson becomes a new "plot" in the garden. The name can change later.

---

## 1. Goals

1. **It is a real tutorial.** Each lesson has learning objectives, explanation, guided practice, independent practice and a short check. The student should be able to do UPGMA by hand afterward.
2. **The student learns by doing.** In every step the student acts (clicks, drags, predicts, fixes something). Text is short and comes next to the visual it explains.
3. **It feels whimsical but stays clear.** Soft colors, hand-drawn touches, bouncy motion and a cute guide, without hiding the science. Playful styling goes around the data, never into it.
4. **It scales.** Adding lesson #2 (e.g. sequence alignment) means writing one MDX file plus any new widgets. The shell, step engine, mascot, progress tracking and quiz system don't change.

### Non-goals (for v1)
- No user accounts or backend. Progress is saved in `localStorage`.
- No real large-scale analysis (no uploading 10,000 sequences). Lesson datasets are small and hand-picked.

---

## 2. Visual identity & whimsy

### 2.1 Pip, the Maltese
- **Look:** a small, round, fluffy white Maltese with a top-knot bow. The bow color changes per lesson (green for Trees, blue for Alignment...). Big dark eyes and a black button nose are the only strong-contrast features, so Pip reads well at 32px.
- **Logo:** Pip's head peeking out of a leaf, next to the wordmark "Pip's Bio Garden" in a rounded hand-lettered font.
- **Format:** hand-made **SVG** with named groups (`#ears`, `#tail`, `#eyes`, `#mouth`, `#bow`) so CSS/Framer Motion can animate parts without sprite sheets. Optional later: Lottie or Rive for richer animation.
- **Expressions (mascot state machine):**

| State | Trigger | Animation |
|---|---|---|
| `idle` | default | slow breathing, blinks every 4–7 s, ear twitch now and then |
| `talking` | new hint/explanation | mouth opens, bubble pops in |
| `thinking` | student hasn't acted for 20 s | head tilt, "?" floats up |
| `happy` | correct action | tail wag, little hop, sparkles |
| `oops` | wrong action | head tilt + one ear down, gentle wobble (never "fail" sounds) |
| `celebrate` | lesson/section complete | zoomies around the screen edge, confetti made of tiny leaves and bones |
| `sleepy` | tab idle > 3 min | curls up, "zzz". Wakes on any input |
| `sniffing` | student explores freely (sandbox) | nose to the ground, follows cursor a bit |

- **Voice:** warm, short, a little silly, never mocking. Max ~25 words per bubble. Example lines:
  - Hint: *"Psst — look for the two sequences that are the closest friends. Smallest number wins!"*
  - Oops: *"Hmm, sniff again! 0.42 isn't the smallest. Try the cell glowing… oh wait, I'm not supposed to tell you 🐾"*
  - Happy: *"Woof! Human and chimp merge first. Makes sense, right?"*
- Pip can be **muted / minimized** to a small paw icon (an accessibility and preference setting).

### 2.2 Look & feel
- **Palette:** cream paper background (`#FFF9F0`), sage green, soft peach, sky blue, lavender, and Pip-white. Data colors come from a separate, colorblind-safe palette checked for contrast (don't reuse decorative pastels for data).
- **Type:** rounded display font for headings (e.g. *Fredoka* or *Baloo 2*), a very readable body font (*Nunito* / *Atkinson Hyperlegible*), monospace for sequences (*JetBrains Mono*), with each base color-coded.
- **Texture:** subtle paper grain, wobbly hand-drawn borders on cards (SVG filter or `rough.js`), paw-print step markers, leaf-shaped progress dots.
- **Motion:** spring-based (Framer Motion), short (150–400 ms) and meaningful. All motion respects `prefers-reduced-motion`; with that setting, animations become fades and confetti is off.
- **Sound (optional, off by default):** soft "boop" for correct actions, a tiny "woof" on completion.

---

## 3. Lesson 1: "Growing Family Trees from DNA"

### 3.1 Learning objectives
By the end, the student can:
1. Explain what a phylogenetic tree shows (and what branch lengths, nodes and the root mean).
2. Compute a **p-distance** between two aligned sequences, and explain why the **Jukes–Cantor correction** is needed.
3. Build a **distance matrix**.
4. Run **UPGMA** by hand on a 4–6 taxon matrix.
5. Explain UPGMA's **molecular clock assumption** and when it fails.
6. Describe how **Neighbor-Joining** fixes this, and compare the two trees.
7. Read **bootstrap support** values and judge how confident a tree is.

### 3.2 Story/dataset
Use a small, real-flavored but simplified dataset, e.g. a short stretch of mitochondrial DNA (~30 bp, pre-aligned) for **Human, Chimp, Gorilla, Orangutan, Gibbon**. Then a bonus "dog breeds" dataset in Pip's honor (Maltese, Bichon, Poodle, Wolf, Fox) for independent practice. Datasets are stored as JSON with a citation/notes field saying they are simplified for teaching.

### 3.3 Section-by-section design

Each section = a **scene**: short text (left/top), a main interactive visual (center), Pip + hint bubble (corner), and a "Check yourself" mini task at the end.

| # | Section | What the student *does* | Main widget(s) |
|---|---|---|---|
| 1 | **Why trees?** | Drag 5 animal cards onto a blank tree to guess their relationships. Pip reveals the real tree and highlights differences. Point: intuition can be wrong; we need a method. | `TreeGuessBoard` |
| 2 | **Reading a tree** | Tap parts of a tree (leaf, internal node, root, branch). Rotate a node and see that the tree means the same thing ("trees are mobiles, not ladders"). | `TreeAnatomyExplorer` |
| 3 | **Mutations over time** | Press "Let time pass" and watch an ancestral sequence split and gain random mutations along branches. A slider controls the mutation rate. | `EvolutionSimulator` |
| 4 | **Counting differences (p-distance)** | Two sequences are shown aligned. Click every mismatch; a counter fills up; p = mismatches / length is computed live. | `SequencePairCompare` |
| 5 | **Hidden mutations (Jukes–Cantor)** | Simulation shows the same site mutating twice (A→G→A), so it's invisible. A graph of observed p vs true distance shows the curve flattening. Drag a point and read the JC-corrected distance. | `MultipleHitsDemo`, `JCCurvePlot` |
| 6 | **The distance matrix** | Fill in the remaining empty cells of a matrix by comparing pairs (some pre-filled). Hovering a cell highlights both sequences. Pip points out symmetry. | `DistanceMatrix` (editable mode) |
| 7 | **UPGMA, guided** | Step through the algorithm: (a) *click* the smallest cell → (b) those two leaves merge and a branch grows in the tree panel → (c) *predict* the new averaged distances before the matrix updates → repeat. Pip checks each action. | `DistanceMatrix` + `TreeCanvas` + `StepController` |
| 8 | **UPGMA, on your own** | Same widget, hints off (Pip hints only on request, "sniff for a hint" button). Dog breed dataset. | same, `mode="practice"` |
| 9 | **When UPGMA lies** | Dataset where one lineage evolves fast. UPGMA groups the wrong pair. A side-by-side "true tree vs UPGMA tree" shows the mistake. A slider changes one lineage's rate and the student watches the tree break. | `RateVariationLab`, `TreeCompare` |
| 10 | **Neighbor-Joining** | Guided walk through NJ on the same data. Show the Q-matrix as a heatmap next to the distance matrix. Student clicks the minimum Q cell. The unrooted tree grows as a radial layout. NJ gets the right answer. | `QMatrixView`, `TreeCanvas(layout="radial")` |
| 11 | **How sure are we? (Bootstrap)** | Press "Resample" to shuffle columns with replacement and rebuild the tree. Run 100 times fast; support % appears on nodes. Weak nodes wiggle. | `BootstrapRunner` |
| 12 | **Final check + Garden** | 5–7 question quiz (mix of multiple choice, "click the next merge" and "which tree is right?"). Completing it plants a tree in Pip's Garden on the home page. | `Quiz`, `GardenReward` |

**Sandbox (always open, from the header):** paste or edit up to 8 short sequences (or pick a preset), choose UPGMA/NJ, choose p-distance/JC, and step or play. Pip goes into `sniffing` mode.

### 3.4 Pedagogy rules for every lesson
- **Predict → act → see → explain.** Before revealing a step, ask for a prediction when it adds value.
- **Hints in 3 levels:** nudge → specific hint → show me (does the step with animation). Using "show me" never blocks progress, but it's tracked so the quiz can suggest review.
- **Wrong answers get specific feedback** (e.g. "That cell is the *largest* distance; we merge the closest pair").
- **Math is shown but optional:** each formula has a "🦴 Dig deeper" collapsible with the full equation (KaTeX) and a worked example. The main path stays readable for bio students.
- **Glossary chips:** terms like *taxon, clade, OTU, ultrametric* are underlined; hovering shows a short definition card with a tiny Pip.
- **Recap card** at the end of each section (3 bullet takeaways), collected into a printable lesson summary.

---

## 4. Interface layout

```
┌────────────────────────────────────────────────────────────────┐
│ [🐶 Pip's Bio Garden]   Lessons ▾   Garden   Glossary   ⚙️      │  ← top bar
├──────────┬─────────────────────────────────────────────────────┤
│ 🐾 1 Why │  Section title                       (progress leaf) │
│ 🐾 2 Read│  ┌─────────────── narrative (short) ───────────────┐ │
│ 🐾 3 Mut │  └─────────────────────────────────────────────────┘ │
│ ● 4 Dist │  ┌──────────────── interactive stage ──────────────┐ │
│ ○ 5 JC   │  │   matrix panel        │       tree panel         │ │
│ ○ 6 ...  │  │                       │                          │ │
│          │  └─────────────────────────────────────────────────┘ │
│ (paw     │   [◀ Back]  [Step ▶] [Play ⏵] [Reset ↺]   [Next ▸]   │
│  trail)  │                                    ╭──────────────╮  │
│          │                                    │ Pip's bubble │  │
│          │                                  🐶╰──────────────╯  │
└──────────┴─────────────────────────────────────────────────────┘
```

- **Left rail:** "paw trail" of sections. Filled paw = done, glowing = current, outline = locked/optional. Collapses to a bottom sheet on mobile.
- **Stage:** the main interactive area. Uses split panels that stack vertically on narrow screens.
- **Step controller:** shared across all lessons (back / step / play / speed / reset). Keyboard: `←` `→` `space` `r`.
- **Pip dock:** bottom-right. Click Pip to ask for a hint. Pip can be dragged to another corner.
- **Home page = "The Garden":** each lesson is a plant/plot. Completed lessons are in bloom; upcoming ones are sprouts with "coming soon" signs. This is the lesson index and the progress view in one.

### Responsive targets
- Desktop ≥ 1100px: side-by-side panels.
- Tablet 700–1100px: rail collapses to icons.
- Phone < 700px: stacked panels, bottom-sheet navigation, tap targets ≥ 44px. Matrix becomes horizontally scrollable with sticky headers.

---

## 5. Architecture (built for many lessons)

### 5.1 Core idea
Separate **content** (MDX), **algorithms** (pure TS functions that produce step traces), **widgets** (React + D3 visual components) and the **lesson engine** (navigation, steps, progress, mascot). A new lesson only touches content, algorithms and widgets.

```
Lesson MDX ──uses──► Widgets ──read──► Step trace ◄──made by── Algorithm (pure)
     │                  │
     └──registers──► Lesson engine (sections, progress, checks) ──events──► Pip state machine
```

### 5.2 Algorithms produce **traces**
Every algorithm is a pure function that returns the full list of steps, so widgets can go forward, backward, jump and replay without re-running logic:

```ts
type Step<S> = {
  id: string;
  kind: string;            // e.g. "find-min", "merge", "update-row"
  state: S;                // full snapshot (small datasets → cheap)
  highlight?: Highlight[]; // cells, nodes, sequence positions to emphasize
  narration: string;       // short text Pip can say
  expectAction?: Expected; // what the student should click/enter in guided mode
};

function upgmaTrace(matrix: DistanceMatrix): Step<UpgmaState>[];
function njTrace(matrix: DistanceMatrix): Step<NjState>[];
function pDistance(a: string, b: string): number;
function jukesCantor(p: number): number;
function bootstrap(aln: Alignment, reps: number, method): SupportMap;
```

These live in `/src/algorithms` and are unit-tested against textbook examples and against a reference (e.g. Biopython/`scikit-bio` output stored as fixtures).

### 5.3 Lesson manifest
Each lesson folder has a `lesson.config.ts` + MDX sections:

```ts
export default defineLesson({
  slug: "phylogenetic-trees",
  title: "Growing Family Trees from DNA",
  bowColor: "#7BC47F",
  level: "beginner",
  minutes: 45,
  objectives: [...],
  prerequisites: [],                // e.g. ["what-is-dna"]
  sections: [
    { id: "why-trees", file: "01-why-trees.mdx", checkpoint: true },
    { id: "upgma-guided", file: "07-upgma.mdx", checkpoint: true },
    ...
  ],
  datasets: ["primates-mtdna", "dog-breeds"],
  glossary: ["taxon", "clade", "ultrametric", ...],
  quiz: "quiz.json",
});
```

The home Garden, navigation, progress bar and sitemap are all generated from these manifests.

### 5.4 MDX authoring example
```mdx
## Your first merge

<Pip say="Which two primates are the closest friends?" />

<UpgmaPlayground dataset="primates-mtdna" mode="guided" distance="jc" />

<Checkpoint id="first-merge" expect={{ action: "merge", pair: ["Human", "Chimp"] }} />

<DigDeeper title="The averaging formula">
  $$ d_{(ij),k} = \frac{n_i\,d_{ik} + n_j\,d_{jk}}{n_i + n_j} $$
</DigDeeper>
```

### 5.5 Shared widget library (`/src/widgets`)
Reusable across future lessons:
- `SequenceView`: colored bases, mismatch marks, column selection (also for alignment and motif lessons).
- `Matrix`: heatmap/editable/clickable matrix with highlights (also for alignment DP grids).
- `TreeCanvas`: D3 `d3-hierarchy` tree; layouts: rectangular, radial, unrooted. Animated node merge, branch growth, support labels, node rotation.
- `StepController` + `useTrace()` hook.
- `Plot`: small line/scatter plots (D3 scales + React rendering).
- `Quiz`, `Checkpoint`, `Predict`, `DigDeeper`, `Glossary`, `RecapCard`.

**React vs D3 split:** React owns the DOM/SVG elements; D3 is used for math (scales, `d3-hierarchy` layouts, `d3-shape` paths, `d3-interpolate`). Framer Motion handles transitions. This avoids two libraries fighting over the same DOM and keeps accessibility attributes in React.

### 5.6 Engine & state
- **Zustand** stores: `lessonStore` (current section, step index), `progressStore` (completed checkpoints, hint usage, quiz scores; saved to `localStorage` with a schema version), `pipStore` (mascot state + message queue), `settingsStore` (motion, sound, Pip on/off, theme).
- **Event bus:** widgets emit `action:correct`, `action:wrong`, `step:advance`, `section:complete`, `idle`. The Pip state machine (XState or a small reducer) listens and picks expression + line. Lines live in `/content/pip-lines/<lesson>.json` so writers can edit them without touching code.

### 5.7 Folder structure
```
pips-bio-garden/
├─ src/
│  ├─ app/            # routes, layout, top bar, Garden home
│  ├─ engine/         # lesson loader, step controller, checkpoints, progress
│  ├─ pip/            # Pip SVG, animations, state machine, bubble
│  ├─ widgets/        # shared visual components (React + D3)
│  ├─ algorithms/     # pure TS: distances, upgma, nj, bootstrap (+ tests)
│  ├─ theme/          # tokens, fonts, rough borders, motion presets
│  └─ lib/            # utils, a11y helpers, storage
├─ lessons/
│  ├─ phylogenetic-trees/
│  │  ├─ lesson.config.ts
│  │  ├─ 01-why-trees.mdx … 12-final-check.mdx
│  │  ├─ widgets/     # lesson-specific widgets (e.g. RateVariationLab)
│  │  ├─ datasets/    # primates-mtdna.json, dog-breeds.json
│  │  └─ quiz.json
│  └─ _template/      # copy this to start a new lesson
├─ content/pip-lines/
├─ public/
└─ tests/             # unit (Vitest), component (Testing Library), e2e (Playwright)
```

### 5.8 Routing
- `/` → Garden (lesson index)
- `/lessons/:slug` → lesson overview (objectives, time, prerequisites)
- `/lessons/:slug/:section` → section
- `/lessons/:slug/sandbox`
- `/glossary`, `/about`
Deep links to a section **and step** (`?step=5`) so teachers can share an exact moment.

---

## 6. Adding a new lesson (scalability checklist)

1. `cp -r lessons/_template lessons/<new-slug>`
2. Fill `lesson.config.ts` (title, bow color, objectives, sections).
3. Write algorithm trace functions in `src/algorithms/<topic>/` + tests.
4. Reuse shared widgets; add lesson-specific ones in `lessons/<slug>/widgets/`.
5. Write MDX sections with `<Pip>`, `<Checkpoint>`, `<Predict>`, `<DigDeeper>`.
6. Add Pip lines and quiz JSON.
7. Run `npm run lesson:check <slug>`: validates manifest, checkpoints, glossary links and datasets.
8. The lesson appears in the Garden automatically.

**Candidate future lessons** (each reuses ≥ 2 shared widgets):
- Pairwise alignment (Needleman–Wunsch / Smith–Waterman): `Matrix`, `SequenceView`
- BLAST intuition (seeds and extension): `SequenceView`
- De Bruijn genome assembly: new `GraphCanvas`
- HMM gene finding (Viterbi): `Matrix`, `SequenceView`
- Motif finding / PWMs and sequence logos
- RNA-seq differential expression: `Plot`
- Maximum likelihood trees (follow-up to Lesson 1): `TreeCanvas`

---

### The R path

Four lessons in base R for students who have never coded: Talking to R (built: sums, names, text, mending errors, vectors, functions, a practice challenge, picking values, TRUE/FALSE, filtering, a first plot, a final check), then tables, plots, and writing functions.
One new idea per section. Each is watched once, then practised as tap tiles, fill the gap, type the line. Mending, mixed practice and the final check add nothing new and are typed throughout.

---

## 7. Accessibility & inclusivity
- WCAG 2.1 AA: contrast, focus rings, full keyboard use of matrix (arrow keys between cells, `Enter` to select) and tree (arrow keys between nodes).
- Every visual has a **text twin**: screen-reader descriptions generated from the current step ("Merged Human and Chimp at height 0.05. Four clusters remain.") via `aria-live`.
- Base colors in sequences also use letter shapes, never color alone. Colorblind-safe data palette.
- `prefers-reduced-motion` respected; Pip can be turned off; sound off by default.
- Plain-language writing, target reading level ~grade 10 for main text.
- i18n-ready: all UI strings and Pip lines in JSON (`react-i18next`).

---

## 8. Quality & testing
- **Algorithm correctness:** Vitest unit tests vs. worked textbook examples and fixtures from a reference implementation. Property tests (e.g. UPGMA trees are ultrametric; NJ recovers additive trees exactly).
- **Widgets:** Testing Library for interactions (clicking a wrong cell triggers `action:wrong`).
- **E2E:** Playwright runs through Lesson 1 in guided mode, including keyboard-only and reduced-motion passes.
- **Visual regression:** Playwright screenshots of key steps.
- **Accessibility:** axe checks in CI.
- **Content review:** a biology instructor reviews the science and wording; 3–5 bio students do think-aloud usability tests before launch.

---

## 9. Tech summary
| Layer | Choice |
|---|---|
| Build | Vite + React 18 + TypeScript |
| Content | MDX (`@mdx-js/rollup`), KaTeX for math |
| Visuals | D3 (`d3-hierarchy`, `d3-scale`, `d3-shape`, `d3-interpolate`), SVG, `rough.js` for hand-drawn borders |
| Animation | Framer Motion; Pip as animated SVG (Rive/Lottie optional later) |
| State | Zustand + XState (Pip) |
| Routing | React Router |
| Testing | Vitest, Testing Library, Playwright, axe-core |
| Hosting | Static (Netlify / Vercel / GitHub Pages). No backend in v1 |
| Analytics (optional) | Privacy-friendly (Plausible), only anonymous step completion / hint usage |

---

## 10. Milestones

| Phase | Deliverable | Rough effort |
|---|---|---|
| **M0 Design** | Pip character sheet (all 8 expressions), logo, style tiles, Figma wireframes for Garden + lesson page | 1–2 wks |
| **M1 Engine** | App shell, routing, lesson manifest loader, MDX pipeline, StepController, progress store, Pip dock with state machine | 2 wks |
| **M2 Algorithms** | p-distance, JC, UPGMA/NJ traces, bootstrap + full tests | 1 wk |
| **M3 Core widgets** | `SequenceView`, `Matrix`, `TreeCanvas` (3 layouts), `Plot` | 2 wks |
| **M4 Lesson 1 content** | 12 sections, datasets, Pip lines, quiz, sandbox | 2–3 wks |
| **M5 Polish** | Whimsy pass (micro-animations, confetti, sounds), a11y audit, mobile, reduced motion | 1 wk |
| **M6 Test & launch** | Student usability tests, instructor review, fixes, deploy | 1 wk |
| **M7 Prove scalability** | Build Lesson 2 (pairwise alignment) using the template; record what needed engine changes | 2 wks |

---

## 11. Open questions
1. Final site name: "Pip's Bio Garden" or something else? Should the dog be named Pip?
2. Who draws Pip: commissioned illustrator, or generated in-house as SVG?
3. Should Lesson 1 include a short **multiple sequence alignment** primer, or assume sequences come pre-aligned (current plan)?
4. Do teachers need a "classroom mode" (projector-friendly layout, hide answers) in v1?
5. Should learners be able to export their tree (Newick / PNG) from the sandbox?