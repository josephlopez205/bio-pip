import { useSettingsStore } from "@/engine/settingsStore";
import { PipFigure } from "@/pip/PipFigure";

/** A line from Pip beside the work. With Pip turned off the line stays, without the dog. */
export function Pip({ say }: { say: string }) {
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);
  return (
    <aside className="pip-note" aria-label="Pip says">
      {pipEnabled && <PipFigure size={60} />}
      <p>{say}</p>
    </aside>
  );
}
