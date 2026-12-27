import { useRStatus, wakeR } from "@/r/session";

/** The first download, as people read it. Measured with a cold cache. */
export const R_SIZE = "15 MB";

/** Shown above a typing task while R isn't ready: say what's going on, and offer a way on. */
export function RNote({ onTiles }: { onTiles: () => void }) {
  const failed = useRStatus((s) => s.status === "failed");
  return (
    <p className="r-note">
      {failed ? "R couldn’t load, so this one uses tiles." : "R is waking up. The first time can take a minute."}{" "}
      <button type="button" className="term-btn" onClick={failed ? () => void wakeR().catch(() => {}) : onTiles}>
        {failed ? "Try R again" : "Use tiles for now"}
      </button>
    </p>
  );
}
