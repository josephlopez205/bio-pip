import { useMemo, useState } from "react";
import { engineEvents } from "@/engine/eventBus";
import { SequenceView } from "./SequenceView";

interface SequencePairCompareProps {
  a: string;
  b: string;
  labelA?: string;
  labelB?: string;
}

/** Student finds the mismatches by clicking them; a live counter builds p = mismatches / length. */
export function SequencePairCompare({ a, b, labelA = "Sequence A", labelB = "Sequence B" }: SequencePairCompareProps) {
  const [found, setFound] = useState<Set<number>>(new Set());
  const [miss, setMiss] = useState<number | null>(null);

  const sites = useMemo(() => [...a].map((_, i) => i).filter((i) => a[i] !== "-" && b[i] !== "-"), [a, b]);
  const mismatches = useMemo(() => sites.filter((i) => a[i] !== b[i]), [sites, a, b]);
  const done = found.size === mismatches.length;

  const click = (i: number) => {
    if (done) return;
    if (a[i] === b[i]) {
      setMiss(i);
      engineEvents.emit({
        type: "action:wrong",
        say: `Position ${i + 1} is ${a[i]} in both. Look for columns where the letters differ.`,
      });
      return;
    }
    setMiss(null);
    if (found.has(i)) return;
    const next = new Set(found).add(i);
    setFound(next);
    if (next.size === mismatches.length) {
      engineEvents.emit({ type: "action:correct", final: true, say: `All ${next.size} found! That's your p-distance.` });
    } else {
      engineEvents.emit({ type: "action:correct" });
    }
  };

  const p = sites.length === 0 ? 0 : found.size / sites.length;

  return (
    <section className="stage slab" aria-label={`Compare ${labelA} and ${labelB}`}>
      <div className="seq-block">
        <span className="seq-name">{labelA}</span>
        <SequenceView
          label={labelA}
          sequence={a}
          compareTo={b}
          ruler
          hideMismatches
          selectedPositions={[...found]}
          onPositionClick={click}
        />
        <span className="seq-name">{labelB}</span>
        <SequenceView
          label={labelB}
          sequence={b}
          compareTo={a}
          hideMismatches
          selectedPositions={[...found]}
          onPositionClick={click}
        />
      </div>
      <div className="tally" aria-live="polite">
        <p className="tally-eq tabular">
          p = <strong>{found.size}</strong> / {sites.length} = <strong>{p.toFixed(3)}</strong>
        </p>
        <p className="tally-note">
          {done
            ? "That's every difference. This fraction is the p-distance."
            : miss !== null
              ? `Position ${miss + 1} matches, so it doesn't count. ${mismatches.length - found.size} still hiding.`
              : found.size === 0
                ? "Scan down each column and click the ones that don't match."
                : `${mismatches.length - found.size} more to find.`}
        </p>
        {found.size > 0 && (
          <button type="button" className="btn btn--small btn--quiet" onClick={() => { setFound(new Set()); setMiss(null); }}>
            Start over
          </button>
        )}
      </div>
    </section>
  );
}
