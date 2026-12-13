import type { Alignment, DistanceMatrix } from "@/algorithms/types";
import primatesMtdnaRaw from "../../lessons/phylogenetic-trees/datasets/primates-mtdna.json";
import dogBreedsRaw from "../../lessons/phylogenetic-trees/datasets/dog-breeds.json";
import rateVariationRaw from "../../lessons/phylogenetic-trees/datasets/rate-variation.json";

interface RawDataset {
  id: string;
  notes: string;
  taxa: string[];
  sequences: Record<string, string>;
}

function toAlignment(raw: RawDataset): Alignment {
  return { taxa: raw.taxa, sequences: raw.sequences };
}

/** Registry of lesson datasets, keyed by the id used in MDX (`dataset="primates-mtdna"`). */
export const datasets: Record<string, Alignment> = {
  "primates-mtdna": toAlignment(primatesMtdnaRaw as RawDataset),
  "dog-breeds": toAlignment(dogBreedsRaw as RawDataset),
};

export function getDataset(id: string): Alignment {
  const dataset = datasets[id];
  if (!dataset) throw new Error(`Unknown dataset "${id}"`);
  return dataset;
}

/** Pre-built distance matrices (not sequence alignments) for illustrative cases. */
export const matrixDatasets: Record<string, DistanceMatrix> = {
  "rate-variation": rateVariationRaw as DistanceMatrix,
};

export function getMatrixDataset(id: string): DistanceMatrix {
  const dataset = matrixDatasets[id];
  if (!dataset) throw new Error(`Unknown matrix dataset "${id}"`);
  return dataset;
}
