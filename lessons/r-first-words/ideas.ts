/** The ideas this lesson teaches, in order. They fill the word list, and tests use them to check nothing is asked too early. */
export interface Idea {
  id: string;
  /** The section that teaches it. */
  section: string;
  /** The bits of R that come with it. */
  words: Array<{ code: string; means: string; example: string }>;
}

export const ideas: Idea[] = [
  { id: "run", section: "say-something", words: [{ code: "+ - * /", means: "Add, take away, times, divide.", example: "310 + 285" }, { code: "( )", means: "Do this part first.", example: "(310 + 285) / 2" }] },
  { id: "name", section: "give-it-a-name", words: [{ code: "<-", means: "Store what’s on the right under the name on the left.", example: "biscuit <- 310" }] },
  { id: "text", section: "words-need-quotes", words: [{ code: '" "', means: "This is text, not the name of something stored.", example: 'coat <- "brown"' }] },
  { id: "vector", section: "a-whole-litter", words: [{ code: "c( )", means: "Combine several values into one row, called a vector.", example: "weights <- c(310, 285, 342)" }] },
  {
    id: "function",
    section: "ask-a-function",
    words: [
      { code: "mean( )", means: "The average.", example: "mean(weights)" },
      { code: "max( ) min( )", means: "The biggest and the smallest.", example: "max(weights)" },
      { code: "length( )", means: "How many values there are.", example: "length(weights)" },
      { code: "round( )", means: "Fewer decimals. The option digits says how many.", example: "round(average, digits = 1)" },
    ],
  },
  {
    id: "index",
    section: "pick-a-pup",
    words: [
      { code: "[ ]", means: "Pick from a row, by place or by label.", example: 'weights[2]  weights["Mochi"]' },
      { code: "=", means: "Inside c( ), give a value a label.", example: "c(Mochi = 342, Waffle = 298)" },
    ],
  },
  {
    id: "compare",
    section: "yes-or-no",
    words: [
      { code: "> <", means: "More than, less than. One TRUE or FALSE for each value.", example: "weights > 300" },
      { code: "==", means: "Is it the same? Two equals signs.", example: 'coats == "brown"' },
    ],
  },
  { id: "filter", section: "only-the-heavy-ones", words: [{ code: "x[x > 300]", means: "Keep only the values where the answer is TRUE.", example: "weights[weights > 300]" }] },
  {
    id: "plot",
    section: "draw-it",
    words: [
      { code: "barplot( )", means: "Draw one bar for each value.", example: "barplot(genes)" },
      { code: "main  ylab", means: "The title, and the label up the side.", example: 'barplot(genes, main = "Gene readings", ylab = "Reading")' },
    ],
  },
];
