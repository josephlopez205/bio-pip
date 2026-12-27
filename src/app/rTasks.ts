import type { Outcomes, RExample, RTask } from "@/r/task";
import { examples, tasks } from "../../lessons/r-first-words/tasks";
import outcomes from "../../lessons/r-first-words/outcomes.json";

/** Registry of R exercises, by the ids used in MDX (`<RTasks ids="sum-food sum-share" />`). */
const taskById = new Map<string, RTask>(tasks.map((t) => [t.id, t]));
const exampleById = new Map<string, RExample>(examples.map((e) => [e.id, e]));

export function getTask(id: string): RTask {
  const task = taskById.get(id);
  if (!task) throw new Error(`Unknown R task "${id}"`);
  return task;
}
export function getExample(id: string): RExample {
  const example = exampleById.get(id);
  if (!example) throw new Error(`Unknown R example "${id}"`);
  return example;
}
/** What real R said, worked out ahead of time. Practice drills are made up on the spot, so they have none. */
export const getOutcome = (id: string) => (outcomes as unknown as Outcomes)[id];
