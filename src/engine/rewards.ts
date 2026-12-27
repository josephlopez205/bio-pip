/** The game rules, kept free of storage and UI so they're easy to read and test. */

/** 1 dug up, 2 brushed, 3 polished. */
export type Mastery = 1 | 2 | 3;

export const MASTERY: ReadonlyArray<{ level: Mastery; name: string }> = [
  { level: 1, name: "Dug up" },
  { level: 2, name: "Brushed" },
  { level: 3, name: "Polished" },
];

export const masteryName = (level: Mastery) => MASTERY[level - 1].name;

/** Rounds that make up a day's goal. */
export const DAILY_GOAL = 3;

/** Only help lowers mastery. Wrong tries never do, so guessing stays safe. */
export function masteryFor({ hints, skipped }: { hints: number; skipped: boolean }): Mastery {
  if (skipped || hints >= 3) return 1;
  return hints > 0 ? 2 : 3;
}

/** A calendar day in the student's own time zone, e.g. "2026-12-27". */
export function dayKey(d: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** The seven days of the week `d` falls in, Monday first. */
export function weekOf(d: Date): string[] {
  const sinceMonday = (d.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - sinceMonday + i)));
}
