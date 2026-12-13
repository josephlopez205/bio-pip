import type { DistanceMatrix, Step } from "./types";
import { leaf, type TreeNode } from "./tree";

export interface NjCluster {
  id: string;
  node: TreeNode;
}

export interface NjState {
  clusters: NjCluster[];
  distances: number[][];
  qMatrix: number[][] | null; // null once only 2 or 3 clusters remain (Q undefined)
  mergesSoFar: Array<{ a: string; b: string }>;
}

/**
 * Neighbor-Joining. Produces the Q-matrix at each step and joins the pair
 * minimizing Q, assigning branch lengths so the resulting (generally
 * unrooted) tree fits the distances without assuming a molecular clock.
 */
export function njTrace(matrix: DistanceMatrix): Step<NjState>[] {
  const steps: Step<NjState>[] = [];

  let clusters: NjCluster[] = matrix.taxa.map((t) => ({ id: t, node: leaf(t) }));
  let dist: number[][] = matrix.values.map((row) => [...row]);
  const mergesSoFar: NjState["mergesSoFar"] = [];

  const computeQ = (): number[][] | null => {
    const n = clusters.length;
    if (n < 4) return null;
    const r = clusters.map((_, i) => dist[i].reduce((s, v) => s + v, 0));
    const q = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        q[i][j] = (n - 2) * dist[i][j] - r[i] - r[j];
      }
    }
    return q;
  };

  const snapshot = (q: number[][] | null): NjState => ({
    clusters: clusters.map((c) => ({ ...c })),
    distances: dist.map((row) => [...row]),
    qMatrix: q ? q.map((row) => [...row]) : null,
    mergesSoFar: [...mergesSoFar],
  });

  steps.push({
    id: "start",
    kind: "init",
    state: snapshot(computeQ()),
    narration: `Starting Neighbor-Joining with ${clusters.length} taxa.`,
  });

  while (clusters.length > 2) {
    const n = clusters.length;
    const q = computeQ();
    let minI = 0;
    let minJ = 1;

    if (q) {
      let minVal = Infinity;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (q[i][j] < minVal) {
            minVal = q[i][j];
            minI = i;
            minJ = j;
          }
        }
      }
    } else {
      // n === 3: no meaningful Q; join the pair with the smallest distance,
      // the third taxon becomes the outgroup attached to the new internal node.
      let minVal = Infinity;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (dist[i][j] < minVal) {
            minVal = dist[i][j];
            minI = i;
            minJ = j;
          }
        }
      }
    }

    const a = clusters[minI];
    const b = clusters[minJ];
    const dab = dist[minI][minJ];

    steps.push({
      id: `find-min-${steps.length}`,
      kind: "find-min",
      state: snapshot(q),
      highlight: [{ kind: "cell", ref: [minI, minJ] }],
      narration: q
        ? `Smallest Q value joins ${a.id} and ${b.id}.`
        : `Three clusters left: joining ${a.id} and ${b.id}.`,
      expectAction: { action: "select-min-cell", cell: [a.id, b.id] },
    });

    // branch lengths from a and b to the new internal node u. This formula
    // (derived from the standard NJ reduction) is exact for any n >= 3 inside
    // this loop, including the n === 3 case, where it reduces to the usual
    // 3-point formula delta_a = (d_ab + d_ak - d_bk) / 2.
    const r = clusters.map((_, i) => dist[i].reduce((s, v) => s + v, 0));
    const deltaA = dab / 2 + (r[minI] - r[minJ]) / (2 * (n - 2));
    const deltaB = dab - deltaA;

    const newId = `(${a.id},${b.id})`;
    const newNode: TreeNode = {
      id: newId,
      members: [...a.node.members, ...b.node.members],
      height: 0,
      children: [a.node, b.node],
      branchLengths: [deltaA, deltaB],
    };
    mergesSoFar.push({ a: a.id, b: b.id });

    const remaining = clusters.filter((_, idx) => idx !== minI && idx !== minJ);
    const remainingDist: number[][] = remaining.map((_, ri) =>
      remaining.map((_, rj) => {
        const origI = clusters.indexOf(remaining[ri]);
        const origJ = clusters.indexOf(remaining[rj]);
        return dist[origI][origJ];
      })
    );
    // d(u, k) = (d(a,k) + d(b,k) - d(a,b)) / 2
    const newRow = remaining.map((k) => {
      const origK = clusters.indexOf(k);
      return (dist[minI][origK] + dist[minJ][origK] - dab) / 2;
    });

    clusters = [...remaining, { id: newId, node: newNode }];
    dist = remainingDist.map((row) => [...row, 0]);
    dist.push([...newRow, 0]);
    for (let i = 0; i < newRow.length; i++) {
      dist[i][dist[i].length - 1] = newRow[i];
    }

    steps.push({
      id: `merge-${steps.length}`,
      kind: "merge",
      state: snapshot(computeQ()),
      narration: `Joined ${a.id} and ${b.id} (branch lengths ${deltaA.toFixed(3)}, ${deltaB.toFixed(3)}). ${clusters.length} cluster(s) remain.`,
      expectAction: { action: "merge", pair: [a.id, b.id] },
    });
  }

  // final join of the remaining 2 clusters via a single connecting edge,
  // split evenly since there's no further information to apportion it.
  if (clusters.length === 2) {
    const [a, b] = clusters;
    const dab = dist[0][1];
    const newNode: TreeNode = {
      id: `(${a.id},${b.id})`,
      members: [...a.node.members, ...b.node.members],
      height: 0,
      children: [a.node, b.node],
      branchLengths: [dab / 2, dab / 2],
    };
    mergesSoFar.push({ a: a.id, b: b.id });
    clusters = [{ id: newNode.id, node: newNode }];
    dist = [[0]];
  }

  steps.push({
    id: "done",
    kind: "complete",
    state: snapshot(null),
    narration: `Neighbor-Joining tree complete.`,
  });

  return steps;
}

export function njFinalTree(matrix: DistanceMatrix): TreeNode {
  const steps = njTrace(matrix);
  return steps[steps.length - 1].state.clusters[0].node;
}
