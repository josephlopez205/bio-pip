import { lazy, Suspense, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { usePipStore } from "@/engine/pipStore";
import { useLessonStore } from "@/engine/lessonStore";
import { isSectionDone, useProgressStore } from "@/engine/progressStore";
import { IconArrowRight } from "@/lib/icons";
import { getLesson, sandboxGate } from "./lessons";
import { NotFound } from "./NotFound";

/** Each lesson with a section that unlocks "sandbox" supplies its own. */
const sandboxes: Record<string, ReturnType<typeof lazy>> = {
  "phylogenetic-trees": lazy(() =>
    import("../../lessons/phylogenetic-trees/widgets/Sandbox").then((m) => ({ default: m.Sandbox }))
  ),
};

export function SandboxPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const gate = lesson ? sandboxGate(lesson) : undefined;
  const open = useProgressStore((s) =>
    lesson && gate ? isSectionDone(s.completedSections, lesson.slug, gate.id) : false
  );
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

  if (!lesson || !gate || !Sandbox) return <NotFound what="sandbox" />;

  return (
    <div className="sandbox-page">
      <h1>Sandbox</h1>
      {open ? (
        <>
          <p className="glossary-lede">No right answers here. Edit the DNA and see how the tree responds.</p>
          <Suspense fallback={<p className="loading">Pouring the gel…</p>}>
            <Sandbox />
          </Suspense>
        </>
      ) : (
        <>
          <p className="glossary-lede">
            The sandbox opens once you finish <strong>{gate.title}</strong>, so you’ll know what you’re looking at.
          </p>
          <Link className="btn btn--primary" to={`/lessons/${lesson.slug}/${gate.id}`}>
            Go to {gate.short} <IconArrowRight />
          </Link>
        </>
      )}
    </div>
  );
}
