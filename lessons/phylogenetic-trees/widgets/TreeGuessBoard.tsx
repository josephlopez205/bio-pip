import { useMemo, useState } from "react";
import { buildDistanceMatrix, cladesOf, pDistance, upgmaFinalTree } from "@/algorithms";
import { getDataset } from "@/app/datasets";
import { useRun, useRunBar } from "@/content/runContext";
import { IconReset } from "@/lib/icons";
import { useMedia } from "@/lib/useMedia";
import { GroupFaces } from "@/widgets/AnimalFace";
import { TreeCanvas, forest, leavesOf, type TreeLike } from "@/widgets/TreeCanvas";
import { listNames } from "./names";

/**
 * Build a tree by gut feeling: pick two animals (or groups) to join, repeat
 * until one tree is left, then lay it beside the tree the DNA gives. There
 * are no wrong answers here. Picking instead of dragging works by touch and keyboard.
 */
export function TreeGuessBoard({ dataset }: { dataset: string }) {
  const run = useRun();
  const alignment = useMemo(() => getDataset(dataset), [dataset]);
  const start = useMemo<TreeLike[]>(() => alignment.taxa.map((t) => ({ id: t, members: [t], height: 0 })), [alignment]);
  const real = useMemo(() => upgmaFinalTree(buildDistanceMatrix(alignment, pDistance)) as TreeLike, [alignment]);

  const [groups, setGroups] = useState<TreeLike[]>(start);
  const [picked, setPicked] = useState<string | null>(null);
  const [compared, setCompared] = useState(false);
  const height = useMedia("(max-width: 899px)") ? 224 : 300;
  const done = groups.length === 1;

  const pick = (id: string) => {
    run.hush();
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

  const press = () => {
    if (compared) return run.next();
    if (!done) return run.say("hint", "Tap two animals to join them. Keep going until everyone is in one tree.");
    const mine = cladesOf(groups[0]);
    const truth = [...cladesOf(real)];
    const shared = truth.filter((c) => mine.has(c)).length;
    setCompared(true);
    run.say(
      "ok",
      shared === truth.length
        ? "Wow, your gut matched the DNA! Now let’s learn to prove it."
        : `You share ${shared} of ${truth.length} groups with the DNA tree. Guessing only gets us so far.`
    );
  };

  const start0 = alignment.taxa.length;
  useRunBar({
    label: compared ? "Continue" : "Compare with the DNA",
    ready: done,
    title: compared ? "Your guess, and the DNA’s" : done ? "That’s your family tree!" : picked ? `Who joins ${listNames(groups.find((g) => g.id === picked)!.members)}?` : undefined,
    ask: compared ? "Deeper joints are older ancestors." : done ? "Ready to see what the DNA says?" : undefined,
    screen: compared ? "compared" : "guess",
    progress: compared ? 1 : (start0 - groups.length) / start0,
    onPress: press,
  });

  const tree = forest(groups);

  return (
    <div className="duo duo--even">
      <figure className="duo-stage">
        {compared && <figcaption className="stage-name">Your guess</figcaption>}
        <TreeCanvas root={tree} layout="down" height={height} maxHeight={start0 - 1} leafOrder={leavesOf(tree)} label="Your tree" />
      </figure>
      {compared ? (
        <figure className="duo-stage">
          <figcaption className="stage-name">From the DNA</figcaption>
          <TreeCanvas root={real} layout="down" height={height} label="Tree built from the DNA" />
        </figure>
      ) : (
        <div className="duo-panel">
          {!done && (
            <div className="stones" role="group" aria-label="Animals and groups to join">
              {groups.map((g) => (
                <button type="button" key={g.id} className="stone" aria-pressed={picked === g.id} onClick={() => pick(g.id)}>
                  <GroupFaces members={g.members} size={40} />
                  <span aria-hidden="true">{listNames(g.members)}</span>
                </button>
              ))}
            </div>
          )}
          {groups !== start && (
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                setGroups(start);
                setPicked(null);
              }}
            >
              <IconReset size={18} /> Start over
            </button>
          )}
        </div>
      )}
    </div>
  );
}
