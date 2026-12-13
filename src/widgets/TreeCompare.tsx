import { useMemo } from "react";
import { upgmaFinalTree } from "@/algorithms/upgma";
import { njFinalTree } from "@/algorithms/nj";
import type { DistanceMatrix } from "@/algorithms/types";
import { TreeCanvas, type TreeLike } from "./TreeCanvas";
import { Matrix } from "./Matrix";

interface TreeCompareProps {
  matrix: DistanceMatrix;
}

/** UPGMA and NJ side by side from the same distances: one assumes a clock, one doesn't. */
export function TreeCompare({ matrix }: TreeCompareProps) {
  const { upgma, nj } = useMemo(
    () => ({ upgma: upgmaFinalTree(matrix) as TreeLike, nj: njFinalTree(matrix) as TreeLike }),
    [matrix]
  );
  return (
    <section className="stage slab" aria-label="UPGMA and Neighbor-Joining compared">
      <div className="stage-panels stage-panels--three">
        <div className="panel">
          <h3>
            <span className="tape">Same distances</span>
          </h3>
          <Matrix
            labels={matrix.taxa}
            values={matrix.values}
            formatCell={(v) => String(Number(v.toFixed(2)))}
            caption="Shared distance matrix"
          />
        </div>
        <div className="panel">
          <h3>
            <span className="tape">UPGMA</span>
          </h3>
          <TreeCanvas root={upgma} scaled height={240} width={360} label="UPGMA tree" />
          <p className="panel-note">All tips line up, because UPGMA assumes every lineage ticks at the same speed.</p>
        </div>
        <div className="panel">
          <h3>
            <span className="tape">Neighbor-Joining</span>
          </h3>
          <TreeCanvas root={nj} layout="radial" height={240} width={360} label="Neighbor-Joining tree" />
          <p className="panel-note">Branches keep their own lengths, so a fast lineage just gets a long branch.</p>
        </div>
      </div>
    </section>
  );
}
