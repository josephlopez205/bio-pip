import type { ReactNode } from "react";

/**
 * The animals from the lesson datasets, drawn flat with the same faint outline
 * as Pip. Anything without a drawing (the sandbox takes any name) gets its initial.
 */
const INK = "#1b1420";
const LINE = { stroke: "rgba(58, 23, 48, 0.55)", strokeWidth: 1.8, strokeLinejoin: "round" } as const;

const Eyes = ({ y, dx = 7, r = 2.8, fill = INK }: { y: number; dx?: number; r?: number; fill?: string }) => (
  <>
    <circle cx={32 - dx} cy={y} r={r} fill={fill} />
    <circle cx={32 + dx} cy={y} r={r} fill={fill} />
  </>
);
const Smile = ({ y, stroke = INK }: { y: number; stroke?: string }) => (
  <path d={`M27 ${y} q5 4.5 10 0`} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
);
const Nostrils = ({ y }: { y: number }) => (
  <>
    <circle cx={30} cy={y} r={1.1} fill={INK} />
    <circle cx={34} cy={y} r={1.1} fill={INK} />
  </>
);
const Snout = ({ fill }: { fill: string }) => (
  <>
    <ellipse cx={32} cy={42} rx={11} ry={9} fill={fill} />
    <ellipse cx={32} cy={38} rx={4} ry={3} fill={INK} />
    <Smile y={43} />
  </>
);
const PointyEars = ({ fill, inner }: { fill: string; inner: string }) => (
  <>
    <path d="M10 30 L13 5 L30 16Z M54 30 L51 5 L34 16Z" fill={fill} {...LINE} />
    <path d="M15 20 L16 11 L23 16Z M49 20 L48 11 L41 16Z" fill={inner} />
  </>
);
/** A round of curls. */
const Curls = ({ cx, cy, r, n, fill }: { cx: number; cy: number; r: number; n: number; fill: string }) => {
  const at = (t: number, k: number) => `${(cx + r * k * Math.cos(t)).toFixed(1)} ${(cy + r * k * Math.sin(t)).toFixed(1)}`;
  const step = (Math.PI * 2) / n;
  const d = Array.from({ length: n }, (_, i) => `Q${at((i + 0.5) * step, 1.3)} ${at((i + 1) * step, 1)}`).join(" ");
  return <path d={`M${at(0, 1)} ${d}Z`} fill={fill} {...LINE} />;
};

const FACES: Record<string, ReactNode> = {
  Human: (
    <>
      <circle cx={9} cy={35} r={5} fill="#d99a70" {...LINE} />
      <circle cx={55} cy={35} r={5} fill="#d99a70" {...LINE} />
      <circle cx={32} cy={34} r={23} fill="#efb98f" {...LINE} />
      <path d="M8 32 C6 10 22 4 34 6 C50 6 58 18 56 32 C50 28 46 22 44 17 C36 24 20 24 8 32Z" fill="#5a2f22" {...LINE} />
      <Eyes y={35} />
      <Smile y={44} />
    </>
  ),
  Chimp: (
    <>
      <circle cx={9} cy={32} r={8} fill="#e0a982" {...LINE} />
      <circle cx={55} cy={32} r={8} fill="#e0a982" {...LINE} />
      <circle cx={32} cy={32} r={24} fill="#4d352b" {...LINE} />
      <path d="M32 22 C24 14 14 20 16 31 C17 36 16 42 20 48 C26 56 38 56 44 48 C48 42 47 36 48 31 C50 20 40 14 32 22Z" fill="#e8b48e" />
      <Eyes y={31} />
      <Nostrils y={38} />
      <Smile y={45} />
    </>
  ),
  Gorilla: (
    <>
      <ellipse cx={32} cy={16} rx={15} ry={13} fill="#2f3340" {...LINE} />
      <circle cx={8} cy={34} r={5} fill="#5d6272" {...LINE} />
      <circle cx={56} cy={34} r={5} fill="#5d6272" {...LINE} />
      <circle cx={32} cy={35} r={24} fill="#3b4050" {...LINE} />
      <path d="M18 26 h28 v8 c4 6 2 18 -14 18 c-16 0 -18 -12 -14 -18Z" fill="#878da0" />
      <path d="M17 26 h30" stroke="#2f3340" strokeWidth={5} strokeLinecap="round" />
      <Eyes y={33} />
      <ellipse cx={32} cy={40} rx={6} ry={3.4} fill="#4c5162" />
      <Smile y={46} />
    </>
  ),
  Orangutan: (
    <>
      <circle cx={32} cy={32} r={26} fill="#d65f22" {...LINE} />
      <ellipse cx={15} cy={37} rx={8} ry={12} fill="#a8522c" />
      <ellipse cx={49} cy={37} rx={8} ry={12} fill="#a8522c" />
      <ellipse cx={32} cy={39} rx={15} ry={17} fill="#f1bd92" />
      <path d="M14 20 Q24 8 32 20 Q40 8 50 20 Q32 14 14 20Z" fill="#b34a14" />
      <Eyes y={33} dx={6} />
      <Nostrils y={40} />
      <Smile y={47} />
    </>
  ),
  Gibbon: (
    <>
      <circle cx={32} cy={32} r={26} fill="#d9b671" {...LINE} />
      <circle cx={32} cy={34} r={19} fill="#fff6e0" />
      <path d="M32 25 C26 18 17 24 19 33 C20 42 25 48 32 48 C39 48 44 42 45 33 C47 24 38 18 32 25Z" fill="#4c3a36" />
      <Eyes y={32} dx={6} r={3} fill="#fff" />
      <Eyes y={32} dx={6} r={1.5} />
      <Smile y={41} stroke="#fff6e0" />
    </>
  ),
  Maltese: (
    <>
      <path d="M12 18 C2 24 4 48 12 54 C20 52 20 26 18 18Z M52 18 C62 24 60 48 52 54 C44 52 44 26 46 18Z" fill="#e9e3d6" {...LINE} />
      <circle cx={32} cy={32} r={22} fill="#fff" {...LINE} />
      <path d="M32 12 l-9 -6 v10Z M32 12 l9 -6 v10Z" fill="#3fa34d" {...LINE} />
      <Eyes y={31} dx={8} r={3.2} />
      <Snout fill="#f4efe4" />
    </>
  ),
  Bichon: (
    <>
      <Curls cx={32} cy={32} r={25} n={13} fill="#fffaf0" />
      <Eyes y={31} dx={8} r={3.2} />
      <Snout fill="#f1e7d3" />
    </>
  ),
  Poodle: (
    <>
      <circle cx={10} cy={38} r={9} fill="#b26b3e" {...LINE} />
      <circle cx={54} cy={38} r={9} fill="#b26b3e" {...LINE} />
      <circle cx={32} cy={36} r={20} fill="#d99561" {...LINE} />
      <Curls cx={32} cy={15} r={12} n={9} fill="#b26b3e" />
      <Eyes y={33} dx={8} r={3} />
      <Snout fill="#efbd92" />
    </>
  ),
  Wolf: (
    <>
      <PointyEars fill="#66708a" inner="#c9b7b7" />
      <circle cx={32} cy={34} r={22} fill="#7f8aa5" {...LINE} />
      <path d="M32 30 C20 32 14 44 22 52 C28 58 36 58 42 52 C50 44 44 32 32 30Z" fill="#eef0f5" />
      <Eyes y={30} dx={9} r={3} />
      <Snout fill="#fff" />
    </>
  ),
  Fox: (
    <>
      <PointyEars fill="#d9561c" inner="#3a1730" />
      <circle cx={32} cy={34} r={22} fill="#ee7030" {...LINE} />
      <path d="M32 32 C18 32 12 42 21 51 C28 58 36 58 43 51 C52 42 46 32 32 32Z" fill="#fff4e8" />
      <Eyes y={30} dx={9} r={3} />
      <Snout fill="#fff" />
    </>
  ),
};

/** Decorative: always print or announce the name next to it. */
export function AnimalFace({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <svg className="animal" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      {FACES[name] ?? (
        <>
          <circle cx={32} cy={32} r={26} fill="#fff" {...LINE} />
          <text x={32} y={42} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK}>
            {name.slice(0, 1).toUpperCase()}
          </text>
        </>
      )}
    </svg>
  );
}

/** One group's faces, overlapped, with the names for screen readers. */
export function GroupFaces({ members, size = 30 }: { members: string[]; size?: number }) {
  return (
    <span className="faces" title={members.join(", ")}>
      {members.map((m, i) => (
        <span key={m} style={i ? { marginLeft: -size * 0.42 } : undefined}>
          <AnimalFace name={m} size={size} />
        </span>
      ))}
      <span className="visually-hidden">{members.join(", ")}</span>
    </span>
  );
}
