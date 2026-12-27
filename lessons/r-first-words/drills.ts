import type { RTask } from "@/r/task";

/** Endless practice: each skill makes a fresh question every time, with new pups and numbers. */
export interface Drill {
  id: string;
  name: string;
  /** What it practises, for its button. */
  about: string;
  make: () => RTask;
}

const any = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const PUPS = ["Biscuit", "Pretzel", "Mochi", "Waffle", "Peanut", "Noodle", "Pickle", "Dumpling"] as const;
const COATS = ["brown", "white", "black", "cream", "golden", "spotted"] as const;

function some<T>(list: readonly T[], n: number): T[] {
  const left = [...list];
  return Array.from({ length: n }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
}
const weight = () => between(240, 380);
const row = (n: number) => some(Array.from({ length: 141 }, (_, i) => 240 + i), n);
const same = (a: string, b: string) => `isTRUE(all.equal(${a}, ${b}))`;

let count = 0;
const drill = (t: Omit<RTask, "id" | "mode">): RTask => ({ id: `drill-${++count}`, mode: "type", ...t });

const sums = [
  () => {
    const [a, b] = some(PUPS, 2);
    const [x, y] = row(2);
    return drill({
      ask: `${a} weighs ${x} g and ${b} weighs ${y} g. How heavy are they together?`,
      uses: ["run"], solution: `${x} + ${y}`, gap: `${x} ____`, decoys: ["*", "-"], check: same(".value", `${x + y}`),
      hint: "Together means add.", yes: `${x + y} g together.`,
    });
  },
  () => {
    const [a, b] = some(PUPS, 2);
    const [y, x] = row(2).sort((p, q) => p - q);
    return drill({
      ask: `${a} weighs ${x} g and ${b} weighs ${y} g. How much heavier is ${a}?`,
      uses: ["run"], solution: `${x} - ${y}`, gap: `____ ${y}`, decoys: ["+", "/"], check: same(".value", `${x - y}`),
      hint: "Take the smaller weight away from the bigger one.", yes: `${x - y} g heavier.`,
    });
  },
  () => {
    const [n, g] = [between(3, 9), between(3, 9) * 10];
    return drill({
      ask: `${n} pups each eat ${g} g of food. How much food is that?`,
      uses: ["run"], solution: `${n} * ${g}`, gap: `${n} ____`, decoys: ["+", "/"], check: same(".value", `${n * g}`),
      hint: "It’s one number times the other. R’s “times” is a star.", yes: `${n * g} g of food.`,
    });
  },
  () => {
    const [n, g] = [between(3, 8), between(25, 35) * 10];
    return drill({
      ask: `A litter of ${n} weighs ${n * g} g in all. What does one pup weigh on average?`,
      uses: ["run"], solution: `${n * g} / ${n}`, gap: `${n * g} ____`, decoys: ["*", "-"], check: same(".value", `${g}`),
      hint: "Share the total between the pups. Dividing uses a slash.", yes: `${g} g each, on average.`,
    });
  },
];

const names = [
  () => {
    const pup = any(PUPS);
    const [n, w] = [pup.toLowerCase(), weight()];
    return drill({
      ask: `${pup} weighs ${w} g. Store that as \`${n}\`.`,
      uses: ["name"], solution: `${n} <- ${w}`, gap: `${n} ____`, decoys: ["+", "-"], check: same(n, `${w}`),
      hint: "Name, arrow, value.", yes: `${n} is on the shelf.`,
    });
  },
  () => {
    const [a, b] = some(PUPS, 2).map((p) => p.toLowerCase());
    const [x, y] = row(2);
    return drill({
      ask: `R has stored \`${a}\` and \`${b}\`. Add them, using their names.`,
      uses: ["run", "name"], setup: `${a} <- ${x}; ${b} <- ${y}`, solution: `${a} + ${b}`, gap: `____ ${b}`, decoys: ["<-", b], check: same(".value", `${x + y}`),
      hint: "A stored name works anywhere a number would.", yes: "R swapped each name for its value.",
    });
  },
  () => {
    const n = any(PUPS).toLowerCase();
    const [w, g] = [weight(), between(1, 6) * 5];
    return drill({
      ask: `\`${n}\` holds a weight, and that pup gained ${g} g. Add it on, and store the result as \`${n}\` again.`,
      uses: ["run", "name"], setup: `${n} <- ${w}`, solution: `${n} <- ${n} + ${g}`, gap: `${n} <- ____`, decoys: ["-", `${w - 5}`], check: same(n, `${w + g}`),
      hint: "The right side is worked out first. Use the name on both sides.", yes: `${n} holds ${w + g} now.`,
    });
  },
];

const words = [
  () => {
    const c = any(COATS);
    return drill({
      ask: `Store the word ${c} under the name \`coat\`.`,
      uses: ["name", "text"], solution: `coat <- "${c}"`, gap: "coat <- ____", decoys: [c, '"coat"'], check: same("coat", `"${c}"`),
      hint: "Is it a word, or something R has stored? Words need quotes.", yes: "The name is bare, and the word wears quotes.",
    });
  },
  () => {
    const p = any(PUPS);
    return drill({
      ask: `Store the word ${p} under the name \`winner\`.`,
      uses: ["name", "text"], solution: `winner <- "${p}"`, gap: "winner ____", decoys: [p, "+"], check: same("winner", `"${p}"`),
      hint: "Name, arrow, then the word in quotes.", yes: `winner holds "${p}".`,
    });
  },
];

const rows = [
  () => {
    const w = row(3);
    const last = `, ${w[2]})`;
    return drill({
      ask: `Three pups weigh ${w.join(", ")} g, in that order. Store them in one row called \`weights\`.`,
      uses: ["name", "vector"], solution: `weights <- c(${w.join(", ")})`, gap: `weights <- ____${w[0]}, ${w[1]}${last}`, decoys: ["(", "+"], check: same("weights", `c(${w.join(", ")})`),
      hint: "Combine them with c( ), with commas between.", yes: "Three values under one name.",
    });
  },
  () => {
    const p = some(PUPS, 3);
    return drill({
      ask: `Store ${p[0]}, ${p[1]} and ${p[2]} in one row called \`pups\`, in that order.`,
      uses: ["name", "text", "vector"], solution: `pups <- c("${p.join('", "')}")`, gap: `pups <- c("${p[0]}", ____)`, decoys: [p[2], "+"], check: same("pups", `c("${p.join('", "')}")`),
      hint: "Each word needs its own quotes, and a comma goes between words.", yes: "Every word wears its own quotes.",
    });
  },
];

const whole = [
  () => {
    const [w, g] = [row(4), between(1, 5) * 10];
    return drill({
      ask: `Every pup gains ${g} g. Show all the new weights.`,
      uses: ["run", "vector"], setup: `weights <- c(${w.join(", ")})`, solution: `weights + ${g}`, gap: "weights ____", decoys: ["*", "<-"], check: same(".value", `c(${w.map((x) => x + g).join(", ")})`),
      hint: "Do it to the whole row at once, using its name.", yes: `R added ${g} to every pup.`,
    });
  },
  () => {
    const w = row(4);
    return drill({
      ask: "Turn all the weights from grams into kilograms, and store them as `kilos`.",
      uses: ["run", "name", "vector"], setup: `weights <- c(${w.join(", ")})`, solution: "kilos <- weights / 1000", gap: "kilos <- ____", decoys: ["*", "100"], check: same("kilos", `c(${w.map((x) => x / 1000).join(", ")})`),
      hint: "There are 1000 grams in a kilogram. Divide the whole row.", yes: "One division, and every pup is in kilograms.",
    });
  },
];

const mends = [
  () => {
    const w = row(3);
    return drill({
      ask: "This row of weights won’t run. Mend it.",
      uses: ["name", "vector"], starter: `weights <- c(${w[0]}, ${w[1]} ${w[2]})`, solution: `weights <- c(${w.join(", ")})`, gap: `weights <- c(${w[0]}, ${w[1]}____ ${w[2]})`, decoys: ["+", ")"], check: same("weights", `c(${w.join(", ")})`),
      hint: "What goes between two values?", yes: "The missing comma was the trouble.",
    });
  },
  () => {
    const c = any(COATS);
    return drill({
      ask: `R says it can’t find ${c}. Mend the line so \`coat\` holds that word.`,
      uses: ["name", "text"], starter: `coat <- ${c}`, solution: `coat <- "${c}"`, gap: "coat <- ____", decoys: [c, '"coat"'], check: same("coat", `"${c}"`),
      hint: "R thinks it’s a name. What tells it that this is a word?", yes: "Quotes, and R takes the word as it is.",
    });
  },
  () => {
    const w = row(3);
    return drill({
      ask: "This line stops too soon. Finish it.",
      uses: ["name", "vector"], starter: `weights <- c(${w.join(", ")}`, solution: `weights <- c(${w.join(", ")})`, gap: `weights <- c(${w.join(", ")}____`, decoys: ["(", ","], check: same("weights", `c(${w.join(", ")})`),
      hint: "Something was opened and never closed.", yes: "Every bracket that opens has to close.",
    });
  },
  () => {
    const [x, y] = row(2);
    return drill({
      ask: "R refuses to add these. Mend the line.",
      uses: ["run", "text"], starter: `"${x}" + ${y}`, solution: `${x} + ${y}`, gap: `____ + ${y}`, decoys: [`"${x}"`, "c("], check: same(".value", `${x + y}`),
      hint: "One of these numbers is dressed up as text.", yes: "Without quotes, it’s a number again.",
    });
  },
];

const row5 = () => row(5);
const store = (name: string, w: number[]) => `${name} <- c(${w.join(", ")})`;
const labelled = (p: readonly string[], w: number[]) => `weights <- c(${p.map((n, i) => `${n} = ${w[i]}`).join(", ")})`;
const bare = (goal: string) => `isTRUE(all.equal(unname(.value), ${goal}))`;

const asks = [
  () => {
    const w = row5();
    const [fn, question, answer] = any([
      ["mean", "What’s the average weight?", w.reduce((a, b) => a + b, 0) / 5],
      ["max", "How heavy is the heaviest pup?", Math.max(...w)],
      ["min", "How heavy is the lightest pup?", Math.min(...w)],
      ["length", "How many pups are in the row?", 5],
    ] as const);
    return drill({
      ask: `${question} They’re all in \`weights\`.`,
      uses: ["function"], setup: store("weights", w), solution: `${fn}(weights)`, gap: "____weights)", decoys: ["mean(", "max(", "min(", "length("].filter((f) => f !== `${fn}(`).slice(0, 2), check: same(".value", `${answer}`),
      hint: "Your functions so far: mean, max, min and length.", yes: `${fn}( ) was the one to ask.`,
    });
  },
  () => {
    const n = 200 + Math.floor(Math.random() * 1e6) / 1e4;
    const d = any([0, 1, 2]);
    return drill({
      ask: `Round \`average\` to ${d === 0 ? "a whole number (0 decimals)" : `${d} decimal${d > 1 ? "s" : ""}`}.`,
      uses: ["function"], setup: `average <- ${n}`, solution: `round(average, digits = ${d})`, gap: "round(average, ____)", decoys: [`${d + 1}`], check: same(".value", `round(${n}, ${d})`),
      hint: "The option is digits, with an equals sign.", yes: "Much easier to read.",
    });
  },
];

const picks = [
  () => {
    const [w, i] = [row5(), between(1, 5)];
    return drill({
      ask: `Pick the ${["first", "second", "third", "fourth", "fifth"][i - 1]} value in \`weights\`.`,
      uses: ["index"], setup: store("weights", w), solution: `weights[${i}]`, gap: "weights____", decoys: [`${w[i - 1]}`], check: same(".value", `${w[i - 1]}`),
      hint: "Square brackets, with the place inside.", yes: `${w[i - 1]} g, from place ${i}.`,
    });
  },
  () => {
    const [p, w, i] = [some(PUPS, 4), row(4), between(0, 3)];
    return drill({
      ask: `How much does ${p[i]} weigh? Ask by label.`,
      uses: ["text", "index"], setup: labelled(p, w), solution: `weights["${p[i]}"]`, gap: "weights[____]", decoys: [p[i]], check: bare(`${w[i]}`),
      hint: "Square brackets, with the label in quotes.", yes: `${w[i]} g. No counting needed.`,
    });
  },
];

/** A cut-off that no pup sits on, with some on each side. */
const cutFor = (w: number[]) => {
  const [a, b] = [...w].sort((x, y) => x - y).slice(1, 3);
  return Math.ceil((a + b) / 2) === b ? a + 0.5 : Math.ceil((a + b) / 2);
};
const yesNo = (list: boolean[]) => `c(${list.map((b) => (b ? "TRUE" : "FALSE")).join(", ")})`;

const questions = [
  () => {
    const w = row5();
    const [cut, more] = [cutFor(w), Math.random() < 0.5];
    const sign = more ? ">" : "<";
    return drill({
      ask: `Which pups weigh ${more ? "more" : "less"} than ${cut} g? Get a TRUE or FALSE for each.`,
      uses: ["compare"], setup: store("weights", w), solution: `weights ${sign} ${cut}`, gap: "weights ____", decoys: [more ? "<" : ">", "<-"], check: same(".value", yesNo(w.map((x) => (more ? x > cut : x < cut)))),
      hint: "The open side of the sign faces the bigger thing.", yes: "One answer per pup.",
    });
  },
  () => {
    const c = some(COATS, 3);
    const coats = [c[0], c[1], c[0], c[2]];
    return drill({
      ask: `Whose coat is ${c[0]}? Get a TRUE or FALSE for each value in \`coats\`.`,
      uses: ["text", "compare"], setup: `coats <- c("${coats.join('", "')}")`, solution: `coats == "${c[0]}"`, gap: "coats ____", decoys: ["=", c[0]], check: same(".value", yesNo(coats.map((x) => x === c[0]))),
      hint: "Two equals signs ask a question, and a word needs quotes.", yes: "First and third.",
    });
  },
];

const filters = [
  () => {
    const w = row5();
    const [cut, more] = [cutFor(w), Math.random() < 0.5];
    const sign = more ? ">" : "<";
    return drill({
      ask: `Show only the weights ${more ? "over" : "under"} ${cut} g.`,
      uses: ["filter"], setup: store("weights", w), solution: `weights[weights ${sign} ${cut}]`, gap: "weights[____]", decoys: [more ? "<" : ">"], check: same(".value", `c(${w.filter((x) => (more ? x > cut : x < cut)).join(", ")})`),
      hint: "The question goes inside the square brackets, with the row’s name in it.", yes: "Only the TRUE ones stayed.",
    });
  },
  () => {
    const [p, w] = [some(PUPS, 5), row5()];
    const cut = cutFor(w);
    return drill({
      ask: `Show the names of the pups over ${cut} g. Names are in \`pups\`, and weights in \`weights\`.`,
      uses: ["filter"], setup: `pups <- c("${p.join('", "')}"); ${store("weights", w)}`, solution: `pups[weights > ${cut}]`, gap: "pups[____]", decoys: ["pups", "<"], check: same(".value", `c("${p.filter((_, i) => w[i] > cut).join('", "')}")`),
      hint: "Pick from pups, but ask about weights.", yes: "Asked about one row, picked from another.",
    });
  },
];

const drawings = [
  () => {
    const title = any(["Our pups", "New litter", "Week one", "Weigh-in"]);
    return drill({
      ask: `Draw \`weights\` as bars, with the title ${title}.`,
      uses: ["text", "plot"], setup: labelled(some(PUPS, 4), row(4)), solution: `barplot(weights, main = "${title}")`, gap: "barplot(weights, ____)", decoys: ["ylab"], check: `identical(.plot$main, "${title}") && identical(.plot$height, weights)`,
      hint: "The row first, then the option main with your words in quotes.", yes: "Drawn, with a title.",
    });
  },
  () => {
    const side = any(["Grams", "Weight"]);
    return drill({
      ask: `Draw \`weights\` as bars, with ${side} as the label up the side.`,
      uses: ["text", "plot"], setup: labelled(some(PUPS, 4), row(4)), solution: `barplot(weights, ylab = "${side}")`, gap: "barplot(weights, ____)", decoys: ["main"], check: `identical(.plot$ylab, "${side}") && identical(.plot$height, weights)`,
      hint: "The option for the side label is ylab.", yes: "Now the bars say what they measure.",
    });
  },
];

const oneOf = (makers: Array<() => RTask>) => () => any(makers)();

export const drills: Drill[] = [
  { id: "sums", name: "Sums", about: "+ - * /", make: oneOf(sums) },
  { id: "names", name: "Names", about: "<-", make: oneOf(names) },
  { id: "words", name: "Words", about: "\" \"", make: oneOf(words) },
  { id: "rows", name: "Rows", about: "c( )", make: oneOf(rows) },
  { id: "whole", name: "Whole litters", about: "weights + 20", make: oneOf(whole) },
  { id: "asks", name: "Functions", about: "mean( )", make: oneOf(asks) },
  { id: "picks", name: "Picking", about: "[ ]", make: oneOf(picks) },
  { id: "questions", name: "Yes or no", about: "> < ==", make: oneOf(questions) },
  { id: "filters", name: "Filters", about: "x[x > 300]", make: oneOf(filters) },
  { id: "drawings", name: "Plots", about: "barplot( )", make: oneOf(drawings) },
  { id: "mend", name: "Mend it", about: "broken lines", make: oneOf(mends) },
];
