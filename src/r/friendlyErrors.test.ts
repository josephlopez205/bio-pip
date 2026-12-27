import { describe, expect, it } from "vitest";
import { explainError } from "./friendlyErrors";
import type { Stored } from "./types";

const weights: Stored = { name: "weights", kind: "number", values: ["310"] };

/** Messages copied from real R (webR 0.6.1). */
describe("explainError", () => {
  it.each([
    ["c(1 2)", "<text>:1:5: unexpected numeric constant\n1: c(1 2\n        ^", /comma/, 4],
    ["mean(c(1,2)", "<text>:2:0: unexpected end of input\n1: mean(c(1,2)\n   ^", /Add \) to close/, 11],
    ["weights[2", "<text>:2:0: unexpected end of input\n1: weights[2\n   ^", /Add \] to close/, 9],
    ["310 +", "<text>:2:0: unexpected end of input\n1: 310 +\n   ^", /too soon/, 5],
    ['x <- "brown', "<text>:1:6: unexpected INCOMPLETE_STRING\n1: x <- \"brown\n         ^", /never closes/, 5],
    ["1,000 + 1", "<text>:1:2: unexpected ','\n1: 1,\n     ^", /without a comma/, 1],
    ["310, 285", "<text>:1:4: unexpected ','\n1: 310,\n       ^", /without a comma|inside brackets/, 3],
    ["c(1,2))", "<text>:1:7: unexpected ')'\n1: c(1,2))\n          ^", /too many/, 6],
    ["my pup <- 3", "<text>:1:4: unexpected symbol\n1: my pup\n       ^", /spaces/, 3],
    ["<- 3", "<text>:1:1: unexpected assignment\n1: <-\n    ^", /on its left/, 0],
    ["“a”", "<text>:1:1: unexpected input\n1: “\n    ^", /straight/, 0],
  ])("explains %s", (code, message, means, at) => {
    const e = explainError(message, code);
    expect(e.means).toMatch(means);
    expect(e.at).toBe(at);
    expect(e.says).not.toMatch(/<text>|\n/);
  });

  it("tells a missing name from a wrong capital and a typo", () => {
    expect(explainError("object 'brown' not found", "brown").means).toMatch(/quotes/);
    expect(explainError("object 'Weights' not found", "Weights", [weights]).means).toMatch(/Capitals/);
    expect(explainError("object 'weigths' not found", "weigths", [weights]).means).toMatch(/Did you mean `weights`/);
  });

  it("untangles round and square brackets", () => {
    expect(explainError("$ operator is invalid for atomic vectors", "weights(2)", [weights]).means).toMatch(/square brackets/);
    expect(explainError("object of type 'closure' is not subsettable", "mean[weights]", [weights]).means).toMatch(/round brackets/);
    expect(explainError("<text>:1:9: unexpected '>'\n1: weights[>\n            ^", "weights[> 300]", [weights]).means).toMatch(/on its left/);
  });

  it("keeps every explanation short enough for Pip", () => {
    for (const m of ["object 'x' not found", 'could not find function "Mean"', "non-numeric argument to binary operator", "argument 2 is empty", "anything else"])
      expect(explainError(m, "x").means.split(/\s+/).length).toBeLessThanOrEqual(25);
  });
});
