import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { MDXProvider } from "@mdx-js/react";
import type { LessonManifest, LessonSection } from "@/engine/lesson";
import { useProgressStore } from "@/engine/progressStore";
import { mdxComponents } from "@/content/mdxComponents";
import { loadSectionComponent } from "@/content/loadSection";
import { SectionContext } from "@/content/runContext";
import { useWakeR } from "@/r/session";
import { getLesson } from "./lessons";
import { NotFound } from "./NotFound";

export function SectionPage() {
  const { slug, sectionId } = useParams<{ slug: string; sectionId: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const section = lesson?.sections.find((s) => s.id === sectionId);
  if (!lesson) return <NotFound what="lesson" />;
  if (!section) return <NotFound what="section" />;
  return <Section key={`${lesson.slug}/${section.id}`} lesson={lesson} section={section} />;
}

/** One section, full screen. The lesson file supplies the moves; <Dig> runs them. */
function Section({ lesson, section }: { lesson: LessonManifest; section: LessonSection }) {
  const visitSection = useProgressStore((s) => s.visitSection);
  useWakeR(!!lesson.coding);

  useEffect(() => {
    visitSection(lesson.slug, section.id);
    document.title = `${section.title} · Pip's Bio Garden`;
    return () => {
      document.title = "Pip's Bio Garden";
    };
  }, [lesson.slug, section.id, section.title, visitSection]);

  const SectionContent = useMemo(() => loadSectionComponent(lesson.slug, section.file), [lesson.slug, section.file]);
  const here = useMemo(() => ({ lesson, section }), [lesson, section]);

  return (
    <SectionContext.Provider value={here}>
      <MDXProvider components={mdxComponents}>
        <SectionErrorBoundary>
          <Suspense fallback={<p className="loading">Digging…</p>}>
            <SectionContent />
          </Suspense>
        </SectionErrorBoundary>
      </MDXProvider>
    </SectionContext.Provider>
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
          <Link to="/">Back to the garden</Link>
        </div>
      );
    }
    return this.props.children;
  }
}
