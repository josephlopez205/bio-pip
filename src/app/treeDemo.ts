import { buildDistanceMatrix, upgmaFinalTree } from "@/algorithms";
import type { TreeNode } from "@/algorithms/tree";
import type { Alignment } from "@/algorithms/types";
import { cladeKeyOf } from "@/widgets/TreeCanvas";

/** Logic behind the front page's living tree. All of it is the lesson's own UPGMA, run on the letters on screen. */

const BASES = "ACGT";

export const nextBase = (b: string) => BASES[(BASES.indexOf(b) + 1) % BASES.length];

export function withLetter(al: Alignment, taxon: string, site: number, base: string): Alignment {
  const s = al.sequences[taxon];
  return { ...al, sequences: { ...al.sequences, [taxon]: s.slice(0, site) + base + s.slice(site + 1) } };
}

/** One random substitution, at one of `sites`. Always a real change, never a letter swapped for itself. */
export function randomMutation(al: Alignment, sites: number[], rnd: () => number = Math.random) {
  const pick = <T>(xs: ArrayLike<T>) => xs[Math.min(xs.length - 1, Math.floor(rnd() * xs.length))];
  const taxon = pick(al.taxa);
  const site = pick(sites);
  const base = pick([...BASES].filter((b) => b !== al.sequences[taxon][site]));
  return { taxon, alignment: withLetter(al, taxon, site, base) };
}

/** Sites where the sequences don't all agree. The rest add no distance between anyone. */
export function variableSites(al: Alignment): number[] {
  const seqs = al.taxa.map((t) => al.sequences[t]);
  return [...seqs[0]].map((_, i) => i).filter((i) => seqs.some((s) => s[i] !== seqs[0][i]));
}

/**
 * The tree, with each join's branches turned so the leaves stay as close as
 * possible to `order`. Turning a join never changes what a tree means, so rows
 * only move when the relationships do.
 */
export function growTree(al: Alignment, order: string[]): TreeNode {
  const rank = (n: TreeNode) => n.members.reduce((s, m) => s + order.indexOf(m), 0) / n.members.length;
  const turn = (n: TreeNode): TreeNode => {
    if (!n.children) return n;
    const [a, b] = n.children.map(turn);
    return { ...n, children: rank(a) <= rank(b) ? [a, b] : [b, a] };
  };
  return turn(upgmaFinalTree(buildDistanceMatrix(al)));
}

/** Same string means same branching, whatever the branch lengths. */
export function shapeOf(tree: TreeNode): string {
  const clades = (n: TreeNode): string[] => (n.children ? [cladeKeyOf(n.members), ...n.children.flatMap(clades)] : []);
  return clades(tree).sort().join("|");
}

/** Who shares the most recent join with this leaf. */
export function closestTo(tree: TreeNode, taxon: string): string[] {
  if (!tree.children) return [];
  const inside = tree.children.find((c) => c.members.includes(taxon))!;
  return inside.children ? closestTo(inside, taxon) : tree.children.find((c) => c !== inside)!.members;
}
