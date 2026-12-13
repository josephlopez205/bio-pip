import type { Alignment } from "./types";
import { buildDistanceMatrix, pDistance } from "./distance";
import { upgmaFinalTree } from "./upgma";
import { njFinalTree } from "./nj";
import type { TreeNode } from "./tree";

export type TreeMethod = "upgma" | "nj";

/** A bipartition (clade), represented as a sorted, comma-joined set of taxon names. */
function clades(node: TreeNode, allTaxa: string[]): Set<string> {
  const result = new Set<string>();
  const visit = (n: TreeNode) => {
    if (n.children) {
      if (n.members.length > 1 && n.members.length < allTaxa.length) {
        result.add([...n.members].sort().join(","));
      }
      visit(n.children[0]);
      visit(n.children[1]);
    }
  };
  visit(node);
  return result;
}

function resampleColumns(alignment: Alignment): Alignment {
  const length = alignment.sequences[alignment.taxa[0]].length;
  const picks = Array.from({ length }, () => Math.floor(Math.random() * length));
  const sequences: Record<string, string> = {};
  for (const taxon of alignment.taxa) {
    const seq = alignment.sequences[taxon];
    sequences[taxon] = picks.map((i) => seq[i]).join("");
  }
  return { taxa: alignment.taxa, sequences };
}

export type SupportMap = Record<string, number>; // clade key -> support count (0..reps)

/**
 * Non-parametric bootstrap: resample alignment columns with replacement,
 * rebuild the tree each time, and count how often each clade from the
 * original tree reappears. Returns support as a fraction of `reps`.
 */
export function bootstrap(alignment: Alignment, reps: number, method: TreeMethod): SupportMap {
  const original = method === "upgma"
    ? upgmaFinalTree(buildDistanceMatrix(alignment, pDistance))
    : njFinalTree(buildDistanceMatrix(alignment, pDistance));

  const originalClades = clades(original, alignment.taxa);
  const counts: SupportMap = {};
  for (const c of originalClades) counts[c] = 0;

  for (let r = 0; r < reps; r++) {
    const resampled = resampleColumns(alignment);
    const matrix = buildDistanceMatrix(resampled, pDistance);
    const tree = method === "upgma" ? upgmaFinalTree(matrix) : njFinalTree(matrix);
    const repClades = clades(tree, alignment.taxa);
    for (const c of originalClades) {
      if (repClades.has(c)) counts[c] += 1;
    }
  }

  const support: SupportMap = {};
  for (const [c, count] of Object.entries(counts)) {
    support[c] = reps === 0 ? 0 : count / reps;
  }
  return support;
}
