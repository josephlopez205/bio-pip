import { useMemo, useState } from "react";
import { RunContext, type RunBar, type RunControls, type Tone } from "@/content/runContext";
import { useProgressStore } from "@/engine/progressStore";
import { useSettingsStore } from "@/engine/settingsStore";
import { withCode } from "@/lib/withCode";
import { PipFigure } from "@/pip/PipFigure";
import { useRStatus, wakeR } from "@/r/session";
import type { Mode, RTask } from "@/r/task";
import { CodeTask } from "@/widgets/CodeTask";
import { R_SIZE } from "@/widgets/WakeR";
import { drills } from "../drills";

const HELP: Array<{ id: Mode; name: string }> = [
  { id: "tiles", name: "Tap tiles" },
  { id: "gap", name: "Fill the gap" },
  { id: "type", name: "Type the line" },
];
const MIX = "mix";

const fresh = (skill: string): RTask => (drills.find((d) => d.id === skill) ?? drills[Math.floor(Math.random() * drills.length)]).make();

/** Endless practice for one skill or a mix of all of them, with as much help as you like. */
export function PracticeYard() {
  const status = useRStatus((s) => s.status);
  const [skill, setSkill] = useState(MIX);
  const [mode, setMode] = useState<Mode>("gap");
  const [task, setTask] = useState(() => fresh(MIX));
  const [solved, setSolved] = useState(0);

  if (status !== "awake")
    return (
      <div className="yard-wake">
        <p>
          {status === "failed"
            ? "R couldn’t load. Check your connection and try again."
            : `Practice runs on real R. Waking it downloads about ${R_SIZE}, and your browser usually keeps it.`}
        </p>
        <button type="button" className="btn btn--main btn--go" disabled={status === "waking"} onClick={() => void wakeR().catch(() => {})}>
          {status === "waking" ? "Waking R…" : status === "failed" ? "Try again" : "Wake up R"}
        </button>
      </div>
    );

  const choose = (next: string) => {
    setSkill(next);
    setTask(fresh(next));
  };

  return (
    <div className="yard">
      <fieldset className="yard-pick">
        <legend>What to practise</legend>
        {[{ id: MIX, name: "Mix it up", about: "a bit of everything" }, ...drills].map((d) => (
          <button key={d.id} type="button" className="btn" aria-pressed={skill === d.id} onClick={() => choose(d.id)}>
            <span>{d.name}</span>
            <small>{d.about}</small>
          </button>
        ))}
      </fieldset>
      <fieldset className="yard-pick">
        <legend>How much help</legend>
        {HELP.map((m) => (
          <button key={m.id} type="button" className="btn" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
            {m.name}
          </button>
        ))}
      </fieldset>
      <YardRun key={`${task.id}:${mode}`}>
        <CodeTask
          task={task}
          mode={mode}
          round={solved > 0 ? `${solved} solved this visit` : undefined}
          onDone={() => {
            setSolved(solved + 1);
            useProgressStore.getState().addRound();
            setTask(fresh(skill));
          }}
        />
      </YardRun>
    </div>
  );
}

/** The part of <Dig> a task needs: a button, a hint, and somewhere for Pip to talk. Nothing here is scored. */
function YardRun({ children }: { children: React.ReactNode }) {
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);
  const [bar, setBar] = useState<RunBar | null>(null);
  const [said, setSaid] = useState<{ tone: Tone; text: string } | null>(null);
  const [hinted, setHinted] = useState(false);

  const run = useMemo<RunControls>(
    () => ({
      setBar,
      say: (tone, text) => setSaid({ tone, text }),
      hush: () => setSaid(null),
      next: () => {},
      countHelp: () => {},
      savedStep: 0,
      saveStep: () => {},
    }),
    []
  );

  return (
    <section className="yard-run" aria-label="Practice question">
      <h2>{withCode(bar?.ask ?? "")}</h2>
      <RunContext.Provider value={run}>{children}</RunContext.Provider>
      <div className={`yard-bar${said ? ` yard-bar--${said.tone}` : ""}`}>
        <div className="run-say" aria-live="polite" aria-atomic="true">
          {said && (
            <div className="say" key={said.text}>
              {pipEnabled && <PipFigure size={52} expression={said.tone === "ok" ? "happy" : said.tone === "no" ? "oops" : "thinking"} />}
              <p>{withCode(said.text)}</p>
            </div>
          )}
        </div>
        <div className="run-actions">
          {bar?.hint && !hinted && (
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                setHinted(true);
                run.say("hint", bar.hint!);
              }}
            >
              Hint
            </button>
          )}
          {hinted && bar?.showMe && (
            <button type="button" className="btn btn--quiet" onClick={bar.showMe}>
              Show me
            </button>
          )}
          <button type="button" className={`btn btn--main${bar?.ready ? " btn--go" : ""}`} onClick={() => bar?.onPress()}>
            {bar?.label === "Continue" ? "Another one" : bar?.label ?? "Run"}
          </button>
        </div>
      </div>
    </section>
  );
}
