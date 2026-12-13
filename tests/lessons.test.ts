/** Content checks for every registered lesson plus the template. Run with `npm run lesson:check`. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { datasets, matrixDatasets } from "@/app/datasets";
import { lessons } from "@/app/lessons";
import glossary from "@/content/glossary.json";
import template from "../lessons/_template/lesson.config";

const dir = path.resolve(__dirname, "../lessons");

it("every lesson folder is registered", () => {
  const folders = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .map((d) => d.name);
  expect(folders.sort()).toEqual(lessons.map((l) => l.slug).sort());
});

describe.each([...lessons, template].map((l) => [l.slug, l] as const))("%s", (slug, lesson) => {
  const read = (file: string) => readFileSync(path.join(dir, slug, file), "utf8");

  it("has a complete manifest", () => {
    expect(lesson.title && lesson.shortTitle).toBeTruthy();
    expect(lesson.bowColor).toMatch(/^#[0-9a-f]{6}$/i);
    expect(lesson.objectives.length).toBeGreaterThan(0);
    expect(new Set(lesson.sections.map((s) => s.id)).size).toBe(lesson.sections.length);
    expect(lesson.sections.map((s) => s.id)).not.toContain("sandbox"); // reserved route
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
      for (const [, t] of mdx.matchAll(/<Term term="([^"]+)"/g)) expect(Object.keys(glossary)).toContain(t);
      for (const [, d] of mdx.matchAll(/ dataset="([^"]+)"/g)) expect(Object.keys(datasets)).toContain(d);
      for (const [, say] of mdx.matchAll(/<Pip say="([^"]+)"/g))
        expect(say.split(/\s+/).length, `Pip says too much: "${say}"`).toBeLessThanOrEqual(25);
    });
  });
});
