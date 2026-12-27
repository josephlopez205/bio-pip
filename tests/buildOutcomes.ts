import type { WebR } from "webr";
import { evaluate } from "@/r/evaluate";
import type { Outcomes, RExample, RTask } from "@/r/task";

/** Ask real R about every line the lesson knows in advance. */
export async function buildOutcomes(webR: WebR, tasks: RTask[], examples: RExample[]): Promise<Outcomes> {
  const out: Outcomes = {};
  const all = [
    ...examples.map((e) => ({ id: e.id, setup: e.setup, check: undefined, codes: [e.code] })),
    ...tasks.map((t) => ({ id: t.id, setup: t.setup, check: t.check, codes: [t.solution, ...(t.starter ? [t.starter] : []), ...(t.tries ?? [])] })),
  ];
  for (const { id, setup, check, codes } of all) {
    const before = (await evaluate(webR, { code: "", setup }, false)).stored;
    const lines: Outcomes[string]["lines"] = {};
    for (const code of new Set(codes)) lines[code] = await evaluate(webR, { code, setup, check }, false);
    out[id] = { before, lines };
  }
  return out;
}
