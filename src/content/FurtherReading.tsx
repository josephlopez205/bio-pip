import type { LessonManifest, LessonSection, Reading } from "@/engine/lesson";
import { IconExternal } from "@/lib/icons";

interface FurtherReadingProps {
  lesson: LessonManifest;
  section: LessonSection;
}

/**
 * The scientific articles behind a section, from the lesson's manifest. The
 * last section ends the lesson, so it lists every article, by topic.
 */
export function FurtherReading({ lesson, section }: FurtherReadingProps) {
  const isEnd = section.id === lesson.sections[lesson.sections.length - 1].id;
  const readings = isEnd ? lesson.readings : lesson.readings.filter((r) => r.sections.includes(section.id));
  if (readings.length === 0) return null;
  return (
    <section className="reading" aria-labelledby="reading-h">
      <h2 id="reading-h">Further reading</h2>
      <p className="reading-note">
        {isEnd
          ? "The papers behind this lesson. "
          : readings.length === 1
            ? "The paper behind this section. "
            : "The papers behind this section. "}
        Asked to pay? Try signing in through your university library.
      </p>
      <ul>
        {readings.map((r) => (
          <Entry key={r.url} reading={r} showTopic={isEnd} />
        ))}
      </ul>
    </section>
  );
}

function Entry({ reading: r, showTopic }: { reading: Reading; showTopic: boolean }) {
  return (
    <li className="reading-item">
      {showTopic && <span className="tape reading-topic">{r.topic}</span>}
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
