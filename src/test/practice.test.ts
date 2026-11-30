import { describe, it, expect } from "vitest";
import { PRACTICE, focusMoves } from "@/lib/practice";
import type { Scorecard } from "@/lib/debrief";

const card = (moves: Scorecard["moves"]): Scorecard => ({ facts: [], moves });
const move = (id: string, status: "done" | "partial" | "missed", weight?: string) =>
  ({ id, label: id, status, weight, evidence: "" });

describe("focusMoves", () => {
  it("puts missed before partial, then the most important first, and skips done", () => {
    const s = card([
      move("M5", "missed", "Medium"),
      move("M2", "partial", "High"),
      move("M1", "missed", "Highest"),
      move("M3", "done", "High"),
      move("M4", "missed", "High"),
    ]);
    expect(focusMoves(2, s).map((f) => f.id)).toEqual(["M1", "M4", "M5", "M2"]);
  });

  it("returns nothing when every move is done or the scenario has no lessons", () => {
    expect(focusMoves(2, card([move("M1", "done", "Highest")]))).toEqual([]);
    expect(focusMoves(1, card([move("M1", "missed", "Highest")]))).toEqual([]);
    expect(focusMoves(2, undefined)).toEqual([]);
  });

  it("has a lesson for every Evals Before Launch move", () => {
    expect(Object.keys(PRACTICE[2]!.lessons).sort()).toEqual(["M1", "M2", "M3", "M4", "M5", "M6"]);
  });
});
