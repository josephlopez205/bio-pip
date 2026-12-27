import { useMemo, useState } from "react";
import { bootstrap, type TreeMethod } from "@/algorithms/bootstrap";
import { buildDistanceMatrix, pDistance } from "@/algorithms/distance";
import { njFinalTree } from "@/algorithms/nj";
import { upgmaFinalTree } from "@/algorithms/upgma";
import { getDataset } from "@/app/datasets";
import { engineEvents } from "@/engine/eventBus";
import { IconShuffle } from "@/lib/icons";
import { TreeCanvas, cladeKeyOf, type TreeLike } from "./TreeCanvas";

interface BootstrapRunnerProps {
  dataset: string;
  method?: TreeMethod;
  reps?: number;
}

/** The tree's own inner branches. The root group is always 100%, so it's left out. */
function innerClades(node: TreeLike, isRoot = true): string[] {
  if (!node.children) return [];
  return [...(isRoot ? [] : [cladeKeyOf(node.members)]), ...node.children.flatMap((c) => innerClades(c, false))];
}

/**
 * Resample the alignment's columns, rebuild the tree, count how often each
 * group comes back. Support under 70% wiggles and is also said in words.
 */
export function BootstrapRunner({ dataset, method = "upgma", reps = 100 }: BootstrapRunnerProps) {
  const alignment = useMemo(() => getDataset(dataset), [dataset]);
  const [support, setSupport] = useState<Record<string, number> | null>(null);
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);

  const tree = useMemo(() => {
    const m = buildDistanceMatrix(alignment, pDistance);
    return (method === "upgma" ? upgmaFinalTree(m) : njFinalTree(m)) as TreeLike;
  }, [alignment, method]);

  const run = () => {
    setRunning(true);
    // Let the button paint its busy state before the synchronous resampling.
    setTimeout(() => {
      const all = bootstrap(alignment, reps, method);
      const shown = Object.fromEntries(innerClades(tree).map((k) => [k, all[k] ?? 0]));
      const weak = Object.values(shown).filter((v) => v < 0.7).length;
      setSupport(shown);
      setRuns((r) => r + 1);
      setRunning(false);
      engineEvents.emit({
        type: "action:correct",
        final: true,
        say:
          weak === 0
            ? `Every group came back in at least 70 of ${reps} trees. Run it again: do the numbers hold?`
            : `${weak === 1 ? "One group" : `${weak} groups`} came back in fewer than 70 of ${reps} trees (wiggling). Trust ${weak === 1 ? "it" : "them"} less.`,
      });
    }, 30);
  };

  return (
    <div className="stage stage--dig" role="group" aria-label="Bootstrap support">
      <TreeCanvas key={runs} root={tree} layout="down" supportLabels={support ?? undefined} label="Tree with bootstrap support" />
      <div className="stage-side">
        <p>Each run draws DNA columns at random, with repeats, and builds a new tree from them.</p>
        <button type="button" className="btn btn--primary" onClick={run} disabled={running}>
          <IconShuffle /> {running ? "Resampling…" : runs ? "Resample again" : `Resample ${reps} times`}
        </button>
      </div>
    </div>
  );
}
