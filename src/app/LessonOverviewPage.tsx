import { Link, useParams } from "react-router-dom";
import { useProgressStore } from "@/engine/progressStore";
import type { LessonManifest } from "@/engine/lesson";
import { IconArrowRight, IconClock, IconPipette, IconReset } from "@/lib/icons";
import { getLesson, sandboxGate } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";
import { NotFound } from "./NotFound";

export function LessonOverviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  if (!lesson) return <NotFound what="lesson" />;
  return <Overview lesson={lesson} />;
}

function Overview({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);
  const gate = sandboxGate(lesson);
  const resetLesson = useProgressStore((s) => s.resetLesson);

  return (
    <div className="overview">
      <header className="overview-head">
        <h1>{lesson.title}</h1>
        <p className="overview-meta">
          <span>
            <IconClock size={18} /> about {lesson.minutes} min
          </span>
          <span>{lesson.level === "beginner" ? "Beginner, no coding" : lesson.level}</span>
          <span className="tabular">
            {p.doneCount} of {p.total} bands stained
          </span>
        </p>
        <div className="overview-actions">
          <Link className="btn btn--primary btn--big" to={`/lessons/${lesson.slug}/${p.resume.id}`}>
            {p.started && !p.complete ? (
              <>
                Continue: {p.resume.short} <IconArrowRight />
              </>
            ) : p.complete ? (
              "Review from the top"
            ) : (
              <>
                <IconPipette /> Start the run
              </>
            )}
          </Link>
          {gate && p.isDone(gate.id) && (
            <Link className="btn" to={`/lessons/${lesson.slug}/sandbox`}>
              Open the sandbox
            </Link>
          )}
          {p.started && (
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                if (window.confirm("Clear your progress for this lesson? This can't be undone.")) resetLesson(lesson.slug);
              }}
            >
              <IconReset size={18} /> Clear progress
            </button>
          )}
        </div>
      </header>

      <div className="overview-body">
        <section aria-labelledby="objectives-h" className="overview-objectives">
          <h2 id="objectives-h">By the end, you can…</h2>
          <ul>
            {lesson.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="lane-h" className="slab overview-lane">
          <h2 id="lane-h" className="visually-hidden">
            Sections
          </h2>
          <div className="overview-well">
            <span className="gel-well gel-well--loaded" style={{ background: lesson.bowColor }} aria-hidden="true" />
            <span className="tape">{lesson.shortTitle} lane</span>
          </div>
          <ol className="overview-sections">
            {lesson.sections.map((s, i) => {
              const state = p.stateOf(s.id);
              return (
                <li key={s.id}>
                  <Link to={`/lessons/${lesson.slug}/${s.id}`} className="overview-section">
                    <span className="rail-num tabular">{i + 1}</span>
                    <span className={`band band--${state}`} aria-hidden="true" />
                    <span className="overview-section-title">{s.title}</span>
                    <span className="overview-section-state">
                      {state === "stained" ? "done" : state === "flagged" ? (
                        <span className="tape tape--flag">here</span>
                      ) : (
                        ""
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
