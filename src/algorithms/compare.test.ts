import { describe, expect, it } from "vitest";
import { cladesOf, fastLineageMatrix, hasSplit } from "./compare";
import { njFinalTree } from "./nj";
import { upgmaFinalTree } from "./upgma";

const truth = (tree: Parameters<typeof hasSplit>[0]) => hasSplit(tree, ["A", "B"]) && hasSplit(tree, ["C", "D"]);

describe("hasSplit", () => {
  it("ignores where the root sits", () => {
    const leaf = (m: string) => ({ members: [m] });
    const ladder = {
      members: ["1", "2", "3", "4"],
      children: [
        { members: ["1", "2", "3"], children: [{ members: ["1", "2"], children: [leaf("1"), leaf("2")] }, leaf("3")] },
        leaf("4"),
      ],
    };
    expect(cladesOf(ladder).has("3,4")).toBe(false);
    expect(hasSplit(ladder, ["3", "4"])).toBe(true); // same unrooted tree as ((1,2),(3,4))
    expect(hasSplit(ladder, ["1", "3"])).toBe(false);
  });
});

describe("fastLineageMatrix", () => {
  it("is clock-like at rate 1", () => {
    expect(fastLineageMatrix(1).values).toEqual([
      [0, 4, 6, 6, 10],
      [4, 0, 6, 6, 10],
      [6, 6, 0, 4, 10],
      [6, 6, 4, 0, 10],
      [10, 10, 10, 10, 0],
    ]);
  });

  it("UPGMA is right while the clock roughly holds, then really breaks the A-B pair", () => {
    for (const r of [1, 1.5]) expect(truth(upgmaFinalTree(fastLineageMatrix(r)))).toBe(true);
    for (const r of [2.5, 3, 4, 6]) expect(hasSplit(upgmaFinalTree(fastLineageMatrix(r)), ["A", "B"])).toBe(false);
  });

  it("at high rates UPGMA throws the fast lineage out past the outgroup", () => {
    expect(cladesOf(upgmaFinalTree(fastLineageMatrix(5))).has("A,C,D,E")).toBe(true);
  });

  it("Neighbor-Joining recovers the true tree at every rate", () => {
    for (let r = 1; r <= 6; r += 0.5) expect(truth(njFinalTree(fastLineageMatrix(r)))).toBe(true);
  });
});
