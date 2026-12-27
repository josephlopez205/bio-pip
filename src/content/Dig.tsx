import {
  Children,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { engineEvents } from "@/engine/eventBus";
import { progressKey, useProgressStore } from "@/engine/progressStore";
import { burrowPath } from "@/engine/lesson";
import type { Mastery } from "@/engine/rewards";
import { useSettingsStore } from "@/engine/settingsStore";
import { IconArrowLeft, IconBulb, IconClose } from "@/lib/icons";
import { withCode } from "@/lib/withCode";
import { keepHyphens } from "@/lib/keepHyphens";
import { PipFigure } from "@/pip/PipFigure";
import lines from "./pip-lines/default.json";
import { Checkpoint, RewardContext } from "./Checkpoint";
import { RunContext, SectionContext, type RunBar, type RunControls, type Tone } from "./runContext";

const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

export interface MoveProps {
  /** The screen's heading: a question or a short instruction. */
  title: string;
  /** One line under the heading. */
  ask?: string;
  hint?: string;
  /**
   * For a widget with something to finish: what to say if the student presses
   * Continue early. The widget unlocks it by emitting `action:correct` with `final`.
   */
  task?: string;
  /** Marks the move that `?step=4` links open. */
  steps?: boolean;
  children?: ReactNode;
}

/** One screen of a section. <Dig> reads its props and draws the frame around it. */
export function Move({ children }: MoveProps) {
  return <>{children}</>;
}

/** Enter presses the main button, unless it already means something where the focus is. */
const enterIsTaken = (el: HTMLElement) => !!el.closest("a, button, summary, textarea, [role=button], form");

/**
 * Runs a section one move at a time: what to do on top, the work in the
 * middle, one button at the bottom. Ends on the <Checkpoint>, its reward screen.
 */
export function Dig({ children }: { children: ReactNode }) {
  const { lesson, section } = useContext(SectionContext)!;
  const key = progressKey(lesson.slug, section.id);
  const { updateAttempt, finishSection, addRound } = useProgressStore.getState();
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);

  const parts = Children.toArray(children).filter(isValidElement);
  const moves = parts.filter((p) => p.type === Move) as ReactElement<MoveProps>[];
  const checkpoint = parts.find((p) => p.type === Checkpoint);

  const [index, setIndex] = useState(() => {
    if (new URLSearchParams(window.location.search).has("step")) {
      const linked = moves.findIndex((m) => m.props.steps);
      if (linked >= 0) return linked;
    }
    return Math.min(useProgressStore.getState().attempts[key]?.move ?? 0, moves.length - 1);
  });
  const [bar, setBar] = useState<RunBar | null>(null);
  const [feedback, setFeedback] = useState<{ tone: Tone; text: string } | null>(null);
  const [taskDone, setTaskDone] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [earned, setEarned] = useState<Mastery | null>(null);
  const hinted = useRef(new Set<string>());
  const heading = useRef<HTMLHeadingElement>(null);

  const move = moves[index].props;
  const screen = `${index}:${bar?.screen ?? ""}`;
  const title = bar?.title ?? move.title;
  const ask = bar?.ask ?? move.ask;
  const waiting = !bar && !!move.task && !taskDone;
  const ready = bar ? bar.ready : !waiting;
  const hint = bar ? bar.hint : waiting ? move.hint : undefined;

  const say = useCallback((tone: Tone, text: string) => setFeedback({ tone, text }), []);
  const hush = useCallback(() => setFeedback(null), []);

  const goTo = useCallback(
    (i: number) => {
      updateAttempt(key, () => ({ move: i, step: 0 }));
      setIndex(i);
      setTaskDone(false);
      setStuck(false);
      setFeedback(null);
    },
    [key, updateAttempt]
  );

  const next = useCallback(() => {
    if (index < moves.length - 1) goTo(index + 1);
    else {
      setFeedback(null);
      setEarned(finishSection(key));
    }
  }, [index, moves.length, goTo, finishSection, key]);

  // Widgets report what happened; Pip says it in the bar.
  useEffect(
    () =>
      engineEvents.on((e) => {
        if (e.type === "round") return addRound();
        if (e.type === "action:wrong") return say("no", e.say ?? pick(lines.oops));
        if (e.final) setTaskDone(true);
        say("ok", e.say ?? pick(lines.happy));
      }),
    [say, addRound]
  );

  // A new question: put the reader, and the screen reader, at its heading.
  const first = useRef(true);
  useEffect(() => {
    setStuck(false);
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [screen, earned]);

  const press = useCallback(() => {
    if (bar) bar.onPress();
    else if (waiting) {
      say("hint", move.task!);
      setStuck(true);
    } else next();
  }, [bar, waiting, move.task, next, say]);

  useEffect(() => {
    if (earned) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.defaultPrevented || enterIsTaken(e.target as HTMLElement)) return;
      e.preventDefault();
      press();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, earned]);

  const countHelp = useCallback(() => updateAttempt(key, (a) => ({ hints: a.hints + 1 })), [key, updateAttempt]);

  const showHint = () => {
    // Reading the same hint twice counts once.
    if (!hinted.current.has(screen)) countHelp();
    hinted.current.add(screen);
    setStuck(true);
    say("hint", hint!);
  };

  const run = useMemo<RunControls>(
    () => ({
      setBar,
      say,
      hush,
      next,
      countHelp,
      get savedStep() {
        return useProgressStore.getState().attempts[key]?.step ?? 0;
      },
      saveStep: (step) => updateAttempt(key, () => ({ step })),
    }),
    [say, hush, next, countHelp, key, updateAttempt]
  );

  const again = () => {
    hinted.current.clear();
    setEarned(null);
    goTo(0);
  };

  const frame = `run${section.boss ? " run--boss" : ""}`;
  const number = lesson.sections.indexOf(section) + 1;

  if (earned)
    return (
      <div className={`${frame} run--reward`}>
        <RewardContext.Provider value={{ earned, again, heading }}>{checkpoint}</RewardContext.Provider>
      </div>
    );

  return (
    <div className={`${frame}${ready ? " is-ready" : ""}`}>
      <header className="run-top">
        <Link to={burrowPath(lesson.slug)} className="icon-btn" aria-label="Leave and go back to the burrow. Your place is saved.">
          <IconClose size={26} />
        </Link>
        <div className="run-where">
          <p>
            {section.boss ? "Challenge: " : `${number}. `}
            {section.title}
          </p>
          <div
            className="pips"
            role="progressbar"
            aria-label="Progress through this section"
            aria-valuemin={1}
            aria-valuemax={moves.length}
            aria-valuenow={index + 1}
            aria-valuetext={`Move ${index + 1} of ${moves.length}`}
          >
            {moves.map((_, i) => (
              <span key={i}>
                <i style={{ width: `${(i < index ? 1 : i > index ? 0 : bar?.progress ?? (ready ? 1 : 0.35)) * 100}%` }} />
              </span>
            ))}
          </div>
        </div>
        <button type="button" className="icon-btn" onClick={showHint} disabled={!hint} aria-label="Hint">
          <IconBulb size={26} />
        </button>
      </header>

      <main id="main" className="run-main">
        <div className="run-head">
          <h1 ref={heading} tabIndex={-1}>
            {keepHyphens(title)}
          </h1>
          {ask && <p>{withCode(ask)}</p>}
        </div>
        <RunContext.Provider value={run}>
          <div className="run-body" key={index}>
            {moves[index]}
          </div>
        </RunContext.Provider>
      </main>

      <footer className="run-bar">
        <div className="run-bar-in">
          <div className="run-say" aria-live="polite" aria-atomic="true">
            {feedback && (
              <div className={`say say--${feedback.tone}`} key={feedback.text}>
                {pipEnabled && (
                  <PipFigure size={52} expression={feedback.tone === "ok" ? "happy" : feedback.tone === "no" ? "oops" : "thinking"} />
                )}
                <p>{withCode(feedback.text)}</p>
              </div>
            )}
          </div>
          <div className="run-actions">
            {index > 0 && (
              <button type="button" className="icon-btn" onClick={() => goTo(index - 1)} aria-label="Previous move">
                <IconArrowLeft size={24} />
              </button>
            )}
            {stuck && bar?.showMe && (
              <button
                type="button"
                className="btn btn--quiet"
                onClick={() => {
                  countHelp();
                  setStuck(false);
                  bar.showMe!();
                }}
              >
                Show me
              </button>
            )}
            {stuck && waiting && (
              <button
                type="button"
                className="btn btn--quiet"
                onClick={() => {
                  updateAttempt(key, () => ({ skipped: true }));
                  next();
                }}
              >
                Skip ahead
              </button>
            )}
            <button type="button" className={`btn btn--main${ready ? " btn--go" : ""}`} onClick={press}>
              {bar?.label ?? "Continue"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
