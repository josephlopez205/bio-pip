/** Stops headings from breaking after a hyphen, as in "p-distance" or "Jukes–Cantor". */
export const keepHyphens = (text: string) => text.replace(/([-–])(?=\w)/g, "$1\u2060");
