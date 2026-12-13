import { Link } from "react-router-dom";
import { useLessonStore } from "@/engine/lessonStore";
import { isSectionDone, useProgressStore } from "@/engine/progressStore";
import { getLesson } from "@/app/lessons";
import { IconArrowRight } from "@/lib/icons";

interface GardenRewardProps {
  lessonTitle: string;
}

/** End-of-lesson payoff: the whole lane, stained. Shows what's left to run if the lesson isn't finished. */
export function GardenReward({ lessonTitle }: GardenRewardProps) {
  const slug = useLessonStore((s) => s.currentLessonSlug);
  const completed = useProgressStore((s) => s.completedSections);
  const lesson = slug ? getLesson(slug) : undefined;
  if (!lesson) return null;

  const open = lesson.sections.filter((s) => !isSectionDone(completed, lesson.slug, s.id));
  const done = open.length === 0;

  return (
    <section className={`reward${done ? " is-done" : ""}`} role="status">
      <div className="slab reward-lane" aria-hidden="true">
        <span className="gel-well gel-well--loaded" style={{ background: lesson.bowColor }} />
        {lesson.sections.map((s, i) => (
          <span
            key={s.id}
            className={`band band--${isSectionDone(completed, lesson.slug, s.id) ? "stained" : "hollow"}${done ? " band--run" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
      <div className="reward-text">
        {done ? (
          <>
            <p className="reward-title">Your lane is fully stained!</p>
            <p>
              <strong>{lessonTitle}</strong> is planted in the garden. You can build a family tree from raw DNA, by
              hand. That’s real bioinformatics.
            </p>
            <Link className="btn btn--primary" to="/#gel">
              Admire your gel <IconArrowRight />
            </Link>
          </>
        ) : (
          <>
            <p className="reward-title">
              {open.length} band{open.length === 1 ? "" : "s"} left to run
            </p>
            <p>Finish these and the whole lane lights up:</p>
            <ul className="reward-open">
              {open.map((s) => (
                <li key={s.id}>
                  <Link to={`/lessons/${lesson.slug}/${s.id}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
