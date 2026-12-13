import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import { useSettingsStore } from "@/engine/settingsStore";
import { usePipStore } from "@/engine/pipStore";
import { SiteFooter } from "./SiteFooter";
import { getLesson, lessons } from "./lessons";
import { PipFigure } from "@/pip/PipFigure";
import { PipDock } from "@/pip/PipDock";
import { IconSettings } from "@/lib/icons";

/** The frame every page sits in: top bar, settings, routed page, Pip at the bench corner. */
export function AppShell() {
  const { pathname, hash } = useLocation();
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const bow = lesson?.bowColor;
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    if (bow) document.documentElement.style.setProperty("--bow", bow);
    else document.documentElement.style.removeProperty("--bow");
  }, [bow]);

  // New page: scroll to the top (or to the part the link names) and clear the last bubble.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    usePipStore.getState().dismiss();
  }, [pathname, hash]);

  const isHome = pathname === "/";
  const lessonPath = `/lessons/${lessons[0].slug}`;
  const sandboxPath = `${lessonPath}/sandbox`;
  // The sandbox lives under the lesson's address but has its own tab, so only one of the two lights up.
  const inLesson = pathname.startsWith(lessonPath) && pathname !== sandboxPath;

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label="Pip's Bio Garden, home">
          <PipFigure size={44} bow={bow ?? "var(--bow)"} />
          <span className="wordmark-text">
            Pip’s <span>Bio Garden</span>
          </span>
        </Link>
        <nav className="topnav" aria-label="Main">
          <Link
            to={lessonPath}
            className={`topnav-link${inLesson ? " active" : ""}`}
            aria-current={inLesson ? "page" : undefined}
          >
            Lesson
          </Link>
          <NavLink to={sandboxPath} className="topnav-link">
            Sandbox
          </NavLink>
          <NavLink to="/glossary" className="topnav-link">
            Glossary
          </NavLink>
          <SettingsMenu />
        </nav>
      </header>

      <main id="main" className={isHome ? "page page--home" : "page"}>
        <Outlet />
      </main>
      <SiteFooter />

      {!isHome && <PipDock bow={bow} />}
    </div>
  );
}

function SettingsMenu() {
  const { reduceMotion, setReduceMotion, pipEnabled, setPipEnabled } = useSettingsStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="settings" ref={ref}>
      <button
        type="button"
        className="btn btn--quiet btn--icon"
        aria-expanded={open}
        aria-controls="settings-panel"
        aria-label="Settings"
        onClick={() => setOpen((o) => !o)}
      >
        <IconSettings />
      </button>
      {open && (
        <div id="settings-panel" className="settings-panel" role="group" aria-label="Settings">
          <label className="toggle">
            <input type="checkbox" checked={pipEnabled} onChange={(e) => setPipEnabled(e.target.checked)} />
            <span className="toggle-track" aria-hidden="true" />
            <span>Show Pip</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={reduceMotion} onChange={(e) => setReduceMotion(e.target.checked)} />
            <span className="toggle-track" aria-hidden="true" />
            <span>Calm motion</span>
          </label>
          <p className="settings-note">Progress is saved in this browser only.</p>
        </div>
      )}
    </div>
  );
}
