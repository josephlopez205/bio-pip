import type { CSSProperties } from "react";
import { useMedia } from "@/lib/useMedia";
import { AnimalFace } from "./AnimalFace";
import { cladeKeyOf, type TreeLike } from "./TreeCanvas";

/** Two groups being joined: both sides are dug to `depth`, and meet once the depth is right. */
export interface Digging {
  a: string[];
  b: string[];
  depth: number;
}

interface TunnelStageProps {
  /** The groups so far, each a finished piece of tree. */
  groups: TreeLike[];
  /** Left-to-right order of the animals, fixed so tunnels never cross. */
  order: string[];
  maxDepth: number;
  /** Turns a tree height into the number shown to students. */
  scale: number;
  format: (height: number) => string;
  digging?: Digging | null;
  /** Animals in the pair being chosen. */
  picked?: string[];
  /** The join that was just made. */
  fresh?: string | null;
}

const W = 400;
const TOP = 6;
const BOTTOM = 26;

/**
 * The tree as a dig: animals stand on the grass and every join is a tunnel
 * junction, as deep as its height. Depth is time, so the root is at the bottom.
 */
export function TunnelStage({ groups, order, maxDepth, scale, format, digging, picked, fresh }: TunnelStageProps) {
  // Shallower on phones, so the board fits on the same screen.
  const H = useMedia("(max-width: 899px)") ? 172 : 214;
  const shown = maxDepth * scale;
  const col = W / order.length;
  const xOfLeaf = (name: string) => col * (order.indexOf(name) + 0.5);
  const y = (height: number) => TOP + (H - TOP - BOTTOM) * Math.min(height / maxDepth, 1.08);

  const joins: Array<{ key: string; d: string; x: number; y: number; height: number }> = [];
  /** Returns where the group's lowest point is. */
  const visit = (n: TreeLike): { x: number; y: number } => {
    if (!n.children) return { x: xOfLeaf(n.id), y: 0 };
    const kids = n.children.map(visit);
    const at = y(n.height);
    const xs = kids.map((k) => k.x);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2;
    joins.push({
      key: cladeKeyOf(n.members),
      d: `M${kids[0].x} ${kids[0].y}V${at}H${kids[1].x}V${kids[1].y}`,
      x,
      y: at,
      height: n.height,
    });
    return { x, y: at };
  };
  const ends = new Map(groups.map((g) => [cladeKeyOf(g.members), visit(g)]));

  const step = shown > 8 ? Math.ceil(shown / 4) : 1;
  const ticks = Array.from({ length: Math.floor(shown / step) }, (_, i) => (i + 1) * step);

  const describe = joins.length
    ? joins.map((j) => `${j.key.split(",").join(", ")} meet at depth ${format(j.height)}`).join("; ")
    : "no tunnels yet";

  return (
    <figure className="tunnels" style={{ "--cols": order.length } as CSSProperties}>
      <ul className="tunnels-animals" aria-label="Animals">
        {order.map((name) => (
          <li key={name} className={picked?.includes(name) ? "is-picked" : undefined}>
            <AnimalFace name={name} size={48} />
            <span>{name}</span>
          </li>
        ))}
      </ul>
      <svg className="tunnels-soil" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Tunnels: ${describe}.`}>
        {ticks.map((t) => (
          <g key={t} className="tunnels-tick">
            <path d={`M26 ${y(t / scale)}H${W}`} />
            <text x={8} y={y(t / scale) + 5}>
              {t}
            </text>
          </g>
        ))}
        {order.map((name) => (
          <path key={name} className="tunnel" d={`M${xOfLeaf(name)} 0v${TOP}`} />
        ))}
        {joins.map((j) => (
          <path key={j.key} className={`tunnel${j.key === fresh ? " is-fresh" : ""}`} d={j.d} />
        ))}
        {digging &&
          [digging.a, digging.b].map((members) => {
            const from = ends.get(cladeKeyOf(members));
            if (!from) return null;
            // Drawn at full length and revealed by its dash, so digging deeper slides instead of jumping.
            const length = Math.max(0, y(digging.depth) - from.y);
            return (
              <path
                key={cladeKeyOf(members)}
                className="tunnel is-digging"
                d={`M${from.x} ${from.y}V${H}`}
                style={{ strokeDasharray: `${length} ${H * 2}` }}
              />
            );
          })}
        {joins.map((j) => (
          <text key={j.key} className={`tunnels-depth${j.key === fresh ? " is-fresh" : ""}`} x={j.x + 13} y={j.y + 24}>
            {format(j.height)}
          </text>
        ))}
      </svg>
    </figure>
  );
}
