import { useMemo, useState } from "react";
import { hierarchy, tree as d3tree } from "d3-hierarchy";
import type { TreeNode } from "@/algorithms/tree";
import { AnimalFace } from "./AnimalFace";

/** A tree node whose children may be a pair (a real tree) or many (a forest / NJ's star). */
export interface TreeLike {
  id: string;
  members: string[];
  height: number;
  children?: TreeLike[];
  branchLengths?: number[];
}

interface TreeCanvasProps {
  root: TreeLike | TreeNode;
  /** down: animals on the grass, ancestors below, as deep as their height. */
  layout?: "rectangular" | "radial" | "down";
  width?: number;
  height?: number;
  /** clade key (sorted members joined by ",") -> support fraction */
  supportLabels?: Record<string, number>;
  /** clade key -> text shown on that join (e.g. its height) */
  nodeLabels?: Record<string, string>;
  /** Rectangular: place nodes by merge height (ultrametric, UPGMA) instead of by depth. */
  scaled?: boolean;
  /** Fix the scale across steps, so a growing tree doesn't jump around. */
  maxHeight?: number;
  /** Fix the row of each leaf across steps. */
  leafOrder?: string[];
  /** Let the student click internal nodes to swap their children. */
  rotatable?: boolean;
  /** Clade keys drawn in the "just merged" accent. */
  freshClade?: string | null;
  label?: string;
}

interface Placed {
  node: TreeLike;
  key: string;
  x: number;
  y: number;
  angle?: number;
  /** Leaf whose real branch length is zero: drawn as a dotted stub so its label has room. */
  stub?: boolean;
  parent: Placed | null;
}

export const cladeKeyOf = (members: string[]) => [...members].sort().join(",");

/** Join the current clusters under a virtual root, so a half-built tree can be drawn. */
export function forest(nodes: TreeLike[]): TreeLike {
  if (nodes.length === 1) return nodes[0];
  return { id: "__forest", members: nodes.flatMap((n) => n.members), height: 0, children: nodes };
}

/** Leaves in drawing order. */
export function leavesOf(node: TreeLike): string[] {
  return node.children ? node.children.flatMap(leavesOf) : [node.id];
}

function describe(node: TreeLike): string {
  if (!node.children) return node.id;
  const inner = node.children.map(describe).join(", ");
  return node.id === "__forest" ? inner : `(${inner})`;
}

function depthToLeaf(node: TreeLike): number {
  return node.children ? 1 + Math.max(...node.children.map(depthToLeaf)) : 0;
}

function withFlips(node: TreeLike, flipped: Set<string>): TreeLike {
  if (!node.children) return node;
  const kids = node.children.map((c) => withFlips(c, flipped));
  const lengths = node.branchLengths;
  if (!flipped.has(cladeKeyOf(node.members))) return { ...node, children: kids };
  return { ...node, children: kids.reverse(), branchLengths: lengths ? [...lengths].reverse() : undefined };
}

const PAD = { top: 22, right: 112, bottom: 22, left: 26 };

function layoutRectangular(
  root: TreeLike,
  width: number,
  height: number,
  opts: { scaled: boolean; maxHeight?: number; leafOrder?: string[] }
): Placed[] {
  const leaves = opts.leafOrder ?? leavesOf(root);
  const rows = new Map(leaves.map((l, i) => [l, i]));
  const rowH = (height - PAD.top - PAD.bottom) / Math.max(1, leaves.length - 1);
  const maxDepth = Math.max(1, depthToLeaf(root));
  const findMax = (n: TreeLike): number => Math.max(n.height, ...(n.children?.map(findMax) ?? [0]));
  const maxH = opts.maxHeight ?? findMax(root);
  const plotW = width - PAD.left - PAD.right;
  const xOf = (n: TreeLike) =>
    opts.scaled && maxH > 0
      ? PAD.left + plotW * (1 - n.height / maxH)
      : PAD.left + plotW * (1 - depthToLeaf(n) / maxDepth);

  const out: Placed[] = [];
  const visit = (node: TreeLike, parent: Placed | null): Placed => {
    const placed: Placed = { node, key: cladeKeyOf(node.members), x: xOf(node), y: 0, parent };
    if (node.id !== "__forest") out.push(placed);
    if (!node.children) {
      placed.y = PAD.top + (rows.get(node.id) ?? 0) * rowH;
    } else {
      const kids = node.children.map((c) => visit(c, node.id === "__forest" ? null : placed));
      placed.y = kids.reduce((s, k) => s + k.y, 0) / kids.length;
    }
    return placed;
  };
  visit(root, null);
  return out;
}

const SKY = 82;
const SOIL_END = 30;

/** Same tree, dug instead of drawn sideways: leaves on the surface, the root deepest. */
function layoutDown(root: TreeLike, width: number, height: number, opts: { maxHeight?: number; leafOrder?: string[] }): Placed[] {
  const leaves = opts.leafOrder ?? leavesOf(root);
  const col = width / leaves.length;
  const maxH = opts.maxHeight ?? root.height;
  const out: Placed[] = [];
  const visit = (node: TreeLike, parent: Placed | null): Placed => {
    const isForest = node.id === "__forest";
    const placed: Placed = { node, key: cladeKeyOf(node.members), x: 0, y: SKY + 8 + ((height - SKY - 8 - SOIL_END) * node.height) / (maxH || 1), parent };
    if (!isForest) out.push(placed);
    if (!node.children) {
      placed.x = col * (leaves.indexOf(node.id) + 0.5);
      placed.y = SKY;
    } else {
      const kids = node.children.map((c) => visit(c, isForest ? null : placed));
      placed.x = kids.reduce((s, k) => s + k.x, 0) / kids.length;
    }
    return placed;
  };
  visit(root, null);
  return out;
}

function hasAllLengths(node: TreeLike): boolean {
  if (!node.children) return true;
  if (!node.branchLengths || node.branchLengths.length !== node.children.length) return false;
  return node.children.every(hasAllLengths);
}

/** Equal-angle layout when branch lengths are known; otherwise evenly spaced radial. */
function layoutRadial(root: TreeLike, width: number, height: number): Placed[] {
  const out: Placed[] = [];
  const cx = width / 2;
  const cy = height / 2;

  if (hasAllLengths(root) && root.children) {
    const visit = (
      node: TreeLike,
      parent: Placed | null,
      a0: number,
      a1: number,
      len: number
    ) => {
      const angle = (a0 + a1) / 2;
      const placed: Placed = {
        node,
        key: cladeKeyOf(node.members),
        x: parent ? parent.x + len * Math.cos(angle) : 0,
        y: parent ? parent.y + len * Math.sin(angle) : 0,
        angle,
        parent,
      };
      out.push(placed);
      let a = a0;
      node.children?.forEach((c, i) => {
        const span = ((a1 - a0) * leavesOf(c).length) / leavesOf(node).length;
        visit(c, placed, a, a + span, Math.max(0, node.branchLengths![i]));
        a += span;
      });
    };
    visit(root, null, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2, 0);
    const xs = out.map((p) => p.x);
    const ys = out.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const k = Math.min((width - Math.min(250, width * 0.45)) / Math.max(1e-6, maxX - minX), (height - 110) / Math.max(1e-6, maxY - minY));
    const isZero = (p: Placed) =>
      !!p.parent && !p.node.children && Math.hypot(p.x - p.parent.x, p.y - p.parent.y) * k < 1;
    const zero = new Set(out.filter(isZero));
    for (const p of out) {
      p.x = cx + (p.x - (minX + maxX) / 2) * k;
      p.y = cy + (p.y - (minY + maxY) / 2) * k;
    }
    for (const p of zero) {
      p.stub = true;
      p.x += 40 * Math.cos(p.angle!);
      p.y += 40 * Math.sin(p.angle!);
    }
    return out;
  }

  const h = hierarchy<TreeLike>(root, (d) => d.children);
  const laid = d3tree<TreeLike>().size([2 * Math.PI, 1])(h);
  // An ellipse, so the star uses the width and labels keep clear of each other.
  const [rx, ry] = [width / 2 - 96, height / 2 - 26];
  const map = new Map<unknown, Placed>();
  laid.each((n) => {
    const angle = n.x - Math.PI / 2;
    const placed: Placed = {
      node: n.data,
      key: cladeKeyOf(n.data.members),
      x: cx + rx * n.y * Math.cos(angle),
      y: cy + ry * n.y * Math.sin(angle),
      angle,
      parent: n.parent ? map.get(n.parent)! : null,
    };
    map.set(n, placed);
    out.push(placed);
  });
  return out;
}

/**
 * Tree drawing with React SVG and d3 layout math. Elements are keyed by clade, so
 * nodes glide to their new place between steps instead of jumping.
 */
export function TreeCanvas({
  root,
  layout = "rectangular",
  width = layout === "down" ? 380 : 480,
  height = 300,
  supportLabels,
  nodeLabels,
  scaled = false,
  maxHeight,
  leafOrder,
  rotatable = false,
  freshClade,
  label = "Phylogenetic tree",
}: TreeCanvasProps) {
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const [lastFlip, setLastFlip] = useState<string | null>(null);

  const shown = useMemo(() => withFlips(root as TreeLike, flipped), [root, flipped]);
  const placed = useMemo(
    () =>
      layout === "radial"
        ? layoutRadial(shown, width, height)
        : layout === "down"
          ? layoutDown(shown, width, height, { maxHeight, leafOrder })
          : layoutRectangular(shown, width, height, { scaled, maxHeight, leafOrder }),
    [shown, layout, width, height, scaled, maxHeight, leafOrder]
  );

  const flip = (p: Placed) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(p.key)) next.delete(p.key);
      else next.add(p.key);
      return next;
    });
    setLastFlip(p.node.members.join(" and "));
  };

  const hasStubs = placed.some((p) => p.stub);
  // An NJ tree has no root: the last join is just a point along one edge, so don't mark it.
  const isFakeRoot = (p: Placed) => layout === "radial" && !p.parent && p.node.children?.length === 2;

  const down = layout === "down";
  const faceSize = Math.min(48, width / leavesOf(shown).length - 8);

  const isFresh = (p: Placed) => !!freshClade && p.key === freshClade;

  return (
    <figure className="tree">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`tree-svg tree-svg--${layout}`}
        style={{ maxWidth: width * 1.35 }}
        role={rotatable ? "group" : "img"}
        aria-label={`${label}: ${describe(shown)}`}
      >
        {down && (
          <g aria-hidden="true">
            <rect width={width} height={SKY} className="tree-sky" />
            <rect y={SKY} width={width} height={height - SKY} className="tree-rock" />
            <rect y={SKY - 2} width={width} height={9} className="tree-grass" />
          </g>
        )}
        <g className="tree-links">
          {placed
            .filter((p) => p.parent)
            .map((p) => {
              const s = p.parent!;
              const d =
                layout === "radial"
                  ? `M${s.x},${s.y}L${p.x},${p.y}`
                  : down
                    ? `M${s.x},${s.y}L${p.x},${s.y}L${p.x},${p.y}`
                    : `M${s.x},${s.y}L${s.x},${p.y}L${p.x},${p.y}`;
              return (
                <path
                  key={p.key}
                  className={`tree-link${isFresh(s) ? " is-fresh" : ""}${p.stub ? " is-stub" : ""}`}
                  style={{ d: `path("${d}")` } as React.CSSProperties}
                  d={d}
                />
              );
            })}
        </g>
        {placed.map((p) => {
          const isLeaf = !p.node.children;
          const support = isLeaf ? undefined : supportLabels?.[p.key];
          const badge = support !== undefined ? `${Math.round(support * 100)}%` : isLeaf ? undefined : nodeLabels?.[p.key];
          const cls = `tree-node${isLeaf ? " is-leaf" : ""}${isFresh(p) ? " is-fresh" : ""}${
            support !== undefined && support < 0.7 ? " is-weak" : ""
          }`;
          const outward = layout === "radial" && Math.cos(p.angle ?? 0) < -0.05;
          const canRotate = rotatable && !isLeaf;
          return (
            <g key={p.key} className={cls} style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
              {isLeaf && down ? (
                <>
                  <g transform={`translate(${-faceSize / 2} ${-28 - faceSize})`}>
                    <AnimalFace name={p.node.id} size={faceSize} />
                  </g>
                  <text y={-11} textAnchor="middle" className="tree-leaf">
                    {p.node.id}
                  </text>
                </>
              ) : isLeaf ? (
                <>
                  <circle r={4} className="tree-dot" />
                  <text x={outward ? -10 : 10} y={5} textAnchor={outward ? "end" : "start"} className="tree-leaf">
                    {p.node.id}
                  </text>
                </>
              ) : canRotate ? (
                <g
                  className="tree-rotate"
                  role="button"
                  tabIndex={0}
                  aria-label={`Rotate the node above ${p.node.members.join(", ")}`}
                  onClick={() => flip(p)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      flip(p);
                    }
                  }}
                >
                  <circle r={24} className="tree-hit" />
                  <circle r={11} className="tree-dot tree-dot--knob" />
                </g>
              ) : (
                !isFakeRoot(p) && <circle r={4.5} className="tree-dot" />
              )}
              {badge !== undefined && (
                <g className="tree-support">
                  <rect x={-24} y={-13} width={48} height={25} rx={8} />
                  <text y={5} textAnchor="middle">
                    {badge}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      {hasStubs && (
        <figcaption className="tree-caption">
          Dotted branches have length zero: no change since the ancestor they hang from.
        </figcaption>
      )}
      {rotatable && (
        <figcaption className="tree-caption" aria-live="polite">
          {lastFlip
            ? `You spun the joint of ${lastFlip}. Same relatives, different picture.`
            : "Tap a round joint to spin its branches."}
        </figcaption>
      )}
    </figure>
  );
}
