import { useEffect, useState } from "react";
import { getExample, getOutcome, getTask } from "@/app/rTasks";
import { useRun, useRunBar } from "@/content/runContext";
import { runR, useRStatus } from "@/r/session";
import type { RResult } from "@/r/types";
import { CodeTask } from "./CodeTask";
import { RAnswer, Shelf } from "./RPanels";

/** One or more R tasks in a row, inside one <Move>. A task finished with "Show me" comes round once more at the end. */
export function RTasks({ ids }: { ids: string }) {
  const run = useRun();
  const [queue, setQueue] = useState(() => ids.split(" "));
  const [at, setAt] = useState(() => Math.min(run.savedStep, queue.length - 1));
  const again = queue.indexOf(queue[at]) < at;

  const onDone = (shown: boolean) => {
    const next = shown && !again ? [...queue, queue[at]] : queue;
    if (at + 1 >= next.length) return run.next();
    setQueue(next);
    setAt(at + 1);
    run.saveStep(at + 1);
    run.hush();
  };

  return (
    <CodeTask
      key={at}
      task={getTask(queue[at])}
      round={again ? "Once more, on your own" : queue.length > 1 ? `${at + 1} of ${queue.length}` : undefined}
      progress={[(at + 0.35) / queue.length, (at + 1) / queue.length]}
      onDone={onDone}
    />
  );
}

/** A line to watch: what each part means, then what R does with it. */
export function RWatch({ id }: { id: string }) {
  const run = useRun();
  const example = getExample(id);
  const { before, lines } = getOutcome(id);
  const [live, setLive] = useState<RResult>();
  const result = live ?? lines[example.code];
  const [ran, setRan] = useState(false);

  // A saved answer can't hold a picture, so let R draw it if it's awake.
  const awake = useRStatus((s) => s.status === "awake");
  const draws = awake && !!lines[example.code].plot;
  useEffect(() => {
    if (draws) runR({ code: example.code, setup: example.setup }).then(setLive, () => {});
  }, [draws, example]);

  useRunBar({
    label: ran ? "Continue" : "Run",
    ready: true,
    ask: example.ask,
    screen: id,
    progress: ran ? 1 : 0.35,
    onPress: () => (ran ? run.next() : setRan(true)),
  });

  return (
    <div className="code-task">
      <div className="code-card">
        <p className="r-line">{example.code}</p>
      </div>
      <dl className="parts">
        {example.parts.map((p) => (
          <div key={p.code}>
            <dt>
              <code>{p.code}</code>
            </dt>
            <dd>{p.means}</dd>
          </div>
        ))}
      </dl>
      {ran && (
        <>
          <RAnswer result={result} code={example.code} before={before} />
          <p className="watch-after">{example.after}</p>
        </>
      )}
      {(before.length > 0 || result.stored.length > 0) && <Shelf stored={ran ? result.stored : before} before={before} />}
    </div>
  );
}
