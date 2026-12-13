import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import type { LessonManifest } from "@/engine/lesson";
import { useLessonProgress } from "./useLessonProgress";

interface LaneRailProps {
  lesson: LessonManifest;
  currentId: string;
}

/**
 * The lesson's lane beside the page: a loaded well and one labeled slot per
 * section. Finishing a section runs its band down from the well into its slot.
 * On narrow screens the same lane turns on its side as a strip of bands.
 */
export function LaneRail({ lesson, currentId }: LaneRailProps) {
  const p = useLessonProgress(lesson);
  const currentRef = useRef<HTMLAnchorElement>(null);

  // Remember which bands were already stained when the page opened, so only
  // a band finished during this visit plays the run animation.
  const initiallyDone = useRef<Set<string> | null>(null);
  if (initiallyDone.current === null) {
    initiallyDone.current = new Set(lesson.sections.filter((s) => p.isDone(s.id)).map((s) => s.id));
  }

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [currentId]);

  return (
    <nav className="rail" aria-label={`${lesson.title}, sections`}>
      <Link to={`/lessons/${lesson.slug}`} className="rail-head">
        <span className="gel-well gel-well--loaded" style={{ background: lesson.bowColor }} aria-hidden="true" />
        <span className="tape rail-tape">{lesson.shortTitle}</span>
        <span className="rail-count tabular">
          {p.doneCount}/{p.total}
        </span>
      </Link>
      <ol className="rail-lane">
        {lesson.sections.map((s, i) => {
          const isCurrent = s.id === currentId;
          const done = p.isDone(s.id);
          const state = done ? "stained" : isCurrent ? "flagged" : "hollow";
          const fresh = done && !initiallyDone.current!.has(s.id);
          return (
            <li key={s.id} className={`rail-slot${isCurrent ? " is-current" : ""}`}>
              <Link
                to={`/lessons/${lesson.slug}/${s.id}`}
                ref={isCurrent ? currentRef : undefined}
                aria-current={isCurrent ? "page" : undefined}
                className="rail-link"
              >
                <span
                  key={fresh ? "run" : "rest"}
                  className={`band band--${state}${fresh ? " band--run" : ""}`}
                  style={fresh ? ({ "--run-from": `${-30 - i * 34}px` } as React.CSSProperties) : undefined}
                  aria-hidden="true"
                />
                <span className="rail-label">
                  <span className="rail-num tabular">{i + 1}</span>
                  <span className="rail-name">{s.short}</span>
                </span>
                {isCurrent && <span className="rail-flag" aria-hidden="true" />}
                {done && <span className="visually-hidden">, done</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
