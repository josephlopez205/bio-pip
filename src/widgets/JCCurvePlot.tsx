import { useMemo, useState } from "react";
import { Plot } from "./Plot";
import { jukesCantor } from "@/algorithms/distance";

/**
 * Observed p-distance vs the Jukes-Cantor distance. The dashed line is
 * "what you see is what happened"; the gap above it is the hidden mutations.
 */
export function JCCurvePlot() {
  const [p, setP] = useState(0.3);

  const { curve, reference } = useMemo(() => {
    const curve: Array<{ x: number; y: number }> = [];
    for (let x = 0; x <= 0.735; x += 0.005) curve.push({ x, y: jukesCantor(x) });
    return { curve, reference: [{ x: 0, y: 0 }, { x: 0.74, y: 0.74 }] };
  }, []);

  const corrected = jukesCantor(p);
  const hidden = corrected - p;

  return (
    <section className="stage slab" aria-label="Jukes-Cantor correction">
      <div className="stage-panels stage-panels--plot">
        <Plot
          points={curve}
          xDomain={[0, 0.75]}
          yDomain={[0, 3]}
          xLabel="observed p-distance (what you can count)"
          yLabel="estimated real distance"
          markedPoint={{ x: p, y: corrected }}
          reference={{ points: reference, label: "if nothing were hidden" }}
          label={`Jukes-Cantor curve. At p = ${p.toFixed(2)}, corrected distance is ${corrected.toFixed(3)}.`}
        />
        <div className="readout">
          <label className="slider">
            <span>
              Observed p-distance <output className="tabular">{p.toFixed(2)}</output>
            </span>
            <input type="range" min={0} max={0.74} step={0.01} value={p} onChange={(e) => setP(Number(e.target.value))} />
          </label>
          <dl className="readout-values" aria-live="polite">
            <div>
              <dt>JC-corrected distance</dt>
              <dd className="tabular">{corrected.toFixed(3)}</dd>
            </div>
            <div>
              <dt>Hidden changes per site</dt>
              <dd className="tabular">{hidden.toFixed(3)}</dd>
            </div>
          </dl>
          <p className="readout-note">
            {p < 0.1
              ? "Barely any gap: close relatives haven't had time to hit the same site twice."
              : p < 0.5
                ? "The curve is lifting off the dashed line. Some sites have changed more than once."
                : "Near p = 0.75 the sequences look random, so the estimate shoots up. Be careful here!"}
          </p>
        </div>
      </div>
    </section>
  );
}
