import type { Stored } from "./types";

export interface Explained {
  /** R's own words, tidied: no file name, no copy of the code. */
  says: string;
  /** What that means and what to try, in one or two short sentences. */
  means: string;
  /** Where R stopped reading, as a position in the code. Past the end when something is missing there. */
  at?: number;
}

/** Letters to change, add or drop to turn one word into the other. */
function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Brackets still open at the end, ignoring anything inside quotes. */
function openBrackets(code: string): string[] {
  const open: string[] = [];
  for (const ch of code.replace(/"[^"]*"|'[^']*'/g, "")) {
    if (ch === "(" || ch === "[") open.push(ch);
    else if (ch === ")" || ch === "]") open.pop();
  }
  return open;
}

/** Turn R's error message into something a first-day coder can act on. */
export function explainError(message: string, code: string, stored: Stored[] = []): Explained {
  const place = message.match(/^<text>:(\d+):(\d+): ([^\n]*)/);
  const says = place ? place[3] : message;

  let at: number | undefined;
  if (place) {
    const lines = code.split("\n");
    const [line, col] = [Number(place[1]) - 1, Number(place[2]) - 1];
    at = line >= lines.length ? code.length : lines.slice(0, line).join("\n").length + (line ? 1 : 0) + Math.max(col, 0);
  }
  const say = (means: string): Explained => ({ says, means, at });

  // Round brackets run a function, square ones pick from a row. Mixing them up gives R's strangest messages.
  const called = stored.find((s) => new RegExp(`\\b${s.name.replace(/\./g, "\\.")}\\(`).test(code));
  if (called && !place) return say(`\`${called.name}\` is something you stored, not a function. To pick from it, use square brackets: [ ]`);
  if (says.includes("of type 'closure' is not subsettable") || says.includes("of type 'builtin' is not subsettable"))
    return say("Functions like mean need round brackets: ( ). Square ones are for picking from a row.");
  if (says === "incorrect number of dimensions") return say("Ask for one place at a time, with one number in the brackets.");
  if (says.includes("'=>' is disabled")) return say("For “more than”, write > on its own. Leave out the =.");

  const missing = says.match(/^object '(.+)' not found/);
  if (missing) {
    const word = missing[1];
    const near = stored.find((s) => s.name !== word && editDistance(s.name.toLowerCase(), word.toLowerCase()) <= (word.length > 3 ? 2 : 0));
    if (near?.name.toLowerCase() === word.toLowerCase()) return say(`R remembers \`${near.name}\`, not \`${word}\`. Capitals count.`);
    if (near) return say(`R doesn’t remember \`${word}\`. Did you mean \`${near.name}\`?`);
    return say(`R looked for something named \`${word}\` and found nothing. If it’s a word, give it quotes. If it’s a name, store it first.`);
  }
  if (says.startsWith("could not find function")) {
    const name = says.match(/"(.+)"/)?.[1] ?? "that";
    return say(`R doesn’t know a function called ${name}. Check the spelling and the capitals.`);
  }
  if (says.includes("INCOMPLETE_STRING")) return say("A quote opens here and never closes. Add the second one.");
  if (says === "unexpected input") return say("R can’t read this character. If it’s a curly quote, type a straight one: \"");
  if (says === "unexpected end of input") {
    const open = openBrackets(code);
    if (open.length > 0) return say(`A bracket is still open. Add ${open[open.length - 1] === "(" ? ")" : "]"} to close it.`);
    return say("The line stops too soon. R is still waiting for the next part.");
  }
  if (says === "unexpected ')'" || says === "unexpected ']'") return say("One closing bracket too many. Each one needs a partner that opens.");
  if (says === "unexpected ','") {
    if (at !== undefined && /\d$/.test(code.slice(0, at)) && /^,\d{3}\b/.test(code.slice(at)))
      return say("Write big numbers without a comma, like 1000. To list several numbers, use c( ).");
    return say("Commas only work inside brackets, like c(1, 2).");
  }
  if (/^unexpected '[<>]'/.test(says)) return say("A comparison needs something on its left. Compare what with that number?");
  if (/^unexpected (numeric constant|string constant|symbol)/.test(says)) {
    if (at !== undefined && openBrackets(code.slice(0, at)).length > 0) return say("Something is missing just before this. Between two values in brackets, it’s usually a comma.");
    if (says === "unexpected symbol") return say("Two things sit side by side with nothing joining them. Names can’t have spaces, and maths needs a sign.");
    return say("Something is missing just before this, like a sign or an arrow.");
  }
  if (says === "unexpected assignment") return say("The arrow has nothing on its left. Put a name there.");
  if (says.startsWith("invalid (do_set)")) return say("The arrow points at a value. Put the name on the left and the value on the right.");
  if (says === "non-numeric argument to binary operator") return say("R can’t do maths with text. Quotes turn a number into text, so take them off.");
  if (/^argument \d+ is empty/.test(says)) return say("There’s a comma with nothing after it. Add a value, or take the comma out.");
  return say("R got stuck on this line. Compare it with the last one that worked, one piece at a time.");
}
