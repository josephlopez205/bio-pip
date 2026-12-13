import { useEffect, useState } from "react";
import { useSettingsStore } from "@/engine/settingsStore";

const SHAPES = ["leaf", "bone", "band"] as const;
const COLORS = ["var(--bow)", "var(--dye-blue)", "var(--dye-pink)", "var(--dye-orange)", "var(--dye-teal-bright)"];

interface Piece {
  id: number;
  shape: (typeof SHAPES)[number];
  color: string;
  dx: number;
  dy: number;
  rot: number;
  delay: number;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** A short burst of tiny leaves, bones and stained bands from Pip's corner. Off under reduced motion. */
export function Confetti({ burst }: { burst: number }) {
  const reduce = useSettingsStore((s) => s.reduceMotion);
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    if (burst === 0 || reduce || prefersReducedMotion()) return;
    const next: Piece[] = Array.from({ length: 22 }, (_, i) => ({
      id: burst * 100 + i,
      shape: SHAPES[i % SHAPES.length],
      color: COLORS[i % COLORS.length],
      dx: -40 - Math.random() * 260,
      dy: -60 - Math.random() * 260,
      rot: Math.random() * 540 - 270,
      delay: Math.random() * 120,
    }));
    setPieces(next);
    const t = setTimeout(() => setPieces([]), 1600);
    return () => clearTimeout(t);
  }, [burst, reduce]);

  if (pieces.length === 0) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className={`confetti-piece confetti-piece--${p.shape}`}
          style={
            {
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
              "--rot": `${p.rot}deg`,
              animationDelay: `${p.delay}ms`,
              color: p.color,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
