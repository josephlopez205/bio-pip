import { createContext, useContext, type RefObject } from "react";
import { Link } from "react-router-dom";
import { neighbors } from "@/app/lessons";
import { progressKey, useProgressStore } from "@/engine/progressStore";
import { burrowPath } from "@/engine/lesson";
import { MASTERY, masteryName, type Mastery } from "@/engine/rewards";
import { useSettingsStore } from "@/engine/settingsStore";
import { keepHyphens } from "@/lib/keepHyphens";
import { PipFigure } from "@/pip/PipFigure";
import { FindArt } from "@/widgets/FindArt";
import { DayGoal } from "./DayGoal";
import { FurtherReading } from "./FurtherReading";
import { SectionContext } from "./runContext";

export const RewardContext = createContext<{
  earned: Mastery;
  again: () => void;
  heading: RefObject<HTMLHeadingElement>;
} | null>(null);

const NEXT_LEVEL: Record<Mastery, string> = {
  1: "Dig again with fewer hints to brush it clean.",
  2: "Dig again with no hints to polish it.",
  3: "No hints at all. It doesn’t get shinier than that.",
};

/** The end of a section: what Pip dug up, how clean it is, and the way on. */
export function Checkpoint(_: { id: string }) {
  const reward = useContext(RewardContext);
  const here = useContext(SectionContext);
  const best = useProgressStore((s) => (here ? s.mastery[progressKey(here.lesson.slug, here.section.id)] : undefined));
  const mastery = useProgressStore((s) => s.mastery);
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);
  if (!reward || !here) return null;

  const { lesson, section } = here;
  const { earned, again, heading } = reward;
  const level = best ?? earned;
  const { next } = neighbors(lesson, section.id);
  const left = lesson.sections.filter((s) => !mastery[progressKey(lesson.slug, s.id)]).length;

  return (
    <main id="main" className="reward">
      <div className="reward-find">
        <div className="reward-hole">
          <span className="reward-rise">
            <FindArt art={section.find.art} mastery={level} size={176} />
          </span>
        </div>
        {pipEnabled && <PipFigure size={104} expression="celebrate" />}
      </div>

      <div className="reward-text">
        <div>
          <h1 ref={heading} tabIndex={-1}>
            {section.find.name}
          </h1>
          <p>{section.find.line}</p>
        </div>

        <section aria-label="Mastery" className="mastery">
          <ol>
            {MASTERY.map((m) => (
              <li key={m.level} className={m.level === level ? "is-now" : undefined} aria-current={m.level === level || undefined}>
                <FindArt art={section.find.art} mastery={m.level} size={44} />
                {m.name}
              </li>
            ))}
          </ol>
          <p>
            {level > earned ? `This time: ${masteryName(earned).toLowerCase()}. You keep your best. ` : ""}
            {NEXT_LEVEL[level]}
          </p>
        </section>

        <DayGoal />
        {left === 0 && !next && <p className="reward-all">{lesson.finale}</p>}

        <div className="reward-actions">
          <Link className="btn btn--main btn--go" to={next ? `/lessons/${lesson.slug}/${next.id}` : "/"}>
            {next ? `Next: ${keepHyphens(next.short)}` : "Back to the garden"}
          </Link>
          <button type="button" className="btn" onClick={again}>
            Dig again
          </button>
          {lesson.coding && lesson.sandbox && (
            <Link className="btn" to={`/lessons/${lesson.slug}/sandbox`}>
              Practice yard
            </Link>
          )}
          {next && (
            <Link className="btn btn--quiet" to={burrowPath(lesson.slug)}>
              See the burrow
            </Link>
          )}
        </div>
        <FurtherReading lesson={lesson} section={section} />
      </div>
    </main>
  );
}
