import { describe, expect, it } from "vitest";
import { njTrace } from "./nj";
import type { DistanceMatrix } from "./types";

const matrix: DistanceMatrix = {
  taxa: ["A", "B", "C", "D"],
  values: [
    [0, 17, 21, 31],
    [17, 0, 30, 34],
    [21, 30, 0, 28],
    [31, 34, 28, 0],
  ],
};

describe("njTrace", () => {
  it("joins A and B first (minimum Q) with correct branch lengths", () => {
    const steps = njTrace(matrix);
    const firstMerge = steps.find((s) => s.kind === "merge")!;
    const m = firstMerge.state.mergesSoFar[0];
    expect(m).toEqual({ a: "A", b: "B" });

    const abNode = firstMerge.state.clusters.find((c) => c.id === "(A,B)")!;
    const [deltaA, deltaB] = abNode.node.branchLengths!;
    expect(deltaA).toBeCloseTo(5.5);
    expect(deltaB).toBeCloseTo(11.5);
  });

  it("computes updated distances to the new node correctly", () => {
    const steps = njTrace(matrix);
    const afterFirstMerge = steps.find((s) => s.kind === "merge")!;
    const { clusters, distances } = afterFirstMerge.state;
    const uIdx = clusters.findIndex((c) => c.id === "(A,B)");
    const cIdx = clusters.findIndex((c) => c.id === "C");
    const dIdx = clusters.findIndex((c) => c.id === "D");
    expect(distances[uIdx][cIdx]).toBeCloseTo(17);
    expect(distances[uIdx][dIdx]).toBeCloseTo(24);
  });

  it("ends with a single root node spanning all taxa", () => {
    const steps = njTrace(matrix);
    const last = steps[steps.length - 1];
    expect(last.kind).toBe("complete");
    expect(last.state.clusters).toHaveLength(1);
    expect(last.state.clusters[0].node.members.sort()).toEqual(["A", "B", "C", "D"]);
  });
});

describe("njTrace branch lengths with exactly 3 clusters remaining", () => {
  // Additive matrix from a true tree: ((1,2),(3,4)) with leaf1-X=1, leaf2-X=1,
  // leaf3-Y=1, leaf4-Y=9 (rate variation on lineage 4), root edge X-Y=2.
  const rateVariationMatrix: DistanceMatrix = {
    taxa: ["1", "2", "3", "4"],
    values: [
      [0, 2, 4, 12],
      [2, 0, 4, 12],
      [4, 4, 0, 10],
      [12, 12, 10, 0],
    ],
  };

  it("uses the 3-point formula, not a naive half-split, once 3 clusters remain", () => {
    const steps = njTrace(rateVariationMatrix);
    const merges = steps.filter((s) => s.kind === "merge");

    // first merge: leaves 1 and 2 (closest pair), branch lengths 1 and 1
    expect(merges[0].state.mergesSoFar[0]).toEqual({ a: "1", b: "2" });
    const u = merges[0].state.clusters.find((c) => c.id === "(1,2)")!;
    expect(u.node.branchLengths).toEqual([1, 1]);

    // second merge: only 3 clusters remain ((1,2), 3, 4) -> exact 3-point split
    // delta(3) = (d(3,u)+d(3,4)-d(u,4))/2 = 1, delta(u) = (d(3,u)+d(u,4)-d(3,4))/2 = 2
    const second = merges[1];
    expect(second.state.mergesSoFar[1]).toEqual({ a: "3", b: "(1,2)" });
    const v = second.state.clusters.find((c) => c.id === "(3,(1,2))")!;
    const [delta3, deltaU] = v.node.branchLengths!;
    expect(delta3).toBeCloseTo(1);
    expect(deltaU).toBeCloseTo(2);
  });
});
