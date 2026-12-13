import { useMemo, useState } from "react";
import { buildDistanceMatrix, jukesCantor, pDistance } from "@/algorithms";
import { datasets } from "@/app/datasets";
import { MAX_TAXA, formatAlignment, parseAlignment } from "@/lib/parseAlignment";
import { NjPlayground } from "./NjPlayground";
import { UpgmaPlayground } from "./UpgmaPlayground";

const PRESETS = [
  { id: "primates-mtdna", label: "Primates" },
  { id: "dog-breeds", label: "Dogs" },
];

/** Free play: bring your own short alignment, choose a method and a distance, step or play. */
export function Sandbox() {
  const [text, setText] = useState(() => formatAlignment(datasets[PRESETS[0].id]));
  const [method, setMethod] = useState<"upgma" | "nj">("upgma");
  const [distance, setDistance] = useState<"p" | "jc">("p");

  const parsed = useMemo(() => {
    const r = parseAlignment(text);
    if (!r.ok || distance === "p") return r;
    const m = buildDistanceMatrix(r.alignment, (a, b) => jukesCantor(pDistance(a, b)));
    return m.values.flat().every(Number.isFinite)
      ? r
      : {
          ok: false as const,
          error: "Two of these sequences differ at 75% or more of their sites, where Jukes–Cantor breaks down. Use p-distance instead.",
        };
  }, [text, distance]);

  const Playground = method === "upgma" ? UpgmaPlayground : NjPlayground;

  return (
    <div className="sandbox">
      <section className="sandbox-setup" aria-label="Set up your run">
        <div className="sandbox-input">
          <div className="sandbox-row">
            <label htmlFor="sandbox-seqs">Your sequences</label>
            <span className="sandbox-presets">
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  className="btn btn--small"
                  onClick={() => setText(formatAlignment(datasets[p.id]))}
                >
                  Load {p.label.toLowerCase()}
                </button>
              ))}
            </span>
          </div>
          <textarea
            id="sandbox-seqs"
            rows={8}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby="sandbox-help"
            aria-invalid={!parsed.ok}
          />
          <p id="sandbox-help" className="sandbox-help" aria-live="polite">
            {parsed.ok
              ? `3 to ${MAX_TAXA} aligned sequences, one per line: a name, a space, then the DNA. FASTA works too. Nothing leaves your browser.`
              : parsed.error}
          </p>
        </div>
        <div className="sandbox-options">
          <Choice
            legend="Method"
            name="method"
            value={method}
            onChange={setMethod}
            options={[
              ["upgma", "UPGMA"],
              ["nj", "Neighbor-Joining"],
            ]}
          />
          <Choice
            legend="Distance"
            name="distance"
            value={distance}
            onChange={setDistance}
            options={[
              ["p", "p-distance"],
              ["jc", "Jukes–Cantor"],
            ]}
          />
        </div>
      </section>
      {parsed.ok && (
        <Playground
          key={`${method}-${distance}-${formatAlignment(parsed.alignment)}`}
          alignment={parsed.alignment}
          distance={distance}
          mode="explore"
        />
      )}
    </div>
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  name: string;
  value: T;
  onChange: (v: T) => void;
  options: Array<[T, string]>;
}

function Choice<T extends string>({ legend, name, value, onChange, options }: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([v, label]) => (
        <label key={v}>
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
