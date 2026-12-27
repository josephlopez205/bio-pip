import { beforeEach, describe, expect, it } from "vitest";
import { dayKey, masteryFor, weekOf } from "./rewards";
import { migrateProgress, useProgressStore } from "./progressStore";

describe("masteryFor", () => {
  it("only lowers mastery for help, not for mistakes", () => {
    expect(masteryFor({ hints: 0, skipped: false })).toBe(3);
    expect(masteryFor({ hints: 1, skipped: false })).toBe(2);
    expect(masteryFor({ hints: 2, skipped: false })).toBe(2);
    expect(masteryFor({ hints: 3, skipped: false })).toBe(1);
    expect(masteryFor({ hints: 0, skipped: true })).toBe(1);
  });
});

describe("weekOf", () => {
  it("runs Monday to Sunday, also across a new year", () => {
    const week = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
    expect(weekOf(new Date(2026, 11, 28))).toEqual(week); // a Monday
    expect(weekOf(new Date(2027, 0, 3, 23, 59))).toEqual(week); // the Sunday after
  });
  it("uses the local day", () => {
    expect(dayKey(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("migrateProgress", () => {
  it("keeps finished sections and the place a student stopped", () => {
    const v2 = {
      schemaVersion: 2,
      completedCheckpoints: { "trees:why-trees-intro": true },
      completedSections: { "trees:why": true, "trees:read": true },
      lastSection: { trees: "read" },
      hintUsage: { why: 4 },
      quizScores: {},
    };
    expect(migrateProgress(v2, 2)).toEqual({
      mastery: { "trees:why": 1, "trees:read": 1 },
      attempts: {},
      lastSection: { trees: "read" },
      rounds: {},
    });
  });
  it("copes with an empty or very old save", () => {
    expect(migrateProgress(undefined, 0).mastery).toEqual({});
    expect(migrateProgress({ completedCheckpoints: { x: true } }, 1).mastery).toEqual({});
  });
});

describe("progress store", () => {
  const store = useProgressStore;
  beforeEach(() => store.setState({ mastery: {}, attempts: {}, lastSection: {}, rounds: {} }));

  it("never lowers mastery on a replay", () => {
    expect(store.getState().finishSection("t:a")).toBe(3);
    store.getState().updateAttempt("t:a", () => ({ skipped: true }));
    expect(store.getState().finishSection("t:a")).toBe(1);
    expect(store.getState().mastery["t:a"]).toBe(3);
  });
  it("starts each replay with a clean slate, and counts a round", () => {
    store.getState().updateAttempt("t:a", (a) => ({ hints: a.hints + 1, move: 2 }));
    expect(store.getState().finishSection("t:a")).toBe(2);
    expect(store.getState().attempts["t:a"]).toBeUndefined();
    expect(store.getState().rounds[dayKey(new Date())]).toBe(1);
  });
  it("clears one lesson without touching another", () => {
    store.setState({ mastery: { "t:a": 2, "u:a": 3 }, lastSection: { t: "a", u: "a" } });
    store.getState().resetLesson("t");
    expect(store.getState().mastery).toEqual({ "u:a": 3 });
    expect(store.getState().lastSection).toEqual({ u: "a" });
  });
});
