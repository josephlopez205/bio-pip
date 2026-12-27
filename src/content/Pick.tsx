import { useId, useState, type ReactNode } from "react";
import { IconCheck } from "@/lib/icons";
import { useRun, useRunBar } from "./runContext";

export interface PickOption {
  text: string;
  /** Shown when this wrong option is chosen: what it misses, not just that it's wrong. */
  note?: string;
}

interface PickProps {
  options: PickOption[];
  /** Index of the right option. */
  answer: number;
  /** One line for the bar when it's right. */
  yes?: string;
  hint?: string;
  /** The options are lines of code. */
  code?: boolean;
  /** The explanation, shown once it's answered. */
  children?: ReactNode;
}

/** One question with a few choices. Try as often as you like. */
export function Pick({ options, answer, yes = "That’s it!", hint, code = false, children }: PickProps) {
  const run = useRun();
  const name = useId();
  const [chosen, setChosen] = useState<number | null>(null);
  const [ruledOut, setRuledOut] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const solve = () => {
    setChosen(answer);
    setSolved(true);
    run.say("ok", yes);
  };

  useRunBar({
    label: solved ? "Continue" : "Check",
    ready: solved || chosen !== null,
    screen: "ask",
    hint: solved ? undefined : hint,
    showMe: solved ? undefined : solve,
    progress: solved ? 1 : 0.35,
    onPress: () => {
      if (solved) return run.next();
      if (chosen === null) return run.say("hint", "Pick one first. A guess is fine!");
      if (chosen === answer) return solve();
      setRuledOut((r) => [...r, chosen]);
      setChosen(null);
      run.say("no", options[chosen].note ?? "Not that one. Have another sniff.");
    },
  });

  return (
    <div className="pick">
      <div role="radiogroup" aria-label="Choices" className="pick-options">
        {options.map((o, i) => {
          const out = ruledOut.includes(i);
          const right = solved && i === answer;
          return (
            <label key={o.text} className={`option${out ? " is-out" : ""}${right ? " is-right" : ""}`}>
              <input
                type="radio"
                name={name}
                checked={chosen === i}
                disabled={out || solved}
                onChange={() => {
                  setChosen(i);
                  run.hush();
                }}
              />
              {code ? <code>{o.text}</code> : <span>{o.text}</span>}
              {right && <IconCheck size={24} />}
              {out && <span className="visually-hidden">(not this one)</span>}
            </label>
          );
        })}
      </div>
      {solved && children && <div className="pick-why">{children}</div>}
    </div>
  );
}
