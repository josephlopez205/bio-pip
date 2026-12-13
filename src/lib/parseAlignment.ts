import type { Alignment } from "@/algorithms/types";

export const MAX_TAXA = 8;
export const MAX_SITES = 200;

export type ParseResult = { ok: true; alignment: Alignment } | { ok: false; error: string };

/**
 * Reads FASTA (">Name" lines) or one "Name SEQUENCE" pair per line. Errors
 * name the line or taxon and say how to fix it, since students see them as-is.
 */
export function parseAlignment(text: string): ParseResult {
  const fail = (error: string): ParseResult => ({ ok: false, error });
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return fail("Add at least 3 sequences to get started.");

  const entries: Array<[string, string]> = [];
  if (lines.some((l) => l.startsWith(">"))) {
    if (!lines[0].startsWith(">")) return fail('The first line needs a name that starts with ">", like ">Human".');
    for (const l of lines) {
      if (l.startsWith(">")) entries.push([l.slice(1).trim().split(/\s+/)[0] ?? "", ""]);
      else entries[entries.length - 1][1] += l.replace(/\s+/g, "");
    }
  } else {
    for (const l of lines) {
      const m = l.match(/^(\S+)\s+(.+)$/);
      if (!m) return fail(`"${l.slice(0, 24)}" needs a name, a space, then its sequence.`);
      entries.push([m[1], m[2].replace(/\s+/g, "")]);
    }
  }

  if (entries.length < 3) return fail(`You need at least 3 sequences. You have ${entries.length}.`);
  if (entries.length > MAX_TAXA) return fail(`The sandbox holds up to ${MAX_TAXA} sequences. You have ${entries.length}.`);

  const sequences: Record<string, string> = Object.create(null);
  const taxa: string[] = [];
  for (const [name, raw] of entries) {
    const seq = raw.toUpperCase().replace(/U/g, "T");
    if (!name) return fail('One sequence has no name. Add one after the ">".');
    if (name.length > 16) return fail(`"${name.slice(0, 16)}…" is too long. Keep names to 16 characters.`);
    if (name in sequences) return fail(`"${name}" appears twice. Give each sequence its own name.`);
    if (!seq) return fail(`${name} has no sequence.`);
    const bad = seq.match(/[^ACGT-]/);
    if (bad) return fail(`${name} contains "${bad[0]}". Use only A, C, G, T and - for gaps.`);
    if (seq.length > MAX_SITES) return fail(`${name} has ${seq.length} letters. Keep it to ${MAX_SITES}.`);
    sequences[name] = seq;
    taxa.push(name);
  }
  const len = sequences[taxa[0]].length;
  const odd = taxa.find((t) => sequences[t].length !== len);
  if (odd)
    return fail(
      `Sequences must line up: ${taxa[0]} has ${len} letters but ${odd} has ${sequences[odd].length}. Pad with - where there are gaps.`
    );
  for (let i = 0; i < taxa.length; i++)
    for (let j = i + 1; j < taxa.length; j++) {
      const [a, b] = [sequences[taxa[i]], sequences[taxa[j]]];
      if (![...a].some((c, k) => c !== "-" && b[k] !== "-"))
        return fail(`${taxa[i]} and ${taxa[j]} never overlap, so their distance can't be measured.`);
    }
  return { ok: true, alignment: { taxa, sequences } };
}

export function formatAlignment(a: Alignment): string {
  return a.taxa.map((t) => `${t} ${a.sequences[t]}`).join("\n");
}
