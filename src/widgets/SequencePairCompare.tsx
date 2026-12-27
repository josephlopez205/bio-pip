import { useMemo, useState } from "react";
import { engineEvents } from "@/engine/eventBus";
import { AlignedSequences } from "./SequenceView";

interface SequencePairCompareProps {
  a: string;
  b: string;
  labelA?: string;
  labelB?: string;
}

/** The student taps every letter that differs, and the p-distance builds up as they go. */
export function SequencePairCompare({ a, b, labelA = "Sequence A", labelB = "Sequence B" }: SequencePairCompareProps) {
  const [found, setFound] = useState<number[]>([]);
  const sites = useMemo(() => [...a].map((_, i) => i).filter((i) => a[i] !== "-" && b[i] !== "-"), [a, b]);
  const mismatches = useMemo(() => sites.filter((i) => a[i] !== b[i]), [sites, a, b]);
  const left = mismatches.length - found.length;

  const pick = (i: number) => {
    if (left === 0 || found.includes(i)) return;
    if (a[i] === b[i]) {
      engineEvents.emit({ type: "action:wrong", say: `Letter ${i + 1} is ${a[i]} in both. Look for a column where the letters differ.` });
      return;
    }
    setFound([...found, i]);
    engineEvents.emit(
      left === 1
        ? { type: "action:correct", final: true, say: `All ${mismatches.length} found! That fraction is the p-distance.` }
        : { type: "action:correct", say: `Good eye! ${left - 1} more to find.` }
    );
  };

  return (
    <div className="stage" role="group" aria-label={`Compare ${labelA} and ${labelB}`}>
      <AlignedSequences
        rows={[
          { name: labelA, sequence: a, compareTo: b },
          { name: labelB, sequence: b, compareTo: a },
        ]}
        hideMismatches
        selected={found}
        onPick={pick}
      />
      <p className="fraction" aria-live="polite">
        <span className="fraction-top">
          <strong>{found.length}</strong> different
        </span>
        <span className="fraction-top">÷ {sites.length} letters</span>
        <span>
          = <strong>{(found.length / sites.length).toFixed(3)}</strong>
        </span>
      </p>
    </div>
  );
}
