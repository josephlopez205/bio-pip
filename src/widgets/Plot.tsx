import { useMemo } from "react";
import { scaleLinear } from "d3-scale";
import { line as d3line } from "d3-shape";

interface Pt {
  x: number;
  y: number;
}

interface PlotProps {
  points: Pt[];
  width?: number;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  xLabel?: string;
  yLabel?: string;
  markedPoint?: Pt;
  /** Extra dashed comparison line, drawn quietly under the main curve. */
  reference?: { points: Pt[]; label?: string };
  label?: string;
}

const M = { top: 14, right: 18, bottom: 46, left: 54 };

/** Line plot: D3 for scales and paths, React for the SVG. */
export function Plot({
  points,
  width = 460,
  height = 320,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  markedPoint,
  reference,
  label = "Plot",
}: PlotProps) {
  const x = useMemo(
    () =>
      scaleLinear()
        .domain(xDomain ?? [Math.min(...points.map((p) => p.x)), Math.max(...points.map((p) => p.x))])
        .range([M.left, width - M.right]),
    [points, width, xDomain]
  );
  const y = useMemo(
    () =>
      scaleLinear()
        .domain(yDomain ?? [Math.min(...points.map((p) => p.y)), Math.max(...points.map((p) => p.y))])
        .range([height - M.bottom, M.top]),
    [points, height, yDomain]
  );
  const path = useMemo(() => {
    const gen = d3line<Pt>()
      .x((p) => x(p.x))
      .y((p) => y(p.y));
    return { main: gen(points) ?? "", ref: reference ? (gen(reference.points) ?? "") : "" };
  }, [points, reference, x, y]);

  const refEnd = reference?.points[reference.points.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="plot" style={{ maxWidth: width * 1.2 }} role="img" aria-label={label}>
      <g className="plot-grid">
        {y.ticks(5).map((t) => (
          <g key={t}>
            <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} />
            <text x={M.left - 8} y={y(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {x.ticks(5).map((t) => (
          <text key={t} x={x(t)} y={height - M.bottom + 18} textAnchor="middle">
            {t}
          </text>
        ))}
      </g>
      <line className="plot-axis" x1={M.left} y1={height - M.bottom} x2={width - M.right} y2={height - M.bottom} />
      {xLabel && (
        <text className="plot-label" x={(M.left + width - M.right) / 2} y={height - 8} textAnchor="middle">
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text className="plot-label" transform={`translate(14 ${(M.top + height - M.bottom) / 2}) rotate(-90)`} textAnchor="middle">
          {yLabel}
        </text>
      )}
      {reference && (
        <>
          <path d={path.ref} className="plot-ref" />
          {refEnd && reference.label && (
            <text className="plot-ref-label" x={x(refEnd.x) - 6} y={y(refEnd.y) + 34} textAnchor="end">
              {reference.label}
            </text>
          )}
        </>
      )}
      <path d={path.main} className="plot-line" />
      {markedPoint && (
        <g className="plot-mark">
          <path d={`M${x(markedPoint.x)},${height - M.bottom}V${y(markedPoint.y)}H${M.left}`} className="plot-guide" />
          <circle cx={x(markedPoint.x)} cy={y(markedPoint.y)} r={7} />
        </g>
      )}
    </svg>
  );
}
