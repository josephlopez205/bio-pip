import { useMemo, useState } from "react";
import { buildDistanceMatrix, njTrace, pDistance } from "@/algorithms";
import { getDataset } from "@/app/datasets";
import { useRun, useRunBar } from "@/content/runContext";
import { engineEvents } from "@/engine/eventBus";
import { stepFromUrl } from "@/engine/useTrace";
import { useMedia } from "@/lib/useMedia";
import { PairTable } from "@/widgets/PairTable";
import { TreeCanvas, cladeKeyOf, forest, type TreeLike } from "@/widgets/TreeCanvas";
import { listNames } from "./names";

const EPS = 1e-9;

/**
 * Neighbor-Joining, one join at a time: the student finds the lowest Q, and the
 * star pulls together. Distances are counts of differing letters, as in UpgmaDig.
 */
export function NjDig({ dataset }: { dataset: string }) {
  const run = useRun();
  const alignment = useMemo(() => getDataset(dataset), [dataset]);
  const sites = alignment.sequences[alignment.taxa[0]].length;
  const trace = useMemo(() => njTrace(buildDistanceMatrix(alignment, pDistance)), [alignment]);
  /** Trace positions where there's a real choice. With three groups left, only one join is possible. */
  const asks = useMemo(() => trace.flatMap((s, i) => (s.kind === "find-min" && s.state.qMatrix ? [i] : [])), [trace]);

  const [round, setRound] = useState(() => {
    const linked = stepFromUrl();
    const passed = asks.filter((i) => i < linked).length;
    return Math.min(asks.length, linked ? passed : run.savedStep);
  });
  const [pair, setPair] = useState<[number, number] | null>(null);
  const [solved, setSolved] = useState(false);

  const small = useMedia("(max-width: 899px)");
  const finished = round >= asks.length;
  const step = finished ? trace[trace.length - 1] : trace[asks[round]];
  const { clusters, distances, qMatrix } = step.state;
  const fmt = (v: number) => String(Number((v * sites).toFixed(2))).replace("-", "−");
  const groups = clusters.map((c) => (c.node as TreeLike).members);
  const min = step.highlight?.[0]?.ref as [number, number] | undefined;

  // The tree shows the join as soon as it's found.
  const after = solved ? trace[asks[round] + 1].state.clusters : clusters;
  const joined = solved ? (after[after.length - 1].node as TreeLike) : null;
  const tree = useMemo(() => forest(after.map((c) => c.node as TreeLike)), [after]);

  const solve = (tie = false) => {
    const [i, j] = min!;
    const node = trace[asks[round] + 1].state.clusters.slice(-1)[0].node as TreeLike;
    const [la, lb] = node.branchLengths!;
    setPair(min!);
    setSolved(true);
    engineEvents.emit({ type: "round" });
    run.say(
      "ok",
      `${tie ? `Good eye, that’s a tie at ${fmt(qMatrix![i][j])}! We’ll join` : `Lowest Q! That joins`} ${listNames(groups[i])} with ${listNames(groups[j])}, on branches ${fmt(la)} and ${fmt(lb)} long. Each keeps its own length.`
    );
  };

  const check = () => {
    if (!pair) return run.say("hint", "Tap a number in the Q table first.");
    const [i, j] = pair;
    const [mi, mj] = min!;
    const q = qMatrix!;
    if (Math.abs(q[i][j] - q[mi][mj]) < EPS) return solve([i, j].sort().join() !== [mi, mj].sort().join());
    const closer = distances[i][j] <= distances[mi][mj] + EPS;
    run.say(
      "no",
      closer
        ? `They’re close (${fmt(distances[i][j])} apart), but Q also counts how far each one is from everyone else. Find the lowest Q.`
        : `${fmt(q[i][j])} isn’t the lowest. The most negative number wins.`
    );
  };

  useRunBar({
    label: finished || solved ? "Continue" : "Check",
    ready: finished || solved || !!pair,
    title: finished ? "From a star to a tree" : round === 0 ? "Which pair has the lowest Q?" : "Which pair has the lowest Q now?",
    ask: finished
      ? "The last three groups can only join one way. Branches here are as long as the change along them, and there’s no root."
      : round === 0
        ? "Q weighs a pair’s distance against how far both are from everyone else. Tap the most negative number."
        : undefined,
    screen: String(round),
    hint: finished || solved ? undefined : "More negative means lower: −26 is lower than −16.",
    showMe: finished || solved ? undefined : () => solve(),
    progress: finished ? 1 : (round + (solved ? 1 : 0)) / (asks.length + 1),
    onPress: () => {
      if (finished) return run.next();
      if (!solved) return check();
      run.hush();
      run.saveStep(round + 1);
      setRound(round + 1);
      setPair(null);
      setSolved(false);
    },
  });

  return (
    <div className="duo">
      <div className="duo-stage star">
        <TreeCanvas
          root={tree}
          layout="radial"
          width={380}
          height={small ? 190 : 270}
          freshClade={joined ? cladeKeyOf(joined.members) : null}
          label="Tree so far, starting as a star"
        />
      </div>
      <div className="duo-panel">
        {finished ? (
          <p className="big-note">
            Gibbon sits on the longest branch. UPGMA would have to give it the same depth as everyone else; Neighbor-Joining doesn’t.
          </p>
        ) : (
          <>
            <h2 className="panel-name">Q for every pair</h2>
            <PairTable
              groups={groups}
              values={qMatrix!}
              format={fmt}
              picked={pair}
              onPick={
                solved
                  ? undefined
                  : (i, j) => {
                      run.hush();
                      setPair([i, j]);
                    }
              }
            />
            <details className="start-board">
              <summary>The distances behind it</summary>
              <PairTable groups={groups} values={distances} format={fmt} />
            </details>
          </>
        )}
      </div>
    </div>
  );
}
