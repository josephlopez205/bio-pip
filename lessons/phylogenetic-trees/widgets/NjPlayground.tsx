import { useEffect, useMemo, useState } from "react";
import { buildDistanceMatrix, pDistance, jukesCantor, njTrace } from "@/algorithms";
import { stepFromUrl, useTrace } from "@/engine/useTrace";
import { engineEvents } from "@/engine/eventBus";
import { StepController, stepKeys } from "@/widgets/StepController";
import { Matrix, clusterLabel } from "@/widgets/Matrix";
import { TreeCanvas, forest, type TreeLike } from "@/widgets/TreeCanvas";
import type { Alignment } from "@/algorithms/types";
import { getDataset } from "@/app/datasets";

interface NjPlaygroundProps {
  /** Dataset id, e.g. "primates-mtdna". */
  dataset?: string;
  /** A raw alignment, used instead of `dataset` (the sandbox). */
  alignment?: Alignment;
  distance?: "p" | "jc";
  /** "explore" skips the click-the-lowest-Q question. */
  mode?: "guided" | "explore";
}

const distanceFns = {
  p: pDistance,
  jc: (a: string, b: string) => jukesCantor(pDistance(a, b)),
};

const EPS = 1e-9;
const fmt = (v: number) => v.toFixed(3);

/**
 * Neighbor-Joining on a real dataset. The distance matrix and Q-matrix sit
 * side by side; the student clicks the smallest Q, and the star tree pulls
 * together one pair at a time.
 */
export function NjPlayground({ dataset, alignment: given, distance = "p", mode = "guided" }: NjPlaygroundProps) {
  const alignment = useMemo(() => given ?? getDataset(dataset ?? ""), [given, dataset]);
  const matrix = useMemo(() => buildDistanceMatrix(alignment, distanceFns[distance]), [alignment, distance]);
  const trace = useMemo(() => njTrace(matrix), [matrix]);
  const stepper = useTrace(trace, { initialStep: stepFromUrl() });
  const { step, stepIndex, isLast } = stepper;
  const { clusters, distances, qMatrix } = step.state;

  const [picked, setPicked] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const askQ = mode === "guided" && step.kind === "find-min" && !!qMatrix && picked !== stepIndex;
  const minCell = step.highlight?.find((h) => h.kind === "cell" && Array.isArray(h.ref))?.ref as
    | [number, number]
    | undefined;

  useEffect(() => setNote(null), [stepIndex]);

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

  const pick = (i: number, j: number) => {
    if (!askQ || !qMatrix || !minCell) return;
    const v = qMatrix[i][j];
    const min = qMatrix[minCell[0]][minCell[1]];
    if (Math.abs(v - min) < EPS) {
      const same = [i, j].sort().join() === [...minCell].sort().join();
      setPicked(stepIndex);
      setNote(
        same
          ? `${labels[i]} and ${labels[j]} have the lowest Q (${fmt(v)}), so they join next.`
          : `A tie at ${fmt(v)}! We'll join the first tied pair, ${labels[minCell[0]]} and ${labels[minCell[1]]}.`
      );
      engineEvents.emit({ type: "action:correct" });
    } else {
      const closer = distances[i][j] <= distances[minCell[0]][minCell[1]] + EPS;
      setNote(
        closer
          ? `${labels[i]} and ${labels[j]} look close in the distance matrix, but Q also asks how far each is from everyone else. Find the lowest Q.`
          : `${fmt(v)} isn't the lowest Q. Remember: more negative means lower.`
      );
      engineEvents.emit({ type: "action:wrong", say: "Check the Q-matrix, not the distances. Most negative wins." });
    }
  };

  return (
    <section className="stage slab" aria-label="Neighbor-Joining" onKeyDown={stepKeys(stepper)}>
      <p className="stage-narration" aria-live="polite">
        {askQ ? "Which pair should join? Click the lowest (most negative) value in the Q-matrix." : step.narration}
      </p>
      <div className="stage-panels stage-panels--two">
        <div className="panel">
          <h3>
            <span className="tape">Distances</span>
          </h3>
          <Matrix labels={labels} fullLabels={fullLabels} values={distances} formatCell={fmt} />
        </div>
        <div className="panel">
          <h3>
            <span className="tape">Q-matrix</span>
          </h3>
          {qMatrix ? (
            <Matrix
              labels={labels}
              fullLabels={fullLabels}
              values={qMatrix}
              highlight={askQ ? undefined : step.highlight}
              onCellClick={askQ ? pick : undefined}
              formatCell={fmt}
              caption="Q-matrix"
            />
          ) : (
            <p className="panel-note">Only a couple of clusters left, so there's nothing to choose between. Just join them.</p>
          )}
          {note && (
            <p className="feedback" aria-live="polite">
              {note}
            </p>
          )}
        </div>
      </div>
      <div className="panel panel--tree">
        <TreeCanvas root={tree} layout="radial" width={560} height={320} label="Tree so far, starting as a star" />
      </div>
      <StepController trace={stepper} />
    </section>
  );
}
