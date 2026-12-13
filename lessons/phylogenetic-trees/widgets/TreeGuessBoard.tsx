import { useMemo, useState } from "react";
import { buildDistanceMatrix, cladesOf, pDistance, upgmaFinalTree } from "@/algorithms";
import { engineEvents } from "@/engine/eventBus";
import { getDataset } from "@/app/datasets";
import { IconReset } from "@/lib/icons";
import { TreeCanvas, forest, leavesOf, type TreeLike } from "@/widgets/TreeCanvas";

interface TreeGuessBoardProps {
  dataset: string;
}

const names = (n: TreeLike) => {
  const m = n.members;
  return m.length === 1 ? m[0] : `${m.slice(0, -1).join(", ")} and ${m[m.length - 1]}`;
};

/**
 * Build a tree by gut feeling: pick two animals (or groups) to join, repeat
 * until one tree is left, then lay it beside the tree the DNA gives.
 * Picking instead of dragging, so it works by touch and by keyboard.
 */
export function TreeGuessBoard({ dataset }: TreeGuessBoardProps) {
  const alignment = useMemo(() => getDataset(dataset), [dataset]);
  const start = useMemo<TreeLike[]>(
    () => alignment.taxa.map((t) => ({ id: t, members: [t], height: 0 })),
    [alignment]
  );
  const real = useMemo(() => upgmaFinalTree(buildDistanceMatrix(alignment, pDistance)) as TreeLike, [alignment]);

  const [groups, setGroups] = useState<TreeLike[]>(start);
  const [picked, setPicked] = useState<string | null>(null);
  const [compared, setCompared] = useState(false);

  const done = groups.length === 1;

  const pick = (id: string) => {
    if (picked === null) return setPicked(id);
    if (picked === id) return setPicked(null);
    const a = groups.find((g) => g.id === picked)!;
    const b = groups.find((g) => g.id === id)!;
    const joined: TreeLike = {
      id: `(${a.id},${b.id})`,
      members: [...a.members, ...b.members],
      height: Math.max(a.height, b.height) + 1,
      children: [a, b],
    };
    setGroups([joined, ...groups.filter((g) => g !== a && g !== b)]);
    setPicked(null);
  };

  const reset = () => {
    setGroups(start);
    setPicked(null);
    setCompared(false);
  };

  const result = useMemo(() => {
    if (!done) return null;
    const mine = cladesOf(groups[0]);
    const truth = [...cladesOf(real)];
    return { shared: truth.filter((c) => mine.has(c)).length, total: truth.length };
  }, [done, groups, real]);

  const compare = () => {
    setCompared(true);
    engineEvents.emit({
      type: "action:correct",
      final: true,
      say:
        result!.shared === result!.total
          ? "Wow, your gut matched the DNA! Now let's learn to prove it."
          : "Gut feelings only get us so far. Let's learn a real method!",
    });
  };

  const tree = forest(groups);

  return (
    <section className="stage slab" aria-label="Guess the tree">
      <p className="stage-narration" aria-live="polite">
        {done
          ? compared
            ? `You found ${result!.shared} of the ${result!.total} groups in the DNA tree.`
            : "That's your tree! Ready to see what the DNA says?"
          : picked
            ? `Who joins ${names(groups.find((g) => g.id === picked)!)}?`
            : "Pick the two you think are the closest relatives."}
      </p>

      {!done && (
        <div className="cards" role="group" aria-label="Animals and groups to join">
          {groups.map((g) => (
            <button
              type="button"
              key={g.id}
              className="card-pick"
              aria-pressed={picked === g.id}
              onClick={() => pick(g.id)}
            >
              {names(g)}
            </button>
          ))}
        </div>
      )}

      <div className={`stage-panels${compared ? " stage-panels--two" : ""}`}>
        <div className="panel">
          <h3>
            <span className="tape">Your guess</span>
          </h3>
          <TreeCanvas root={tree} scaled maxHeight={alignment.taxa.length - 1} leafOrder={leavesOf(tree)} height={250} label="Your tree" />
        </div>
        {compared && (
          <div className="panel">
            <h3>
              <span className="tape">From the DNA</span>
            </h3>
            <TreeCanvas root={real} scaled height={250} label="Tree built from the DNA" />
          </div>
        )}
      </div>

      <div className="stage-bar">
        {done && !compared && (
          <button type="button" className="btn btn--primary" onClick={compare}>
            Compare with the DNA
          </button>
        )}
        {groups !== start && (
          <button type="button" className="btn btn--small btn--quiet" onClick={reset}>
            <IconReset size={18} /> Guess again
          </button>
        )}
      </div>
    </section>
  );
}
