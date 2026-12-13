export type Taxon = string;

export interface Alignment {
  taxa: Taxon[];
  sequences: Record<Taxon, string>;
}

export type DistanceMatrix = {
  taxa: Taxon[];
  values: number[][]; // symmetric, zero diagonal
};

export interface Highlight {
  kind: "cell" | "node" | "sequence-position" | "edge";
  ref: string | [number, number];
}

export interface Step<S> {
  id: string;
  kind: string;
  state: S;
  highlight?: Highlight[];
  narration: string;
  expectAction?: ExpectedAction;
}

export type ExpectedAction =
  | { action: "select-min-cell"; cell: [Taxon, Taxon] }
  | { action: "merge"; pair: [Taxon, Taxon] }
  | { action: "predict-distance"; from: Taxon; to: Taxon; value: number };
