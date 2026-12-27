import { useEffect, useRef } from "react";

const PAIRS: Record<string, string> = { "(": ")", "[": "]", '"': '"' };
const CLOSERS = new Set([")", "]", '"']);

/** Type for the student, in a way the browser's own undo understands. */
function typeInto(el: HTMLInputElement | HTMLTextAreaElement, text: string, caretBack = 0) {
  el.focus();
  document.execCommand("insertText", false, text);
  if (caretBack) el.setSelectionRange(el.selectionEnd! - caretBack, el.selectionEnd! - caretBack);
}

interface RInputProps {
  value: string;
  onChange: (code: string) => void;
  onEnter: () => void;
  label: string;
  /** A small box inside a line, for filling a gap. */
  inline?: boolean;
  disabled?: boolean;
}

/** Where a line of R is typed: brackets and quotes come in pairs, and phones leave the spelling alone. */
export function RInput({ value, onChange, onEnter, label, inline = false, disabled = false }: RInputProps) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  // React's onBeforeInput can't stop phone keyboards reliably, so listen to the real event.
  useEffect(() => {
    const el = ref.current!;
    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType !== "insertText" || !e.data || e.data.length !== 1) return;
      const straight = e.data.replace(/[“”„]/, '"').replace(/[‘’]/, "'");
      const next = el.value[el.selectionEnd!] ?? "";
      const nothingSelected = el.selectionStart === el.selectionEnd;
      if (CLOSERS.has(straight) && next === straight && nothingSelected) {
        e.preventDefault();
        el.setSelectionRange(el.selectionEnd! + 1, el.selectionEnd! + 1);
        return;
      }
      // An odd number of quotes means this one closes the last, so it needs no partner.
      const closesQuote = straight === '"' && (el.value.match(/"/g)?.length ?? 0) % 2 === 1;
      // In a gap, the partner may already be waiting in the rest of the line.
      if (PAIRS[straight] && !inline && nothingSelected && !closesQuote && !/[\w"(]/.test(next)) {
        e.preventDefault();
        typeInto(el, straight + PAIRS[straight], 1);
      } else if (straight !== e.data) {
        e.preventDefault();
        typeInto(el, straight);
      }
    };
    el.addEventListener("beforeinput", onBeforeInput);
    return () => el.removeEventListener("beforeinput", onBeforeInput);
  }, [inline]);

  // Long lines wrap on phones, so let the box grow with them.
  useEffect(() => {
    if (inline) return;
    const el = ref.current!;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 4}px`;
  }, [value, inline]);

  const props = {
    ref,
    value,
    disabled,
    "aria-label": label,
    autoCapitalize: "none",
    autoCorrect: "off",
    autoComplete: "off",
    spellCheck: false,
    enterKeyHint: "go" as const,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\n/g, " ")),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
      e.preventDefault();
      if (!e.repeat) onEnter();
    },
  };
  return inline ? (
    <input type="text" className="r-gap" style={{ width: `${Math.max(value.length + 2, 7)}ch` }} {...props} />
  ) : (
    <textarea className="r-line" rows={1} {...props} />
  );
}

/** The signs that hide on a phone keyboard. Shown on touch screens only. */
export function RKeys() {
  const press = (text: string, back = 0) => {
    const el = document.activeElement;
    const target = el?.matches(".r-line, .r-gap") ? el : document.querySelector(".r-line, .r-gap");
    if (!target) return;
    // Same rule as typing: a gap gets only the opening bracket.
    if (target.matches(".r-gap") && text.endsWith("()")) typeInto(target as HTMLInputElement, text.slice(0, -1));
    else typeInto(target as HTMLInputElement, text, back);
  };
  const keys: Array<[string, string, string, number?]> = [
    ["<-", " <- ", "arrow"],
    ['" "', '""', "quotes", 1],
    ["c( )", "c()", "c with brackets", 1],
    [",", ", ", "comma"],
    ["[ ]", "[]", "square brackets", 1],
    ["=", " = ", "equals"],
    [">", " > ", "more than"],
    ["<", " < ", "less than"],
    ["( )", "()", "brackets", 1],
    ["+", " + ", "plus"],
    ["-", " - ", "minus"],
    ["*", " * ", "times"],
    ["/", " / ", "divide"],
  ];
  return (
    <div className="r-keys" role="group" aria-label="Signs">
      {keys.map(([shown, text, name, back]) => (
        // Keep the keyboard up: pressing a key mustn't take the focus.
        <button key={shown} type="button" aria-label={name} onPointerDown={(e) => e.preventDefault()} onClick={() => press(text, back)}>
          {shown}
        </button>
      ))}
    </div>
  );
}
