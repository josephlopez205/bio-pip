interface SequenceViewProps {
  sequence: string;
  compareTo?: string; // marks mismatches against this sequence
  selectedPositions?: number[];
  onPositionClick?: (index: number) => void;
  label?: string;
  /** Hide the mismatch marks until the student finds them. */
  hideMismatches?: boolean;
  /** Row above/below in the same block also draws the position ruler. */
  ruler?: boolean;
}

/**
 * One aligned sequence as a row of lettered cells. Each base has its own
 * colorblind-safe tint AND its letter; mismatches get a notch underneath,
 * so nothing depends on color alone. Put rows that must stay aligned inside
 * one `.seq-block` so they scroll together.
 */
export function SequenceView({
  sequence,
  compareTo,
  selectedPositions,
  onPositionClick,
  label = "Sequence",
  hideMismatches = false,
  ruler = false,
}: SequenceViewProps) {
  const selected = new Set(selectedPositions ?? []);
  return (
    <div className="seq" role={onPositionClick ? "group" : "img"} aria-label={onPositionClick ? label : `${label}: ${sequence}`}>
      {sequence.split("").map((base, i) => {
        const mismatch = compareTo ? compareTo[i] !== base && compareTo[i] !== "-" && base !== "-" : false;
        const showMismatch = mismatch && !hideMismatches;
        const isSelected = selected.has(i);
        const cls = `seq-base seq-base--${base === "-" ? "gap" : base.toLowerCase()}${
          showMismatch ? " is-mismatch" : ""
        }${isSelected ? " is-selected" : ""}`;
        const tick = ruler && ((i + 1) % 10 === 0 || i === 0) ? String(i + 1) : undefined;
        if (onPositionClick) {
          return (
            <button
              type="button"
              key={i}
              className={cls}
              data-tick={tick}
              aria-pressed={isSelected}
              aria-label={`Position ${i + 1}, ${base}${compareTo ? ` versus ${compareTo[i]}` : ""}`}
              onClick={() => onPositionClick(i)}
            >
              {base}
            </button>
          );
        }
        return (
          <span key={i} className={cls} data-tick={tick}>
            {base}
          </span>
        );
      })}
    </div>
  );
}
