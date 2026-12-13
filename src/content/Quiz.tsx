import { useState } from "react";
import { useLessonStore } from "@/engine/lessonStore";
import { useProgressStore } from "@/engine/progressStore";
import { engineEvents } from "@/engine/eventBus";
import { IconCheck, IconReset } from "@/lib/icons";

export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  /** Shown after submitting; says why the right answer is right. */
  why?: string;
}

interface QuizProps {
  questions: QuizQuestion[];
}

/**
 * End-of-lesson check. Wrong answers are marked gently with the right one
 * shown beside them; students can try again as often as they like.
 */
export function Quiz({ questions }: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const lessonSlug = useLessonStore((s) => s.currentLessonSlug);
  const recordQuizScore = useProgressStore((s) => s.recordQuizScore);

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === questions.length;
  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const submit = () => {
    setSubmitted(true);
    if (lessonSlug) recordQuizScore(lessonSlug, score / questions.length);
    if (score === questions.length) {
      engineEvents.emit({ type: "action:correct", final: true, say: "A perfect run! I'm doing zoomies over here." });
    } else if (score >= Math.ceil(questions.length * 0.6)) {
      engineEvents.emit({ type: "action:correct", final: true, say: `${score} of ${questions.length}! Nicely done.` });
    } else {
      engineEvents.emit({
        type: "action:wrong",
        say: "Good try! Peek at the notes beside each answer, then run it again.",
      });
    }
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <form
      className="quiz"
      onSubmit={(e) => {
        e.preventDefault();
        if (allAnswered) submit();
      }}
    >
      {questions.map((q, qi) => {
        const picked = answers[q.id];
        const right = submitted && picked === q.correctIndex;
        return (
          <fieldset key={q.id} className="quiz-q" disabled={submitted}>
            <legend>
              <span className="quiz-num tabular">{qi + 1}</span> {q.prompt}
            </legend>
            <div className="quiz-choices">
              {q.choices.map((choice, i) => {
                const isRight = submitted && i === q.correctIndex;
                const isWrongPick = submitted && picked === i && i !== q.correctIndex;
                return (
                  <label
                    key={i}
                    className={`quiz-choice${isRight ? " is-right" : ""}${isWrongPick ? " is-wrong" : ""}`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={picked === i}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    />
                    <span className="quiz-choice-text">{choice}</span>
                    {isRight && (
                      <span className="quiz-tag">
                        <IconCheck size={16} /> {right ? "Yes!" : "This one"}
                      </span>
                    )}
                    {isWrongPick && <span className="quiz-tag">Your pick</span>}
                  </label>
                );
              })}
            </div>
            {submitted && q.why && <p className="quiz-why">{q.why}</p>}
          </fieldset>
        );
      })}
      <div className="quiz-foot">
        {!submitted ? (
          <>
            <button type="submit" className="btn btn--primary" disabled={!allAnswered}>
              Check my answers
            </button>
            {!allAnswered && (
              <span className="quiz-progress tabular">
                {answeredCount} of {questions.length} answered
              </span>
            )}
          </>
        ) : (
          <>
            <p className="quiz-score" aria-live="polite">
              <strong className="tabular">
                {score} / {questions.length}
              </strong>{" "}
              {score === questions.length ? "A perfect run!" : score >= 3 ? "Solid run." : "Give it another sniff."}
            </p>
            <button type="button" className="btn btn--small" onClick={retry}>
              <IconReset size={16} /> Try again
            </button>
          </>
        )}
      </div>
    </form>
  );
}
