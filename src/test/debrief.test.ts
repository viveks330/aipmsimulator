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
