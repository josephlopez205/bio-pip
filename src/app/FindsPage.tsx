import { Link } from "react-router-dom";
import type { LessonManifest } from "@/engine/lesson";
import { masteryName } from "@/engine/rewards";
import { FindArt } from "@/widgets/FindArt";
import { lessons } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";

/** Everything Pip has dug up, and the outlines of what's still down there. */
export function FindsPage() {
  return (
    <div className="finds-page">
      <h1>Finds</h1>
      {lessons.map((l) => (
        <LessonFinds key={l.slug} lesson={l} />
      ))}
    </div>
  );
}

function LessonFinds({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);
  const polished = lesson.sections.filter((s) => p.masteryOf(s.id) === 3).length;

  return (
    <section className="finds-lesson" aria-labelledby={`finds-${lesson.slug}`}>
      <h2 id={`finds-${lesson.slug}`}>{lesson.title}</h2>
      <p className="lede">
        {p.doneCount === 0
          ? "Every section hides something. Finish one and Pip digs it up."
          : `${p.doneCount} of ${p.total} dug up, ${polished} polished. Replay a section with fewer hints to clean its find.`}
      </p>
      <ol className="finds">
        {lesson.sections.map((s) => {
          const level = p.masteryOf(s.id);
          return (
            <li key={s.id}>
              <Link to={`/lessons/${lesson.slug}/${s.id}`} className={`find-card${level ? "" : " is-buried"}`}>
                <FindArt art={s.find.art} mastery={level} size={84} />
                <span className="find-card-text">
                  <strong>{level ? s.find.name : "Still buried"}</strong>
                  {level && <span>{s.find.line}</span>}
                  <small>
                    {s.title}
                    {level ? ` · ${masteryName(level)}` : ""}
                  </small>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
