import type { Alignment, DistanceMatrix } from "./types";

/**
 * Fraction of sites that differ between two equal-length aligned sequences.
 * Gap characters ('-') are ignored on both sides (not counted as sites).
 */
export function pDistance(a: string, b: string): number {
  if (a.length !== b.length) {
    throw new Error("pDistance: sequences must be the same length (pre-aligned)");
  }
  let mismatches = 0;
  let sites = 0;
  for (let i = 0; i < a.length; i++) {
    const ca = a[i];
    const cb = b[i];
    if (ca === "-" || cb === "-") continue;
    sites++;
    if (ca !== cb) mismatches++;
  }
  if (sites === 0) return 0;
  return mismatches / sites;
}

/**
 * Jukes-Cantor correction: converts an observed p-distance into an estimate
 * of true evolutionary distance, accounting for hidden/multiple substitutions.
 * Undefined (returns Infinity) once p >= 3/4, where the correction saturates.
 */
export function jukesCantor(p: number): number {
  if (p < 0) throw new Error("jukesCantor: p must be >= 0");
  if (p >= 0.75) return Infinity;
  return -0.75 * Math.log(1 - (4 / 3) * p);
}

/** Builds a full symmetric distance matrix from an alignment using the given distance fn. */
export function buildDistanceMatrix(
  alignment: Alignment,
  distanceFn: (a: string, b: string) => number = pDistance
): DistanceMatrix {
  const taxa = alignment.taxa;
  const n = taxa.length;
  const values: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = distanceFn(alignment.sequences[taxa[i]], alignment.sequences[taxa[j]]);
      values[i][j] = d;
      values[j][i] = d;
    }
  }
  return { taxa, values };
}
