import type { LessonManifest, LessonSection, Reading } from "@/engine/lesson";
import { IconExternal, IconForward } from "@/lib/icons";

interface FurtherReadingProps {
  lesson: LessonManifest;
  section: LessonSection;
}

/**
 * The scientific articles behind a section, from the lesson's manifest, folded
 * under its reward. The last section ends the lesson, so it lists every article.
 */
export function FurtherReading({ lesson, section }: FurtherReadingProps) {
  const isEnd = section.id === lesson.sections[lesson.sections.length - 1].id;
  const readings = isEnd ? lesson.readings : lesson.readings.filter((r) => r.sections.includes(section.id));
  if (readings.length === 0) return null;
  return (
    <details className="more">
      <summary>
        <span>
          Further reading: <strong>{readings.length === 1 ? "1 paper" : `${readings.length} papers`}</strong>
        </span>
        <IconForward size={20} className="more-arrow" />
      </summary>
      <ReadingList readings={readings} showTopic={isEnd} />
    </details>
  );
}

export function ReadingList({ readings, showTopic = false }: { readings: Reading[]; showTopic?: boolean }) {
  return (
    <div className="reading">
      <p className="reading-note">Asked to pay? Try signing in through your university library.</p>
      <ul>
        {readings.map((r) => (
          <Entry key={r.url} reading={r} showTopic={showTopic} />
        ))}
      </ul>
    </div>
  );
}

function Entry({ reading: r, showTopic }: { reading: Reading; showTopic: boolean }) {
  return (
    <li className="reading-item">
      {showTopic && <span className="tag">{r.topic}</span>}
      <a href={r.url} target="_blank" rel="noreferrer" className="reading-title">
        {r.title}
        <IconExternal size={16} />
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
      <p className="reading-source">
        {r.authors} ({r.year}). <cite>{r.source}</cite>
      </p>
      <p>{r.why}</p>
    </li>
  );
}
