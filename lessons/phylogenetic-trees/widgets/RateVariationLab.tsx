import { useMemo, useRef, useState } from "react";
import { cladesOf, fastLineageMatrix, hasSplit, njFinalTree, upgmaFinalTree } from "@/algorithms";
import { engineEvents } from "@/engine/eventBus";
import { IconCheck, IconClose } from "@/lib/icons";
import { PairTable } from "@/widgets/PairTable";
import { TreeCanvas, type TreeLike } from "@/widgets/TreeCanvas";

const fmt = (v: number) => String(Number(v.toFixed(1)));

/**
 * Speed up one lineage (B) and watch UPGMA lose the true A-B pair while
 * Neighbor-Joining, fed the same distances, keeps it.
 */
export function RateVariationLab() {
  const [rate, setRate] = useState(1);
  const announced = useRef(false);

  const { matrix, upgma, nj } = useMemo(() => {
    const matrix = fastLineageMatrix(rate);
    return { matrix, upgma: upgmaFinalTree(matrix) as TreeLike, nj: njFinalTree(matrix) as TreeLike };
  }, [rate]);

  const tie = rate === 2;
  const upgmaOk = hasSplit(upgma, ["A", "B"]);
  const njOk = hasSplit(nj, ["A", "B"]);
  const pastOutgroup = cladesOf(upgma).has("A,C,D,E");

  const change = (r: number) => {
    setRate(r);
    if (r > 2 && !announced.current) {
      announced.current = true;
      engineEvents.emit({
        type: "action:correct",
        final: true,
        say: "There it goes! B is fast, so UPGMA thinks it's a distant relative.",
      });
    }
  };

  return (
    <section className="stage" aria-label="Rate variation lab">
      <div className="stage-bar">
        <label className="slider slider--wide">
          <span>
            Lineage B mutates <output className="tabular">{fmt(rate)}×</output> as fast as the others
          </span>
          <input type="range" min={1} max={6} step={0.5} value={rate} onChange={(e) => change(Number(e.target.value))} />
        </label>
        <p className="stage-note" aria-live="polite">
          {rate === 1
            ? "Every lineage ticks at the same speed, so both methods get it right."
            : tie
              ? "Right on the edge: A is now exactly as far from B as from C and D."
              : upgmaOk
                ? "B is drifting, but A and B are still each other's closest pair."
                : pastOutgroup
                  ? "UPGMA has thrown B out past E, the true outgroup!"
                  : "A now looks closer to C and D than to its own sister, B. UPGMA falls for it."}
        </p>
      </div>
      <div className="stage-panels stage-panels--three">
        <div className="panel">
          <h3>Same distances</h3>
          <PairTable groups={matrix.taxa.map((t) => [t])} values={matrix.values} format={fmt} />
        </div>
        <div className="panel">
          <h3>UPGMA</h3>
          <TreeCanvas root={upgma} layout="down" height={260} width={300} label="UPGMA tree" />
          <Verdict ok={upgmaOk} />
        </div>
        <div className="panel">
          <h3>Neighbor-Joining</h3>
          <TreeCanvas root={nj} layout="radial" height={260} width={300} label="Neighbor-Joining tree" />
          <Verdict ok={njOk} />
        </div>
      </div>
    </section>
  );
}

function Verdict({ ok }: { ok: boolean }) {
  return (
    <p className={`verdict${ok ? " is-ok" : ""}`}>
      {ok ? <IconCheck size={18} /> : <IconClose size={18} />}
      {ok ? "A and B are sisters" : "A and B got split up"}
    </p>
  );
}
