/**
 * Runs every R exercise in real R, and checks that help fades one step at a time.
 * `npm run r:outcomes` rewrites outcomes.json from R instead of comparing with it.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { WebR } from "webr";
import { evaluate } from "@/r/evaluate";
import { fromTiles, GAP, gapAnswer, MODES, tilesFor, toTiles } from "@/r/task";
import lesson from "../lessons/r-first-words/lesson.config";
import { drills } from "../lessons/r-first-words/drills";
import { ideas } from "../lessons/r-first-words/ideas";
import { examples, tasks } from "../lessons/r-first-words/tasks";
import { buildOutcomes } from "./buildOutcomes";
import { startR } from "./webrNode";

const dir = path.resolve(__dirname, "../lessons/r-first-words");
const file = path.join(dir, "outcomes.json");
/** Sections that only use what's been taught: mending, mixed practice and the final check. */
const NOTHING_NEW = ["break-and-mend", "pips-notebook", "final-check"];

const inOrder = lesson.sections.flatMap((s) => {
  const mdx = readFileSync(path.join(dir, s.file), "utf8");
  return [...mdx.matchAll(/<RTasks ids="([^"]+)"/g)].flatMap((m, set) => m[1].split(" ").map((id) => ({ section: s.id, set, id })));
});
const byId = new Map(tasks.map((t) => [t.id, t]));
const sectionAt = (id: string) => lesson.sections.findIndex((s) => s.id === id);

describe("scaffolding", () => {
  it("uses every task exactly once, and every example", () => {
    expect(inOrder.map((t) => t.id).sort()).toEqual(tasks.map((t) => t.id).sort());
    const mdx = lesson.sections.map((s) => readFileSync(path.join(dir, s.file), "utf8")).join("");
    expect([...mdx.matchAll(/<RWatch id="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(examples.map((e) => e.id).sort());
  });

  it("teaches at most one idea per section", () => {
    for (const s of lesson.sections) {
      const taught = ideas.filter((i) => i.section === s.id);
      expect(taught.length, s.id).toBe(NOTHING_NEW.includes(s.id) ? 0 : 1);
    }
  });

  it("never needs an idea before its section", () => {
    for (const { section, id } of inOrder)
      for (const use of byId.get(id)!.uses) {
        const idea = ideas.find((i) => i.id === use);
        expect(idea, `${id} uses ${use}`).toBeTruthy();
        expect(sectionAt(idea!.section), `${id} uses ${use} too early`).toBeLessThanOrEqual(sectionAt(section));
      }
  });

  const MODE = (id: string) => MODES.indexOf(byId.get(id)!.mode);

  it("takes every new idea from tiles to a gap to a typed line", () => {
    for (const s of lesson.sections) {
      const here = inOrder.filter((t) => t.section === s.id);
      if (NOTHING_NEW.includes(s.id)) {
        for (const t of here) expect(byId.get(t.id)!.mode, `${t.id}: practice of known ideas is typed`).toBe("type");
        continue;
      }
      const idea = ideas.find((i) => i.section === s.id)!.id;
      const fresh = here.filter((t) => byId.get(t.id)!.uses.includes(idea));
      expect(byId.get(fresh[0].id)!.mode, `${s.id} starts with tiles`).toBe("tiles");
      expect(new Set(fresh.map((t) => byId.get(t.id)!.mode)).size, `${s.id} uses all three`).toBe(3);
      expect(byId.get(here[here.length - 1].id)!.mode, `${s.id} ends typed`).toBe("type");
    }
  });

  it("never gives help back or skips a step inside one set", () => {
    for (let i = 1; i < inOrder.length; i++) {
      const [a, b] = [inOrder[i - 1], inOrder[i]];
      if (a.section !== b.section || a.set !== b.set) continue;
      expect(MODE(b.id) - MODE(a.id), `${a.id} then ${b.id}`).toBeGreaterThanOrEqual(0);
      expect(MODE(b.id) - MODE(a.id), `${a.id} then ${b.id}`).toBeLessThanOrEqual(1);
    }
  });

  it("asks for real R before the first gap", () => {
    const first = readFileSync(path.join(dir, lesson.sections[0].file), "utf8");
    const [before] = first.split("<WakeR />");
    for (const [, ids] of before.matchAll(/<RTasks ids="([^"]+)"/g)) for (const id of ids.split(" ")) expect(byId.get(id)!.mode).toBe("tiles");
    expect(first).toContain("<WakeR />");
  });

  it("gives at least six goes in every section, and practises each idea in a later one", () => {
    for (const s of lesson.sections) expect(inOrder.filter((t) => t.section === s.id).length, s.id).toBeGreaterThanOrEqual(6);
    for (const idea of ideas.slice(0, -1)) {
      const later = inOrder.filter((t) => sectionAt(t.section) > sectionAt(idea.section) && byId.get(t.id)!.uses.includes(idea.id));
      expect(later.length, `${idea.id} comes back`).toBeGreaterThanOrEqual(2);
    }
  });

  it.each(tasks.map((t) => [t.id, t] as const))("%s has an easier version that works", (_, t) => {
    expect(!!t.gap, "tiles build the whole line, and the rest can step down to a gap").toBe(t.mode !== "tiles");
    if (t.gap) {
      expect(t.gap.split(GAP)).toHaveLength(2);
      expect(t.gap.replace(GAP, () => gapAnswer(t))).toBe(t.solution);
      expect(fromTiles(toTiles(gapAnswer(t)))).toBe(gapAnswer(t));
    } else expect(fromTiles(toTiles(t.solution))).toBe(t.solution);
    expect(tilesFor(t).length).toBeLessThanOrEqual(9);
    expect(t.hint.split(/\s+/).length).toBeLessThanOrEqual(25);
    expect(t.yes.split(/\s+/).length).toBeLessThanOrEqual(25);
  });
});

describe("in real R", () => {
  let webR: WebR;
  beforeAll(async () => {
    webR = await startR();
  }, 60_000);
  afterAll(() => webR?.close());

  it("the saved outcomes are what R says", async () => {
    const fresh = await buildOutcomes(webR, tasks, examples);
    if (process.env.WRITE_OUTCOMES) writeFileSync(file, JSON.stringify(fresh, null, 1) + "\n");
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(JSON.parse(JSON.stringify(fresh)));

    for (const t of tasks) {
      const { lines } = fresh[t.id];
      if (t.breaks) expect(lines[t.solution].error, t.id).toBeTruthy();
      else expect(lines[t.solution], t.id).toMatchObject({ passed: true, warnings: [] });
      if (t.starter) expect(lines[t.starter].passed, `${t.id} is solved before it starts`).toBe(false);
    }
  }, 60_000);

  it("every practice drill can be solved", async () => {
    for (const drill of drills)
      for (let n = 0; n < 8; n++) {
        const t = drill.make();
        const r = await evaluate(webR, { code: t.solution, setup: t.setup, check: t.check }, false);
        expect(r, `${drill.id}: ${t.solution}`).toMatchObject({ passed: true });
        expect(t.gap!.replace(GAP, () => gapAnswer(t)), drill.id).toBe(t.solution);
        expect(fromTiles(toTiles(gapAnswer(t))), drill.id).toBe(gapAnswer(t));
        if (t.starter) expect((await evaluate(webR, { code: t.starter, setup: t.setup, check: t.check }, false)).passed).toBe(false);
      }
  }, 60_000);
});
