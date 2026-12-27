import { useEffect, useMemo } from "react";
import { buildDistanceMatrix, pDistance, jukesCantor, njTrace } from "@/algorithms";
import { useTrace } from "@/engine/useTrace";
import { useMedia } from "@/lib/useMedia";
import { engineEvents } from "@/engine/eventBus";
import { StepController, stepKeys } from "@/widgets/StepController";
import { Matrix, clusterLabel } from "@/widgets/Matrix";
import { TreeCanvas, forest, type TreeLike } from "@/widgets/TreeCanvas";
import type { Alignment } from "@/algorithms/types";

interface NjPlaygroundProps {
  alignment: Alignment;
  distance?: "p" | "jc";
}

const distanceFns = {
  p: pDistance,
  jc: (a: string, b: string) => jukesCantor(pDistance(a, b)),
};

const fmt = (v: number) => v.toFixed(3);

/** Neighbor-Joining on any alignment, for the sandbox. The lesson's version, where the student finds each pair, is NjDig. */
export function NjPlayground({ alignment, distance = "p" }: NjPlaygroundProps) {
  const matrix = useMemo(() => buildDistanceMatrix(alignment, distanceFns[distance]), [alignment, distance]);
  const trace = useMemo(() => njTrace(matrix), [matrix]);
  const stepper = useTrace(trace);
  const small = useMedia("(max-width: 599px)");
  const { step, isLast } = stepper;
  const { clusters, distances, qMatrix } = step.state;

  useEffect(() => {
    if (!isLast || !stepper.moved) return;
    engineEvents.emit({
      type: "action:correct",
      final: true,
      say: "The star pulled itself into a tree, and every branch kept its own length!",
    });
  }, [isLast, stepper.moved]);

  const members = (c: (typeof clusters)[number]) => (c.node as TreeLike).members;
  const labels = clusters.map((c) => clusterLabel(members(c)));
  const fullLabels = clusters.map((c) => members(c).join(", "));
  const tree = useMemo(() => forest(clusters.map((c) => c.node as TreeLike)), [clusters]);

  return (
    <section className="stage" aria-label="Neighbor-Joining" onKeyDown={stepKeys(stepper)}>
      <p className="stage-narration" aria-live="polite">
        {step.narration}
      </p>
      <div className="stage-panels stage-panels--two">
        <div className="panel">
          <h3>Distances</h3>
          <Matrix labels={labels} fullLabels={fullLabels} values={distances} formatCell={fmt} />
        </div>
        <div className="panel">
          <h3>Q-matrix</h3>
          {qMatrix ? (
            <Matrix
              labels={labels}
              fullLabels={fullLabels}
              values={qMatrix}
              highlight={step.highlight}
              formatCell={fmt}
              caption="Q-matrix"
            />
          ) : (
            <p className="panel-note">Only a few groups left, so there's nothing to choose between.</p>
          )}
        </div>
      </div>
      <div className="panel panel--tree">
        <TreeCanvas root={tree} layout="radial" width={small ? 330 : 560} height={320} label="Tree so far, starting as a star" />
      </div>
      <StepController trace={stepper} />
    </section>
  );
}
