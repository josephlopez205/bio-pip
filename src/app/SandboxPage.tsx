import { lazy, Suspense, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { usePipStore } from "@/engine/pipStore";
import { burrowPath } from "@/engine/lesson";
import { getLesson } from "./lessons";
import { NotFound } from "./NotFound";

/** Each lesson with `sandbox: true` in its manifest supplies its own. Open to everyone, from the start. */
const sandboxes: Record<string, { title: string; lede: string; Sandbox: ReturnType<typeof lazy> }> = {
  "phylogenetic-trees": {
    title: "Sandbox",
    lede: "No right answers here. Edit the DNA and see how the tree responds.",
    Sandbox: lazy(() => import("../../lessons/phylogenetic-trees/widgets/Sandbox").then((m) => ({ default: m.Sandbox }))),
  },
  "r-first-words": {
    title: "Practice yard",
    lede: "New questions every time, as many as you like. Hints are free here, and nothing is scored.",
    Sandbox: lazy(() => import("../../lessons/r-first-words/widgets/PracticeYard").then((m) => ({ default: m.PracticeYard }))),
  },
};

export function SandboxPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const page = slug ? sandboxes[slug] : undefined;

  useEffect(() => {
    const pip = usePipStore.getState();
    pip.setSectionLine("Change one letter at a time and watch whether the tree changes. That's real science!");
    pip.setExpression("sniffing");
    return () => {
      usePipStore.getState().setSectionLine(null);
      usePipStore.getState().setExpression("idle");
    };
  }, []);

  if (!lesson?.sandbox || !page) return <NotFound what="sandbox" />;
  const { title, lede, Sandbox } = page;

  return (
    <div className="sandbox-page">
      <h1>{title}</h1>
      <p className="lede">
        {lede} New to this?{" "}
        <Link to={burrowPath(lesson.slug)}>Start with the lesson</Link>.
      </p>
      <Suspense fallback={<p className="loading">Fetching the shovel…</p>}>
        <Sandbox />
      </Suspense>
    </div>
  );
}
