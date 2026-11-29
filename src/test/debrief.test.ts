import { describe, it, expect } from "vitest";
import { formatDebrief } from "@/lib/debrief";

describe("formatDebrief", () => {
  it("includes title, every bullet, the expert approach, and the site link", () => {
    const text = formatDebrief("RAG Gone Wrong", {
      did_well: ["Asked for retrieval logs", "Framed the user impact"],
      improve: ["Define a success metric"],
      expert_approach: "Start with an eval set before touching the prompt.",
    });

    expect(text.startsWith("My AI PM Simulator debrief — RAG Gone Wrong")).toBe(true);
    expect(text).toContain("• Asked for retrieval logs\n• Framed the user impact");
    expect(text).toContain("What to improve:\n• Define a success metric");
    expect(text).toContain("Start with an eval set before touching the prompt.");
    expect(text.trim().endsWith("https://www.aipmsimulator.com")).toBe(true);
  });
});

describe("formatDebrief with a scorecard", () => {
  it("adds a one-line scorecard summary under the title", () => {
    const text = formatDebrief("Evals Before Launch", {
      did_well: ["Asked Emma what good looks like"],
      improve: ["Plan for missed content"],
      expert_approach: "Define good with the expert first.",
      scorecard: {
        facts: [
          { id: "F1", label: "a", found: true, evidence: "" },
          { id: "F2", label: "b", found: false, evidence: "" },
        ],
        moves: [
          { id: "M1", label: "c", status: "done", evidence: "" },
          { id: "M2", label: "d", status: "partial", evidence: "" },
          { id: "M3", label: "e", status: "missed", evidence: "" },
        ],
      },
    });
    expect(text.split("\n")[1]).toBe("Scorecard: 1 of 2 key facts uncovered · 1 of 3 expert moves done");
  });
});
