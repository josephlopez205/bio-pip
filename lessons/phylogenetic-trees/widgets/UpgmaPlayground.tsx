import { useEffect, useMemo, useState } from "react";
import { buildDistanceMatrix, pDistance, jukesCantor, upgmaTrace } from "@/algorithms";
import { useTrace } from "@/engine/useTrace";
import { useMedia } from "@/lib/useMedia";
import { engineEvents } from "@/engine/eventBus";
import { StepController, stepKeys } from "@/widgets/StepController";
import { Matrix, clusterLabel } from "@/widgets/Matrix";
import { TreeCanvas, cladeKeyOf, forest, leavesOf, type TreeLike } from "@/widgets/TreeCanvas";
import type { Alignment } from "@/algorithms/types";
import { ExplainDistance } from "./ExplainDistance";
import { listNames } from "./names";

interface UpgmaPlaygroundProps {
  alignment: Alignment;
  distance?: "p" | "jc";
}

const distanceFns = {
  p: pDistance,
  jc: (a: string, b: string) => jukesCantor(pDistance(a, b)),
};

const fmt = (v: number) => v.toFixed(3);

/**
 * UPGMA on any alignment, for the sandbox: step or play through it, and point
 * at a number to see where it comes from. The lesson's version, where the
 * student does the work, is UpgmaDig.
 */
export function UpgmaPlayground({ alignment, distance = "p" }: UpgmaPlaygroundProps) {
  const matrix = useMemo(() => buildDistanceMatrix(alignment, distanceFns[distance]), [alignment, distance]);
  const trace = useMemo(() => upgmaTrace(matrix), [matrix]);
  const stepper = useTrace(trace);
  const small = useMedia("(max-width: 599px)");
  const { step, stepIndex, isLast } = stepper;
  const { clusters, distances } = step.state;
  const [inspected, setInspected] = useState<{ step: number; cell: [number, number] } | null>(null);

  const final = trace[trace.length - 1].state.clusters[0].node as TreeLike;
  const leafOrder = useMemo(() => leavesOf(final), [final]);
  const tree = useMemo(() => forest(clusters.map((c) => c.node as TreeLike)), [clusters]);
  const lastMerge = step.state.mergesSoFar[step.state.mergesSoFar.length - 1];
  // upgmaTrace always puts the newest group last.
  const newest = step.kind === "merge" ? clusters[clusters.length - 1] : undefined;

  useEffect(() => {
    if (!isLast || !stepper.moved) return;
    engineEvents.emit({ type: "action:correct", final: true, say: "One whole tree! The last merge is the root." });
  }, [isLast, stepper.moved]);

  const minCell = step.highlight?.find((h) => h.kind === "cell" && Array.isArray(h.ref))?.ref as
    | [number, number]
    | undefined;

  const narration = (() => {
    if (step.kind === "init") return "Each number is a distance measured from two sequences. Point at one, or tap it, to see how.";
    if (minCell) {
      const [i, j] = minCell;
      const groups = clusters[i].members.length + clusters[j].members.length > 2;
      return `Closest pair: ${listNames(clusters[i].members)} with ${listNames(clusters[j].members)}, ${fmt(distances[i][j])} apart${groups ? " on average" : ""}.`;
    }
    if (newest)
      return `${listNames(newest.members)} are one group now. They were ${fmt(lastMerge.height * 2)} apart, so they join at half of that: ${fmt(lastMerge.height)}.`;
    return "Done! Everyone is in one tree, and the last join is the root.";
  })();

  // Which number the explainer is about: the student's choice, or a sensible default for this step.
  const shownCell: [number, number] | null = (() => {
    if (clusters.length < 2) return null;
    if (inspected?.step === stepIndex) return inspected.cell;
    if (minCell) return minCell;
    return newest ? [clusters.length - 1, 0] : [0, 1];
  })();

  const joinHeights = useMemo(() => {
    const out: Record<string, string> = {};
    const visit = (n: TreeLike) => {
      if (!n.children) return;
      if (n.id !== "__forest") out[cladeKeyOf(n.members)] = fmt(n.height);
      n.children.forEach(visit);
    };
    visit(tree);
    return out;
  }, [tree]);

  const inspect = (i: number, j: number) => setInspected({ step: stepIndex, cell: [i, j] });
  const isStart = clusters.length === alignment.taxa.length;

  return (
    <section className="stage" aria-label="UPGMA" onKeyDown={stepKeys(stepper)}>
      <p className="stage-narration" aria-live="polite">
        {narration}
      </p>
      <div className="stage-panels stage-panels--matrix-tree">
        <div className="panel">
          <h3>Distances</h3>
          <Matrix
            labels={clusters.map((c) => clusterLabel(c.members))}
            fullLabels={clusters.map((c) => c.members.join(", "))}
            values={distances}
            highlight={step.highlight}
            inspected={shownCell}
            onCellClick={inspect}
            onCellHover={inspect}
            formatCell={fmt}
          />
        </div>
        <div className="panel">
          <h3>Tree so far</h3>
          <TreeCanvas
            root={tree}
            scaled
            maxHeight={final.height}
            leafOrder={leafOrder}
            freshClade={newest ? cladeKeyOf(newest.members) : null}
            nodeLabels={joinHeights}
            width={small ? 330 : 480}
            height={300}
            label="Tree so far"
          />
        </div>
      </div>
      <div className="workbench">
        {shownCell && (
          <>
            <h3>
              Where does {fmt(distances[shownCell[0]][shownCell[1]])} come from?{" "}
              <span className="workbench-pair">
                {listNames(clusters[shownCell[0]].members)} vs {listNames(clusters[shownCell[1]].members)}
              </span>
            </h3>
            <ExplainDistance
              alignment={alignment}
              original={matrix}
              isStart={isStart}
              fmt={fmt}
              counts={false}
              distance={distance}
              a={clusters[shownCell[0]].members}
              b={clusters[shownCell[1]].members}
            />
          </>
        )}
      </div>
      <StepController trace={stepper} />
    </section>
  );
}
