import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useMatch } from "react-router-dom";
import { burrowPath } from "@/engine/lesson";
import { useProgressStore } from "@/engine/progressStore";
import { useSettingsStore } from "@/engine/settingsStore";
import { usePipStore } from "@/engine/pipStore";
import { SiteFooter } from "./SiteFooter";
import { getLesson, lessons } from "./lessons";
import { PipFigure } from "@/pip/PipFigure";
import { PipDock } from "@/pip/PipDock";
import { IconBook, IconBurrow, IconFlask, IconGarden, IconPaw, IconSettings } from "@/lib/icons";

const sandboxPath = `/lessons/${lessons[0].slug}/sandbox`;

/** The burrow tab follows the lesson the student was last in. */
const tabsFor = (slug: string): Array<{ to: string; name: string; icon: ReactNode }> => [
  { to: "/", name: "Garden", icon: <IconGarden size={24} /> },
  { to: burrowPath(slug), name: "Burrow", icon: <IconBurrow size={24} /> },
  { to: "/finds", name: "Finds", icon: <IconPaw size={24} /> },
  { to: sandboxPath, name: "Sandbox", icon: <IconFlask size={24} /> },
  { to: "/glossary", name: "Glossary", icon: <IconBook size={24} /> },
];

/** The frame around every page. A section in progress gets the whole screen to itself. */
export function AppShell() {
  const { pathname, hash } = useLocation();
  const lastLesson = useProgressStore((s) => s.lastLesson);
  const inSandbox = !!useMatch("/lessons/:slug/sandbox");
  const inBurrow = !!useMatch("/lessons/:slug/burrow");
  const inSection = !!useMatch("/lessons/:slug/:sectionId") && !inSandbox && !inBurrow;
  const atHome = pathname === "/";
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [reduceMotion]);

  // New page: scroll to the top (or to the part the link names) and clear the last bubble.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    usePipStore.getState().dismiss();
  }, [pathname, hash]);

  const skip = (
    <a href="#main" className="skip-link">
      Skip to content
    </a>
  );

  if (inSection)
    return (
      <>
        {skip}
        <Outlet />
      </>
    );

  return (
    <div className="shell">
      {skip}
      <header className={atHome ? "topbar topbar--home" : "topbar"}>
        <Link to="/" className="wordmark" aria-label="Pip's Bio Garden, home">
          <PipFigure size={46} />
          <span>Pip’s Bio Garden</span>
        </Link>
        <nav className="tabs" aria-label="Main">
          {tabsFor(getLesson(lastLesson ?? "")?.slug ?? lessons[0].slug).map((t) => (
            <NavLink key={t.to} to={t.to} end>
              {t.icon}
              <span>{t.name}</span>
            </NavLink>
          ))}
        </nav>
        <SettingsMenu />
      </header>

      <main id="main" className={atHome || inBurrow ? "page page--wide" : "page"}>
        <Outlet />
      </main>
      <SiteFooter />

      {pathname === sandboxPath && <PipDock />}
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
        className="icon-btn"
        aria-expanded={open}
        aria-controls="settings-panel"
        aria-label="Settings"
        onClick={() => setOpen((o) => !o)}
      >
        <IconSettings size={26} />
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
