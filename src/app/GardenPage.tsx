import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { PipExpression } from "@/engine/pipStore";
import { useSettingsStore } from "@/engine/settingsStore";
import { PipFigure } from "@/pip/PipFigure";
import { IconClock, IconPipette } from "@/lib/icons";
import { lessons } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";
import { GelSlab } from "./GelSlab";
import { LivingTree, useCalm } from "./LivingTree";

/** Moods that pass; Pip settles back to idle by itself. */
const MOOD_MS = 3200;

/** Home. First the method itself, live and playable; then the visitor's own gel, one lane per lesson. */
export function GardenPage() {
  const lesson = lessons[0];
  const p = useLessonProgress(lesson);
  const sectionNumber = lesson.sections.findIndex((s) => s.id === p.resume.id) + 1;
  const pipEnabled = useSettingsStore((s) => s.pipEnabled);
  const calm = useCalm();
  const [news, setNews] = useState({ line: "Click a letter. I dare you.", mood: "idle" as PipExpression });
  const pipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (news.mood === "idle" || news.mood === "sniffing") return;
    const t = window.setTimeout(() => setNews((n) => ({ ...n, mood: "idle" })), MOOD_MS);
    return () => window.clearTimeout(t);
  }, [news]);

  // Pip's eyes follow the pointer.
  useEffect(() => {
    if (calm || !pipEnabled) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = pipRef.current;
        if (!el) return;
        const box = el.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height / 2);
        const far = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, far / 160);
        el.style.setProperty("--look-x", `${((dx / far) * 3.2 * reach).toFixed(2)}px`);
        el.style.setProperty("--look-y", `${((dy / far) * 2.6 * reach).toFixed(2)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      pipRef.current?.style.removeProperty("--look-x");
      pipRef.current?.style.removeProperty("--look-y");
    };
  }, [calm, pipEnabled]);

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero-head">
          <div className="hero-words">
            <h1 id="hero-h">Thirty letters of DNA can draw a family tree.</h1>
            <p className="hero-lede">
              Change one and the tree redraws itself. By the end of lesson 1, you’ll be able to do that by hand.
            </p>
            <div className="hero-action">
              <Link className="btn btn--primary btn--big btn--drip" to={`/lessons/${lesson.slug}/${p.resume.id}`}>
                <span className="drip" aria-hidden="true">
                  <IconPipette size={24} />
                </span>
                {p.complete ? "Review lesson 1" : p.started ? `Continue: ${p.resume.short}` : "Load lesson 1"}
              </Link>
              <p className="hero-meta">
                {p.complete
                  ? `All ${p.total} bands stained. Nice run!`
                  : p.started
                    ? `Section ${sectionNumber} of ${p.total}, ${p.doneCount} done`
                    : `${p.total} short sections, no coding needed`}
                <span>
                  <IconClock size={16} /> about {lesson.minutes} min
                </span>
              </p>
            </div>
          </div>
          <div className={`hero-pip${pipEnabled ? "" : " hero-pip--off"}`}>
            <p className="hero-news" aria-live="polite">
              {news.line}
            </p>
            {pipEnabled && (
              <div className="hero-dog" ref={pipRef}>
                <PipFigure
                  variant="peek"
                  size={150}
                  expression={news.mood}
                  title="Pip, a small white Maltese, leaning over the gel"
                />
              </div>
            )}
          </div>
        </div>
        <LivingTree calm={calm} onNews={(line, mood) => setNews({ line, mood })} />
      </section>

      <section className="garden" id="gel" aria-labelledby="gel-h">
        <div>
          <h2 id="gel-h">Every lesson is a lane on your gel</h2>
          <p className="garden-lede">
            Finish a section and its band runs into place. The first lane is loaded. The rest are on the bench.
          </p>
        </div>
        <GelSlab />
      </section>
    </div>
  );
}
