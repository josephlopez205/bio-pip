import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { LessonManifest } from "@/engine/lesson";
import { lessons, upcoming } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";

/** Ladder bands: positions (% down the lane) of a DNA size standard, heavier near the top. */
const LADDER = [8, 15, 21, 28, 34, 41, 49, 58, 68, 79, 90];

/**
 * The Garden home as an agarose gel: a ladder lane, one lane per lesson, and
 * unloaded wells for lessons still to come. Each section is a fixed slot in
 * its lane, so progress reads as position + mark, never color alone.
 */
export function GelSlab() {
  // The gel sits below the fold: hold the run until someone is there to see it.
  const ref = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(() => !("IntersectionObserver" in window));
  useEffect(() => {
    if (running || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setRunning(true), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [running]);

  return (
    <div className={`gel${running ? "" : " is-waiting"}`} ref={ref}>
      <div className="slab gel-slab">
        <div className="gel-lane gel-lane--ladder" aria-hidden="true">
          <span className="gel-well" />
          <span className="tape gel-tape">ladder</span>
          <div className="gel-track">
            {LADDER.map((y, i) => (
              <span
                key={y}
                className="band band--ladder band--run"
                style={{ top: `${y}%`, opacity: 0.9 - i * 0.045, animationDelay: `${i * 35}ms` }}
              />
            ))}
          </div>
        </div>
        {lessons.map((lesson) => (
          <LessonLane key={lesson.slug} lesson={lesson} />
        ))}
        {upcoming.map((u) => (
          <div key={u.slug} className="gel-lane gel-lane--soon" title={`${u.title}: coming soon`}>
            <span className="gel-well gel-well--empty" aria-hidden="true" />
            <span className="tape gel-tape gel-tape--soon">
              {u.shortTitle}
              <span className="visually-hidden">: coming soon</span>
            </span>
            <div className="gel-track" aria-hidden="true">
              <span className="gel-soon-note">soon</span>
            </div>
          </div>
        ))}
      </div>
      <ul className="gel-key" aria-label="Band key">
        <li>
          <span className="band band--stained" aria-hidden="true" /> done
        </li>
        <li>
          <span className="band band--flagged" aria-hidden="true" /> you are here
        </li>
        <li>
          <span className="band band--hollow" aria-hidden="true" /> not run yet
        </li>
      </ul>
    </div>
  );
}

function LessonLane({ lesson }: { lesson: LessonManifest }) {
  const p = useLessonProgress(lesson);
  const n = lesson.sections.length;
  return (
    <Link
      to={`/lessons/${lesson.slug}`}
      className="gel-lane gel-lane--lesson"
      aria-label={`${lesson.title}: ${p.doneCount} of ${n} sections done. Open lesson`}
    >
      <span className="gel-well gel-well--loaded" style={{ background: lesson.bowColor }} aria-hidden="true" />
      <span className="tape gel-tape">{lesson.shortTitle}</span>
      <div className="gel-track" aria-hidden="true">
        {lesson.sections.map((s, i) => {
          const state = p.stateOf(s.id);
          return (
            <span key={s.id} className={`gel-slot gel-slot--${state}`} style={{ top: `${4 + (i * 92) / (n - 1)}%` }}>
              <span
                className={`band band--${state} band--run`}
                style={
                  {
                    animationDelay: `${150 + i * 55}ms`,
                    "--run-from": `${-40 - i * 18}px`,
                  } as React.CSSProperties
                }
              >
                {state === "flagged" && <span className="gel-flag" />}
              </span>
              <span className="gel-slot-label">{s.short}</span>
            </span>
          );
        })}
      </div>
    </Link>
  );
}
