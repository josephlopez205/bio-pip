import type { ReactNode } from "react";
import type { Mastery } from "@/engine/rewards";

/** The things Pip digs up, one per section. Flat fills, one ink outline (set in theme/run.css). */
const ART = {
  compass: (
    <>
      <path d="M27 6 h10 v7 h-10Z" fill="#c98a2b" />
      <circle cx={32} cy={36} r={22} fill="#e0a63e" />
      <circle cx={32} cy={36} r={15.5} fill="#fff3df" />
      <path d="M41 26 L35.5 39.5 L28.5 32.5Z" fill="#c2413b" />
      <path d="M23 46 L28.5 32.5 L35.5 39.5Z" fill="#4d6f8f" />
    </>
  ),
  mobile: (
    <>
      <path d="M32 4 V14 M14 14 H48 M14 14 V30 M48 14 V24 M38 24 H58 M38 24 V38 M58 24 V32" fill="none" />
      <circle cx={14} cy={37} r={8} fill="#c2413b" />
      <path d="M38 38 l7 12 h-14Z" fill="#e0a63e" />
      <rect x={52} y={32} width={11} height={11} rx={2} fill="#4d8f86" />
    </>
  ),
  hourglass: (
    <>
      <path d="M17 11 H47 C47 25 36 27 36 32 C36 37 47 39 47 53 H17 C17 39 28 37 28 32 C28 27 17 25 17 11Z" fill="#dff1f5" />
      <path d="M23 21 H41 C38 25 34 27 32 31 C30 27 26 25 23 21Z M20 53 C21 45 28 43 32 40 C36 43 43 45 44 53Z" fill="#c98a4b" />
      <path d="M13 6 H51 V12 H13Z M13 52 H51 V58 H13Z" fill="#8a5636" />
    </>
  ),
  tally: (
    <>
      <path d="M14 14 C20 5 46 5 52 15 C59 26 57 50 48 56 C38 61 20 60 13 52 C6 42 8 23 14 14Z" fill="#a9a3b4" />
      <path d="M20 22 V42 M28 21 V42 M36 21 V42 M44 22 V42 M15 38 L49 26" fill="none" />
    </>
  ),
  prints: (
    <>
      <path d="M8 12 Q32 4 56 12 Q62 34 55 54 Q32 62 9 54 Q2 34 8 12Z" fill="#c7a27a" />
      <g fill="#8a5636">
        <ellipse cx={27} cy={39} rx={9} ry={7} />
        <circle cx={16} cy={30} r={3.6} />
        <circle cx={23} cy={23} r={3.8} />
        <circle cx={32} cy={23} r={3.8} />
      </g>
      <g fill="#6b3d25">
        <ellipse cx={37} cy={44} rx={9} ry={7} />
        <circle cx={33} cy={29} r={3.6} />
        <circle cx={42} cy={28} r={3.8} />
        <circle cx={49} cy={35} r={3.6} />
      </g>
    </>
  ),
  tray: (
    <>
      <path d="M6 8 H58 V56 H6Z" fill="#8a5636" />
      <path d="M12 14 h10 v10 h-10Z M12 27 h10 v10 h-10Z M25 27 h10 v10 h-10Z" fill="#c2413b" />
      <path d="M12 40 h10 v10 h-10Z M38 40 h10 v10 h-10Z" fill="#e0a63e" />
      <path d="M25 40 h10 v10 h-10Z" fill="#4d8f86" />
      <path d="M25 14 h10 v10 h-10Z M38 14 h10 v10 h-10Z M38 27 h10 v10 h-10Z" fill="#6b3d25" />
    </>
  ),
  knuckle: (
    <>
      <path d="M8 8 C14 2 20 6 21 12 L30 32 L23 38 L10 20 C4 18 3 12 8 8Z" fill="#f3e3c8" />
      <path d="M56 8 C50 2 44 6 43 12 L34 32 L41 38 L54 20 C60 18 61 12 56 8Z" fill="#f3e3c8" />
      <path d="M22 36 C24 28 40 28 42 36 C44 42 38 45 38 50 C44 54 40 62 32 58 C24 62 20 54 26 50 C26 45 20 42 22 36Z" fill="#e2c89e" />
    </>
  ),
  shovel: (
    <>
      <path d="M44 6 L58 20 L54 24 L40 10Z" fill="#c2413b" />
      <path d="M45 15 L49 19 L30 38 L26 34Z" fill="#b57a45" />
      <path d="M20 28 L36 44 C32 56 18 62 6 58 C2 46 8 32 20 28Z" fill="#9aa7b5" />
      <path d="M14 50 L24 40" fill="none" />
    </>
  ),
  clock: (
    <>
      <path d="M12 52 L7 60 M52 52 L57 60" fill="none" />
      <path d="M6 20 C6 8 18 5 22 11 Z M58 20 C58 8 46 5 42 11 Z" fill="#e0a63e" />
      <circle cx={32} cy={34} r={23} fill="#4d6f8f" />
      <circle cx={32} cy={34} r={16.5} fill="#fff3df" />
      <path d="M32 34 V24 M32 34 L39 39" fill="none" />
      <path d="M17 24 L24 30 L21 36 L27 44" fill="none" />
    </>
  ),
  star: (
    <>
      <path d="M32 4 C36 14 38 21 41 23 C46 25 54 24 61 26 C54 33 48 36 47 41 C47 46 50 53 51 60 C43 56 37 51 32 51 C27 51 21 56 13 60 C14 53 17 46 17 41 C16 36 10 33 3 26 C10 24 18 25 23 23 C26 21 28 14 32 4Z" fill="#e58a5e" />
      <path d="M32 16 V28 M50 29 L38 33 M43 51 L36 41 M21 51 L28 41 M14 29 L26 33" fill="none" strokeDasharray="0.1 5" />
      <circle cx={32} cy={36} r={5} fill="#f6c39f" />
    </>
  ),
  marbles: (
    <>
      <circle cx={24} cy={17} r={8} fill="#4d8f86" />
      <circle cx={39} cy={15} r={9} fill="#c2413b" />
      <path d="M16 23 C24 27 40 27 48 23 C46 30 57 36 57 47 C57 57 47 60 32 60 C17 60 7 57 7 47 C7 36 18 30 16 23Z" fill="#a9825b" />
      <path d="M17 28 C26 32 38 32 47 28" fill="none" />
      <circle cx={52} cy={8} r={5} fill="#e0a63e" />
    </>
  ),
  amber: (
    <>
      <path d="M32 4 C48 6 59 20 57 36 C55 52 44 60 32 60 C20 60 9 52 7 36 C5 20 16 6 32 4Z" fill="#f0a22e" />
      <path d="M32 52 V40 M20 18 V32 H44 V22 M32 32 V40 M14 26 V40 H32" fill="none" />
      <path d="M44 13 q6 4 7 11" fill="none" stroke="#fff3df" />
    </>
  ),
  bell: (
    <>
      <circle cx={32} cy={9} r={5} fill="none" />
      <path d="M32 13 C46 13 48 26 49 38 L56 48 H8 L15 38 C16 26 18 13 32 13Z" fill="#e0a63e" />
      <path d="M25 49 a7 7 0 0 0 14 0Z" fill="#8a5636" />
      <path d="M23 24 q-2 6 -2 13" fill="none" stroke="#fff3df" />
    </>
  ),
  jar: (
    <>
      <path d="M17 15 H47 C54 20 55 26 55 32 V50 C55 57 51 59 46 59 H18 C13 59 9 57 9 50 V32 C9 26 10 20 17 15Z" fill="#dff1f5" />
      <path d="M15 5 H49 V15 H15Z" fill="#8a5636" />
      <path d="M15 28 H49 V46 H15Z" fill="#fff3df" />
      <path d="M22 37 H42" fill="none" />
    </>
  ),
  quill: (
    <>
      <path d="M56 5 C34 6 18 20 17 42 L22 47 C44 45 57 30 56 5Z" fill="#c2413b" />
      <path d="M46 16 L8 58 M30 34 L42 33 M37 26 L48 24" fill="none" />
    </>
  ),
  lantern: (
    <>
      <path d="M20 16 C20 1 44 1 44 16" fill="none" />
      <path d="M16 16 H48 L45 24 H19Z M14 52 H50 V60 H14Z" fill="#4d6f8f" />
      <path d="M19 24 H45 L48 52 H16Z" fill="#fff3df" />
      <path d="M32 29 C39 37 40 41 38 45 C36 49 28 49 26 45 C24 41 27 37 32 29Z" fill="#f0a22e" />
    </>
  ),
  eggs: (
    <>
      <path d="M8 34 C8 18 22 18 22 34Z M25 34 C25 18 39 18 39 34Z M42 34 C42 18 56 18 56 34Z" fill="#fff3df" />
      <path d="M3 33 H61 L56 54 H8Z" fill="#a9a3b4" />
      <path d="M23 34 V53 M41 34 V53" fill="none" />
    </>
  ),
  mill: (
    <>
      <path d="M32 14 V7 H50" fill="none" />
      <circle cx={53} cy={7} r={4.5} fill="#c2413b" />
      <path d="M14 14 H50 L42 30 H22Z" fill="#9aa7b5" />
      <path d="M14 30 H50 V58 H14Z" fill="#b57a45" />
      <path d="M22 40 H42 V52 H22Z" fill="#8a5636" />
      <path d="M29 46 H35" fill="none" />
    </>
  ),
  notebook: (
    <>
      <path d="M12 6 H53 V46 L47 50 L51 54 L46 59 H12Z" fill="#4d6f8f" />
      <path d="M22 14 H45 V30 H22Z" fill="#fff3df" />
      <path d="M27 20 H40 M27 25 H36 M8 15 H16 M8 27 H16 M8 39 H16 M8 51 H16" fill="none" />
    </>
  ),
  tongs: (
    <>
      <path d="M32 6 C20 16 15 34 25 52 L31 48 C25 34 27 20 34 12Z" fill="#9aa7b5" />
      <path d="M32 6 C44 16 49 34 39 52 L33 48 C39 34 37 20 30 12Z" fill="#9aa7b5" />
      <circle cx={32} cy={55} r={6} fill="#e0a63e" />
    </>
  ),
  coin: (
    <>
      <ellipse cx={40} cy={36} rx={19} ry={22} fill="#8f6a2c" />
      <circle cx={27} cy={31} r={23} fill="#e0a63e" />
      <path d="M17 31 L25 39 L38 23" fill="none" />
    </>
  ),
  sieve: (
    <>
      <path d="M4 20 H60 L52 40 H12Z" fill="#b57a45" />
      <path d="M12 40 H52 M20 40 V34 M28 40 V34 M36 40 V34 M44 40 V34" fill="none" />
      <circle cx={22} cy={15} r={7} fill="#a9a3b4" />
      <circle cx={39} cy={14} r={8} fill="#8a5636" />
      <circle cx={24} cy={51} r={2.5} fill="#e0a63e" />
      <circle cx={34} cy={56} r={2.5} fill="#e0a63e" />
      <circle cx={43} cy={50} r={2.5} fill="#e0a63e" />
    </>
  ),
  brush: (
    <>
      <path d="M58 6 L62 11 L35 38 L28 31Z" fill="#b57a45" />
      <path d="M28 31 L35 38 L29 44 L22 37Z" fill="#9aa7b5" />
      <path d="M22 37 L29 44 C27 56 15 60 4 58 C11 53 10 40 22 37Z" fill="#c2413b" />
    </>
  ),
  collar: (
    <>
      <path d="M32 8 C52 8 60 18 58 28 C56 38 46 43 32 43 C18 43 8 38 6 28 C4 18 12 8 32 8Z M32 17 C19 17 14 22 15 27 C17 32 23 34 32 34 C41 34 47 32 49 27 C50 22 45 17 32 17Z" fill="#c2413b" fillRule="evenodd" />
      <circle cx={32} cy={50} r={11} fill="#e0a63e" />
      <path d="M27 50 L31 54 L38 46" fill="none" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type FindArtId = keyof typeof ART;

interface FindArtProps {
  art: FindArtId;
  /** Leave out for a find that's still buried: only its outline shows. */
  mastery?: Mastery;
  size?: number;
}

/** Decorative: the find's name and mastery are always printed next to it. */
export function FindArt({ art, mastery, size = 56 }: FindArtProps) {
  return (
    <svg
      className={`find-art find-art--${mastery ?? "buried"}`}
      viewBox="-4 -4 72 72"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <g className="find-art-body">{ART[art]}</g>
      {mastery === 1 && (
        <path
          className="find-art-mud"
          d="M4 54 C12 46 20 56 28 51 C38 45 48 56 60 50 C66 58 58 66 32 66 C8 66 0 62 4 54Z M12 22 q5 -5 9 1 q-3 6 -9 -1Z M44 37 q6 -3 8 3 q-6 4 -8 -3Z"
        />
      )}
      {mastery === 3 && (
        <path
          className="find-art-shine"
          d="M58 -3 l2.6 6.4 l6.4 2.6 l-6.4 2.6 l-2.6 6.4 l-2.6 -6.4 l-6.4 -2.6 l6.4 -2.6Z M4 44 l1.8 4.2 l4.2 1.8 l-4.2 1.8 l-1.8 4.2 l-1.8 -4.2 l-4.2 -1.8 l4.2 -1.8Z"
        />
      )}
    </svg>
  );
}
