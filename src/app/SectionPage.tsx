import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { MDXProvider } from "@mdx-js/react";
import type { LessonManifest, LessonSection } from "@/engine/lesson";
import { useLessonStore } from "@/engine/lessonStore";
import { usePipStore } from "@/engine/pipStore";
import { useProgressStore } from "@/engine/progressStore";
import { mdxComponents } from "@/content/mdxComponents";
import { FurtherReading } from "@/content/FurtherReading";
import { loadSectionComponent } from "@/content/loadSection";
import { IconArrowLeft, IconArrowRight } from "@/lib/icons";
import { getLesson, neighbors, sectionIndex } from "./lessons";
import { LaneRail } from "./LaneRail";
import { NotFound } from "./NotFound";

export function SectionPage() {
  const { slug, sectionId } = useParams<{ slug: string; sectionId: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const section = lesson?.sections.find((s) => s.id === sectionId);
  if (!lesson) return <NotFound what="lesson" />;
  if (!section) return <NotFound what="section" />;
  return <Section key={`${lesson.slug}/${section.id}`} lesson={lesson} section={section} />;
}

function Section({ lesson, section }: { lesson: LessonManifest; section: LessonSection }) {
  const setLesson = useLessonStore((s) => s.setLesson);
  const visitSection = useProgressStore((s) => s.visitSection);
  const setSectionLine = usePipStore((s) => s.setSectionLine);
  const { prev, next } = neighbors(lesson, section.id);
  const index = sectionIndex(lesson, section.id);

  useEffect(() => {
    setLesson(lesson.slug, section.id);
    visitSection(lesson.slug, section.id);
    document.title = `${section.title} · Pip's Bio Garden`;
    return () => {
      setSectionLine(null);
      document.title = "Pip's Bio Garden";
    };
  }, [lesson.slug, section.id, section.title, setLesson, visitSection, setSectionLine]);

  const SectionContent = useMemo(
    () => loadSectionComponent(lesson.slug, section.file),
    [lesson.slug, section.file]
  );

  return (
    <div className="lesson">
      <LaneRail lesson={lesson} currentId={section.id} />
      <article className="lesson-main">
        <header className="lesson-head">
          <h1>{section.title}</h1>
          <p className="lesson-where tabular">
            Section {index + 1} of {lesson.sections.length}
          </p>
        </header>

        <div className="prose">
          <MDXProvider components={mdxComponents}>
            <SectionErrorBoundary>
              <Suspense fallback={<p className="loading">Pouring the gel…</p>}>
                <SectionContent />
              </Suspense>
            </SectionErrorBoundary>
          </MDXProvider>
        </div>

        <FurtherReading lesson={lesson} section={section} />

        <nav className="lesson-foot" aria-label="Previous and next section">
          {prev ? (
            <Link className="btn" to={`/lessons/${lesson.slug}/${prev.id}`}>
              <IconArrowLeft /> {prev.short}
            </Link>
          ) : (
            <Link className="btn btn--quiet" to={`/lessons/${lesson.slug}`}>
              <IconArrowLeft /> Lesson overview
            </Link>
          )}
          {next ? (
            <Link className="btn btn--primary" to={`/lessons/${lesson.slug}/${next.id}`}>
              Next: {next.short} <IconArrowRight />
            </Link>
          ) : (
            <Link className="btn btn--primary" to="/#gel">
              See your gel <IconArrowRight />
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}

/** A broken widget shouldn't blank the lesson: name the problem and offer a way out. */
class SectionErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="section-error">
          <p>
            <strong>This section failed to load.</strong> {this.state.error.message}
          </p>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
