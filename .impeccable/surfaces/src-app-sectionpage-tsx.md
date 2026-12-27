---
version: 2
slug: "src-app-sectionpage-tsx"
primary_target: "src/app/SectionPage.tsx"
related_targets: ["src/app/GardenPage.tsx", "src/app/BurrowPage.tsx", "src/content/Dig.tsx"]
---

# Surface brief: Deep Dig (garden home, burrow, section pages)

Scope: whole web app. Home and section pages carry equal weight.
Audience: undergrad biology students, self-paced on own laptops and phones. Funny, never babyish.
Memorable moment: two tunnels meeting at the right depth.

THESIS: Depth is time. Students dig down through soil to the shared ancestor, so the screen itself teaches that deeper means older.

OWN-WORLD: Sky is today; topsoil, clay, rock and bedrock get darker with age. Lilita One for short headings and big numbers, Rubik for everything read. Rounded rooms are lessons; cracked slabs are challenges. Animals, finds and Pip share one flat style and one ink outline.

RULES
- Yellow means "do this next": main button, current room, current selection. Nothing else.
- One question and one main button per screen, always at the bottom. Close top left, hint top right.
- Only pressable things have a thick bottom edge.
- Trees and tunnels sit on rock, where they pass 3:1 contrast. On clay they don't.
- DNA letter colors are a separate colorblind-safe set, always paired with the letter.
- Nothing under 14px. Touch targets of 48px. Animations under half a second, except the find rising. Calm motion turns movement into fades.

HOME: the garden, not one lesson. "Pip's Bio Garden" is the biggest thing on the page. Each lesson is a plant shaped like its idea; picking one shows its question in the soil. Planned lessons say "Planned" and never get a yellow button. The section map does not appear here.

BURROW (/lessons/<slug>/burrow): one lesson's map, with one Start or Continue button. On phones one layer is open at a time; laptops show all four.
