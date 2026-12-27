import type { ReactNode } from "react";

/** Text with `backticks` turned into code. */
export const withCode = (text: string): ReactNode =>
  text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
