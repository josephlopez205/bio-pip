import { useEffect, useRef, type ReactNode } from "react";
import type { Explained } from "@/r/friendlyErrors";
import type { Plotted, RResult, Stored } from "@/r/types";
import { hasFace, PupFace } from "./PupFace";

/** Rows that hold one value per pup, always in this order. */
const LITTER = ["Biscuit", "Pretzel", "Mochi", "Waffle", "Peanut"];
const PER_PUP = new Set(["weights", "later", "food", "kilos", "coats"]);

const written = (kind: Stored["kind"], value: string) => (kind === "text" ? `"${value}"` : value);

/** What R remembers: a labelled box for every name, with a slot for every value. */
export function Shelf({ stored, before = [], litter = true }: { stored: Stored[]; before?: Stored[]; litter?: boolean }) {
  const isNew = (s: Stored) => JSON.stringify(before.find((b) => b.name === s.name)) !== JSON.stringify(s);
  return (
    <section className="shelf" aria-label="What R remembers">
      <h2>What R remembers</h2>
      {stored.length === 0 ? (
        <p className="shelf-empty">Nothing yet</p>
      ) : (
        <ul>
          {stored.map((s) => (
            <li key={s.name} className={isNew(s) ? "is-new" : undefined}>
              <span className="shelf-slots">
                {s.values.map((v, i) => {
                  // Labels R knows about are code. Without them, the pup's name is only our reminder of the order.
                  const label = s.labels?.[i];
                  const pup = label ?? (litter && PER_PUP.has(s.name) && s.values.length > 1 ? LITTER[i] : undefined);
                  return (
                    <span key={i} className="shelf-slot">
                      {pup && hasFace(pup) && <PupFace name={pup} size={34} />}
                      {label ? <code className="shelf-label">{label}</code> : pup && <small>{pup}</small>}
                      <code>{written(s.kind, v)}</code>
                    </span>
                  );
                })}
              </span>
              <code className="shelf-name">{s.name}</code>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** R's own words, exactly as it said them. Pip's version of an error goes in the bottom bar. */
export function RAnswer({ result, code, explained, before = [] }: { result: RResult; code: string; explained?: Explained; before?: Stored[] }) {
  const changed = result.stored.filter((s) => JSON.stringify(before.find((b) => b.name === s.name)) !== JSON.stringify(s));
  return (
    <section className={`r-says${result.error ? " r-says--error" : ""}`} aria-label="R says" aria-live="polite">
      <h2>R says</h2>
      {result.error ? (
        <>
          <pre>Error: {explained?.says ?? result.error}</pre>
          {explained?.at !== undefined && <Spot code={code} at={explained.at} />}
        </>
      ) : result.plot ? (
        <RPlot result={result} />
      ) : result.printed ? (
        <pre>{result.printed}</pre>
      ) : (
        <p className="r-quiet">
          (nothing printed{changed.length > 0 && <>, but <code>{changed.map((c) => c.name).join(", ")}</code> is stored</>})
        </p>
      )}
      {result.warnings.map((w) => (
        <pre key={w}>Warning: {w}</pre>
      ))}
    </section>
  );
}

/** The student's line with the place R stopped marked in it. */
function Spot({ code, at }: { code: string; at: number }) {
  const end = at >= code.length;
  const token = end ? "" : code.slice(at).match(/^"[^"]*"?|^[\w.]+|^./)?.[0] ?? "";
  return (
    <pre className="r-spot">
      <span className="visually-hidden">R stopped here: </span>
      {code.slice(0, at)}
      <mark>{end ? <span aria-label="end of the line">&nbsp;&nbsp;</span> : token}</mark>
      {code.slice(at + token.length)}
    </pre>
  );
}

export function Compare({ got, want }: { got: ReactNode; want: ReactNode }) {
  return (
    <dl className="compare">
      <div>
        <dt>You got</dt>
        <dd>{got}</dd>
      </div>
      <div>
        <dt>We’re after</dt>
        <dd>{want}</dd>
      </div>
    </dl>
  );
}

export const describePlot = ({ labels, values, title, side }: Plotted) =>
  `${values.length} bars${labels.length ? ` (${labels.join(", ")})` : ""}, ${title ? `titled “${title}”` : "no title"}, ${side ? `side label “${side}”` : "no side label"}`;

/** R's own drawing, or a sketch of it from the same numbers when R isn't running. */
export function RPlot({ result }: { result: RResult }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { image, plot } = result;
  useEffect(() => {
    if (!image || !canvas.current) return;
    canvas.current.width = image.width;
    canvas.current.height = image.height;
    canvas.current.getContext("2d")!.drawImage(image, 0, 0);
  }, [image]);
  const alt = `Bar plot: ${describePlot(plot!)}. ${plot!.values.map((v, i) => `${plot!.labels[i] ?? `Bar ${i + 1}`} ${v}`).join(", ")}.`;
  return image ? <canvas ref={canvas} role="img" aria-label={alt} className="r-plot" /> : <BarSketch plot={plot!} alt={alt} />;
}

export function BarSketch({ plot, alt }: { plot: Plotted; alt: string }) {
  const top = Math.max(...plot.values, 1);
  const step = 380 / plot.values.length;
  return (
    <figure className="r-plot">
      <svg viewBox="0 0 480 330" role="img" aria-label={alt}>
        <text x={260} y={26} textAnchor="middle" fontWeight={700} fontSize={20}>
          {plot.title}
        </text>
        <text transform="translate(22 170) rotate(-90)" textAnchor="middle" fontSize={16}>
          {plot.side}
        </text>
        <path d="M66 46 V290" stroke="#1b1420" strokeWidth={2} />
        <text x={58} y={52} textAnchor="end" fontSize={15}>
          {top}
        </text>
        <text x={58} y={294} textAnchor="end" fontSize={15}>
          0
        </text>
        {plot.values.map((v, i) => (
          <g key={i} transform={`translate(${78 + i * step} 0)`}>
            <rect y={290 - (v / top) * 244} width={step * 0.8} height={(v / top) * 244} fill="#bebebe" stroke="#1b1420" strokeWidth={1.5} />
            <text x={step * 0.4} y={314} textAnchor="middle" fontSize={15}>
              {plot.labels[i]}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>A sketch of R’s plot</figcaption>
    </figure>
  );
}
