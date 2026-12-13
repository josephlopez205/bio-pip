import { useEffect } from "react";
import { usePipStore, type PipExpression } from "@/engine/pipStore";
import { useSettingsStore } from "@/engine/settingsStore";
import { PipFigure } from "@/pip/PipFigure";

interface PipProps {
  say: string;
  expression?: PipExpression;
}

/**
 * Pip's line for this section, written in the margin where it's needed. It's
 * also what Pip repeats from the dock when the student asks for a hint.
 * With Pip turned off the line stays readable, just without the dog.
 */
export function Pip({ say, expression = "talking" }: PipProps) {
  const setSectionLine = usePipStore((s) => s.setSectionLine);
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);

  useEffect(() => {
    setSectionLine(say);
  }, [say, setSectionLine]);

  return (
    <aside className="pip-note" aria-label="Pip says">
      {pipEnabled && <PipFigure size={52} expression={expression === "idle" ? "idle" : expression} />}
      <p>{say}</p>
    </aside>
  );
}
