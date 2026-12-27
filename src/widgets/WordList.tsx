import { useContext } from "react";
import { SectionContext } from "@/content/runContext";
import { ideas } from "../../lessons/r-first-words/ideas";

/** Every bit of R learned so far, a tap away. Looking things up is what coders do, so it's never counted as help. */
export function WordList() {
  const here = useContext(SectionContext);
  // The practice yard has no section, so it lists everything.
  const at = (id: string) => here!.lesson.sections.findIndex((s) => s.id === id);
  const known = (!here ? ideas : ideas.filter((i) => at(i.section) >= 0 && at(i.section) <= at(here.section.id))).flatMap((i) => i.words);
  return (
    <details className="more words">
      <summary>
        <strong>My R words</strong> <span>({known.length})</span>
      </summary>
      <dl>
        {known.map((i) => (
          <div key={i.code}>
            <dt>
              <code>{i.code}</code>
            </dt>
            <dd>
              {i.means} <code>{i.example}</code>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
