/** Pip's litter: one face, five coats. Decorative, so the pup's name is always printed too. */
const COATS: Record<string, [coat: string, ears: string]> = {
  Biscuit: ["#c98a4b", "#8a5636"],
  Pretzel: ["#8a5636", "#5b3422"],
  Mochi: ["#fffdf8", "#e2c89e"],
  Waffle: ["#e9b872", "#b57a45"],
  Peanut: ["#f3e3c8", "#c98a4b"],
  Noodle: ["#f6d9a8", "#e0a63e"],
  Pickle: ["#a9a3b4", "#6b6478"],
  Dumpling: ["#fffdf8", "#a9a3b4"],
  Truffle: ["#5b3422", "#3a1f14"],
};

export const hasFace = (name: string) => name in COATS;

export function PupFace({ name, size = 40 }: { name: string; size?: number }) {
  const [coat, ears] = COATS[name] ?? COATS.Biscuit;
  return (
    <svg viewBox="0 0 48 44" width={size} height={(size * 44) / 48} aria-hidden="true" focusable="false">
      <g stroke="#3a1730" strokeWidth={2.5} strokeLinejoin="round">
        <circle cx={24} cy={23} r={17} fill={coat} />
        <path d="M11 10 C2 10 1 26 6 33 C12 31 13 20 14 13Z M37 10 C46 10 47 26 42 33 C36 31 35 20 34 13Z" fill={ears} />
      </g>
      <circle cx={18} cy={22} r={2.6} fill="#1b1420" />
      <circle cx={30} cy={22} r={2.6} fill="#1b1420" />
      <ellipse cx={24} cy={28} rx={3.4} ry={2.5} fill="#1b1420" />
      <path d="M20 32 q4 4 8 0" fill="none" stroke="#1b1420" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}
