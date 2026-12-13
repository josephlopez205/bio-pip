import { useMemo, useRef, useState } from "react";
import type { Alignment } from "@/algorithms/types";
import { pDistance } from "@/algorithms/distance";
import { engineEvents } from "@/engine/eventBus";
import { SequenceView } from "./SequenceView";

interface DistanceMatrixBuilderProps {
  dataset: Alignment;
  prefilled?: number; // how many cells (by matrix-scan order) start filled in
  tolerance?: number;
}

/** Accepts "4/30", "0.133" or ".13". */
function parseGuess(raw: string): number {
  const m = raw.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  return raw.trim() === "" ? NaN : Number(raw.replace(",", "."));
}

/** Student fills in the remaining distance-matrix cells by comparing sequence pairs. */
export function DistanceMatrixBuilder({ dataset, prefilled = 2, tolerance = 0.005 }: DistanceMatrixBuilderProps) {
  const { taxa, sequences } = dataset;
  const n = taxa.length;
  const inputRef = useRef<HTMLInputElement>(null);

  const pairs = useMemo(() => {
    const list: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) list.push([i, j]);
    return list;
  }, [n]);

  const actual = useMemo(() => {
    const map = new Map<string, number>();
    for (const [i, j] of pairs) map.set(`${i},${j}`, pDistance(sequences[taxa[i]], sequences[taxa[j]]));
    return map;
  }, [pairs, sequences, taxa]);

  const [filled, setFilled] = useState<Set<string>>(
    () => new Set(pairs.slice(0, prefilled).map(([i, j]) => `${i},${j}`))
  );
  const [draft, setDraft] = useState("");
  const [active, setActive] = useState<[number, number] | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [tries, setTries] = useState(0);

  const maxV = Math.max(...actual.values());
  const left = pairs.length - filled.size;

  const open = (i: number, j: number) => {
    setActive([i, j]);
    setDraft("");
    setFeedback(null);
    setTries(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const fill = (key: string) => {
    const next = new Set(filled).add(key);
    setFilled(next);
    return next.size === pairs.length;
  };

  const check = () => {
    if (!active) return;
    const [i, j] = active;
    const key = `${i},${j}`;
    const correct = actual.get(key)!;
    const guess = parseGuess(draft);
    if (!Number.isFinite(guess)) {
      setFeedback({ ok: false, text: "Type a number like 0.133, or a fraction like 4/30." });
      return;
    }
    if (Math.abs(guess - correct) <= tolerance) {
      const complete = fill(key);
      setFeedback({ ok: true, text: `Yes! p(${taxa[i]}, ${taxa[j]}) = ${correct.toFixed(3)}.` });
      engineEvents.emit(
        complete
          ? { type: "action:correct", final: true, say: "The matrix is full! Notice it mirrors itself across the diagonal." }
          : { type: "action:correct" }
      );
    } else {
      setTries((t) => t + 1);
      const len = [...sequences[taxa[i]]].length;
      setFeedback({
        ok: false,
        text: `Not quite. Count the notched letters, then divide by ${len}.`,
      });
      engineEvents.emit({ type: "action:wrong", say: `Count the notched letters and divide by ${len}.` });
    }
  };

  const showMe = () => {
    if (!active) return;
    const key = `${active[0]},${active[1]}`;
    const correct = actual.get(key)!;
    const complete = fill(key);
    setFeedback({ ok: true, text: `It's ${correct.toFixed(3)}. Try the next one yourself!` });
    if (complete) engineEvents.emit({ type: "action:correct", final: true });
  };

  const activeKey = active ? `${active[0]},${active[1]}` : null;
  const activeDone = activeKey ? filled.has(activeKey) : false;

  return (
    <section className="stage slab" aria-label="Fill in the distance matrix">
      <div className="stage-panels stage-panels--builder">
        <div className="matrix-wrap">
          <table className="matrix" aria-label="Distance matrix (fill in the blanks)">
            <thead>
              <tr>
                <td className="matrix-corner" />
                {taxa.map((t) => (
                  <th key={t} scope="col">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {taxa.map((rowLabel, i) => (
                <tr key={rowLabel}>
                  <th scope="row">{rowLabel}</th>
                  {taxa.map((_, j) => {
                    if (i === j)
                      return (
                        <td key={j} className="matrix-diag">
                          <span aria-hidden="true">·</span>
                        </td>
                      );
                    const [lo, hi] = i < j ? [i, j] : [j, i];
                    const key = `${lo},${hi}`;
                    const isActive = key === activeKey;
                    if (filled.has(key)) {
                      const v = actual.get(key)!;
                      return (
                        <td
                          key={j}
                          className={`matrix-cell is-filled${isActive ? " is-highlighted" : ""}`}
                          style={{ backgroundColor: `rgba(var(--heat), ${(0.04 + 0.4 * (1 - v / maxV)).toFixed(3)})` }}
                        >
                          {v.toFixed(3)}
                        </td>
                      );
                    }
                    return (
                      <td key={j} className="matrix-cell matrix-cell--empty">
                        <button
                          type="button"
                          className={`matrix-well${isActive ? " is-active" : ""}`}
                          onClick={() => open(lo, hi)}
                          aria-label={`Fill in ${taxa[i]} and ${taxa[j]}`}
                        >
                          ?
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="matrix-left" aria-live="polite">
            {left === 0 ? "Every pair measured." : `${left} pair${left === 1 ? "" : "s"} to go. Click a ? to start.`}
          </p>
        </div>

        {active && (
          <div className="compare">
            <h3>
              {taxa[active[0]]} vs {taxa[active[1]]}
            </h3>
            <div className="seq-block" tabIndex={0} role="group" aria-label="Aligned sequences">
              <span className="seq-name">{taxa[active[0]]}</span>
              <SequenceView label={taxa[active[0]]} ruler sequence={sequences[taxa[active[0]]]} compareTo={sequences[taxa[active[1]]]} />
              <span className="seq-name">{taxa[active[1]]}</span>
              <SequenceView label={taxa[active[1]]} sequence={sequences[taxa[active[1]]]} compareTo={sequences[taxa[active[0]]]} />
            </div>
            {!activeDone && (
              <form
                className="answer"
                onSubmit={(e) => {
                  e.preventDefault();
                  check();
                }}
              >
                <label>
                  <span>p-distance</span>
                  <input
                    ref={inputRef}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="e.g. 4/30"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                </label>
                <button type="submit" className="btn btn--small btn--primary">
                  Check
                </button>
                {tries >= 2 && (
                  <button type="button" className="btn btn--small btn--quiet" onClick={showMe}>
                    Show me
                  </button>
                )}
              </form>
            )}
            {feedback && (
              <p className={`feedback${feedback.ok ? " is-ok" : ""}`} aria-live="polite">
                {feedback.text}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
