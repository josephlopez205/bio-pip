import { describe, expect, it } from "vitest";
import { formatAlignment, parseAlignment } from "./parseAlignment";

const err = (t: string) => {
  const r = parseAlignment(t);
  return r.ok ? null : r.error;
};

describe("parseAlignment", () => {
  it("reads name/sequence lines and round-trips", () => {
    const r = parseAlignment("A ACGT\nB acgu\n\nC AC-T");
    expect(r.ok && r.alignment.sequences.B).toBe("ACGT");
    if (r.ok) expect(parseAlignment(formatAlignment(r.alignment))).toEqual(r);
  });
  it("reads wrapped FASTA", () => {
    const r = parseAlignment(">A desc\nAC\nGT\n>B\nACGA\n>C\nACGC");
    expect(r.ok && r.alignment.taxa).toEqual(["A", "B", "C"]);
    expect(r.ok && r.alignment.sequences.A).toBe("ACGT");
  });
  it("explains each problem", () => {
    expect(err("")).toMatch(/at least 3/);
    expect(err("A AC\nB AC")).toMatch(/You have 2/);
    expect(err("A AC\nB AC\nC ACG")).toMatch(/C has 3/);
    expect(err("A AC\nA AC\nC AC")).toMatch(/appears twice/);
    expect(err("A AC\nB AX\nC AC")).toMatch(/B contains "X"/);
    expect(err("A A-\nB -C\nC AC")).toMatch(/never overlap/);
    expect(err(Array.from({ length: 9 }, (_, i) => `T${i} AC`).join("\n"))).toMatch(/up to 8/);
  });
  it("accepts names that collide with object built-ins", () => {
    expect(parseAlignment("constructor AC\ntoString AG\nB AC").ok).toBe(true);
  });
});
