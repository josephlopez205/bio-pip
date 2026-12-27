import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DayGoal } from "@/content/DayGoal";
import type { LessonManifest, LessonSection } from "@/engine/lesson";
import { masteryName } from "@/engine/rewards";
import { useSettingsStore } from "@/engine/settingsStore";
import { IconForward } from "@/lib/icons";
import { keepHyphens } from "@/lib/keepHyphens";
import { useMedia } from "@/lib/useMedia";
import { PipFigure } from "@/pip/PipFigure";
import { FindArt } from "@/widgets/FindArt";
import { getLesson } from "./lessons";
import { NotFound } from "./NotFound";
import { useLessonProgress, type LessonProgress } from "./useLessonProgress";

/** One lesson's map: where you are, the one thing to do next, and a room for every section. */
export function BurrowPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  if (!lesson) return <NotFound what="lesson" />;
  return <Burrow key={lesson.slug} lesson={lesson} />;
}

function Burrow({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);

  return (
    <div className={`burrow${p.started ? " is-started" : ""}`}>
      <section className="surface" aria-labelledby="burrow-h">
        <div className="surface-in">
          <div className="surface-words">
            <h1 id="burrow-h">{lesson.title}</h1>
            <p className="lede">
              {p.started
                ? `${p.doneCount} of ${p.total} sections done. Pick any room, or carry on where you stopped.`
                : `${p.total} short digs, about ${lesson.minutes} minutes in all. Start at the top, or pick any room.`}
            </p>
            <div className="surface-go">
              <Link className="btn btn--main btn--go" to={`/lessons/${lesson.slug}/${p.resume.id}`}>
                {p.complete ? "Dig again from the top" : p.started ? `Continue: ${keepHyphens(p.resume.short)}` : "Start digging"}
              </Link>
              <Link className="btn btn--quiet" to={`/lessons/${lesson.slug}`}>
                What you’ll learn
              </Link>
              {lesson.coding && lesson.sandbox && (
                <Link className="btn btn--quiet" to={`/lessons/${lesson.slug}/sandbox`}>
                  Practice yard
                </Link>
              )}
            </div>
          </div>
          {p.started && <DayGoal />}
        </div>
      </section>
      <div className="grass" aria-hidden="true" />
      <Layers lesson={lesson} progress={p} />
    </div>
  );
}

function Layers({ lesson, progress: p }: { lesson: LessonManifest; progress: LessonProgress }) {
  // On phones one layer is open at a time to keep the page short; wide screens show them all.
  const [open, setOpen] = useState(p.resume.layer);
  const wide = useMedia("(min-width: 900px)");

  return (
    <section className="layers" aria-label="The burrow">
      {lesson.layers.map((layer, l) => {
        const rooms = lesson.sections.filter((s) => s.layer === l);
        const done = rooms.filter((s) => p.masteryOf(s.id)).length;
        const challenges = rooms.filter((s) => s.boss).length;
        const isOpen = wide || open === l;
        const name = (
          <span className="layer-name">
            <strong>{layer.name}</strong>
            <span>
              {layer.about}
              {!wide && challenges > 0 && ` · ${challenges} challenge${challenges === 1 ? "" : "s"}`}
            </span>
          </span>
        );
        return (
          <section key={layer.name} className={`layer layer--${l}${isOpen ? " is-open" : ""}`} aria-label={`${layer.name}: ${layer.about}`}>
            <div className="layer-in">
              {wide ? (
                <div className="layer-head">{name}</div>
              ) : (
                <button type="button" className="layer-head" aria-expanded={isOpen} aria-controls={`layer-${l}`} onClick={() => setOpen(isOpen ? -1 : l)}>
                  {name}
                  <span className="layer-strip" aria-hidden="true">
                    {rooms.map((s) => (
                      <FindArt key={s.id} art={s.find.art} mastery={p.masteryOf(s.id)} size={34} />
                    ))}
                  </span>
                  <span className="visually-hidden">
                    {done} of {rooms.length} dug
                  </span>
                  <IconForward size={22} className="layer-arrow" />
                </button>
              )}
              <ol className="rooms" id={`layer-${l}`}>
                {rooms.map((s) => (
                  <li key={s.id}>
                    <Room lesson={lesson} section={s} progress={p} />
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}
    </section>
  );
}

function Room({ lesson, section: s, progress: p }: { lesson: LessonManifest; section: LessonSection; progress: LessonProgress }) {
  const pipEnabled = useSettingsStore((st) => st.pipEnabled);
  const level = p.masteryOf(s.id);
  const here = !p.complete && s.id === p.resume.id;
  const state = here ? "is-here" : level ? "is-done" : "is-buried";
  return (
    <Link to={`/lessons/${lesson.slug}/${s.id}`} className={`room ${state}${s.boss ? " room--boss" : ""}`} aria-current={here ? "step" : undefined}>
      {here && pipEnabled ? <PipFigure size={60} /> : <FindArt art={s.find.art} mastery={level} size={54} />}
      <span className="room-text">
        <strong>
          {lesson.sections.indexOf(s) + 1}. {keepHyphens(s.title)}
        </strong>
        <span>
          {here ? (p.started ? "Pip is digging here" : "Start here") : level ? masteryName(level) : s.boss ? "Challenge" : "Still buried"}
        </span>
      </span>
    </Link>
  );
}
