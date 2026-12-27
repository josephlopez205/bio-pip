import type { SVGProps } from "react";

/**
 * Authored icon set: 24px grid, 2px round stroke, currentColor. One family so
 * every control speaks the same line weight as the tree branches.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconBack = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
);
export const IconForward = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 5l7 7-7 7" />
  </Svg>
);
export const IconPlay = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7 4.5v15l12-7.5z" fill="currentColor" strokeWidth={1.5} />
  </Svg>
);
export const IconPause = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 5v14M16 5v14" strokeWidth={3} />
  </Svg>
);
export const IconReset = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 12a8 8 0 1 0 2.6-5.9" />
    <path d="M4 4v4.5h4.5" />
  </Svg>
);
export const IconCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);
export const IconClose = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const IconArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Svg>
);
export const IconArrowLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </Svg>
);
export const IconSettings = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Svg>
);
/** A dog bone, for "Dig deeper". */
export const IconBone = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7.5 9.5l7-0.01M7.5 14.5h9M7.5 9.5a2.5 2.5 0 1 0-2.9-1.9 2.5 2.5 0 1 0 0 4.8 2.5 2.5 0 1 0 2.9 2.1M16.5 9.5a2.5 2.5 0 1 1 2.9-1.9 2.5 2.5 0 1 1 0 4.8 2.5 2.5 0 1 1-2.9 2.1" />
  </Svg>
);
/** Paw print, used for the minimized Pip and hint button. */
export const IconPaw = (p: IconProps) => (
  <Svg {...p} stroke="none" fill="currentColor">
    <ellipse cx="12" cy="16" rx="4.6" ry="3.8" />
    <ellipse cx="5.6" cy="10.6" rx="1.9" ry="2.4" transform="rotate(-18 5.6 10.6)" />
    <ellipse cx="9.4" cy="6.6" rx="1.9" ry="2.5" transform="rotate(-6 9.4 6.6)" />
    <ellipse cx="14.6" cy="6.6" rx="1.9" ry="2.5" transform="rotate(6 14.6 6.6)" />
    <ellipse cx="18.4" cy="10.6" rx="1.9" ry="2.4" transform="rotate(18 18.4 10.6)" />
  </Svg>
);
export const IconShuffle = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.6 0 2.7-1.6 3.6-3.5M14 9.4C14.8 8 15.6 7 16.5 7H20" />
    <path d="M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5" />
  </Svg>
);
export const IconClock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 8v4.5l3 2" />
  </Svg>
);
export const IconExternal = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14 5h5v5M19 5l-8.5 8.5M10 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5V14" />
  </Svg>
);
/** GitHub's own mark, so it's filled rather than drawn in the set's line weight. */
export const IconGitHub = (p: IconProps) => (
  <Svg {...p} viewBox="0 0 16 16" fill="currentColor" stroke="none">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </Svg>
);
export const IconBulb = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 17.5h6M10 20.5h4M8.6 14.5C6.4 13 5.5 11 5.5 9.2 5.5 5.8 8.4 3.5 12 3.5s6.5 2.3 6.5 5.7c0 1.8-.9 3.8-3.1 5.3z" />
  </Svg>
);
export const IconMinus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12h14" />
  </Svg>
);
export const IconPlus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12h14M12 5v14" />
  </Svg>
);
export const IconGarden = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 20.5V11M12 13.5c-5 0-7.5-3-7.5-8 5 0 7.5 3 7.5 8zM12 11c0-4 2.5-6.5 7.5-6.5 0 4.5-2.5 6.5-7.5 6.5M7 20.5h10" />
  </Svg>
);
export const IconBurrow = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 6h18M7 6v7h10V6M12 13v7" />
  </Svg>
);
export const IconFlask = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 3.5h6M10 3.5V9l-5 8.7c-.7 1.3.1 2.8 1.6 2.8h10.8c1.5 0 2.3-1.5 1.6-2.8L14 9V3.5M7.5 14.5h9" />
  </Svg>
);
export const IconBook = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.5 4H19v16H6.5A1.5 1.5 0 0 1 5 18.5v-13A1.5 1.5 0 0 1 6.5 4zM9 8.5h6M9 12h4" />
  </Svg>
);
