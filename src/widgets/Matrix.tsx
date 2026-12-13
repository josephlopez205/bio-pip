import { useMemo, useRef, type KeyboardEvent } from "react";
import type { Highlight } from "@/algorithms/types";

interface MatrixProps {
  labels: string[];
  /** Full names for shortened cluster labels (tooltip + screen readers). */
  fullLabels?: string[];
  values: number[][];
  highlight?: Highlight[];
  onCellClick?: (i: number, j: number) => void;
  /** Pointer or keyboard focus landed on a cell. */
  onCellHover?: (i: number, j: number) => void;
  /** The cell currently being explained elsewhere on the stage. */
  inspected?: [number, number] | null;
  /** Cells feeding the calculation shown elsewhere on the stage (dashed outline). */
  sources?: Array<[number, number]>;
  /** Cells still to be worked out, shown as "?". The first is the one being asked now. */
  asked?: Array<[number, number]>;
  compact?: boolean;
  formatCell?: (v: number) => string;
  caption?: string;
  /** Heat follows small values (distances, where close pairs matter) or large ones. */
  emphasize?: "low" | "high";
}

function isHighlighted(highlight: Highlight[] | undefined, i: number, j: number): boolean {
  if (!highlight) return false;
  return highlight.some(
    (h) =>
      h.kind === "cell" &&
      Array.isArray(h.ref) &&
      ((h.ref[0] === i && h.ref[1] === j) || (h.ref[0] === j && h.ref[1] === i))
  );
}

/**
 * Heatmap matrix. When clickable it acts as one tab stop: arrow keys move
 * between cells and Enter/Space picks one. Values are always printed, so the
 * heat is a second signal, never the only one.
 */
export function Matrix({
  labels,
  fullLabels,
  values,
  highlight,
  onCellClick,
  onCellHover,
  inspected,
  sources,
  asked,
  compact = false,
  formatCell,
  caption = "Distance matrix",
  emphasize = "low",
}: MatrixProps) {
  const fmt = formatCell ?? ((v: number) => v.toFixed(2));
  const tableRef = useRef<HTMLTableElement>(null);
  const full = fullLabels ?? labels;

  const heat = useMemo(() => {
    const flat = values.flatMap((row, i) => row.filter((_, j) => i !== j));
    const min = Math.min(...flat);
    const max = Math.max(...flat);
    return (v: number) => {
      if (max === min) return 0.2;
      const t = (v - min) / (max - min);
      return 0.04 + 0.4 * (emphasize === "low" ? 1 - t : t);
    };
  }, [values, emphasize]);

  const moveFocus = (e: KeyboardEvent<HTMLTableCellElement>, i: number, j: number) => {
    const delta: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    let [r, c] = [i + d[0], j + d[1]];
    if (r === c) [r, c] = [r + d[0], c + d[1]]; // skip the diagonal
    tableRef.current?.querySelector<HTMLElement>(`[data-cell="${r}-${c}"]`)?.focus();
  };

  const firstFocusable = labels.length > 1 ? "0-1" : null;

  return (
    // Read-only matrices can scroll sideways, so they need to be reachable by keyboard.
    <div
      className="matrix-wrap"
      tabIndex={onCellClick ? undefined : 0}
      role={onCellClick ? undefined : "region"}
      aria-label={onCellClick ? undefined : caption}
    >
      <table className={`matrix${compact ? " matrix--compact" : ""}`} ref={tableRef} aria-label={caption}>
        <thead>
          <tr>
            <td className="matrix-corner" />
            {labels.map((l, j) => (
              <th scope="col" key={l} title={full[j]}>
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((rowLabel, i) => (
            <tr key={rowLabel}>
              <th scope="row" title={full[i]}>
                {rowLabel}
              </th>
              {labels.map((_, j) => {
                if (i === j)
                  return (
                    <td key={j} className="matrix-diag" aria-label="same taxon">
                      <span aria-hidden="true">·</span>
                    </td>
                  );
                const hl = isHighlighted(highlight, i, j);
                const isInspected =
                  !!inspected &&
                  ((inspected[0] === i && inspected[1] === j) || (inspected[0] === j && inspected[1] === i));
                const isSource = !!sources?.some(([r, c]) => (r === i && c === j) || (r === j && c === i));
                const askedAt = asked?.findIndex(([r, c]) => (r === i && c === j) || (r === j && c === i)) ?? -1;
                if (askedAt >= 0)
                  return (
                    <td key={j} className={`matrix-cell ${askedAt === 0 ? "is-asked" : "is-pending"}`} aria-label={askedAt === 0 ? "the distance to work out now" : "not worked out yet"}>
                      ?
                    </td>
                  );
                const v = values[i][j];
                return (
                  <td
                    key={j}
                    data-cell={`${i}-${j}`}
                    className={`matrix-cell${hl ? " is-highlighted" : ""}${isInspected ? " is-inspected" : ""}${isSource ? " is-source" : ""}${onCellClick ? " is-clickable" : ""}`}
                    style={{ backgroundColor: `rgba(var(--heat), ${heat(v).toFixed(3)})` }}
                    tabIndex={onCellClick ? (`${i}-${j}` === firstFocusable ? 0 : -1) : undefined}
                    role={onCellClick ? "button" : undefined}
                    aria-label={onCellClick ? `${full[i]} and ${full[j]}: ${fmt(v)}` : undefined}
                    aria-pressed={onCellClick ? hl || isInspected : undefined}
                    onMouseEnter={onCellHover ? () => onCellHover(i, j) : undefined}
                    onFocus={onCellHover ? () => onCellHover(i, j) : undefined}
                    onClick={onCellClick ? () => onCellClick(i, j) : undefined}
                    onKeyDown={
                      onCellClick
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onCellClick(i, j);
                            } else moveFocus(e, i, j);
                          }
                        : undefined
                    }
                  >
                    {fmt(v)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Short label for a cluster: "Human" stays, {Human, Chimp} becomes "Hum+Chi". */
export function clusterLabel(members: string[]): string {
  return members.length === 1 ? members[0] : members.map((m) => m.slice(0, 3)).join("+");
}
