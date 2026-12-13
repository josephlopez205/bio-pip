import { lazy, Suspense, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { usePipStore } from "@/engine/pipStore";
import { useLessonStore } from "@/engine/lessonStore";
import { getLesson } from "./lessons";
import { NotFound } from "./NotFound";

/** Each lesson with `sandbox: true` in its manifest supplies its own. Open to everyone, from the start. */
const sandboxes: Record<string, ReturnType<typeof lazy>> = {
  "phylogenetic-trees": lazy(() =>
    import("../../lessons/phylogenetic-trees/widgets/Sandbox").then((m) => ({ default: m.Sandbox }))
  ),
};

export function SandboxPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const Sandbox = slug ? sandboxes[slug] : undefined;

  useEffect(() => {
    // Not a section: clear it so sandbox play can't complete a checkpoint or log hints against one.
    useLessonStore.setState({ currentSectionId: null });
    const pip = usePipStore.getState();
    pip.setSectionLine("Change one letter at a time and watch whether the tree changes. That's real science!");
    pip.setExpression("sniffing");
    return () => {
      usePipStore.getState().setSectionLine(null);
      usePipStore.getState().setExpression("idle");
    };
  }, []);

  if (!lesson?.sandbox || !Sandbox) return <NotFound what="sandbox" />;

  return (
    <div className="sandbox-page">
      <h1>Sandbox</h1>
      <p className="glossary-lede">
        No right answers here. Edit the DNA and see how the tree responds. New to this?{" "}
        <Link to={`/lessons/${lesson.slug}`}>Start with the lesson</Link>.
      </p>
      <Suspense fallback={<p className="loading">Pouring the gel…</p>}>
        <Sandbox />
      </Suspense>
    </div>
  );
}
