import type { PipExpression } from "@/engine/pipStore";

/**
 * Pip, a small round Maltese, as a hand-authored SVG.
 *
 * Parts are named groups (ears, eyes, mouth, bow, tail, paws) so CSS in
 * pip.css can animate each expression without sprite sheets. The whole dog is
 * white fur on a faint ink outline; the eyes and button nose are the only
 * strong-contrast marks, so Pip still reads at 32px.
 */

interface PipFigureProps {
  expression?: PipExpression;
  /** "head" for the logo and inline notes, "peek" for Pip leaning over an edge (head + paws + tail). */
  variant?: "head" | "peek";
  size?: number;
  bow?: string;
  className?: string;
  title?: string;
}

/** Fluffy ellipse: points around the ellipse joined by outward-bulging curves. */
function fluff(cx: number, cy: number, rx: number, ry: number, n: number, amp: number, phase = 0): string {
  const pt = (t: number, k = 1) => [cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)];
  let d = "";
  for (let i = 0; i <= n; i++) {
    const t = phase + (i / n) * Math.PI * 2;
    const [x, y] = pt(t);
    if (i === 0) {
      d += `M${x.toFixed(2)} ${y.toFixed(2)}`;
      continue;
    }
    const tm = phase + ((i - 0.5) / n) * Math.PI * 2;
    const [qx, qy] = pt(tm, 1 + amp);
    d += ` Q${qx.toFixed(2)} ${qy.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d + "Z";
}

const HEAD = fluff(60, 66, 33, 30, 22, 0.075, 0.1);
const TOPKNOT = fluff(60, 37, 11, 9, 9, 0.16, -0.4);
const MUZZLE = fluff(60, 79, 15, 11, 12, 0.07);
const TAIL = fluff(101, 54, 13, 10, 10, 0.2, 0.5);
const CHEST = fluff(60, 106, 27, 19, 16, 0.09);
const PAW_L = fluff(43, 117, 11, 7, 9, 0.1);
const PAW_R = fluff(77, 117, 11, 7, 9, 0.1);

/** Long draped ear with a scalloped outer edge. Drawn for the left; mirrored for the right. */
const EAR =
  "M35 47 C24 48 17 58 16 70 C14.5 80 13 88 16 96 C17.5 101 21 103 24 101 C25 105 30 106 32 102 C35 104 39 101 39 96 C42 86 43 72 41 60 C40 53 38.5 48.5 35 47Z";

export function PipFigure({
  expression = "idle",
  variant = "head",
  size = 96,
  bow = "var(--bow)",
  className,
  title,
}: PipFigureProps) {
  const peek = variant === "peek";
  const viewBox = peek ? "0 0 124 128" : "4 18 112 100";
  const height = peek ? (size * 128) / 124 : (size * 100) / 112;
  return (
    <svg
      className={`pip ${className ?? ""}`}
      data-expression={expression}
      data-variant={variant}
      viewBox={viewBox}
      width={size}
      height={height}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <g className="pip-body">
        {peek && (
          <g className="pip-tail">
            <path d={TAIL} className="pip-fur" />
            <path d="M96 50 q6 -2 10 2 M98 57 q5 0 8 3" className="pip-tuft" />
          </g>
        )}

        {peek && <path d={CHEST} className="pip-fur" />}

        <g className="pip-head">
          <g className="pip-ear pip-ear--left">
            <path d={EAR} className="pip-fur pip-fur--ear" />
          </g>
          <g className="pip-ear pip-ear--right">
            <path d={EAR} className="pip-fur pip-fur--ear" transform="translate(120 0) scale(-1 1)" />
          </g>

          <path d={HEAD} className="pip-fur" />
          <path d="M40 50 q5 -6 11 -6 M69 44 q6 0 11 6" className="pip-tuft" />

          <g className="pip-topknot">
            <path d={TOPKNOT} className="pip-fur" />
            <g className="pip-bow" style={{ color: bow }}>
              <path d="M60 30 C54 22 45 23 46 30 C46.5 36 54 36 60 31Z" fill="currentColor" />
              <path d="M60 30 C66 22 75 23 74 30 C73.5 36 66 36 60 31Z" fill="currentColor" />
              <path d="M51 27.5 q4 1 6 3 M69 27.5 q-4 1 -6 3" className="pip-bow-fold" />
              <ellipse cx="60" cy="30.5" rx="3.6" ry="3.3" fill="currentColor" className="pip-bow-knot" />
            </g>
          </g>

          <circle cx="40" cy="78" r="5" className="pip-blush" />
          <circle cx="80" cy="78" r="5" className="pip-blush" />

          <path d={MUZZLE} className="pip-fur pip-fur--muzzle" />

          <g className="pip-eyes">
            <g className="pip-eyes-open">
              <g className="pip-eye">
                <ellipse cx="46.5" cy="65" rx="5.4" ry="6" className="pip-ink" />
                <circle cx="44.6" cy="62.6" r="1.9" fill="#fff" />
              </g>
              <g className="pip-eye">
                <ellipse cx="73.5" cy="65" rx="5.4" ry="6" className="pip-ink" />
                <circle cx="71.6" cy="62.6" r="1.9" fill="#fff" />
              </g>
            </g>
            <g className="pip-eyes-happy">
              <path d="M41.5 66 q5 -7 10 0 M68.5 66 q5 -7 10 0" className="pip-line" />
            </g>
            <g className="pip-eyes-closed">
              <path d="M41.5 65 q5 4 10 0 M68.5 65 q5 4 10 0" className="pip-line" />
            </g>
            <g className="pip-brows">
              <path d="M41 56 q5 -3.5 10 -1.5 M79 56 q-5 -3.5 -10 -1.5" className="pip-line pip-line--thin" />
            </g>
          </g>

          <path d="M54 75 Q60 72 66 75 Q65 81.5 60 82.5 Q55 81.5 54 75Z" className="pip-ink pip-nose" />
          <ellipse cx="57.6" cy="75.4" rx="1.8" ry="1" fill="#fff" opacity="0.7" />

          <g className="pip-mouth">
            <path d="M60 82.5 v2 M53.5 85 q3.2 3.2 6.5 0 q3.3 3.2 6.5 0" className="pip-line pip-line--thin pip-mouth-closed" />
            <g className="pip-mouth-open">
              <path d="M54 84.5 q6 2.5 12 0 q-0.5 8.5 -6 8.5 q-5.5 0 -6 -8.5Z" className="pip-ink" />
              <path d="M56.5 89.5 q3.5 -2 7 0 q-0.3 3.3 -3.5 3.3 q-3.2 0 -3.5 -3.3Z" fill="#e86a8e" />
            </g>
          </g>
        </g>

        {peek && (
          <g className="pip-paws">
            <path d={PAW_L} className="pip-fur" />
            <path d={PAW_R} className="pip-fur" />
            <path d="M39 119 v-3 M43 120 v-3.5 M47 119 v-3 M73 119 v-3 M77 120 v-3.5 M81 119 v-3" className="pip-line pip-line--thin pip-toes" />
          </g>
        )}
      </g>

      <g className="pip-fx" aria-hidden="true">
        <text x="92" y="30" className="pip-fx-think">?</text>
        <g className="pip-fx-zzz">
          <text x="88" y="38">z</text>
          <text x="97" y="27">z</text>
          <text x="106" y="17">z</text>
        </g>
        <g className="pip-fx-spark">
          <path d="M14 34 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z" />
          <path d="M100 26 l1.5 -4.5 l1.5 4.5 l4.5 1.5 l-4.5 1.5 l-1.5 4.5 l-1.5 -4.5 l-4.5 -1.5z" />
        </g>
      </g>
    </svg>
  );
}
