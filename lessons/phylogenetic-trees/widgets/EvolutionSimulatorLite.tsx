import { useState } from "react";
import { engineEvents } from "@/engine/eventBus";
import { IconClock, IconReset } from "@/lib/icons";
import { SequenceView } from "@/widgets/SequenceView";

const BASES = ["A", "C", "G", "T"];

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

interface EvolutionSimulatorLiteProps {
  ancestor: string;
}

/**
 * "Let time pass": one ancestor splits into two lineages, each collecting
 * random point mutations. Counts what actually happened next to what you
 * can still see, which is the seed of the Jukes–Cantor section.
 */
export function EvolutionSimulatorLite({ ancestor }: EvolutionSimulatorLiteProps) {
  const [a, setA] = useState(ancestor);
  const [b, setB] = useState(ancestor);
  const [rate, setRate] = useState(1);
  const [hits, setHits] = useState(0);
  const [ticks, setTicks] = useState(0);

  const pass = () => {
    setA((s) => mutate(s, rate));
    setB((s) => mutate(s, rate));
    setHits((h) => h + rate * 2);
    const next = ticks + 1;
    setTicks(next);
    if (next === 5) {
      engineEvents.emit({
        type: "action:correct",
        final: true,
        say: "Look at the two counts. Some mutations have already covered up older ones!",
      });
    }
  };

  const reset = () => {
    setA(ancestor);
    setB(ancestor);
    setHits(0);
    setTicks(0);
  };

  return (
    <section className="stage slab" aria-label="Mutation simulator">
      <div className="seq-block" tabIndex={0} role="group" aria-label="Aligned sequences">
        <span className="seq-name">Ancestor</span>
        <SequenceView label="Ancestor" sequence={ancestor} ruler />
        <span className="seq-name">Lineage A</span>
        <SequenceView label="Lineage A" sequence={a} compareTo={ancestor} />
        <span className="seq-name">Lineage B</span>
        <SequenceView label="Lineage B" sequence={b} compareTo={ancestor} />
      </div>
      <div className="stage-bar">
        <button type="button" className="btn btn--primary" onClick={pass}>
          <IconClock /> Let time pass
        </button>
        <label className="slider slider--inline">
          <span>
            Mutations per lineage <output className="tabular">{rate}</output>
          </span>
          <input type="range" min={1} max={5} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </label>
        {ticks > 0 && (
          <button type="button" className="btn btn--small btn--quiet" onClick={reset}>
            <IconReset size={18} /> Reset
          </button>
        )}
      </div>
      <dl className="readout-values readout-values--row" aria-live="polite">
        <div>
          <dt>Mutations that happened</dt>
          <dd className="tabular">{hits}</dd>
        </div>
        <div>
          <dt>Differences you can see (A vs B)</dt>
          <dd className="tabular">{diffs(a, b)}</dd>
        </div>
        <div>
          <dt>Generations</dt>
          <dd className="tabular">{ticks}</dd>
        </div>
      </dl>
    </section>
  );
}
