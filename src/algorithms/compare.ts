import type { DistanceMatrix } from "./types";

interface CladeNode {
  members: string[];
  children?: CladeNode[];
}

const keyOf = (members: string[]) => [...members].sort().join(",");

/** Every internal clade of a rooted tree except the root, as sorted member keys. */
export function cladesOf(root: CladeNode): Set<string> {
  const out = new Set<string>();
  const visit = (n: CladeNode, isRoot: boolean) => {
    if (!n.children) return;
    if (!isRoot) out.add(keyOf(n.members));
    n.children.forEach((c) => visit(c, false));
  };
  visit(root, true);
  return out;
}

/**
 * Does the tree separate `group` from everyone else? Ignores where the root
 * sits, so rooted (UPGMA) and unrooted (NJ) trees can be judged alike.
 */
export function hasSplit(root: CladeNode, group: string[]): boolean {
  const clades = cladesOf(root);
  const rest = root.members.filter((m) => !group.includes(m));
  return clades.has(keyOf(group)) || clades.has(keyOf(rest));
}

/**
 * Exact path distances on the true tree (((A,B),(C,D)),E), where lineage B
 * mutates `rate` times faster than the rest. At rate 1 the tree is perfectly
 * clock-like: A|B and C|D split at height 2, the pairs at 3, outgroup E at 5.
 *
 * Five taxa on purpose: with only four, UPGMA's misplaced merge can still give
 * the same unrooted tree as NJ, so there would be no real mistake to show.
 */
export function fastLineageMatrix(rate: number): DistanceMatrix {
  const tip: Record<string, number> = { A: 2, B: 2 * rate, C: 2, D: 2, E: 5 };
  const taxa = Object.keys(tip);
  // Length of the inner path between two tips.
  const inner = (x: string, y: string) => {
    if (x === "E" || y === "E") return 3; // inner branch (1) + root branch (2)
    const pair = [x, y].sort().join("");
    return pair === "AB" || pair === "CD" ? 0 : 2;
  };
  return {
    taxa,
    values: taxa.map((x) => taxa.map((y) => (x === y ? 0 : tip[x] + tip[y] + inner(x, y)))),
  };
}
