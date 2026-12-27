import type { CSSProperties } from "react";
import { useWidth } from "@/lib/useWidth";

export interface AlignedRow {
  name: string;
  sequence: string;
  /** Letters that differ from this sequence get a notch. */
  compareTo?: string;
}

interface AlignedSequencesProps {
  rows: AlignedRow[];
  selected?: number[];
  onPick?: (index: number) => void;
  /** Hide the notches until the student finds the differences. */
  hideMismatches?: boolean;
}

const NAME = 88;

/**
 * Aligned sequences, wrapped into blocks that fit so nobody has to scroll
 * sideways. Each letter has its own colorblind-safe tint AND is printed, and a
 * difference gets a notch underneath, so nothing depends on color alone.
 */
export function AlignedSequences({ rows, selected = [], onPick, hideMismatches = false }: AlignedSequencesProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const total = rows[0].sequence.length;
  const cell = onPick ? 34 : 25;
  const perBlock = Math.min(total, Math.max(10, Math.floor((width - NAME) / cell / 10) * 10));
  const starts = Array.from({ length: Math.ceil(total / perBlock) }, (_, i) => i * perBlock);

  return (
    <div className={`seqs${onPick ? " seqs--pick" : ""}`} ref={ref} style={{ "--n": perBlock } as CSSProperties}>
      {starts.map((from) => (
        <div className="seqs-block" key={from}>
          <span className="seqs-tick" aria-hidden="true">
            {from + 1}
          </span>
          {rows.map((r) => {
            const letters = [...r.sequence.slice(from, from + perBlock)];
            return (
              <div className="seqs-row" key={r.name}>
                <span className="seqs-name">{r.name}</span>
                <div
                  className="seq"
                  role={onPick ? "group" : "img"}
                  aria-label={onPick ? r.name : `${r.name}, letters ${from + 1} to ${from + letters.length}: ${letters.join("")}`}
                >
                  {letters.map((base, k) => {
                    const i = from + k;
                    const other = r.compareTo?.[i];
                    const differs = !!other && other !== base && other !== "-" && base !== "-";
                    const on = selected.includes(i);
                    const cls = `seq-base seq-base--${base === "-" ? "gap" : base.toLowerCase()}${
                      differs && !hideMismatches ? " is-mismatch" : ""
                    }${on ? " is-selected" : ""}`;
                    return onPick ? (
                      <button
                        type="button"
                        key={i}
                        className={cls}
                        aria-pressed={on}
                        aria-label={`Position ${i + 1}, ${base}${other ? ` versus ${other}` : ""}`}
                        onClick={() => onPick(i)}
                      >
                        {base}
                      </button>
                    ) : (
                      <span key={i} className={cls}>
                        {base}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
