import type { Alignment, DistanceMatrix } from "@/algorithms/types";
import { Matrix } from "@/widgets/Matrix";
import { AlignedSequences } from "@/widgets/SequenceView";

interface ExplainDistanceProps {
  alignment: Alignment;
  /** Members of the two groups being compared. */
  a: string[];
  b: string[];
  /** The grid before any merging, where every original pair can still be found. */
  original: DistanceMatrix;
  /** Nothing has merged yet, so the current grid already is the starting grid. */
  isStart?: boolean;
  fmt: (v: number) => string;
  /** Numbers are whole counts of differing letters, not fractions. */
  counts: boolean;
  distance: "p" | "jc";
}

/**
 * Answers "where does this number come from?". Two single taxa: their
 * sequences, with the differing letters marked. Groups: every original pair
 * between them, averaged. (UPGMA's size-weighted update is exactly that mean.)
 */
export function ExplainDistance({
  alignment,
  a,
  b,
  original,
  isStart = false,
  fmt,
  counts,
  distance,
}: ExplainDistanceProps) {
  const at = (t: string) => original.taxa.indexOf(t);
  const between = (x: string, y: string) => original.values[at(x)][at(y)];

  if (a.length === 1 && b.length === 1) {
    const [sa, sb] = [alignment.sequences[a[0]], alignment.sequences[b[0]]];
    const sites = [...sa].map((_, i) => i).filter((i) => sa[i] !== "-" && sb[i] !== "-");
    const diff = sites.filter((i) => sa[i] !== sb[i]).length;
    const p = diff / sites.length;
    return (
      <div className="explain">
        <AlignedSequences
          rows={[
            { name: a[0], sequence: sa, compareTo: sb },
            { name: b[0], sequence: sb, compareTo: sa },
          ]}
        />
        <p>
          <strong>
            {diff} underlined {diff === 1 ? "letter differs" : "letters differ"}
          </strong>{" "}
          {counts
            ? `out of ${sites.length}, so the number is ${diff}. (As a p-distance: ${diff} ÷ ${sites.length} = ${p.toFixed(3)}.)`
            : `out of ${sites.length}: ${diff} ÷ ${sites.length} = ${p.toFixed(3)}${
                distance === "jc" ? `, which Jukes–Cantor corrects to ${fmt(between(a[0], b[0]))}` : ""
              }.`}
        </p>
      </div>
    );
  }

  const pairs = a.flatMap((x) => b.map((y) => ({ x, y, d: between(x, y) })));
  const mean = pairs.reduce((s, q) => s + q.d, 0) / pairs.length;

  return (
    <div className={`explain${isStart ? "" : " explain--split"}`}>
      <div className="explain-main">
        <p>To measure from a group, look up every pair and take the average:</p>
        <ul className="explain-pairs">
          {pairs.map((q) => (
            <li key={`${q.x}-${q.y}`} className="explain-pair">
              {q.x} to {q.y} <strong className="tabular">{fmt(q.d)}</strong>
            </li>
          ))}
        </ul>
        <p className="explain-sum tabular">
          ({pairs.map((q) => fmt(q.d)).join(" + ")}) ÷ {pairs.length} = <strong>{fmt(mean)}</strong>
        </p>
      </div>
      {!isStart && (
        <div className="explain-start">
          <h4>Starting grid</h4>
          <Matrix
            compact
            labels={original.taxa}
            values={original.values}
            sources={pairs.map((q) => [at(q.x), at(q.y)])}
            formatCell={fmt}
            caption="Starting grid, before anything joined"
          />
          <p className="explain-from">Outlined: the numbers in this average.</p>
        </div>
      )}
    </div>
  );
}
