import { describe, expect, it } from "vitest";
import { pDistance, jukesCantor, buildDistanceMatrix } from "./distance";

describe("pDistance", () => {
  it("counts mismatches over aligned length", () => {
    expect(pDistance("AAAA", "AAAA")).toBe(0);
    expect(pDistance("AAAA", "AAAT")).toBeCloseTo(0.25);
    expect(pDistance("ACGT", "TGCA")).toBe(1);
  });

  it("ignores gap columns on either side", () => {
    expect(pDistance("AA-A", "AAAA")).toBeCloseTo(0);
    // non-gap sites are A/A, A/A, A/T -> 1 mismatch out of 3 sites
    expect(pDistance("AA-A", "AATT")).toBeCloseTo(1 / 3);
  });

  it("throws on length mismatch", () => {
    expect(() => pDistance("AA", "AAA")).toThrow();
  });
});

describe("jukesCantor", () => {
  it("is close to p for small p (little hidden change)", () => {
    expect(jukesCantor(0.01)).toBeCloseTo(0.01, 2);
  });

  it("grows faster than raw p as p increases", () => {
    const p = 0.3;
    expect(jukesCantor(p)).toBeGreaterThan(p);
  });

  it("saturates to Infinity at and beyond 0.75", () => {
    expect(jukesCantor(0.75)).toBe(Infinity);
    expect(jukesCantor(0.9)).toBe(Infinity);
  });

  it("matches the closed form -3/4 ln(1 - 4p/3)", () => {
    const p = 0.2;
    expect(jukesCantor(p)).toBeCloseTo(-0.75 * Math.log(1 - (4 / 3) * p));
  });
});

describe("buildDistanceMatrix", () => {
  it("is symmetric with zero diagonal", () => {
    const m = buildDistanceMatrix({
      taxa: ["X", "Y", "Z"],
      sequences: { X: "AAAA", Y: "AAAT", Z: "AATT" },
    });
    for (let i = 0; i < 3; i++) expect(m.values[i][i]).toBe(0);
    expect(m.values[0][1]).toBeCloseTo(m.values[1][0]);
    expect(m.values[0][1]).toBeCloseTo(0.25);
    expect(m.values[0][2]).toBeCloseTo(0.5);
  });
});
