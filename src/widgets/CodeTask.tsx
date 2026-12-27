import { useEffect, useMemo, useState } from "react";
import { getOutcome } from "@/app/rTasks";
import { useRun, useRunBar } from "@/content/runContext";
import { engineEvents } from "@/engine/eventBus";
import { IconReset } from "@/lib/icons";
import { explainError, type Explained } from "@/r/friendlyErrors";
import { mayWakeR, RStuck, runR, useRStatus, wakeR } from "@/r/session";
import { fromTiles, GAP, tilesFor, toTiles, gapAnswer, type Mode, type RTask } from "@/r/task";
import type { RResult, Stored } from "@/r/types";
import { RInput, RKeys } from "./RInput";
import { Compare, describePlot, RAnswer, Shelf } from "./RPanels";
import { RAsleepNote } from "./WakeR";
import { WordList } from "./WordList";

interface CodeTaskProps {
  task: RTask;
  /** Overrides the task's own mode, in the practice yard. */
  mode?: Mode;
  /** Goes above the line, like "2 of 3". */
  round?: string;
  /** How far through the move this task is, before and after it's solved. */
  progress?: [number, number];
  /** Continue was pressed. `shown` means they needed "Show me". */
  onDone: (shown: boolean) => void;
}

/** The same mixed-up order every time, so tiles don't jump about. */
function mixed(count: number, seed: string): number[] {
  const weight = (i: number) => [...`${seed}${i * 7}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  return Array.from({ length: count }, (_, i) => i).sort((a, b) => weight(a) - weight(b));
}

const draftKey = (id: string) => `pip-bio-garden:draft:${id}`;
const show = (s: Stored) => `${s.name}: ${s.values.map((v) => (s.kind === "text" ? `"${v}"` : v)).join(", ")}`;

/** One thing to ask of R, with as much help as the student needs right now. */
export function CodeTask({ task, mode: asked, round, progress = [0, 1], onDone }: CodeTaskProps) {
  const run = useRun();
  const status = useRStatus((s) => s.status);
  const saved = getOutcome(task.id);
  const rUp = status === "awake" || status === "waking" || (status === "asleep" && mayWakeR());

  const [chosenMode, setMode] = useState<Mode>(asked ?? task.mode);
  // Tiles work from saved answers. Anything typed needs real R.
  const mode: Mode = rUp ? chosenMode : "tiles";

  const tiles = useMemo(() => tilesFor(task), [task]);
  const order = useMemo(() => mixed(tiles.length, task.id), [tiles, task.id]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [gap, setGap] = useState("");
  const [line, setLine] = useState(() => {
    const draft = asked ? null : sessionStorage.getItem(draftKey(task.id));
    return draft ?? task.starter ?? "";
  });

  const [busy, setBusy] = useState(false);
  const [ran, setRan] = useState<{ code: string; result: RResult; explained?: Explained } | null>(null);
  const [solved, setSolved] = useState(false);
  const [misses, setMisses] = useState(0);
  const [shown, setShown] = useState(false);
  const [before, setBefore] = useState<Stored[]>(saved?.before ?? []);
  const [want, setWant] = useState<RResult | undefined>(saved?.lines[task.solution]);

  // They've said yes to the download before, so have R ready.
  useEffect(() => {
    if (chosenMode !== "tiles" && status === "asleep" && mayWakeR()) void wakeR().catch(() => {});
  }, [chosenMode, status]);

  // Practice drills are new every time, so ask R what the answer should look like.
  useEffect(() => {
    if (saved || !rUp) return;
    let gone = false;
    void (async () => {
      const start = await runR({ code: "", setup: task.setup });
      const goal = await runR({ code: task.solution, setup: task.setup, check: task.check });
      if (gone) return;
      setBefore(start.stored);
      setWant(goal);
    })().catch(() => {});
    return () => {
      gone = true;
    };
  }, [saved, rUp, task]);

  const built = fromTiles(placed.map((i) => tiles[i]));
  const code =
    mode === "type" ? line.trim() : task.gap ? task.gap.replace(GAP, () => (mode === "tiles" ? built : gap.trim())) : mode === "tiles" ? built : line.trim();
  const blank = mode === "type" ? !line.trim() : mode === "gap" ? !gap.trim() : placed.length === 0;

  const changed = () => {
    setRan(null);
    run.hush();
  };
  const edit = (next: string) => {
    setLine(next);
    if (!asked) sessionStorage.setItem(draftKey(task.id), next);
    changed();
  };

  const settle = (result: RResult) => {
    const explained = result.error ? explainError(result.error, code, result.stored) : undefined;
    setRan({ code, result, explained });
    if (task.breaks ? !!result.error : result.passed) {
      setSolved(true);
      sessionStorage.removeItem(draftKey(task.id));
      if (mode !== "tiles") engineEvents.emit({ type: "round" });
      run.say("ok", task.yes);
      return;
    }
    setMisses((m) => m + 1);
    run.say("no", explained?.means ?? whatsOff(result, want, before, !!task.breaks));
  };

  const go = async () => {
    if (busy) return;
    if (blank) return run.say("hint", mode === "tiles" ? "Tap a tile to start the line." : "Type something first. A guess is fine!");
    // Tiles have saved answers, so nobody waits for a slow download.
    const known = mode === "tiles" && status !== "awake" ? saved?.lines[code] : undefined;
    if (known) return settle(known);
    if (!rUp) {
      setMisses((m) => m + 1);
      return run.say("no", "That order doesn’t get us there. Read the goal again, then take a tile out and try another.");
    }
    setBusy(true);
    try {
      settle(await runR({ code, setup: task.setup, check: task.check }));
    } catch (e) {
      run.say("no", e instanceof RStuck ? "That line kept R busy for too long, so we woke up a fresh one. Your code is still here." : "R isn’t running right now. You can carry on with tiles.");
    } finally {
      setBusy(false);
    }
  };

  const showMe = () => {
    setShown(true);
    setRan(null);
    if (mode === "tiles") setPlaced(toTiles(task.gap ? gapAnswer(task) : task.solution).map((_, i) => i));
    else if (mode === "gap") setGap(gapAnswer(task));
    else edit(task.solution);
    run.say("hint", "Here’s one way. Read it piece by piece, then run it yourself.");
  };

  const easier: Mode | null = mode === "type" ? (task.gap ? "gap" : "tiles") : mode === "gap" ? "tiles" : null;
  const stepDown = () => {
    run.countHelp();
    setMode(easier!);
    changed();
  };

  useRunBar({
    label: solved ? "Continue" : busy ? (status === "awake" ? "Running…" : "Waking R…") : "Run",
    ready: solved || (!blank && !busy),
    ask: task.ask,
    screen: task.id,
    hint: solved ? undefined : task.hint,
    showMe: solved || shown ? undefined : showMe,
    progress: progress[solved ? 1 : 0],
    onPress: () => (solved ? onDone(shown) : void go()),
  });

  const pressEnter = () => (solved ? onDone(shown) : void go());
  const canTypeInstead = rUp && mode !== "type" && !solved && status === "awake" && !asked;
  const [head, tail] = task.gap ? task.gap.split(GAP) : ["", ""];

  return (
    <div className="code-task">
      {round && <span className="tag code-round">{round}</span>}
      {!rUp && chosenMode !== "tiles" && <RAsleepNote />}

      <div className="code-card">
        {mode === "type" && <RInput value={line} onChange={edit} onEnter={pressEnter} label="Your line of R" disabled={solved} />}
        {mode === "gap" && (
          <p className="r-line r-line--gap">
            {head}
            <RInput
              inline
              value={gap}
              onChange={(g) => {
                setGap(g);
                changed();
              }}
              onEnter={pressEnter}
              label={`The missing part of: ${head} … ${tail}`}
              disabled={solved}
            />
            {tail}
          </p>
        )}
        {mode === "tiles" && (
          <div className="r-line r-line--tiles" role="group" aria-label="Your line of R">
            {head}
            {placed.map((i, at) => (
              <button
                key={i}
                type="button"
                className="chip is-placed"
                disabled={solved}
                aria-label={`${tiles[i]}, take it out`}
                onClick={() => {
                  setPlaced(placed.filter((_, p) => p !== at));
                  changed();
                }}
              >
                {tiles[i]}
              </button>
            ))}
            {!solved && <span className="chip-next" aria-hidden="true" />}
            {tail}
          </div>
        )}
        {!solved && (mode === "type" ? line !== (task.starter ?? "") : !blank) && (
          <button
            type="button"
            className="icon-btn"
            aria-label="Start this line again"
            onClick={() => {
              setPlaced([]);
              setGap("");
              edit(task.starter ?? "");
            }}
          >
            <IconReset size={22} />
          </button>
        )}
      </div>

      {mode === "tiles" && !solved && (
        <div className="chips" role="group" aria-label="Tiles">
          {order.map((i) => (
            <button
              key={i}
              type="button"
              className="chip"
              disabled={placed.includes(i)}
              onClick={() => {
                setPlaced([...placed, i]);
                changed();
              }}
            >
              {tiles[i]}
            </button>
          ))}
        </div>
      )}
      {mode !== "tiles" && !solved && <RKeys />}

      {ran && <RAnswer result={ran.result} code={ran.code} explained={ran.explained} before={before} />}
      {ran && !solved && !ran.result.error && want && !task.breaks && <Compare got={summary(ran.result, want, before)} want={summary(want, want, before)} />}
      <Shelf stored={ran?.result.stored ?? before} before={before} litter={!asked} />

      {!solved && (canTypeInstead || (misses >= 2 && easier)) && (
        <p className="code-help">
          {misses >= 2 && easier && (
            <button type="button" className="btn btn--small" onClick={stepDown}>
              Make it smaller (counts as a hint)
            </button>
          )}
          {canTypeInstead && (
            <button
              type="button"
              className="btn btn--quiet btn--small"
              onClick={() => {
                setMode("type");
                changed();
              }}
            >
              Type it myself
            </button>
          )}
        </p>
      )}
      <WordList />
    </div>
  );
}

const same = (a?: Stored, b?: Stored) => JSON.stringify(a) === JSON.stringify(b);
/** The name this task is about, if it's about storing something. */
const target = (want: RResult | undefined, before: Stored[]) => want?.stored.find((s) => !same(s, before.find((b) => b.name === s.name)));

/** What came out, in the terms the goal cares about: a stored name or a printed answer. */
function summary(r: RResult, want: RResult, before: Stored[]) {
  if (want.plot) return <code>{r.plot ? describePlot(r.plot) : "no plot"}</code>;
  const goal = target(want, before);
  if (goal) {
    const got = r.stored.find((s) => s.name === goal.name);
    return <code>{got ? show(got) : `nothing stored as ${goal.name}`}</code>;
  }
  return r.printed ? <pre>{r.printed}</pre> : <code>nothing printed</code>;
}

/** R could run the line, but it isn't the goal. Say what kind of different it is. */
function whatsOff(r: RResult, want: RResult | undefined, before: Stored[], breaks: boolean): string {
  if (/\bNA\b/.test(r.printed)) return "NA means R looked there and found nothing. Check what you asked for.";
  if (breaks) return "That line works fine! Take away the last quote to upset R.";
  if (want?.plot) return r.plot ? "That’s a plot! It’s not quite the one we’re after, though. Compare the two." : "No plot yet. It takes barplot( ) to draw one.";
  const goal = target(want, before);
  if (goal) {
    const got = r.stored.find((s) => s.name === goal.name);
    if (!got || same(got, before.find((b) => b.name === goal.name)))
      return r.printed
        ? `R gave an answer, but didn’t store it. Send it into \`${goal.name}\` with an arrow.`
        : `R ran it, but \`${goal.name}\` isn’t stored yet. Check the name on the left.`;
    return `\`${goal.name}\` is stored, but it doesn’t hold what we’re after. Compare the two.`;
  }
  if (!r.printed) return "R stored something and kept quiet. This time we want to see the answer.";
  return "R could run that, but it’s not what we’re after. Compare the two.";
}
