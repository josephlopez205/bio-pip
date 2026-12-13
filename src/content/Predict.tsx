import { useId, useState, type ReactNode } from "react";

interface PredictProps {
  prompt: string;
  children: ReactNode; // the revealed answer/explanation
}

/** Predict → act → see → explain (PLAN.md 3.4): ask for a guess before showing the answer. */
export function Predict({ prompt, children }: PredictProps) {
  const [revealed, setRevealed] = useState(false);
  const id = useId();
  return (
    <section className={`predict${revealed ? " is-open" : ""}`} aria-label="Make a prediction">
      <p className="predict-prompt">
        <span className="tape predict-tape">Predict</span>
        {prompt}
      </p>
      {revealed ? (
        <div id={id} className="predict-answer">
          {children}
        </div>
      ) : (
        <div className="predict-action">
          <button type="button" className="btn" aria-expanded={false} aria-controls={id} onClick={() => setRevealed(true)}>
            I’ve made my guess. Show me
          </button>
          <span className="predict-tip">No peeking until you’ve picked one!</span>
        </div>
      )}
    </section>
  );
}
