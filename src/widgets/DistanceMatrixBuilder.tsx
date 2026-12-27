import { useMemo, useState } from "react";
import { pDistance } from "@/algorithms/distance";
import { getDataset } from "@/app/datasets";
import { useRun, useRunBar } from "@/content/runContext";
import { PairTable } from "./PairTable";
import { AlignedSequences } from "./SequenceView";

interface DistanceMatrixBuilderProps {
  dataset: string;
  /** How many pairs start filled in. The student works out the rest. */
  prefilled?: number;
}

/** Accepts "4/30", "0.133" or ".13". */
function parseGuess(raw: string): number {
  const m = raw.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  return raw.trim() === "" ? NaN : Number(raw.replace(",", "."));
}

const TOLERANCE = 0.005;

/** Fill in the last few distances of a matrix, one pair at a time. */
export function DistanceMatrixBuilder({ dataset, prefilled = 6 }: DistanceMatrixBuilderProps) {
  const run = useRun();
  const { taxa, sequences } = useMemo(() => getDataset(dataset), [dataset]);
  const values = useMemo(() => taxa.map((x) => taxa.map((y) => pDistance(sequences[x], sequences[y]))), [taxa, sequences]);
  const todo = useMemo(() => {
    const all = taxa.flatMap((_, i) => taxa.slice(i + 1).map((__, k): [number, number] => [i, i + 1 + k]));
    return all.slice(prefilled);
  }, [taxa, prefilled]);

  const [at, setAt] = useState(() => Math.min(run.savedStep, todo.length - 1));
  const [draft, setDraft] = useState("");
  const [solved, setSolved] = useState(false);

  const [i, j] = todo[at];
  const [a, b] = [taxa[i], taxa[j]];
  const len = sequences[a].length;
  const count = Math.round(values[i][j] * len);
  const last = at === todo.length - 1;

  const solve = () => {
    setDraft(`${count}/${len}`);
    setSolved(true);
    run.say("ok", `${count} of ${len} letters differ, and ${count} ÷ ${len} = ${values[i][j].toFixed(3)}.${last ? " The board is full!" : ""}`);
  };
  const press = () => {
    if (solved) {
      if (last) return run.next();
      run.hush();
      run.saveStep(at + 1);
      setAt(at + 1);
      setDraft("");
      setSolved(false);
      return;
    }
    const guess = parseGuess(draft);
    if (!Number.isFinite(guess)) return run.say("hint", `Type a fraction like 4/${len}, or a number like 0.133.`);
    if (Math.abs(guess - values[i][j]) <= TOLERANCE) return solve();
    run.say(
      "no",
      guess === count
        ? `${count} letters differ, that’s right! Now divide by the ${len} letters you compared.`
        : `Not quite. Count the letters with a dark bar under them, then divide by ${len}.`
    );
  };

  useRunBar({
    label: solved ? "Continue" : "Check",
    ready: solved || draft.trim() !== "",
    title: `How far apart are ${a} and ${b}?`,
    ask: at === 0 ? "Count the letters that differ (they have a dark bar), then divide by all the letters." : undefined,
    screen: String(at),
    hint: solved ? undefined : `There are ${len} letters. Type your count as a fraction, like 4/${len}.`,
    showMe: solved ? undefined : solve,
    progress: (at + (solved ? 1 : 0)) / todo.length,
    onPress: press,
  });

  return (
    <div className="duo duo--even">
      <div className="duo-panel">
        <AlignedSequences
          rows={[
            { name: a, sequence: sequences[a], compareTo: sequences[b] },
            { name: b, sequence: sequences[b], compareTo: sequences[a] },
          ]}
        />
        <label className="type-in">
          <span>p-distance</span>
          <input
            type="text"
            inputMode="text"
            autoComplete="off"
            placeholder="?"
            value={draft}
            readOnly={solved}
            onChange={(e) => {
              setDraft(e.target.value);
              run.hush();
            }}
          />
        </label>
      </div>
      <div className="duo-panel">
        <div className="pairs-fine">
          <PairTable
            groups={taxa.map((t) => [t])}
            values={values}
            format={(v) => v.toFixed(3)}
            asked={solved ? todo.slice(at + 1) : todo.slice(at)}
            picked={solved ? [i, j] : null}
          />
        </div>
      </div>
    </div>
  );
}
