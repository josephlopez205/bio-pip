import { describe, expect, it } from "vitest";
import { upgmaTrace, upgmaLessonTrace, upgmaFinalTree } from "./upgma";
import { buildDistanceMatrix, pDistance } from "./distance";
import { getDataset } from "@/app/datasets";
import type { DistanceMatrix } from "./types";

// Classic textbook example (A,B,C,D)
const matrix: DistanceMatrix = {
  taxa: ["A", "B", "C", "D"],
  values: [
    [0, 17, 21, 31],
    [17, 0, 30, 34],
    [21, 30, 0, 28],
    [31, 34, 28, 0],
  ],
};

describe("upgmaTrace", () => {
  it("merges the closest pair first (A,B)", () => {
    const steps = upgmaTrace(matrix);
    const firstMerge = steps.find((s) => s.kind === "merge")!;
    expect(firstMerge.state.mergesSoFar[0]).toEqual({ a: "A", b: "B", height: 8.5 });
  });

  it("then merges C into the (A,B) cluster, since d(AB,C)=25.5 < d(C,D)=28", () => {
    const steps = upgmaTrace(matrix);
    const merges = steps.filter((s) => s.kind === "merge");
    expect(merges[1].state.mergesSoFar[1]).toEqual({ a: "C", b: "(A,B)", height: 12.75 });
  });

  it("ends with a single root cluster containing all taxa", () => {
    const steps = upgmaTrace(matrix);
    const last = steps[steps.length - 1];
    expect(last.kind).toBe("complete");
    expect(last.state.clusters).toHaveLength(1);
    expect(last.state.clusters[0].members.sort()).toEqual(["A", "B", "C", "D"]);
  });

  it("produces an ultrametric tree (root height 15.5)", () => {
    const tree = upgmaFinalTree(matrix);
    expect(tree.height).toBeCloseTo(15.5);
  });
});

describe("upgmaLessonTrace", () => {
  const steps = upgmaLessonTrace(matrix);

  it("takes find, join and average one at a time, with nothing to average after the last join", () => {
    expect(steps.map((s) => s.kind)).toEqual([
      "init",
      ...["find-min", "join", "average"],
      ...["find-min", "join", "average"],
      ...["find-min", "join"],
      "complete",
    ]);
  });

  it("keeps the chosen pair marked while joining, but not while averaging", () => {
    expect(steps[2].highlight).toEqual(steps[1].highlight);
    expect(steps[3].highlight).toBeUndefined();
  });
});

describe("the primate lesson data", () => {
  // The tree has to match the one drawn in "Reading a tree".
  it("joins Gorilla, then Orangutan, then Gibbon, with only the first round tied", () => {
    const steps = upgmaTrace(buildDistanceMatrix(getDataset("primates-mtdna"), pDistance));
    const groups = steps.filter((s) => s.kind === "merge").map((s) => [...s.state.clusters.slice(-1)[0]!.members].sort().join());
    expect(groups).toEqual([
      "Chimp,Human",
      "Chimp,Gorilla,Human",
      "Chimp,Gorilla,Human,Orangutan",
      "Chimp,Gibbon,Gorilla,Human,Orangutan",
    ]);
    const ties = steps
      .filter((s) => s.kind === "find-min")
      .map(({ state: { distances: d } }) => {
        const pairs = d.flatMap((row, i) => row.slice(i + 1));
        return pairs.filter((v) => Math.abs(v - Math.min(...pairs)) < 1e-9).length;
      });
    expect(ties).toEqual([2, 1, 1, 1]);
  });
});
