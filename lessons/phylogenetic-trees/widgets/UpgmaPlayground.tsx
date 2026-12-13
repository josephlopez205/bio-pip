import { useEffect, useMemo, useRef, useState } from "react";
import { buildDistanceMatrix, pDistance, jukesCantor, upgmaLessonTrace, upgmaTrace } from "@/algorithms";
import { stepFromUrl, useTrace } from "@/engine/useTrace";
import { useLessonStore } from "@/engine/lessonStore";
import { useProgressStore } from "@/engine/progressStore";
import { engineEvents } from "@/engine/eventBus";
import { StepController, stepKeys } from "@/widgets/StepController";
import { Matrix, clusterLabel } from "@/widgets/Matrix";
import { TreeCanvas, cladeKeyOf, forest, leavesOf, type TreeLike } from "@/widgets/TreeCanvas";
import type { Alignment } from "@/algorithms/types";
import { getDataset } from "@/app/datasets";
import { ExplainDistance } from "./ExplainDistance";

interface UpgmaPlaygroundProps {
  /** Dataset id, e.g. "primates-mtdna". */
  dataset?: string;
  /** A raw alignment, used instead of `dataset` (the sandbox). */
  alignment?: Alignment;
  /** guided: worked through with help. practice: the student does every move. explore: just step or play. */
  mode?: "guided" | "practice" | "explore";
  distance?: "p" | "jc";
}

const distanceFns = {
  p: pDistance,
  jc: (a: string, b: string) => jukesCantor(pDistance(a, b)),
};

const EPS = 1e-9;

/** The three moves of a round, as the lesson text lists them. */
const MOVES = [
  ["find-min", "Find"],
  ["join", "Join"],
  ["average", "Average"],
] as const;

/** "Human", "Human and Chimp", "Human, Chimp and Gorilla" */
const join = (m: string[]) => (m.length === 1 ? m[0] : `${m.slice(0, -1).join(", ")} and ${m[m.length - 1]}`);

/**
 * UPGMA on a real dataset. In guided mode the student drives, one idea per
 * step: click the closest pair (find), see how high it joins (join), then
 * predict one of the new group's distances (average). The closest pair's number
 * is gone from the screen by the time there is an average to work out. In
 * practice mode they do all of it: find the pair, work out the join height and
 * fill in the new group's whole row, with hints only on request. Explore mode
 * (the sandbox) just steps or plays. "Show me" and the step buttons always
 * work, so no one gets stuck.
 *
 * Lesson datasets are shown as counts of differing letters (1, 2, 4) instead
 * of p-distances (0.033, 0.067, 0.133): same tree, but averages can be done in
 * your head. Every number explains itself when pointed at, focused or tapped.
 */
export function UpgmaPlayground({ dataset, alignment: given, mode = "guided", distance = "p" }: UpgmaPlaygroundProps) {
  const alignment = useMemo(() => given ?? getDataset(dataset ?? ""), [given, dataset]);
  const matrix = useMemo(() => buildDistanceMatrix(alignment, distanceFns[distance]), [alignment, distance]);
  const guided = mode === "guided";
  const solo = mode === "practice";
  const lesson = guided || solo;
  const trace = useMemo(() => (lesson ? upgmaLessonTrace : upgmaTrace)(matrix), [lesson, matrix]);
  const stepper = useTrace(trace, { initialStep: stepFromUrl() });
  const { step, stepIndex, isLast, forward } = stepper;
  const prev = trace[stepIndex - 1];
  const isJoin = step.kind === "join";
  const isAverage = step.kind === "average";
  const isFindMin = step.kind === "find-min";
  // While a pair joins, the grid still shows the two rows that are joining; the tree is already ahead.
  const { clusters, distances } = isJoin ? prev.state : step.state;

  // Counts only make sense when every pair is compared over the same sites.
  const sites = alignment.sequences[alignment.taxa[0]].length;
  const counts =
    !given && distance === "p" && alignment.taxa.every((t) => !alignment.sequences[t].includes("-"));
  const scale = counts ? sites : 1;
  const fmt = (v: number) => (counts ? String(Number((v * scale).toFixed(2))) : v.toFixed(3));

  const [inspected, setInspected] = useState<{ step: number; cell: [number, number] } | null>(null);
  const [guess, setGuess] = useState("");
  const [noted, setNoted] = useState<{ step: number; text: string } | null>(null);
  const note = noted?.step === stepIndex ? noted.text : null;
  const setNote = (text: string, at = stepIndex) => setNoted({ step: at, text });
  // Solo: how much of the new row is filled in, and whether the hint is open. Only counts on its own step.
  const [progress, setProgress] = useState({ step: -1, filled: 0, hint: false });
  const { filled, hint } = progress.step === stepIndex ? progress : { filled: 0, hint: false };
  const narrationRef = useRef<HTMLParagraphElement>(null);
  const recordHintUsed = useProgressStore((s) => s.recordHintUsed);

  const asking = lesson && isFindMin;

  const final = trace[trace.length - 1].state.clusters[0].node as TreeLike;
  const leafOrder = useMemo(() => leavesOf(final), [final]);
  // Solo, the tree waits for the student's height before it joins the pair.
  const treeState = solo && isJoin ? prev.state : step.state;
  const tree = useMemo(() => forest(treeState.clusters.map((c) => c.node as TreeLike)), [treeState]);
  const lastMerge = step.state.mergesSoFar[step.state.mergesSoFar.length - 1];
  // upgmaTrace always puts the newest group last.
  const newest = lastMerge ? step.state.clusters[step.state.clusters.length - 1] : undefined;

  const labels = clusters.map((c) => clusterLabel(c.members));
  const fullLabels = clusters.map((c) => c.members.join(", "));

  // Reset the answer whenever the student moves.
  useEffect(() => setGuess(""), [stepIndex]);

  /** Move on after an answer. The cell or field just used goes away, so keep keyboard focus on the stage. */
  const advance = () => {
    forward();
    narrationRef.current?.focus({ preventScroll: true });
  };

  // Reaching the last step finishes the task.
  useEffect(() => {
    if (!isLast || !stepper.moved) return;
    engineEvents.emit({
      type: "action:correct",
      final: true,
      say: "One tree, fully grown! The last merge is the root.",
    });
  }, [isLast, stepper.moved]);

  const minCell = step.highlight?.find((h) => h.kind === "cell" && Array.isArray(h.ref))?.ref as
    | [number, number]
    | undefined;

  const pick = (i: number, j: number) => {
    setInspected({ step: stepIndex, cell: [i, j] });
    if (!asking || !minCell) return;
    const v = distances[i][j];
    const min = distances[minCell[0]][minCell[1]];
    const isMinCell = (i === minCell[0] && j === minCell[1]) || (i === minCell[1] && j === minCell[0]);
    if (Math.abs(v - min) < EPS) {
      if (isMinCell) {
        engineEvents.emit({ type: "action:correct" });
      } else {
        setNote(
          `Good eye: that's a tie at ${fmt(v)}. When pairs tie, UPGMA takes the first one, ${labels[minCell[0]]} and ${labels[minCell[1]]}.`,
          stepIndex + 1
        );
        engineEvents.emit({ type: "action:correct", say: "A tie! Either is fine; we'll take the first one." });
      }
      advance();
    } else {
      const smaller = distances.flatMap((row, r) => row.filter((x, c) => r < c && x < v - EPS)).length;
      setNote(
        solo
          ? `${fmt(v)} isn't the smallest. Look again.`
          : `${fmt(v)} isn't the smallest. ${smaller === 1 ? "One pair is" : `${smaller} pairs are`} closer than ${labels[i]} and ${labels[j]}.`
      );
      engineEvents.emit({ type: "action:wrong" });
    }
  };

  const countHint = () => {
    const sectionId = useLessonStore.getState().currentSectionId;
    if (sectionId) recordHintUsed(sectionId);
  };

  const showMin = () => {
    advance();
    countHint();
  };

  const openHint = () => {
    setProgress({ step: stepIndex, filled, hint: true });
    countHint();
  };

  // Asking Pip for a hint opens this step's hint too.
  useEffect(() => {
    if (!solo) return;
    return engineEvents.on((e) => {
      if (e.type === "hint:request") setProgress({ step: stepIndex, filled, hint: true });
    });
  }, [solo, stepIndex, filled]);

  // "Average": the new group's distance to one other group. Guided asks for the first; solo, for the whole row.
  const question = (() => {
    if (!isAverage || !newest) return null;
    const last = clusters.length - 1;
    const cells = clusters.slice(0, last).map((_, k): [number, number] => [last, k]);
    const other = clusters[filled];
    return {
      cells: solo ? cells.slice(filled) : [cells[0]],
      other,
      pairs: newest.size * other.size,
      value: distances[last][filled],
    };
  })();

  /** The number to type on this step, if there is one. */
  const target = question ? question.value : solo && isJoin && lastMerge ? lastMerge.height : null;

  /** The answer is in (typed or shown): put it on the stage and go to the next question. */
  const settle = () => {
    if (target === null) return;
    if (!solo) return advance();
    const said = question
      ? `${join(question.other.members)} to ${labels[clusters.length - 1]} is ${fmt(target)}.`
      : `They join at ${fmt(target)}.`;
    if (question && question.cells.length > 1) {
      setProgress({ step: stepIndex, filled: filled + 1, hint: false });
      setNote(said);
      setGuess("");
    } else {
      setNote(said, stepIndex + 1);
      advance();
    }
  };

  /** Name the two classic slips, so a wrong answer teaches something. */
  const wrongNote = (g: number) => {
    const near = (v: number) => Math.abs(g - v * scale) <= (counts ? 0.051 : 0.0015);
    if (!question) {
      return target !== null && near(target * 2)
        ? "That's how far apart they are. Each side only climbs part of it."
        : "Not quite. Try again, or open the hint.";
    }
    // The plain average of the two old rows, forgetting that one of them stands for several taxa.
    const before = trace[stepIndex - 2].state;
    const [i, j] = prev.highlight![0].ref as [number, number];
    const k = before.clusters.findIndex((c) => c.id === question.other.id);
    if (near((before.distances[i][k] + before.distances[j][k]) / 2))
      return "Close: that averages the two old rows. One of them stands for more than one member, so go back to the starting grid and count every pair once.";
    return guided || hint
      ? `Not quite. Add up the ${question.pairs} numbers in the list, then divide by ${question.pairs}.`
      : "Not quite. Try again, or open the hint.";
  };

  const checkGuess = () => {
    if (target === null) return;
    const g = Number(guess.replace(",", "."));
    if (guess.trim() === "" || !Number.isFinite(g)) {
      setNote(`Type a number, like ${counts ? "1.5" : "0.067"}.`);
      return;
    }
    if (Math.abs(g - target * scale) <= (counts ? 0.051 : 0.0015)) {
      engineEvents.emit({
        type: "action:correct",
        say: question ? "That's the average! It goes in the grid." : "That's the height! Watch them join.",
      });
      settle();
    } else {
      setNote(wrongNote(g));
      engineEvents.emit({ type: "action:wrong", say: solo ? "Not yet. Have another sniff at it!" : "Almost! Add the numbers up, then divide by how many there are." });
    }
  };

  const answerForm = (label: string) => (
    <form
      className="answer"
      onSubmit={(e) => {
        e.preventDefault();
        checkGuess();
      }}
    >
      <label>
        <span>{label}</span>
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
        />
      </label>
      <button type="submit" className="btn btn--small btn--primary">
        Check
      </button>
      {solo && !hint ? (
        <button type="button" className="btn btn--small btn--quiet" onClick={openHint}>
          Hint
        </button>
      ) : (
        <button type="button" className="btn btn--small btn--quiet" onClick={settle}>
          Show me
        </button>
      )}
    </form>
  );

  const narration = (() => {
    if (step.kind === "init")
      return counts
        ? "Each number counts the letters that differ between two animals’ DNA. Point at one, or tap it, to see them."
        : "Each number is a distance measured from two sequences. Point at one, or tap it, to see how.";
    if (asking) {
      const ask = "Which pair is closest? Click the smallest number.";
      if (solo) return prev?.kind === "average" ? "The new grid is ready. Which pair is closest now?" : "Which pair is closest? Click it in the grid.";
      if (prev?.kind !== "average") return ask;
      return `${labels[clusters.length - 1]} to ${labels[0]} is ${fmt(distances[clusters.length - 1][0])}, and the new grid is ready. ${ask}`;
    }
    if (isAverage && solo)
      return `${join(newest!.members)} share one row now. Fill it in: ${filled + 1} of ${clusters.length - 1}.`;
    if (isAverage)
      return `${join(newest!.members)} share one row now, so the grid needs their distance to everyone else.`;
    if ((isFindMin || isJoin) && minCell) {
      const [i, j] = minCell;
      const groups = clusters[i].members.length + clusters[j].members.length > 2;
      const v = fmt(distances[i][j]);
      const apart = counts ? `${v} letter${v === "1" ? "" : "s"} apart` : `${v} apart`;
      return `Closest pair: ${join(clusters[i].members)} with ${join(clusters[j].members)}, ${apart}${groups ? " on average" : ""}.`;
    }
    if (step.kind === "merge" && lastMerge)
      return `${join(newest!.members)} are one group now. They were ${fmt(lastMerge.height * 2)} apart, so they join at half of that: ${fmt(lastMerge.height)} up each side.`;
    return "Done! Everyone is in one tree, and the last join is the root.";
  })();

  // Which number the explainer is about: the student's choice, or a sensible default for this step.
  const shownCell: [number, number] | null = (() => {
    if (clusters.length < 2 || isJoin || isAverage) return null;
    if (inspected?.step === stepIndex) return inspected.cell;
    if (asking) return null;
    if (isFindMin && minCell) return minCell;
    return step.kind === "merge" ? [clusters.length - 1, 0] : [0, 1];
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, counts, scale]);

  const isStart = clusters.length === alignment.taxa.length;
  const explain = { alignment, original: matrix, isStart, fmt, counts, distance };
  const inspect = (i: number, j: number) => setInspected({ step: stepIndex, cell: [i, j] });

  return (
    <section
      className="stage slab"
      aria-label={guided ? "UPGMA, guided" : solo ? "UPGMA, on your own" : "UPGMA"}
      onKeyDown={stepKeys(solo ? { ...stepper, play: () => {} } : stepper)}
    >
      {lesson && (
        <ol className="moves" aria-label="Moves in each round">
          {MOVES.map(([kind, name], i) => (
            <li key={kind} aria-current={step.kind === kind ? "step" : undefined}>
              {i + 1}. {name}
            </li>
          ))}
        </ol>
      )}
      <p className="stage-narration" aria-live="polite" ref={narrationRef} tabIndex={-1}>
        {narration}
      </p>
      <div className="stage-panels stage-panels--matrix-tree">
        <div className="panel">
          <h3>
            <span className="tape">{counts ? `Letters that differ (out of ${sites})` : "Distances"}</span>
          </h3>
          <Matrix
            labels={labels}
            fullLabels={fullLabels}
            values={distances}
            highlight={asking ? undefined : step.highlight}
            inspected={shownCell}
            asked={question?.cells}
            onCellClick={isJoin || isAverage ? undefined : pick}
            onCellHover={isJoin || isAverage ? undefined : inspect}
            formatCell={fmt}
          />
          {guided && asking && (
            <button type="button" className="btn btn--small btn--quiet" onClick={showMin}>
              Show me the pair
            </button>
          )}
          {solo && asking && (
            <div className="answer">
              {hint && <p>Every number is a distance, so the closest pair has the smallest one. Ignore the dots.</p>}
              <button type="button" className="btn btn--small btn--quiet" onClick={hint ? showMin : openHint}>
                {hint ? "Show me the pair" : "Hint"}
              </button>
            </div>
          )}
        </div>
        <div className="panel">
          <h3>
            <span className="tape">Tree so far</span>
          </h3>
          <TreeCanvas
            root={tree}
            scaled
            maxHeight={final.height}
            leafOrder={leafOrder}
            freshClade={newest && (step.kind === "merge" || (isJoin && !solo)) ? cladeKeyOf(newest.members) : null}
            nodeLabels={joinHeights}
            height={300}
            label="Tree so far"
          />
        </div>
      </div>

      <div className="workbench">
        {note && (
          <p className="feedback" aria-live="polite">
            {note}
          </p>
        )}
        {solo && isJoin && minCell ? (
          <>
            <h3>How high do they join?</h3>
            {hint && (
              <p>
                They are{" "}
                <span className="key-ring key-ring--min">{fmt(distances[minCell[0]][minCell[1]])}</span> apart. Split
                that evenly, half for each side.
              </p>
            )}
            {answerForm("Height of the join")}
          </>
        ) : isJoin && minCell && lastMerge ? (
          <>
            <h3>How high do they join?</h3>
            <p>
              They are{" "}
              <span className="key-ring key-ring--min">{fmt(distances[minCell[0]][minCell[1]])}</span> apart. Split that
              evenly, half for each side:
            </p>
            <p className="explain-sum tabular">
              {fmt(distances[minCell[0]][minCell[1]])} ÷ 2 = <strong>{fmt(lastMerge.height)}</strong>
            </p>
            <p>
              {step.state.clusters.length > 1
                ? `That’s the height on the tree, and we’re done with this ${fmt(distances[minCell[0]][minCell[1]])}. Press Step to update the grid.`
                : "That’s the height on the tree. Everyone has joined, so this one is the root."}
            </p>
          </>
        ) : question && newest ? (
          <>
            <h3>
              How far is {question.other.members.length > 1 ? "the group " : ""}
              {join(question.other.members)} from the {join(newest.members)} group?
            </h3>
            <ExplainDistance {...explain} isStart={false} a={newest.members} b={question.other.members} hideResult hideWork={solo && !hint}>
              {answerForm("Your average")}
            </ExplainDistance>
          </>
        ) : shownCell ? (
          <>
            <h3>
              Where does {fmt(distances[shownCell[0]][shownCell[1]])} come from?{" "}
              <span className="workbench-pair">
                {join(clusters[shownCell[0]].members)} vs {join(clusters[shownCell[1]].members)}
              </span>
            </h3>
            <ExplainDistance {...explain} a={clusters[shownCell[0]].members} b={clusters[shownCell[1]].members} />
          </>
        ) : (
          asking && <p>Not sure what a number means? Point at it to see where it comes from.</p>
        )}
      </div>
      <StepController trace={stepper} selfPaced={solo && step.kind !== "init"} />
    </section>
  );
}
