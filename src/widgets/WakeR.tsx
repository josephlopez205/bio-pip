import { useEffect } from "react";
import { useRun, useRunBar } from "@/content/runContext";
import { useRStatus, wakeR } from "@/r/session";

/** The one-time download, as people read it. Measured with a cold cache. */
export const R_SIZE = "15 MB";

const start = () => void wakeR().catch(() => {});

/** The move where real R starts. It asks before downloading, and there's always a way on without it. */
export function WakeR() {
  const run = useRun();
  const status = useRStatus((s) => s.status);

  useEffect(() => {
    if (status === "awake") run.say("ok", "R is awake! From here on, every answer comes from the real thing.");
    if (status === "failed") run.say("no", "R couldn’t load. Check your connection and try again, or carry on with tiles.");
  }, [status, run]);

  useRunBar({
    label: { asleep: "Wake up R", waking: "Waking R…", awake: "Continue", failed: "Try again" }[status],
    ready: status !== "waking",
    screen: "wake",
    progress: status === "awake" ? 1 : status === "waking" ? 0.6 : 0.2,
    onPress: () => {
      if (status === "awake") run.next();
      else if (status === "waking") run.say("hint", "Still waking up. It’s a big download the first time.");
      else start();
    },
  });

  return (
    <div className="wake">
      <div className={`wake-r is-${status}`} aria-hidden="true">
        R
      </div>
      <p role="status">
        {status === "asleep" && `Waking R downloads about ${R_SIZE}. Your browser usually keeps it, so next time is quicker.`}
        {status === "waking" && "Downloading R and starting it up. This can take a minute on a slow connection."}
        {status === "awake" && "R is running inside this page. Nothing you type leaves your device."}
        {status === "failed" && "R didn’t load this time. The next moves also work with tiles."}
      </p>
      {status !== "awake" && (
        <button type="button" className="btn btn--quiet" onClick={run.next}>
          {status === "waking" ? "Go on while it loads" : "Carry on with tiles instead"}
        </button>
      )}
    </div>
  );
}

/** Shown above a typing task when R isn't running: say why it's tiles, and offer the real thing. */
export function RAsleepNote() {
  const status = useRStatus((s) => s.status);
  return (
    <p className="asleep">
      {status === "failed" ? "R couldn’t load, so this one uses tiles." : "R is asleep, so this one uses tiles."}{" "}
      <button type="button" className="term-btn" onClick={start}>
        {status === "failed" ? "Try R again" : `Wake up R (about ${R_SIZE})`}
      </button>
    </p>
  );
}
