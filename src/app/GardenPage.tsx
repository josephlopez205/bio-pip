import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { DayGoal } from "@/content/DayGoal";
import type { LessonManifest, UpcomingLesson } from "@/engine/lesson";
import { useProgressStore } from "@/engine/progressStore";
import { useSettingsStore } from "@/engine/settingsStore";
import { keepHyphens } from "@/lib/keepHyphens";
import { PipFigure } from "@/pip/PipFigure";
import { AnimalFace } from "@/widgets/AnimalFace";
import { FindArt } from "@/widgets/FindArt";
import { Plant } from "@/widgets/Plant";
import { getLesson, lessons, upcoming } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";

/** Home: the whole garden. Every lesson is a plant, and the soil below tells you about the one you picked. */
export function GardenPage() {
  const first = lessons[0];
  const lastLesson = useProgressStore((s) => s.lastLesson);
  const current = getLesson(lastLesson ?? "") ?? first;
  const p = useLessonProgress(current);
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);
  const [picked, setPicked] = useState(current.slug);
  const open = lessons.find((l) => l.slug === picked);
  const planned = upcoming.find((l) => l.slug === picked);
  // Lessons that are open stand in the middle, with the planned ones on both sides. The R lessons end up in a row.
  const left = Math.ceil(upcoming.length / 2);

  return (
    <div className={`garden${p.started ? " is-started" : ""}`}>
      <section className="garden-sky" aria-labelledby="home-h">
        <div className="garden-words">
          <h1 id="home-h">Pip’s Bio Garden</h1>
          <p>
            {p.complete
              ? "Welcome back. That plant is fully grown."
              : p.started
                ? "Welcome back. Your plant is still growing."
                : "Hands-on lessons in bioinformatics: how scientists turn long strings of DNA into answers."}
          </p>
        </div>
        <div className="bed">
          <div className="bed-open" style={{ order: left }}>
            {lessons.map((l) => (
              <PlantButton key={l.slug} lesson={l} picked={picked === l.slug} onPick={setPicked} open />
            ))}
            {pipEnabled && <PipFigure variant="peek" expression="happy" size={92} className="bed-pip" />}
          </div>
          <div className="bed-planned">
            {upcoming.map((l, i) => (
              <PlantButton key={l.slug} lesson={l} picked={picked === l.slug} onPick={setPicked} order={i < left ? i : i + 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="soil" aria-label="About this lesson" aria-live="polite">
        <Roots />
        <div className="soil-in">
          {open && <OpenLesson lesson={open} />}
          {planned && (
            <>
              <div className="soil-words">
                <h2>{planned.question}</h2>
                <p>{planned.blurb}</p>
              </div>
              <div className="soil-go">
                <p className="soil-planned"><span>{planned.title}.</span> <span>Planned, not open yet.</span></p>
                <button type="button" className="btn" onClick={() => setPicked(first.slug)}>
                  Look at {first.shortTitle.toLowerCase()}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <div className="bedrock">
        <div className="bedrock-in">
          {p.started && <DayGoal />}
          <HowLessonsWork />
        </div>
      </div>
    </div>
  );
}

function PlantButton({
  lesson,
  picked,
  onPick,
  open = false,
  order,
}: {
  lesson: LessonManifest | UpcomingLesson;
  picked: boolean;
  onPick: (slug: string) => void;
  open?: boolean;
  order?: number;
}) {
  return (
    <button
      type="button"
      className={`plant plant--${lesson.plant}${open ? " is-open" : ""}`}
      style={{ order } as CSSProperties}
      aria-pressed={picked}
      onClick={() => onPick(lesson.slug)}
    >
      <Plant name={lesson.plant} />
      <span className="plant-sign">
        <strong>{lesson.shortTitle}</strong>
        {open ? <OpenStatus lesson={lesson as LessonManifest} /> : <span>Planned</span>}
      </span>
    </button>
  );
}

function OpenStatus({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);
  return <span>{p.complete ? "Fully grown" : p.started ? `${p.doneCount} of ${p.total} done` : "Open now"}</span>;
}

function OpenLesson({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);
  return (
    <>
      <div className="soil-words">
        <h2>{lesson.question}</h2>
        <p>{lesson.blurb}</p>
      </div>
      <div className="soil-go">
        {p.started && (
          <span className="soil-bar" role="img" aria-label={`${p.doneCount} of ${p.total} sections done`}>
            {lesson.sections.map((s) => (
              <i key={s.id} className={p.masteryOf(s.id) ? "is-done" : undefined} />
            ))}
          </span>
        )}
        <Link className="btn btn--main btn--go" to={`/lessons/${lesson.slug}/${p.resume.id}`}>
          {p.complete ? "Dig again from the top" : p.started ? `Continue: ${keepHyphens(p.resume.short)}` : "Start growing"}
        </Link>
        {!p.started && (
          <p className="soil-facts">
            <span>About {lesson.minutes} minutes.</span> <span>Free. No account. {lesson.coding ? "Never coded? Start here." : "No coding."}</span>
          </p>
        )}
      </div>
    </>
  );
}

const Roots = () => (
  <svg className="roots" viewBox="0 0 420 58" aria-hidden="true" focusable="false">
    <path d="M200 -4 C196 20 150 20 96 34 M150 22 C130 34 120 40 118 52 M220 -4 C224 20 270 18 330 32 M270 18 C290 32 300 40 298 50 M210 -4 C206 18 218 34 208 54" />
  </svg>
);

function HowLessonsWork() {
  return (
    <section className="works" aria-labelledby="works-h">
      <h2 id="works-h">How a lesson works</h2>
      <ol>
        <li>
          <span className="works-pic works-pic--tiles" aria-hidden="true">
            <b>A</b>
            <b>G</b>
          </span>
          <div>
            <h3>Make one small move</h3>
            <p>Tap, drag or count. One thing to do on each screen.</p>
          </div>
        </li>
        <li>
          <span className="works-pic" aria-hidden="true">
            <svg viewBox="0 0 72 56">
              <path d="M12 8 V32 a6 6 0 0 0 6 6 H54 a6 6 0 0 0 6 -6 V8 M36 38 V54" fill="none" stroke="var(--tunnel)" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
              <AnimalFace name="Human" size={25} />
              <g transform="translate(47 0)">
                <AnimalFace name="Chimp" size={25} />
              </g>
            </svg>
          </span>
          <div>
            <h3>See what changes</h3>
            <p>A wrong try shows you why. It never costs you anything.</p>
          </div>
        </li>
        <li>
          <span className="works-pic" aria-hidden="true">
            <FindArt art="compass" mastery={3} size={64} />
          </span>
          <div>
            <h3>Dig up a find</h3>
            <p>Every section you finish adds one to your collection.</p>
          </div>
        </li>
      </ol>
    </section>
  );
}
