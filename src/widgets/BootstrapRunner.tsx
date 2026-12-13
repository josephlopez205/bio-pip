import { useMemo, useState } from "react";
import type { Alignment } from "@/algorithms/types";
import { bootstrap, type TreeMethod } from "@/algorithms/bootstrap";
import { upgmaFinalTree } from "@/algorithms/upgma";
import { njFinalTree } from "@/algorithms/nj";
import { buildDistanceMatrix, pDistance } from "@/algorithms/distance";
import { engineEvents } from "@/engine/eventBus";
import { IconShuffle } from "@/lib/icons";
import { TreeCanvas, cladeKeyOf, type TreeLike } from "./TreeCanvas";

interface BootstrapRunnerProps {
  dataset: Alignment;
  method?: TreeMethod;
  reps?: number;
}

function internalClades(node: TreeLike, isRoot = true): string[] {
  if (!node.children) return [];
  const own = isRoot ? [] : [cladeKeyOf(node.members)];
  return [...own, ...node.children.flatMap((c) => internalClades(c, false))];
}

/**
 * Resample the alignment's columns, rebuild the tree, count how often each
 * clade comes back. Support under 70% wiggles and is flagged in words.
 */
export function BootstrapRunner({ dataset, method = "upgma", reps = 100 }: BootstrapRunnerProps) {
  const [support, setSupport] = useState<Record<string, number> | null>(null);
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);

  const tree = useMemo(() => {
    const m = buildDistanceMatrix(dataset, pDistance);
    return (method === "upgma" ? upgmaFinalTree(m) : njFinalTree(m)) as TreeLike;
  }, [dataset, method]);

  const run = () => {
    setRunning(true);
    // Let the button paint its busy state before the synchronous resampling.
    setTimeout(() => {
      setSupport(bootstrap(dataset, reps, method));
      setRuns((r) => r + 1);
      setRunning(false);
      if (runs === 0) {
        engineEvents.emit({
          type: "action:correct",
          final: true,
          say: "Wiggly branches came back less than 70% of the time. Trust those less!",
        });
      }
    }, 30);
  };

  // Only label the tree's own inner branches; the root clade is always 100%.
  const shown = useMemo(() => {
    if (!support) return undefined;
    const keys = new Set(internalClades(tree));
    return Object.fromEntries([...keys].map((k) => [k, support[k] ?? 0]));
  }, [support, tree]);

  const weak = shown ? Object.values(shown).filter((v) => v < 0.7).length : 0;

  return (
    <section className="stage slab" aria-label="Bootstrap support">
      <div className="stage-bar">
        <button type="button" className="btn btn--primary" onClick={run} disabled={running}>
          <IconShuffle /> {running ? "Resampling…" : runs ? `Resample ${reps} more times` : `Resample ${reps} times`}
        </button>
        <p className="stage-note" aria-live="polite">
          {!shown
            ? "Each run shuffles the DNA columns with replacement and rebuilds the tree."
            : weak === 0
              ? "Every inner branch came back in at least 70% of the trees."
              : `${weak} inner branch${weak === 1 ? "" : "es"} came back in fewer than 70% of the trees (wiggling).`}
        </p>
      </div>
      <TreeCanvas key={runs} root={tree} scaled supportLabels={shown} height={320} label="Tree with bootstrap support" />
    </section>
  );
}
