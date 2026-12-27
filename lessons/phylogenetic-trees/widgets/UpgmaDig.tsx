import { useMemo, useState, type KeyboardEvent } from "react";
import { buildDistanceMatrix, pDistance, upgmaLessonTrace } from "@/algorithms";
import { getDataset } from "@/app/datasets";
import { useRun, useRunBar } from "@/content/runContext";
import { engineEvents } from "@/engine/eventBus";
import { stepFromUrl, useTrace } from "@/engine/useTrace";
import { IconMinus, IconPlus } from "@/lib/icons";
import { PairTable } from "@/widgets/PairTable";
import { cladeKeyOf, leavesOf, type TreeLike } from "@/widgets/TreeCanvas";
import { TunnelStage } from "@/widgets/TunnelStage";
import { ExplainDistance } from "./ExplainDistance";
import { listNames } from "./names";

interface UpgmaDigProps {
  dataset: string;
  /** guided: help that fades round by round. solo: every answer is the student's. */
  mode?: "guided" | "solo";
}

interface Answer {
  pair: [number, number] | null;
  /** Dug so far, in the numbers shown on screen. */
  depth: number;
  typed: string;
  stones: number[];
  solved: boolean;
}

const EMPTY: Answer = { pair: null, depth: 0, typed: "", stones: [], solved: false };
const EPS = 1e-9;
/** Typed answers are rounded to a digit or two. */
const NEAR = 0.051;
const DIG_STEP = 0.25;

interface Stone {
  pair: [string, string];
  value: number;
  belongs: boolean;
}

/**
 * UPGMA as a dig. Each round is three moves: find the closest pair, dig both
 * sides to half their distance, then average the new group's distances.
 *
 * Distances are shown as counts of differing letters (1, 2, 4), not
 * p-distances (0.033, 0.067, 0.133): same tree, but the sums can be done in
 * your head. The datasets have no gaps, so every pair compares the same sites.
 */
export function UpgmaDig({ dataset, mode = "guided" }: UpgmaDigProps) {
  const run = useRun();
  const solo = mode === "solo";
  const alignment = useMemo(() => getDataset(dataset), [dataset]);
  const matrix = useMemo(() => buildDistanceMatrix(alignment, pDistance), [alignment]);
  const trace = useMemo(() => upgmaLessonTrace(matrix), [matrix]);
  const { step, stepIndex, forward } = useTrace(trace, { initialStep: stepFromUrl() || run.savedStep });
  const [a, setA] = useState<Answer>(EMPTY);
  /** How much of the new group's row is filled in. */
  const [filled, setFilled] = useState(0);

  const sites = alignment.sequences[alignment.taxa[0]].length;
  const shownNumber = (v: number) => Number((v * sites).toFixed(3));
  const fmt = (v: number) => String(shownNumber(v));

  const final = trace[trace.length - 1].state.clusters[0].node as TreeLike;
  const order = useMemo(() => leavesOf(final), [final]);
  const rounds = alignment.taxa.length - 1;
  const round = trace.slice(0, stepIndex + 1).filter((s) => s.kind === "find-min").length;

  const { kind } = step;
  const prev = trace[stepIndex - 1];
  // While a pair joins, the table still has their two rows; the tree is one step ahead.
  const { clusters, distances } = kind === "join" ? prev.state : step.state;
  const groups = clusters.map((c) => c.members);
  const lastMerge = step.state.mergesSoFar[step.state.mergesSoFar.length - 1];
  const newest = clusters[clusters.length - 1]; // the trace puts the newest group last
  const minCell = step.highlight?.[0]?.ref as [number, number] | undefined;
  const nameOf = (i: number) => listNames(groups[i]);

  const update = (change: Partial<Answer>) => {
    run.hush();
    setA((now) => ({ ...now, ...change }));
  };
  const solved = (text: string, change: Partial<Answer> = {}) => {
    setA((now) => ({ ...now, ...change, solved: true }));
    run.say("ok", text);
  };

  const advance = () => {
    const after = trace[stepIndex + 1];
    // A round ends with its average; the last one has nobody left to average with.
    if (kind === "average" || after?.kind === "complete") engineEvents.emit({ type: "round" });
    run.hush();
    run.saveStep(stepIndex + 1);
    setA(EMPTY);
    setFilled(0);
    forward();
  };

  // ---- find ----
  const min = minCell ? distances[minCell[0]][minCell[1]] : 0;
  const foundText = minCell
    ? `${nameOf(minCell[0])} with ${nameOf(minCell[1])}: ${fmt(min)} apart, the closest on the board.`
    : "";
  const checkPair = () => {
    if (!a.pair) return run.say("hint", "Tap a number in the table first.");
    const [i, j] = a.pair;
    const v = distances[i][j];
    if (Math.abs(v - min) >= EPS) {
      const closer = distances.flatMap((row, r) => row.filter((x, c) => c < r && x < v - EPS)).length;
      return run.say(
        "no",
        solo
          ? `${fmt(v)} isn’t the smallest. Look again.`
          : `${fmt(v)} isn’t the smallest. ${closer === 1 ? "One pair is" : `${closer} pairs are`} closer.`
      );
    }
    const first = [i, j].sort().join() === [...minCell!].sort().join();
    if (first) return solved(foundText);
    solved(`Good eye, that’s a tie at ${fmt(v)}! UPGMA takes the first one: ${nameOf(minCell![0])} with ${nameOf(minCell![1])}.`, {
      pair: minCell!,
    });
  };

  // ---- join ----
  const depth = lastMerge ? shownNumber(lastMerge.height) : 0;
  // Help fades: the last guided round is typed, like every solo one.
  const typesDepth = solo || round === rounds || !Number.isInteger(depth / DIG_STEP);
  const meetText = `Half of ${shownNumber(min)} is ${depth}. Both sides are the same length, so the tunnels meet.`;
  const checkDepth = () => {
    const dug = typesDepth ? readNumber(a.typed) : a.depth;
    if (dug === null) return run.say("hint", "Type a number, like 1.5.");
    if (!typesDepth && dug === 0) return run.say("hint", "Press + to start digging.");
    if (Math.abs(dug - depth) <= (typesDepth ? NEAR : EPS)) return solved(meetText);
    if (Math.abs(dug - depth * 2) <= NEAR)
      return run.say("no", `${dug} is how far apart they are. The two sides share that, so each digs only part of it.`);
    run.say("no", dug < depth ? "Too shallow! The tunnels haven’t met yet. Keep digging." : "Too deep! The tunnels went past each other.");
  };

  // ---- average ----
  const other = clusters[filled];
  const average = kind === "average" ? distances[clusters.length - 1][filled] : 0;
  const typesAverage = solo || round >= 3;
  const stones = useMemo<Stone[]>(() => {
    if (kind !== "average") return [];
    const { taxa, values } = matrix;
    const all = taxa.flatMap((p, i) =>
      taxa.slice(i + 1).map((q, k): Stone => {
        const crosses = (x: string, y: string) => newest.members.includes(x) && other.members.includes(y);
        return { pair: [p, q], value: values[i][i + 1 + k], belongs: crosses(p, q) || crosses(q, p) };
      })
    );
    const right = all.filter((s) => s.belongs);
    // Tempting extras: pairs that touch the right animal but not the group.
    const extra = all.filter((s) => !s.belongs && s.pair.some((t) => other.members.includes(t)));
    return [...right, ...extra.slice(0, round)].sort((x, y) => x.pair.join().localeCompare(y.pair.join()));
  }, [kind, matrix, newest, other, round]);
  const right = stones.filter((s) => s.belongs);
  const sumText = (list: Stone[]) => {
    const total = list.reduce((t, s) => t + s.value, 0);
    return list.length > 1 ? `(${list.map((s) => fmt(s.value)).join(" + ")}) ÷ ${list.length} = ${fmt(total / list.length)}` : list.length ? fmt(total) : "";
  };
  const averageText = `${sumText(right)}. Every original pair counts once.`;
  const checkAverage = () => {
    if (typesAverage) {
      const g = readNumber(a.typed);
      if (g === null) return run.say("hint", "Type a number, like 1.5.");
      if (Math.abs(g - shownNumber(average)) <= NEAR) return solved(averageText);
      // The classic slip: averaging the two old rows, forgetting that one stands for several animals.
      const before = trace[stepIndex - 2].state;
      const [i, j] = trace[stepIndex - 1].highlight![0].ref as [number, number];
      const k = before.clusters.findIndex((c) => c.id === other.id);
      const naive = shownNumber((before.distances[i][k] + before.distances[j][k]) / 2);
      return run.say(
        "no",
        Math.abs(g - naive) <= NEAR
          ? "Close! That averages the two old rows, but one of them stands for more than one animal. Count every original pair once."
          : `Not yet. There are ${right.length} original pairs to add up, then divide by ${right.length}.`
      );
    }
    const chosen = a.stones.map((i) => stones[i]);
    if (!chosen.length) return run.say("hint", "Pick the pairs that belong in the average.");
    const stray = chosen.find((s) => !s.belongs);
    if (stray) {
      const outsider = stray.pair.find((t) => !newest.members.includes(t) && !other.members.includes(t)) ?? stray.pair[0];
      return run.say("no", `${stray.pair.join("–")} doesn’t belong: ${outsider} isn’t in the group.`);
    }
    if (chosen.length < right.length) {
      const missing = right.find((s) => !chosen.includes(s))!;
      return run.say("no", `One’s missing. ${missing.pair.find((t) => newest.members.includes(t))} is in the group too.`);
    }
    solved(averageText);
  };
  const afterAverage = () => {
    if (!solo || filled + 1 >= clusters.length - 1) return advance();
    run.hush();
    setA(EMPTY);
    setFilled(filled + 1);
  };

  const easy = !solo && round === 1;
  const view: { title: string; ask?: string; hint?: string; check: () => void; showMe?: () => void; ready: boolean } = (() => {
    switch (kind) {
      case "init":
        return {
          title: solo ? "Five dogs, no guide" : "Read the board",
          ask: "Each number counts the DNA letters that differ between two animals. Tap one to see them.",
          check: advance,
          ready: true,
        };
      case "find-min":
        return {
          title: round === 1 ? "Who’s closest?" : "Who’s closest now?",
          ask: easy ? "Fewer differences means closer relatives. Tap the smallest number." : solo ? undefined : "Tap the closest pair.",
          hint: "Every number is a distance, so the closest pair has the smallest one.",
          check: checkPair,
          showMe: () => solved(foundText, { pair: minCell! }),
          ready: !!a.pair,
        };
      case "join":
        return {
          title: "How deep do they meet?",
          ask: easy
            ? `They’re ${shownNumber(min)} apart, and both sides share that distance. Dig each one half as deep.`
            : `${listNames([...clusters[minCell![0]].members, ...clusters[minCell![1]].members])}: the two sides are ${shownNumber(min)} apart.`,
          hint: `Both tunnels are the same length, and together they add up to ${shownNumber(min)}.`,
          check: checkDepth,
          showMe: () => solved(meetText, { depth, typed: String(depth) }),
          ready: typesDepth ? a.typed.trim() !== "" : a.depth > 0,
        };
      case "average":
        return {
          title: `How far ${other.members.length > 1 ? "are" : "is"} ${listNames(other.members)} from the group?`,
          ask: typesAverage
            ? `Average every original pair between ${listNames(other.members)} and ${listNames(newest.members)}.`
            : `The group is ${listNames(newest.members)}. Pick every pair that connects ${listNames(other.members)} to it.`,
          hint: typesAverage
            ? `The pairs are ${right.map((s) => `${s.pair.join("–")} ${fmt(s.value)}`).join(", ")}.`
            : `${listNames(newest.members)} each count once, so you need ${right.length} pairs.`,
          check: checkAverage,
          showMe: () => solved(averageText, { typed: fmt(average), stones: stones.flatMap((s, i) => (s.belongs ? [i] : [])) }),
          ready: typesAverage ? a.typed.trim() !== "" : a.stones.length > 0,
        };
      default:
        return {
          title: "One whole family tree",
          ask: `Everyone meets at depth ${fmt(final.height)}. That deepest joint is the root: the ancestor they all share.`,
          check: run.next,
          ready: true,
        };
    }
  })();

  useRunBar({
    label: a.solved || kind === "init" || kind === "complete" ? "Continue" : "Check",
    ready: a.solved || view.ready,
    title: view.title,
    ask: view.ask,
    screen: `${stepIndex}.${filled}`,
    hint: a.solved ? undefined : view.hint,
    showMe: a.solved ? undefined : view.showMe,
    progress: stepIndex / (trace.length - 1),
    onPress: a.solved ? (kind === "average" ? afterAverage : advance) : view.check,
  });

  const joining = kind === "join" && !a.solved && minCell;
  const dugNow = typesDepth ? readNumber(a.typed) ?? 0 : a.depth;
  const treeState = joining ? prev.state : step.state;
  const pickedNames =
    (kind === "find-min" || kind === "init") && a.pair
      ? [...groups[a.pair[0]], ...groups[a.pair[1]]]
      : kind === "average"
        ? other.members
        : undefined;

  const onEnter = (e: KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (a.solved) (kind === "average" ? afterAverage : advance)();
    else view.check();
  };
  const typeIn = (label: string) => (
    <label className="type-in">
      <span>{label}</span>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="?"
        value={a.typed}
        readOnly={a.solved}
        onChange={(e) => update({ typed: e.target.value })}
        onKeyDown={onEnter}
      />
    </label>
  );

  return (
    <div className="duo">
      <div className="duo-stage">
        {round > 0 && kind !== "complete" && (
          <p className="round-tag">
            Round {round} of {rounds}
          </p>
        )}
        <TunnelStage
          groups={treeState.clusters.map((c) => c.node as TreeLike)}
          order={order}
          maxDepth={final.height}
          scale={sites}
          format={fmt}
          picked={pickedNames}
          digging={joining ? { a: groups[minCell[0]], b: groups[minCell[1]], depth: dugNow / sites } : null}
          fresh={kind === "join" && a.solved ? cladeKeyOf(step.state.clusters[step.state.clusters.length - 1].members) : null}
        />
      </div>

      <div className="duo-panel">
        {(kind === "init" || kind === "find-min") && (
          <PairTable
            groups={groups}
            values={distances}
            format={fmt}
            picked={a.pair}
            onPick={a.solved ? undefined : (i, j) => update({ pair: [i, j] })}
          />
        )}
        {kind === "init" && a.pair && (
          <ExplainDistance
            alignment={alignment}
            original={matrix}
            isStart
            fmt={fmt}
            counts
            distance="p"
            a={groups[a.pair[0]]}
            b={groups[a.pair[1]]}
          />
        )}

        {kind === "join" &&
          (typesDepth ? (
            typeIn("Depth where they meet")
          ) : (
            <div className="digger">
              <button type="button" onClick={() => update({ depth: Math.max(0, a.depth - DIG_STEP) })} disabled={a.solved || a.depth === 0} aria-label="Fill in a little">
                <IconMinus size={32} />
              </button>
              <p aria-live="polite">
                <strong>{a.depth}</strong> deep
              </p>
              <button
                type="button"
                onClick={() => update({ depth: Math.min(shownNumber(final.height) + DIG_STEP, a.depth + DIG_STEP) })}
                disabled={a.solved}
                aria-label="Dig deeper"
              >
                <IconPlus size={32} />
              </button>
            </div>
          ))}

        {kind === "average" && (
          <>
            {!typesAverage && (
              <>
                <div className="stones" role="group" aria-label="Pairs to average">
                  {stones.map((s, i) => {
                    const on = a.stones.includes(i);
                    return (
                      <button
                        type="button"
                        key={s.pair.join()}
                        className="stone"
                        aria-pressed={on}
                        disabled={a.solved}
                        onClick={() => update({ stones: on ? a.stones.filter((x) => x !== i) : [...a.stones, i] })}
                      >
                        <strong>{fmt(s.value)}</strong>
                        {s.pair.join("–")}
                      </button>
                    );
                  })}
                </div>
                <p className="sum" aria-live="polite">
                  {sumText(a.stones.map((i) => stones[i])) || "Your average shows up here."}
                </p>
              </>
            )}
            {typesAverage && typeIn("Your average")}
            {typesAverage && (
              <details className="start-board" open={solo}>
                <summary>The starting board</summary>
                <PairTable groups={alignment.taxa.map((t) => [t])} values={matrix.values} format={fmt} />
              </details>
            )}
          </>
        )}

        {kind === "complete" && (
          <p className="big-note">
            You found every closest pair, dug to half its distance, and averaged what was left. That’s the whole UPGMA method.
          </p>
        )}
      </div>
    </div>
  );
}

function readNumber(raw: string): number | null {
  const n = Number(raw.trim().replace(",", "."));
  return raw.trim() === "" || !Number.isFinite(n) ? null : n;
}
