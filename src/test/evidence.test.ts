import { describe, it, expect } from "vitest";
import { extractEvidence, stripEvidence } from "@/lib/evidence";

describe("extractEvidence", () => {
  it("removes a marker on its own line and returns the card id", () => {
    const r = extractEvidence("Here's the dashboard — 94% in demos.\n[[EVIDENCE:e1]]");
    expect(r.text).toBe("Here's the dashboard — 94% in demos.");
    expect(r.ids).toEqual(["e1"]);
  });

  it("handles several markers and mixed case", () => {
    const r = extractEvidence("One [[EVIDENCE:E2]] two\n\n[[evidence:e3]]");
    expect(r.ids).toEqual(["e2", "e3"]);
    expect(r.text).not.toMatch(/EVIDENCE/i);
  });

  it("hides a marker that is still streaming in", () => {
    for (const partial of ["[", "[[", "[[EVI", "[[EVIDENCE:", "[[EVIDENCE:e"]) {
      expect(extractEvidence(`Take a look.\n${partial}`).text).toBe("Take a look.");
    }
  });

  it("leaves normal text alone", () => {
    const text = "Customers get 30 days (was 14) to send documents.";
    expect(extractEvidence(text)).toEqual({ text, ids: [] });
    expect(stripEvidence(text)).toBe(text);
  });
});
