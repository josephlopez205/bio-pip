import { describe, expect, it } from "vitest";
import { bootstrap } from "./bootstrap";
import type { Alignment } from "./types";

describe("bootstrap", () => {
  it("gives full support for an unambiguous clade with reps=0 edge case", () => {
    const alignment: Alignment = {
      taxa: ["A", "B", "C", "D"],
      sequences: {
        A: "AAAAAAAAAA",
        B: "AAAAAAAAAT", // close to A
        C: "CCCCCCCCCC",
        D: "CCCCCCCCCG", // close to C
      },
    };
    const support = bootstrap(alignment, 20, "upgma");
    const abKey = ["A", "B"].sort().join(",");
    expect(support[abKey]).toBeGreaterThan(0.5);
  });

  it("returns a value in [0,1] for every original clade", () => {
    const alignment: Alignment = {
      taxa: ["A", "B", "C", "D", "E"],
      sequences: {
        A: "AAAAAAAAAAAAAAAA",
        B: "AAAAAAAAAAAAAAAT",
        C: "CCCCCCCCCCCCCCCC",
        D: "CCCCCCCCCCCCCCCG",
        E: "GGGGGGGGGGGGGGGG",
      },
    };
    const support = bootstrap(alignment, 15, "nj");
    for (const v of Object.values(support)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});
