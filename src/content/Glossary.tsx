import { useId, useState } from "react";
import { PipFigure } from "@/pip/PipFigure";
import glossary from "./glossary.json";

type GlossaryTerm = keyof typeof glossary;

interface TermProps {
  term: GlossaryTerm;
  /** Display text, when the sentence needs a different form (e.g. "clades"). */
  children?: React.ReactNode;
}

/** A glossary word in running text: hover, focus or tap for a short definition. */
export function Term({ term, children }: TermProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="term" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="term-btn"
        aria-describedby={open ? id : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      >
        {children ?? term}
      </button>
      {open && (
        <span role="tooltip" id={id} className="term-card">
          <PipFigure size={30} />
          <span>
            <strong>{term}</strong> {glossary[term]}
          </span>
        </span>
      )}
    </span>
  );
}

/** Full glossary listing, used on the /glossary route. */
export function GlossaryList() {
  return (
    <dl className="glossary">
      {Object.entries(glossary).map(([term, definition]) => (
        <div key={term} id={term.replace(/\s+/g, "-").toLowerCase()}>
          <dt>{term}</dt>
          <dd>{definition}</dd>
        </div>
      ))}
    </dl>
  );
}
