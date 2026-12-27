import { useState } from "react";
import { engineEvents } from "@/engine/eventBus";
import { IconClock, IconReset } from "@/lib/icons";
import { AlignedSequences } from "@/widgets/SequenceView";

const BASES = ["A", "C", "G", "T"];
const PER_PRESS = 2;
const ENOUGH = 5;

function mutate(seq: string, times: number): string {
  const out = [...seq];
  for (let k = 0; k < times; k++) {
    const pos = Math.floor(Math.random() * out.length);
    const options = BASES.filter((b) => b !== out[pos]);
    out[pos] = options[Math.floor(Math.random() * options.length)];
  }
  return out.join("");
}

const diffs = (a: string, b: string) => [...a].filter((c, i) => c !== b[i]).length;

/**
 * "Let time pass": one ancestor splits into two lineages, each collecting
 * random mutations. Counts what actually happened next to what you can still
 * see, which is the seed of the Jukes–Cantor section.
 */
export function EvolutionSimulatorLite({ ancestor }: { ancestor: string }) {
  const [a, setA] = useState(ancestor);
  const [b, setB] = useState(ancestor);
  const [ticks, setTicks] = useState(0);
  const hits = ticks * PER_PRESS * 2;
  const seen = diffs(a, b);

  const pass = () => {
    const [na, nb] = [mutate(a, PER_PRESS), mutate(b, PER_PRESS)];
    setA(na);
    setB(nb);
    setTicks(ticks + 1);
    if (ticks + 1 !== ENOUGH) return;
    const [happened, visible] = [ENOUGH * PER_PRESS * 2, diffs(na, nb)];
    engineEvents.emit({
      type: "action:correct",
      final: true,
      say:
        visible < happened
          ? `${happened} mutations happened, but only ${visible} show. The rest are hidden, because some hit the same letters.`
          : `${happened} mutations, and all of them show. Keep going and some will start to land on top of each other.`,
    });
  };

  return (
    <div className="stage" role="group" aria-label="Mutation simulator">
      <dl className="numbers" aria-live="polite">
        <div>
          <dt>Mutations that happened</dt>
          <dd>{hits}</dd>
        </div>
        <div>
          <dt>Differences you can see</dt>
          <dd>{seen}</dd>
        </div>
      </dl>
      <div className="stage-bar">
        <button type="button" className="btn btn--primary" onClick={pass}>
          <IconClock /> Let time pass
        </button>
        {ticks > 0 && (
          <button
            type="button"
            className="btn btn--quiet"
            onClick={() => {
              setA(ancestor);
              setB(ancestor);
              setTicks(0);
            }}
          >
            <IconReset size={18} /> Start over
          </button>
        )}
      </div>
      <AlignedSequences
        rows={[
          { name: "Ancestor", sequence: ancestor },
          { name: "Lineage A", sequence: a, compareTo: ancestor },
          { name: "Lineage B", sequence: b, compareTo: ancestor },
        ]}
      />
    </div>
  );
}
