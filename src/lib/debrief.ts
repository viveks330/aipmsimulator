export type MoveStatus = "done" | "partial" | "missed";

/** Scenario-specific scorecard (only for scenarios that define a rubric). */
export interface Scorecard {
  facts: { id: string; label: string; found: boolean; evidence: string }[];
  moves: { id: string; label: string; weight?: string; status: MoveStatus; evidence: string }[];
}

export interface Feedback {
  did_well: string[];
  improve: string[];
  expert_approach: string;
  scorecard?: Scorecard;
}

const SITE_URL = "https://www.aipmsimulator.com";

/** One-line summary of a scorecard, e.g. "3 of 5 key facts uncovered · 4 of 6 expert moves done". */
export function scorecardSummary(s: Scorecard): string {
  const found = s.facts.filter((f) => f.found).length;
  const done = s.moves.filter((m) => m.status === "done").length;
  return `${found} of ${s.facts.length} key facts uncovered · ${done} of ${s.moves.length} expert moves done`;
}

/** Plain-text version of a debrief, suitable for pasting into notes or a post. */
export function formatDebrief(scenarioTitle: string, feedback: Feedback): string {
  const bullets = (items: string[]) => items.map((s) => `• ${s}`).join("\n");
  return [
    `My AI PM Simulator debrief — ${scenarioTitle}`,
    ...(feedback.scorecard ? [`Scorecard: ${scorecardSummary(feedback.scorecard)}`] : []),
    "",
    "What I did well:",
    bullets(feedback.did_well),
    "",
    "What to improve:",
    bullets(feedback.improve),
    "",
    "What an experienced AI PM would do:",
    feedback.expert_approach,
    "",
    `Practice it yourself: ${SITE_URL}`,
  ].join("\n");
}
