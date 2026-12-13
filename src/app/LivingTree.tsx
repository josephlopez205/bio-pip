import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { TreeNode } from "@/algorithms/tree";
import { useSettingsStore } from "@/engine/settingsStore";
import type { PipExpression } from "@/engine/pipStore";
import { cladeKeyOf, leavesOf } from "@/widgets/TreeCanvas";
import { IconClock, IconPause, IconReset } from "@/lib/icons";
import { getDataset } from "./datasets";
import { closestTo, growTree, nextBase, randomMutation, shapeOf, variableSites, withLetter } from "./treeDemo";

const START = getDataset("primates-mtdna");
const SITES = [...START.sequences[START.taxa[0]]].map((_, i) => i);
const VARIABLE = variableSites(START);
const START_TREE = growTree(START, START.taxa);

/** One letter that, once changed, sends its row to a new neighbor. It glows until the visitor tries something. */
const INVITE = { taxon: "Gorilla", site: 14 };
const ROW = 54; // px; matches --row in home.css
const OPENING_KEY = "pip-bio-garden:opening-seen";
const BURST = 8;

const list = (m: string[]) => (m.length === 1 ? m[0] : `${m.slice(0, -1).join(", ")} and ${m[m.length - 1]}`);

/** Where a species ended up, in words: "now sits next to Chimp", or alone when its sister is everybody else. */
const placeOf = (tree: TreeNode, taxon: string) => {
  const near = [...closestTo(tree, taxon)].sort();
  return near.length === START.taxa.length - 1 ? "is out on a branch of its own" : `now sits next to ${list(near)}`;
};

/** "letters": tiles dropping in. "tree": shared letters fade, branches grow. "done": all the visitor's. */
type Phase = "letters" | "tree" | "done";

function openingPhase(calm: boolean): Phase {
  try {
    return calm || sessionStorage.getItem(OPENING_KEY) ? "done" : "letters";
  } catch {
    return calm ? "done" : "letters"; // storage blocked: just play it
  }
}

interface LivingTreeProps {
  calm: boolean;
  /** Pip's mood and line, worked out from what the tree just did. */
  onNews: (line: string, mood: PipExpression) => void;
}

/**
 * The front page's demo: five DNA sequences, each one a leaf of the family tree
 * that grows out of its right edge. Changing a letter reruns UPGMA, and rows
 * glide to sit by their new relatives. Rows keep their DOM order and only move
 * visually, so focus survives a reshuffle.
 */
export function LivingTree({ calm, onNews }: LivingTreeProps) {
  const [phase, setPhase] = useState<Phase>(() => openingPhase(calm));
  const [al, setAl] = useState(START);
  const [order, setOrder] = useState(START.taxa);
  const [touched, setTouched] = useState(false);
  const [bursting, setBursting] = useState(false);
  const [focusCell, setFocusCell] = useState(INVITE);
  const gridRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  // The burst runs across renders, so it reads the latest state from here.
  const live = useRef({ al: START, order: START.taxa, tree: START_TREE });

  const tree = useMemo(() => growTree(al, order), [al, order]);
  const differs = useMemo(() => new Set(variableSites(al)), [al]);
  const changedCount = START.taxa.reduce(
    (n, t) => n + SITES.filter((i) => al.sequences[t][i] !== START.sequences[t][i]).length,
    0
  );

  useEffect(() => {
    if (phase === "done") {
      try {
        sessionStorage.setItem(OPENING_KEY, "1");
      } catch {
        /* storage blocked: the opening just plays again next time */
      }
      return;
    }
    if (calm) return setPhase("done");
    const t = window.setTimeout(() => setPhase(phase === "letters" ? "tree" : "done"), phase === "letters" ? 1250 : 1900);
    return () => window.clearTimeout(t);
  }, [phase, calm]);

  const stopBurst = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setBursting(false);
  };
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  /** Puts new sequences on the gel and returns the tree before and after. */
  const apply = (next: typeof START, from = live.current.order) => {
    const before = live.current.tree;
    const after = growTree(next, from);
    live.current = { al: next, order: leavesOf(after), tree: after };
    setAl(next);
    setOrder(live.current.order);
    return { before, after, moved: shapeOf(before) !== shapeOf(after) };
  };

  const begin = () => {
    stopBurst();
    setPhase("done");
    setTouched(true);
  };

  const mutate = (taxon: string, site: number) => {
    begin();
    setFocusCell({ taxon, site });
    const to = nextBase(live.current.al.sequences[taxon][site]);
    const { after, moved } = apply(withLetter(live.current.al, taxon, site, to));
    if (moved) onNews(`The tree changed! ${taxon} ${placeOf(after, taxon)}.`, "happy");
    else onNews(`${taxon} has a new ${to}, but everyone kept their place. Try another letter.`, "thinking");
  };

  const passTime = () => {
    begin();
    // On narrow screens only the variable sites are drawn, so only those may change.
    const compact = !!gridRef.current && getComputedStyle(gridRef.current).getPropertyValue("--compact").trim() === "1";
    const sites = compact ? VARIABLE : SITES;
    const start = live.current.tree;
    const finish = () => {
      setBursting(false);
      const moved = shapeOf(start) !== shapeOf(live.current.tree);
      // Report someone who really did end up somewhere new.
      const mover = START.taxa.find((t) => placeOf(start, t) !== placeOf(live.current.tree, t));
      onNews(
        moved && mover
          ? `${BURST} random mutations later, ${mover} ${placeOf(live.current.tree, mover)}.`
          : `${BURST} random mutations, and the tree held its shape. Give it more time.`,
        moved ? "celebrate" : "thinking"
      );
    };
    const tick = () => apply(randomMutation(live.current.al, sites).alignment);
    if (calm) {
      for (let i = 0; i < BURST; i++) tick();
      return finish();
    }
    setBursting(true);
    onNews("Here come the mutations…", "sniffing");
    for (let i = 0; i < BURST; i++) timers.current.push(window.setTimeout(tick, i * 340));
    timers.current.push(window.setTimeout(finish, BURST * 340 + 200));
  };

  const startOver = () => {
    begin();
    apply(START, START.taxa);
    onNews("Good as new. Human and Chimp are side by side again.", "idle");
  };

  const onKeyDown = (e: KeyboardEvent, taxon: string, site: number) => {
    const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!move) return;
    e.preventDefault();
    const row = order[order.indexOf(taxon) + move[0]];
    if (!row) return;
    // Step over letters that are hidden on narrow screens.
    for (let s = site + move[1]; s >= 0 && s < SITES.length; s += move[1] || SITES.length) {
      const el = gridRef.current?.querySelector<HTMLElement>(`[data-cell="${row}-${s}"]`);
      if (el?.offsetParent) return el.focus();
    }
  };

  return (
    <div className={`slab living is-${phase}`} onPointerDown={() => phase !== "done" && setPhase("done")}>
      <div className="living-stage" ref={gridRef}>
        <div className="living-rows" role="group" aria-label="DNA letters. Use the arrow keys to move, Enter to change one.">
          {START.taxa.map((taxon, r) => (
            <div
              key={taxon}
              className="living-row"
              role="group"
              aria-label={taxon}
              style={{ transform: `translateY(${order.indexOf(taxon) * ROW}px)` }}
            >
              <span className="living-name">{taxon}</span>
              <span className="living-letters">
                {SITES.map((i) => {
                  const base = al.sequences[taxon][i];
                  const invited = !touched && phase === "done" && taxon === INVITE.taxon && i === INVITE.site;
                  return (
                    <button
                      type="button"
                      key={i}
                      data-cell={`${taxon}-${i}`}
                      tabIndex={focusCell.taxon === taxon && focusCell.site === i ? 0 : -1}
                      className={`living-base seq-base--${base.toLowerCase()}${differs.has(i) ? "" : " is-shared"}${
                        VARIABLE.includes(i) ? "" : " is-extra"
                      }${base !== START.sequences[taxon][i] ? " is-mutant" : ""}${invited ? " is-invited" : ""}`}
                      style={{ "--d": `${i * 20 + r * 70}ms` } as CSSProperties}
                      aria-label={`Letter ${i + 1}, ${base}`}
                      onClick={() => mutate(taxon, i)}
                      onFocus={() => setFocusCell({ taxon, site: i })}
                      onKeyDown={(e) => onKeyDown(e, taxon, i)}
                    >
                      <span key={base} className="living-letter">
                        {base}
                      </span>
                    </button>
                  );
                })}
              </span>
            </div>
          ))}
        </div>
        <Branches tree={tree} order={order} />
      </div>

      <div className="living-bar">
        <button type="button" className="btn btn--small" onClick={bursting ? stopBurst : passTime}>
          {bursting ? <IconPause size={18} /> : <IconClock size={18} />}
          {bursting ? "Stop the clock" : "Let time pass"}
        </button>
        <button type="button" className="btn btn--small btn--quiet" onClick={startOver} disabled={changedCount === 0}>
          <IconReset size={18} /> Start over
        </button>
        <p className="living-note">
          <span className="living-note-compact">Showing the 7 of 30 letters where they differ. </span>
          Simplified sequences, made for teaching.
        </p>
      </div>
    </div>
  );
}

/** The tree, leaves on the left against their rows and the root on the right. Redrawn at its real width, so joints stay round. */
function Branches({ tree, order }: { tree: TreeNode; order: string[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.getBoundingClientRect().width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The scale only stretches when the tree outgrows the original, so branches visibly lengthen.
  const top = Math.max(START_TREE.height, tree.height);
  const x = (n: TreeNode) => 8 + (n.height / top) * Math.max(0, width - 34);
  const y = (n: TreeNode): number =>
    n.children ? (y(n.children[0]) + y(n.children[1])) / 2 : (order.indexOf(n.id) + 0.5) * ROW;

  const joins: TreeNode[] = [];
  const visit = (n: TreeNode) => {
    n.children?.forEach(visit);
    if (n.children) joins.push(n);
  };
  visit(tree);
  joins.sort((a, b) => a.height - b.height);

  return (
    <svg ref={ref} className="living-tree" height={order.length * ROW} role="img" aria-label={`Family tree: ${describe(tree)}`}>
      {width > 0 && (
        <>
          {joins.flatMap((j, step) =>
            j.children!.map((c) => {
              const d = `M${x(c)},${y(c)}L${x(j)},${y(c)}L${x(j)},${y(j)}`;
              return (
                <path
                  key={cladeKeyOf(c.members)}
                  d={d}
                  pathLength={1}
                  className="living-branch"
                  style={{ d: `path("${d}")`, "--step": step } as CSSProperties}
                />
              );
            })
          )}
          <path
            d={`M${x(tree)},${y(tree)}L${width - 4},${y(tree)}`}
            pathLength={1}
            className="living-branch"
            style={{ d: `path("M${x(tree)},${y(tree)}L${width - 4},${y(tree)}")`, "--step": joins.length } as CSSProperties}
          />
          {joins.map((j, step) => (
            <g
              key={cladeKeyOf(j.members)}
              className="living-joint"
              style={{ transform: `translate(${x(j)}px, ${y(j)}px)`, "--step": step } as CSSProperties}
            >
              <circle r={6} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

function describe(n: TreeNode): string {
  return n.children ? `(${n.children.map(describe).join(" with ")})` : n.id;
}

/** True when motion should be kept to a minimum: the site's own setting, or the system's. */
export function useCalm(): boolean {
  const chosen = useSettingsStore((s) => s.reduceMotion);
  const [system, setSystem] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setSystem(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return chosen || system;
}
