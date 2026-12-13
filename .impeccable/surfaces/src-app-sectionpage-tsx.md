---
version: 1
slug: "src-app-sectionpage-tsx"
primary_target: "src/app/SectionPage.tsx"
related_targets: ["src/app/GardenPage.tsx"]
---

# Surface brief: Pip's Bio Garden app shell (Garden home + lesson section pages)

Scope: whole web app, Read mode (the student understands an algorithm by acting on it). Home (lesson index) and lesson section pages carry equal weight.
Audience: undergrad biology students, self-paced on own laptops/phones. Must not feel corporate; must stay legible for matrices, sequences, trees.
Memorable moment: bands migrating down your lane as you finish sections; Pip reacting beside the work.
Build path: code-led (no image generation available).
Unresolved: future lesson names shown as "coming soon" lanes come from PLAN.md's candidate list.

## Direction contract

THESIS: Every lesson is a gel run. Sections are bands that migrate down the student's lane as they learn; the interactive widget sits on the gel like a sample under study. Refuses the category default of white course cards, a top progress bar, and flat spot illustrations.

OWN-WORLD: Pale translucent agarose ground with lighter slab panels and inset wells; bench-navy ink; loading-dye accents (bromophenol blue primary, xylene-cyanol teal, orange-G for "you are here" flags, cresol pink for celebration); lane-green bow for the Trees lesson. Off-white lab-tape labels in a marker hand. Stained bands as soft-edged pills. Pressable buttons with a hard ink bottom edge. Data colors are a separate colorblind-safe set, always paired with letters/values.

STORY: The student sees their lesson lane, knows exactly how far they've run, opens a section, acts in the widget while Pip coaches from the bench corner, finishes, and watches the band stain into place.

FIRST VIEWPORT: Home: left, wordmark and a large display line with the Start/Continue action; right (dominant, ~60% width), a gel slab with a ladder lane plus one lane per lesson: Trees lane loaded with 12 bands reflecting progress, later lanes as unloaded wells with tape "soon" labels; Pip peeks over the slab's top edge. Section page: left rail is the lesson's lane (well + 12 labeled bands, current flagged), main column holds prose (≤68ch) and the gel-slab stage; Pip docked bottom-right.

FORM: Gel Run, candidate 7 of 7 on the grounded list; seed key 6123173e. Raises: one lane module governs every page (Swiss wall); progress is a mark in a fixed cell, stained/flagged/hollow, never color alone (timetable); prose never boxed, only slab and stage enclosed (cracktro); the stopped-at section carries a tape flag, re-flagged on return (cutting bench); motion runs in named phases loaded/running/stained (cyclorama).

Signature interaction: band migration (home on load, section band on checkpoint completion); reduced motion becomes a fade.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
