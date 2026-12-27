/** Content checks for every registered lesson plus the template. Run with `npm run lesson:check`. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { datasets, matrixDatasets } from "@/app/datasets";
import { lessons, upcoming } from "@/app/lessons";
import glossary from "@/content/glossary.json";
import template from "../lessons/_template/lesson.config";

const dir = path.resolve(__dirname, "../lessons");

it("every lesson folder is registered", () => {
  const folders = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .map((d) => d.name);
  expect(folders.sort()).toEqual(lessons.map((l) => l.slug).sort());
});

it("every lesson in the garden asks its own question and has its own plant", () => {
  const garden = [...lessons, ...upcoming];
  for (const l of garden) expect(l.question && l.blurb, l.slug).toBeTruthy();
  for (const key of ["slug", "shortTitle", "question", "plant"] as const)
    expect(new Set(garden.map((l) => l[key])).size, `${key} is used once`).toBe(garden.length);
});

describe.each([...lessons, template].map((l) => [l.slug, l] as const))("%s", (slug, lesson) => {
  const read = (file: string) => readFileSync(path.join(dir, slug, file), "utf8");

  it("has a complete manifest", () => {
    expect(lesson.title && lesson.shortTitle).toBeTruthy();
    expect(lesson.bowColor).toMatch(/^#[0-9a-f]{6}$/i);
    expect(lesson.objectives.length).toBeGreaterThan(0);
    expect(new Set(lesson.sections.map((s) => s.id)).size).toBe(lesson.sections.length);
    for (const reserved of ["sandbox", "burrow"]) expect(lesson.sections.map((s) => s.id)).not.toContain(reserved);
    for (const s of lesson.sections) {
      expect(lesson.layers[s.layer], `${s.id} needs a layer that exists`).toBeTruthy();
      expect(s.find.name && s.find.line, `${s.id} needs a find`).toBeTruthy();
    }
    expect(new Set(lesson.sections.map((s) => s.find.art)).size, "every find is different").toBe(lesson.sections.length);
  });

  it("only names datasets and glossary terms that exist", () => {
    for (const d of lesson.datasets) expect({ ...datasets, ...matrixDatasets }).toHaveProperty(d);
    for (const t of lesson.glossary) expect(Object.keys(glossary)).toContain(t);
  });

  it("links every further reading, and only to sections that exist", () => {
    for (const r of lesson.readings) {
      expect(r.url, r.title).toMatch(/^https:\/\//);
      expect(r.title && r.authors && r.source && r.why && r.topic, r.url).toBeTruthy();
      for (const id of r.sections) expect(lesson.sections.map((s) => s.id)).toContain(id);
    }
  });

  it("uses every section file it has", () => {
    const onDisk = readdirSync(path.join(dir, slug)).filter((f) => f.endsWith(".mdx"));
    expect(onDisk.sort()).toEqual(lesson.sections.map((s) => s.file).sort());
  });

  it("gives every checkpoint its own id", () => {
    const ids = lesson.sections.flatMap((s) => [...read(s.file).matchAll(/<Checkpoint id="([^"]+)"/g)].map((m) => m[1]));
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe.each(lesson.sections.map((s) => [s.id, s] as const))("section %s", (_, section) => {
    it("can be finished, and its content is valid", () => {
      expect(existsSync(path.join(dir, slug, section.file))).toBe(true);
      const mdx = read(section.file);
      // Without exactly one Checkpoint the section (and so the lesson) can never be completed.
      expect(mdx.match(/<Checkpoint /g) ?? [], "needs exactly one <Checkpoint>").toHaveLength(1);
      expect(mdx, "the page shows the title already").not.toMatch(/^#{1,2} /);
      const moves = mdx.match(/<Move\b/g) ?? [];
      expect(mdx.match(/<Dig>/g) ?? [], "wrap the section in one <Dig>").toHaveLength(1);
      expect(moves.length, "a section is 3 to 6 moves").toBeGreaterThanOrEqual(3);
      expect(moves.length, "a section is 3 to 6 moves").toBeLessThanOrEqual(6);
      for (const [pick] of mdx.matchAll(/<Pick\b[\s\S]*?\]\}/g)) {
        const answer = Number(pick.match(/answer=\{(\d+)\}/)?.[1] ?? NaN);
        const options = [...pick.matchAll(/\{ text: "(?:[^"\\]|\\.)+"(, note: "(?:[^"\\]|\\.)+")? \}/g)];
        expect(options.length, pick).toBeGreaterThanOrEqual(2);
        expect(options[answer], `answer={${answer}} isn't one of the options`).toBeTruthy();
        // Every wrong option explains itself; the right one doesn't need to.
        options.forEach((o, i) => expect(!!o[1], `"${o[0]}"`).toBe(i !== answer));
      }
      for (const [, t] of mdx.matchAll(/<Term term="([^"]+)"/g)) expect(Object.keys(glossary)).toContain(t);
      for (const [, d] of mdx.matchAll(/ dataset="([^"]+)"/g)) expect(Object.keys(datasets)).toContain(d);
      for (const [, say] of mdx.matchAll(/<Pip say="([^"]+)"/g))
        expect(say.split(/\s+/).length, `Pip says too much: "${say}"`).toBeLessThanOrEqual(25);
    });
  });
});
