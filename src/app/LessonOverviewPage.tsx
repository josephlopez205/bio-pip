import { Link, useParams } from "react-router-dom";
import { useProgressStore } from "@/engine/progressStore";
import { burrowPath, type LessonManifest } from "@/engine/lesson";
import { ReadingList } from "@/content/FurtherReading";
import { IconClock, IconReset } from "@/lib/icons";
import { R_SIZE } from "@/widgets/RNote";
import { getLesson } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";
import { NotFound } from "./NotFound";

export function LessonOverviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  if (!lesson) return <NotFound what="lesson" />;
  return <Overview lesson={lesson} />;
}

/** What the lesson teaches, for students deciding and instructors checking. The rooms are on the burrow page. */
function Overview({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);
  const resetLesson = useProgressStore((s) => s.resetLesson);

  return (
    <div className="overview">
      <h1>{lesson.title}</h1>
      <p className="overview-meta">
        <span>
          <IconClock size={20} /> about {lesson.minutes} min
        </span>
        <span>{lesson.level === "beginner" ? (lesson.coding ? "Beginner, never coded? Start here" : "Beginner, no coding") : lesson.level}</span>
        <span>
          {p.doneCount} of {p.total} sections done
        </span>
      </p>
      <div className="overview-actions">
        <Link className="btn btn--main btn--go" to={`/lessons/${lesson.slug}/${p.resume.id}`}>
          {p.complete ? "Dig again from the top" : p.started ? `Continue: ${p.resume.short}` : "Start digging"}
        </Link>
        <Link className="btn btn--quiet" to={burrowPath(lesson.slug)}>
          See the burrow
        </Link>
        {lesson.coding && lesson.sandbox && (
          <Link className="btn btn--quiet" to={`/lessons/${lesson.slug}/sandbox`}>
            Practice yard
          </Link>
        )}
      </div>
      {lesson.coding && <p>R starts by itself when you open a section. The first time, it downloads about {R_SIZE}.</p>}

      <section aria-labelledby="objectives-h">
        <h2 id="objectives-h">By the end, you can…</h2>
        <ul className="recap">
          {lesson.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>

      {lesson.readings.length > 0 && (
        <section aria-labelledby="papers-h">
          <h2 id="papers-h">The papers behind it</h2>
          <ReadingList readings={lesson.readings} showTopic />
        </section>
      )}

      {p.started && (
        <section aria-labelledby="reset-h">
          <h2 id="reset-h">Start over</h2>
          <p>Clears this lesson’s finds and your place in it.</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (window.confirm("Clear your progress for this lesson? This can't be undone.")) resetLesson(lesson.slug);
            }}
          >
            <IconReset size={20} /> Clear progress
          </button>
        </section>
      )}
    </div>
  );
}
