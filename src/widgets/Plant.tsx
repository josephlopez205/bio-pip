import type { ReactNode } from "react";
import type { PlantName } from "@/engine/lesson";
import { AnimalFace } from "./AnimalFace";

/**
 * One plant per lesson, each shaped like its idea. The ground is the bottom edge of the drawing.
 * The tree's branches follow the real ape tree: ((((Human, Chimp), Gorilla), Orangutan), Gibbon).
 */
const PLANTS: Record<PlantName, { box: [number, number]; art: ReactNode }> = {
  tree: {
    box: [300, 300],
    art: (
      <>
      <path d="M285.2 131.5Q293.1 156.1 262.4 168.9Q255.4 193.6 220.1 196.4Q199.6 217.0 165.7 209.4Q135.2 222.2 108.6 205.5Q73.3 208.4 58.6 185.4Q24.7 177.9 24.5 152.7Q-2.2 136.0 12.0 112.9Q-2.8 90.0 23.4 73.0Q23.0 47.8 56.7 39.8Q70.8 16.6 106.1 19.1Q132.2 2.0 163.1 14.4Q196.8 6.4 217.9 26.7Q253.2 29.0 260.9 53.7Q291.9 66.0 284.7 90.7Q305.9 111.0 285.2 131.5Z" fill="#38761d"/>
      <path d="M249.1 136.4Q243.7 159.1 209.6 164.6Q188.7 183.0 154.7 177.6Q123.1 187.5 96.8 172.3Q61.8 171.5 49.3 150.0Q18.9 138.7 23.1 115.8Q4.2 96.5 24.0 77.6Q21.0 54.7 52.0 44.0Q65.6 22.8 100.6 22.7Q127.7 8.1 158.7 18.8Q193.0 14.0 213.0 32.9Q246.7 39.2 251.0 62.0Q276.4 77.8 264.0 99.3Q275.3 121.1 249.1 136.4Z" fill="#4f9a2c"/>
      <path d="M174.0 72.0Q179.0 86.2 159.5 95.1Q147.7 107.9 122.8 107.5Q99.6 112.8 81.0 103.2Q57.4 98.6 53.7 84.3Q40.7 72.0 53.7 59.7Q57.4 45.4 81.0 40.8Q99.6 31.2 122.8 36.5Q147.7 36.1 159.5 48.9Q179.0 57.8 174.0 72.0Z" fill="#7cbf45" opacity=".55"/>
<g fill="none" stroke="#7a4326" strokeLinecap="round" strokeLinejoin="round">
      <path d="M40 82 L67 120 M94 78 L67 120" strokeWidth="9"/>
      <path d="M67 120 L102 152 M150 82 L102 152" strokeWidth="11"/>
      <path d="M102 152 L136 182 M206 84 L136 182" strokeWidth="13"/>
      <path d="M136 182 L158 212 M260 96 L158 212" strokeWidth="16"/>
      </g>
      <path d="M147 205 C150 250 144 280 126 302 H190 C172 280 168 250 170 203Z" fill="#7a4326"/>
<g transform="translate(14 46)">
      <AnimalFace name="Human" size={52} />
      </g>
      <g transform="translate(69 34)">
      <AnimalFace name="Chimp" size={52} />
      </g>
      <g transform="translate(124 46)">
      <AnimalFace name="Gorilla" size={52} />
      </g>
      <g transform="translate(180 42)">
      <AnimalFace name="Orangutan" size={52} />
      </g>
      <g transform="translate(234 58)">
      <AnimalFace name="Gibbon" size={52} />
      </g>
      </>
    ),
  },
  vines: {
    box: [120, 200],
    art: (
      <>
      <path d="M34 200 C22 170 46 150 34 122 C22 94 46 74 34 46 C30 32 36 20 34 10 M86 200 C98 170 74 150 86 122 C98 94 74 74 86 46 C90 32 84 20 86 10" fill="none" stroke="#38761d" strokeWidth="7" strokeLinecap="round"/>
      <g strokeWidth="7" strokeLinecap="round">
      <path d="M42 176 H78" stroke="#c98a2b"/>
      <path d="M46 152 H74" stroke="#c98a2b"/>
      <path d="M41 104 H79" stroke="#c98a2b"/>
      <path d="M46 78 H74" stroke="#c98a2b"/>
      <path d="M41 52 H79" stroke="#c98a2b"/>
      <path d="M42 28 H78" stroke="#c98a2b"/>
      </g>
      <path d="M43 128 h6 M71 128 h6" stroke="#c98a2b" strokeWidth="7" strokeLinecap="round"/>
      <path transform="translate(30 160) rotate(205) scale(1)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#4f9a2c"/>
      <path transform="translate(30 88) rotate(160) scale(1)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#7cbf45"/>
      <path transform="translate(33 30) rotate(200) scale(1)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#4f9a2c"/>
      <path transform="translate(90 166) rotate(-30) scale(1)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#7cbf45"/>
      <path transform="translate(90 92) rotate(15) scale(1)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#4f9a2c"/>
      <path transform="translate(88 26) rotate(-25) scale(1)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#7cbf45"/>
      </>
    ),
  },
  dandelion: {
    box: [126, 200],
    art: (
      <>
      <path d="M60 200 C54 150 66 110 60 60" fill="none" stroke="#38761d" strokeWidth="7" strokeLinecap="round"/>
      <path d="M60 198 C40 192 22 176 10 152 C30 158 34 150 42 164 C52 170 58 184 60 198Z M60 198 C78 192 98 178 110 156 C92 160 86 154 78 166 C68 172 62 186 60 198Z" fill="#4f9a2c"/>
      <path d="M60 56 L100.0 56.0" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="100.0" cy="56.0" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L97.6 69.7" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="97.6" cy="69.7" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L90.6 81.7" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="90.6" cy="81.7" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L80.0 90.6" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="80.0" cy="90.6" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L66.9 95.4" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="66.9" cy="95.4" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L53.1 95.4" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="53.1" cy="95.4" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L40.0 90.6" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="40.0" cy="90.6" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L29.4 81.7" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="29.4" cy="81.7" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L22.4 69.7" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="22.4" cy="69.7" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L20.0 56.0" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="20.0" cy="56.0" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L22.4 42.3" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="22.4" cy="42.3" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L29.4 30.3" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="29.4" cy="30.3" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L40.0 21.4" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="40.0" cy="21.4" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L53.0 16.6" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="53.0" cy="16.6" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L66.9 16.6" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="66.9" cy="16.6" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L80.0 21.4" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="80.0" cy="21.4" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L90.6 30.3" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="90.6" cy="30.3" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <path d="M60 56 L97.6 42.3" stroke="#a98f7c" strokeWidth="2"/>
      <circle cx="97.6" cy="42.3" r="7" fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"/>
      <circle cx="60" cy="56" r="11" fill="#7a4326"/>
      <g transform="translate(112 22) rotate(35)">
      <path d="M0 0 V16" stroke="#a98f7c" strokeWidth="2"/>
      <path d="M0 0 L-8 -7 M0 0 L0 -10 M0 0 L8 -7" stroke="#fffdf8" strokeWidth="3.5" strokeLinecap="round"/>
      <ellipse cx="0" cy="19" rx="3.2" ry="5.5" fill="#7a4326"/>
      </g>
      <g transform="translate(104 104) rotate(55)">
      <path d="M0 0 V16" stroke="#a98f7c" strokeWidth="2"/>
      <path d="M0 0 L-8 -7 M0 0 L0 -10 M0 0 L8 -7" stroke="#fffdf8" strokeWidth="3.5" strokeLinecap="round"/>
      <ellipse cx="0" cy="19" rx="3.2" ry="5.5" fill="#7a4326"/>
      </g>
      </>
    ),
  },
  leaf: {
    box: [120, 200],
    art: (
      <>
      <path d="M60 200 V150" stroke="#38761d" strokeWidth="7" strokeLinecap="round"/>
      <path d="M60 160 C40 158 24 144 16 122 L52 132 L104 118 C98 142 82 158 60 160Z" fill="#38761d"/>
      <path d="M13 112 C10 100 11 88 14 78 L54 90 L106 74 C110 86 110 98 106 109 L54 123Z" fill="#7cbf45"/>
      <path d="M17 68 C22 52 34 40 44 32 L60 44 L84 34 C94 44 100 54 103 64 L56 80Z" fill="#4f9a2c"/>
      <path d="M51 25 C56 18 62 12 72 4 C72 12 74 20 79 26 L61 35Z" fill="#7cbf45"/>
      <path d="M60 152 V132 M57 116 L56 96 M58 74 L60 50" stroke="#fff3df" strokeWidth="3.5" strokeLinecap="round"/>
      <path d="M60 190 C76 188 88 178 92 168 C76 166 64 174 60 190Z" fill="#4f9a2c"/>
      </>
    ),
  },
  peas: {
    box: [124, 200],
    art: (
      <>
      <path d="M56 200 C62 160 40 130 56 92 C66 66 54 40 62 14" fill="none" stroke="#38761d" strokeWidth="7" strokeLinecap="round"/>
      <path d="M62 14 C72 2 84 12 76 20 C70 25 66 18 71 15" fill="none" stroke="#38761d" strokeWidth="4" strokeLinecap="round"/>
      <path transform="translate(52 172) rotate(200) scale(1.3)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#4f9a2c"/>
      <path transform="translate(58 176) rotate(-20) scale(1.3)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#7cbf45"/>
      <path transform="translate(60 44) rotate(190) scale(1.2)" d="M0 0 C5 -11 18 -12 26 -2 C18 8 6 8 0 0Z" fill="#7cbf45"/>
      <path d="M54 104 C70 66 100 56 114 62 C118 88 98 122 62 126 C54 122 50 114 54 104Z" fill="#38761d"/>
      <path d="M61 110 C74 82 96 68 109 69 C108 90 92 112 66 118 C62 117 60 114 61 110Z" fill="#d3f2b4"/>
      <circle cx="72" cy="106" r="8.5" fill="#7cbf45"/>
      <circle cx="86" cy="93" r="10" fill="#c2413b"/>
      <circle cx="100" cy="79" r="7.5" fill="#7cbf45"/>
      <path d="M48 124 C32 118 14 126 8 142 C22 156 42 152 50 138Z" fill="#4f9a2c"/>
      </>
    ),
  },
  sunflower: {
    box: [124, 200],
    art: (
      <>
      <path d="M62 200 V84" stroke="#38761d" strokeWidth="9" strokeLinecap="round"/>
      <path d="M62 168 C40 170 22 156 16 136 C40 134 56 146 62 168Z" fill="#4f9a2c"/>
      <path d="M62 150 C82 152 102 138 108 118 C84 116 68 128 62 150Z" fill="#7cbf45"/>
      <g fill="#f0a22e"><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(0 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(30 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(60 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(90 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(120 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(150 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(180 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(210 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(240 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(270 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(300 62 58)"/><ellipse cx="62" cy="22" rx="10" ry="20" transform="rotate(330 62 58)"/></g>
      <circle cx="62" cy="58" r="27" fill="#7a4326"/>
      <g fill="#f3e3c8"><circle cx="50" cy="46" r="4"/><circle cx="62" cy="46" r="4"/><circle cx="74" cy="46" r="4"/><circle cx="46" cy="58" r="4"/><circle cx="56.5" cy="58" r="4"/><circle cx="67.5" cy="58" r="4"/><circle cx="78" cy="58" r="4"/><circle cx="50" cy="70" r="4"/><circle cx="62" cy="70" r="4"/><circle cx="74" cy="70" r="4"/></g>
      </>
    ),
  },
  trellis: {
    box: [124, 200],
    art: (
      <>
      <path d="M18 200 V24 M62 200 V24 M106 200 V24 M8 44 H116 M8 88 H116 M8 132 H116" fill="none" stroke="#a9825b" strokeWidth="7" strokeLinecap="round"/>
      <path d="M40 200 C14 170 70 150 40 118 C14 90 84 84 78 52 C76 36 88 30 92 22" fill="none" stroke="#38761d" strokeWidth="6" strokeLinecap="round"/>
      <g fill="#fffdf8" stroke="#c9b7a2" strokeWidth="1.5"><circle cx="40" cy="66" r="9"/><circle cx="84" cy="66" r="9"/><circle cx="40" cy="110" r="9"/><circle cx="84" cy="110" r="9"/><circle cx="40" cy="154" r="9"/><circle cx="84" cy="154" r="9"/></g>
      <g fill="#c2413b"><circle cx="84" cy="66" r="6"/><circle cx="40" cy="110" r="6"/><circle cx="84" cy="154" r="6"/></g>
      </>
    ),
  },
  tulips: {
    box: [124, 200],
    art: (
      <>
      <path d="M22 200 V146 M62 200 V96 M102 200 V48" stroke="#38761d" strokeWidth="7" strokeLinecap="round"/>
      <path d="M22 196 C10 186 6 176 6 164 C18 168 22 180 22 196Z M62 190 C76 180 80 166 80 152 C66 158 62 172 62 190Z M102 180 C88 170 84 154 84 140 C98 146 102 162 102 180Z" fill="#4f9a2c"/>
      <path d="M6 116 L14 124 L22 112 L30 124 L38 116 V134 C38 156 6 156 6 134Z" fill="#c2413b"/>
      <path d="M46 66 L54 74 L62 62 L70 74 L78 66 V84 C78 106 46 106 46 84Z" fill="#e0a63e"/>
      <path d="M86 18 L94 26 L102 14 L110 26 L118 18 V36 C118 58 86 58 86 36Z" fill="#e58a5e"/>
      </>
    ),
  },
  pitcher: {
    box: [124, 200],
    art: (
      <>
      <path d="M58 200 C40 186 34 160 38 132 L30 60 H92 L84 132 C86 162 78 188 58 200Z" fill="#7cbf45"/>
      <path d="M50 184 C42 164 46 120 44 78 M72 184 C80 160 74 120 78 78" fill="none" stroke="#4f9a2c" strokeWidth="4" strokeLinecap="round"/>
      <ellipse cx="61" cy="60" rx="33" ry="11" fill="#c2413b"/>
      <ellipse cx="61" cy="60" rx="23" ry="6" fill="#6b1f2a"/>
      <path d="M36 54 C26 22 56 4 84 12 C98 18 98 38 86 54 C74 40 52 40 36 54Z" fill="#4f9a2c"/>
      <path d="M58 198 C38 196 22 186 12 168 C34 166 50 176 58 198Z" fill="#38761d"/>
      </>
    ),
  },
};

/** Decorative: the lesson's name is always printed next to it. */
export function Plant({ name, className }: { name: PlantName; className?: string }) {
  const { box, art } = PLANTS[name];
  return (
    <svg className={className} viewBox={`0 0 ${box[0]} ${box[1]}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      {art}
    </svg>
  );
}
