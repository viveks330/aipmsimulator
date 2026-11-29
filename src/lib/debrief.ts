export interface Feedback {
  did_well: string[];
  improve: string[];
  expert_approach: string;
}

const SITE_URL = "https://www.aipmsimulator.com";

/** Plain-text version of a debrief, suitable for pasting into notes or a post. */
export function formatDebrief(scenarioTitle: string, feedback: Feedback): string {
  const bullets = (items: string[]) => items.map((s) => `• ${s}`).join("\n");
  return [
    `My AI PM Simulator debrief — ${scenarioTitle}`,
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
