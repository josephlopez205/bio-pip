import type { ReactNode } from "react";
import type { Alignment, DistanceMatrix } from "@/algorithms/types";
import { Matrix } from "@/widgets/Matrix";
import { SequenceView } from "@/widgets/SequenceView";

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
  /** Leave the final answer as "?", for the prediction question. */
  hideResult?: boolean;
  /** Keep the working to the starting grid alone, so the student picks out the pairs. */
  hideWork?: boolean;
  /** Shown under the sum (the answer form). */
  children?: ReactNode;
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
  hideResult,
  hideWork,
  children,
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
        <div className="seq-block" tabIndex={0} role="group" aria-label="Aligned sequences">
          <span className="seq-name">{a[0]}</span>
          <SequenceView label={a[0]} sequence={sa} compareTo={sb} ruler />
          <span className="seq-name">{b[0]}</span>
          <SequenceView label={b[0]} sequence={sb} compareTo={sa} />
        </div>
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
        {hideWork ? (
          <p>Find the numbers you need in the starting grid, then type their average.</p>
        ) : (
          <>
            <p>To measure from a group, look up every pair and take the average:</p>
            <ul className="explain-pairs">
              {pairs.map((q) => (
                <li key={`${q.x}-${q.y}`} className="explain-pair">
                  {q.x} to {q.y} <strong className="tabular">{fmt(q.d)}</strong>
                </li>
              ))}
            </ul>
            <p className="explain-sum tabular">
              ({pairs.map((q) => fmt(q.d)).join(" + ")}) ÷ {pairs.length} ={" "}
              <strong>{hideResult ? "?" : fmt(mean)}</strong>
            </p>
          </>
        )}
        {children}
      </div>
      {!isStart && (
        <div className="explain-start">
          <p>
            <span className="tape">Starting grid</span>
          </p>
          <Matrix
            compact
            labels={original.taxa}
            values={original.values}
            sources={hideWork ? undefined : pairs.map((q) => [at(q.x), at(q.y)])}
            formatCell={fmt}
            caption="Starting grid, before anything joined"
          />
          {!hideWork && <p className="explain-from">Outlined: the numbers in this average.</p>}
        </div>
      )}
    </div>
  );
}
