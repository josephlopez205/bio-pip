import { describe, expect, it } from "vitest";
import { leavesOf } from "@/widgets/TreeCanvas";
import { getDataset } from "./datasets";
import { closestTo, growTree, nextBase, randomMutation, shapeOf, variableSites, withLetter } from "./treeDemo";

const al = getDataset("primates-mtdna");

describe("treeDemo", () => {
  it("keeps the rows in their usual order when the tree allows it", () => {
    expect(leavesOf(growTree(al, al.taxa))).toEqual(al.taxa);
  });

  it("finds who a species sits next to", () => {
    const tree = growTree(al, al.taxa);
    expect(closestTo(tree, "Human")).toEqual(["Chimp"]);
    expect(closestTo(tree, "Gorilla").sort()).toEqual(["Chimp", "Human"]);
  });

  it("calls the shape changed only when the branching changes", () => {
    const start = shapeOf(growTree(al, al.taxa));
    const gibbon = withLetter(al, "Gibbon", 0, "C"); // farther out, still the outgroup
    expect(shapeOf(growTree(gibbon, al.taxa))).toBe(start);
    const copied = { ...al, sequences: { ...al.sequences, Gibbon: al.sequences.Human } };
    expect(shapeOf(growTree(copied, al.taxa))).not.toBe(start);
  });

  it("finds the sites where the sequences disagree, which are all that narrow screens show", () => {
    expect(variableSites(al)).toEqual([4, 14, 19, 23, 25, 28, 29]);
  });

  it("copes with five identical sequences", () => {
    const same = { taxa: al.taxa, sequences: Object.fromEntries(al.taxa.map((t) => [t, "ACGT"])) };
    expect(growTree(same, al.taxa).height).toBe(0);
    expect(variableSites(same)).toEqual([]);
  });

  it("mutates exactly one letter, to a different one", () => {
    for (const r of [0, 0.5, 0.999]) {
      const { alignment } = randomMutation(al, [4, 14], () => r);
      const changed = al.taxa.flatMap((t) => [...al.sequences[t]].filter((b, i) => alignment.sequences[t][i] !== b));
      expect(changed).toHaveLength(1);
    }
    expect(nextBase("T")).toBe("A");
  });
});
