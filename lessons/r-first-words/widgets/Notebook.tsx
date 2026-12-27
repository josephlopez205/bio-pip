import { useContext } from "react";
import { getExample, getOutcome } from "@/app/rTasks";
import { SectionContext } from "@/content/runContext";
import { BarSketch, describePlot } from "@/widgets/RPanels";

/** What each section adds to Pip's page about the litter. */
const PAGE = [
  { section: "a-whole-litter", note: "Everyone’s weight, in grams", id: "watch-vector" },
  { section: "ask-a-function", note: "The average pup", id: "watch-mean" },
  { section: "pick-a-pup", note: "Pretzel, second in the row", id: "watch-second" },
  { section: "yes-or-no", note: "Who’s over 300 g?", id: "watch-over" },
  { section: "only-the-heavy-ones", note: "Just the heavy weights", id: "watch-filter" },
  { section: "draw-it", note: "One gene, five pups", id: "watch-title" },
];

/** Pip's notebook: one page about the litter that fills up as the lesson goes on. */
export function Notebook() {
  const { lesson, section } = useContext(SectionContext)!;
  const at = (id: string) => lesson.sections.findIndex((s) => s.id === id);
  return (
    <section className="notebook" aria-label="Pip’s notebook">
      <h2>Pip’s notebook</h2>
      <ol>
        {PAGE.map((p) => {
          const known = at(p.section) <= at(section.id);
          const { code } = getExample(p.id);
          const answer = getOutcome(p.id).lines[code];
          return (
            <li key={p.id} className={known ? undefined : "is-blank"}>
              <span>{known ? p.note : "Still blank"}</span>
              {known && (
                <>
                  <code>{code}</code>
                  {answer.plot ? <BarSketch plot={answer.plot} alt={describePlot(answer.plot)} /> : answer.printed && <pre>{answer.printed}</pre>}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
