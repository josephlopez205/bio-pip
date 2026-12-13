import type { DistanceMatrix, Step } from "./types";
import { leaf, type TreeNode } from "./tree";

export interface UpgmaCluster {
  id: string;
  members: string[];
  size: number; // number of original taxa in this cluster
  node: TreeNode;
}

export interface UpgmaState {
  clusters: UpgmaCluster[]; // active clusters, in display order
  distances: number[][]; // distances between active clusters, aligned to `clusters`
  mergesSoFar: Array<{ a: string; b: string; height: number }>;
}

/**
 * UPGMA (average linkage) clustering. Returns the full trace of steps so a UI
 * can step forward/backward through: find-min -> merge -> update-distances,
 * repeated until a single cluster (the root) remains.
 */
export function upgmaTrace(matrix: DistanceMatrix): Step<UpgmaState>[] {
  const steps: Step<UpgmaState>[] = [];

  let clusters: UpgmaCluster[] = matrix.taxa.map((t) => ({
    id: t,
    members: [t],
    size: 1,
    node: leaf(t),
  }));
  let dist: number[][] = matrix.values.map((row) => [...row]);
  const mergesSoFar: UpgmaState["mergesSoFar"] = [];

  const snapshot = (): UpgmaState => ({
    clusters: clusters.map((c) => ({ ...c })),
    distances: dist.map((row) => [...row]),
    mergesSoFar: [...mergesSoFar],
  });

  steps.push({
    id: "start",
    kind: "init",
    state: snapshot(),
    narration: `Starting UPGMA with ${clusters.length} taxa, each its own cluster.`,
  });

  while (clusters.length > 1) {
    // 1. find the minimum off-diagonal cell
    let minI = 0;
    let minJ = 1;
    let minVal = Infinity;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        if (dist[i][j] < minVal) {
          minVal = dist[i][j];
          minI = i;
          minJ = j;
        }
      }
    }
    const a = clusters[minI];
    const b = clusters[minJ];

    steps.push({
      id: `find-min-${steps.length}`,
      kind: "find-min",
      state: snapshot(),
      highlight: [{ kind: "cell", ref: [minI, minJ] }],
      narration: `Smallest distance is between ${a.id} and ${b.id} (${minVal.toFixed(3)}).`,
      expectAction: { action: "select-min-cell", cell: [a.id, b.id] },
    });

    // 2. merge a and b into a new cluster, height = minVal / 2 (ultrametric)
    const newId = `(${a.id},${b.id})`;
    const newNode: TreeNode = {
      id: newId,
      members: [...a.members, ...b.members],
      height: minVal / 2,
      children: [a.node, b.node],
    };
    const newSize = a.size + b.size;
    mergesSoFar.push({ a: a.id, b: b.id, height: minVal / 2 });

    // 3. recompute distances from the new cluster to every other remaining cluster
    //    d(new, k) = (size_a * d(a,k) + size_b * d(b,k)) / (size_a + size_b)
    const remaining = clusters.filter((_, idx) => idx !== minI && idx !== minJ);
    const remainingDist: number[][] = remaining.map((_, ri) =>
      remaining.map((_, rj) => {
        const origI = clusters.indexOf(remaining[ri]);
        const origJ = clusters.indexOf(remaining[rj]);
        return dist[origI][origJ];
      })
    );
    const newRow = remaining.map((k) => {
      const origK = clusters.indexOf(k);
      return (a.size * dist[minI][origK] + b.size * dist[minJ][origK]) / newSize;
    });

    const newCluster: UpgmaCluster = { id: newId, members: newNode.members, size: newSize, node: newNode };
    clusters = [...remaining, newCluster];
    dist = remainingDist.map((row) => [...row, 0]);
    dist.push([...newRow, 0]);
    for (let i = 0; i < newRow.length; i++) {
      dist[i][dist[i].length - 1] = newRow[i];
    }

    steps.push({
      id: `merge-${steps.length}`,
      kind: "merge",
      state: snapshot(),
      narration: `Merged ${a.id} and ${b.id} at height ${(minVal / 2).toFixed(3)}. ${clusters.length} cluster(s) remain.`,
      expectAction: { action: "merge", pair: [a.id, b.id] },
    });
  }

  steps.push({
    id: "done",
    kind: "complete",
    state: snapshot(),
    narration: `UPGMA tree complete.`,
  });

  return steps;
}

/**
 * The same run, one idea per step, for teaching: each merge becomes "join" (the
 * closest pair's distance sets the height) and then "average" (the new group's
 * distances to everyone else). The last join leaves no one to average with.
 */
export function upgmaLessonTrace(matrix: DistanceMatrix): Step<UpgmaState>[] {
  return upgmaTrace(matrix).flatMap((step, i, all) => {
    if (step.kind !== "merge") return [step];
    const join = { ...step, id: `join-${i}`, kind: "join", highlight: all[i - 1].highlight };
    return step.state.clusters.length > 1 ? [join, { ...step, id: `average-${i}`, kind: "average" }] : [join];
  });
}

export function upgmaFinalTree(matrix: DistanceMatrix): TreeNode {
  const steps = upgmaTrace(matrix);
  return steps[steps.length - 1].state.clusters[0].node;
}
