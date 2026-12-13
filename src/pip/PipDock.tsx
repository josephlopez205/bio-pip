import { useEffect, useRef, useState } from "react";
import { usePipStore, type PipExpression } from "@/engine/pipStore";
import { useSettingsStore } from "@/engine/settingsStore";
import { useLessonStore } from "@/engine/lessonStore";
import { useProgressStore } from "@/engine/progressStore";
import { engineEvents } from "@/engine/eventBus";
import { IconClose, IconPaw } from "@/lib/icons";
import lines from "@/content/pip-lines/default.json";
import { PipFigure } from "./PipFigure";
import { Confetti } from "./Confetti";

const THINK_AFTER_MS = 20_000;
const SLEEP_AFTER_MS = 180_000;
const BUBBLE_MS = 9_000;

const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

interface PipDockProps {
  bow?: string;
}

/**
 * Pip at the bench corner. Translates engine events into expressions and
 * short lines, nudges after 20 s of inactivity, curls up after 3 min, and
 * can be minimized to a paw. Clicking Pip asks for the section's hint.
 */
export function PipDock({ bow }: PipDockProps) {
  const expression = usePipStore((s) => s.expression);
  const message = usePipStore((s) => s.message);
  const say = usePipStore((s) => s.say);
  const setExpression = usePipStore((s) => s.setExpression);
  const dismiss = usePipStore((s) => s.dismiss);
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);
  const setPipEnabled = useSettingsStore((s) => s.setPipEnabled);
  const recordHintUsed = useProgressStore((s) => s.recordHintUsed);
  const [confettiKey, setConfettiKey] = useState(0);
  const expressionRef = useRef<PipExpression>(expression);
  expressionRef.current = expression;

  // Engine events -> reactions.
  useEffect(
    () =>
      engineEvents.on((e) => {
        if (e.type === "action:correct") {
          if (e.final) {
            say(e.say ?? pick(lines.celebrate), "celebrate");
            setConfettiKey((k) => k + 1);
          } else {
            say(e.say ?? pick(lines.happy), "happy");
          }
        } else if (e.type === "action:wrong") {
          say(e.say ?? pick(lines.oops), "oops");
        } else if (e.type === "section:complete") {
          setConfettiKey((k) => k + 1);
        }
      }),
    [say]
  );

  // Idle -> thinking -> sleepy; any input wakes Pip.
  useEffect(() => {
    let thinkTimer: ReturnType<typeof setTimeout>;
    let sleepTimer: ReturnType<typeof setTimeout>;
    const arm = () => {
      clearTimeout(thinkTimer);
      clearTimeout(sleepTimer);
      thinkTimer = setTimeout(() => {
        if (expressionRef.current === "idle") {
          say(pick(lines.nudge), "thinking");
        }
      }, THINK_AFTER_MS);
      sleepTimer = setTimeout(() => {
        setExpression("sleepy");
        dismiss();
      }, SLEEP_AFTER_MS);
    };
    const wake = () => {
      if (expressionRef.current === "sleepy" || expressionRef.current === "thinking") setExpression("idle");
      arm();
    };
    arm();
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
    return () => {
      clearTimeout(thinkTimer);
      clearTimeout(sleepTimer);
      events.forEach((ev) => window.removeEventListener(ev, wake));
    };
  }, [say, setExpression, dismiss]);

  // Bubbles fade on their own.
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(dismiss, BUBBLE_MS);
    return () => clearTimeout(t);
  }, [message, dismiss]);

  const askForHint = () => {
    const { sectionLine } = usePipStore.getState();
    const sectionId = useLessonStore.getState().currentSectionId;
    if (sectionId) recordHintUsed(sectionId);
    engineEvents.emit({ type: "hint:request" });
    say(sectionLine ?? lines.noHint, "talking");
  };

  if (!pipEnabled) {
    return (
      <div className="pip-dock pip-dock--min">
        <button type="button" className="pip-paw" onClick={() => setPipEnabled(true)} aria-label="Bring Pip back">
          <IconPaw size={22} />
        </button>
      </div>
    );
  }

  return (
    <div className="pip-dock">
      <Confetti burst={confettiKey} />
      <div className="pip-dock-bubble-slot" aria-live="polite" aria-atomic="true">
        {message && (
          <p key={message.id} className="pip-bubble" data-expression={expression}>
            <span className="visually-hidden">Pip says: </span>
            {message.text}
            <button type="button" className="pip-bubble-close" onClick={dismiss} aria-label="Close Pip's message">
              <IconClose size={14} />
            </button>
          </p>
        )}
      </div>
      <div className="pip-dock-row">
        <button
          type="button"
          className="pip-dock-hide"
          onClick={() => setPipEnabled(false)}
          aria-label="Minimize Pip"
          title="Minimize Pip"
        >
          <IconClose size={14} />
        </button>
        <button type="button" className="pip-dock-dog" onClick={askForHint} aria-label="Ask Pip for a hint">
          <PipFigure expression={expression} variant="peek" size={104} bow={bow} />
          <span className="pip-dock-label">Sniff for a hint</span>
        </button>
      </div>
    </div>
  );
}
