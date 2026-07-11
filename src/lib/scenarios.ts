export type ScenarioId = 1 | 2 | 3 | 4 | 5;

export interface Character {
  name: string;
  initials: string;
  title: string;
  personality: string;
  color: string; // tailwind bg class
}

export interface Scenario {
  id: ScenarioId;
  code: string; // SCENARIO 01
  title: string;
  shortDescription: string;
  difficulty: string;
  time: string;
  situation: string[];
  role: string;
  goal: string;
  characters: Character[];
  openingScene: string;
  iconKey: "rag" | "evals" | "economics" | "safety" | "adoption";
}

export const SCENARIOS: Scenario[] = [
  {
    id: 1,
    code: "SCENARIO 01",
    iconKey: "rag",
    title: "RAG Gone Wrong",
    shortDescription:
      "Your chatbot is giving users wrong answers post-launch. Diagnose the problem and lead the fix.",
    difficulty: "Intermediate",
    time: "~10 min",
    situation: [
      "It's been three weeks since your team launched an AI-powered customer support chatbot built on a RAG (Retrieval-Augmented Generation) pipeline. Early metrics looked promising, but in the last few days, a wave of support tickets has landed: users are reporting that the bot is giving them confidently wrong answers.",
      "The Head of Customer Success has called an emergency meeting — and she's brought the AI engineer who built the system.",
      "You're the PM on this product. It's your job to lead the conversation: figure out what's actually broken, cut through the defensiveness and the urgency, and leave this meeting with a prioritized plan to fix it.",
    ],
    role: "Senior PM, AI Products",
    goal: "Identify the most likely root cause of the chatbot's failures and propose a prioritized action plan by the end of the meeting.",
    characters: [
      {
        name: "Priya Menon",
        initials: "PM",
        title: "AI Engineer",
        personality:
          "Built the RAG pipeline. Technically sharp, but defensive about her work. Will give you data if you ask the right questions.",
        color: "bg-indigo-500/30 text-indigo-200 ring-1 ring-indigo-400/40",
      },
      {
        name: "Sarah Kim",
        initials: "SK",
        title: "Head of Customer Success",
        personality:
          "Frustrated and business-focused. She doesn't care about the architecture. She cares about her team and the customers.",
        color: "bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/40",
      },
    ],
    openingScene:
      "The meeting room is quiet. Priya has her laptop open. Sarah walks in holding a printout of the complaint tickets.",
  },
  {
    id: 2,
    code: "SCENARIO 02",
    iconKey: "evals",
    title: "Evals Under Pressure",
    shortDescription:
      "Two weeks to ship an LLM feature with no evals defined. Build the quality framework before time runs out.",
    difficulty: "Intermediate",
    time: "~10 min",
    situation: [
      "Your team is two weeks away from shipping a major LLM-powered writing assistant feature. Marketing has announced it. Leadership is excited. The only problem: your engineering lead just flagged that no one has defined what \"good\" actually looks like for this feature, and there are no evals in place.",
      "You've just been pulled into an unplanned meeting. Your engineering lead wants to delay. Your VP wants to ship. And you're sitting in the middle with no framework yet for how to measure whether this feature is actually working.",
    ],
    role: "Senior PM, AI Products",
    goal: "Define success criteria for the feature, align on a minimum viable eval approach, and reach an agreement on whether — and how — to ship in two weeks.",
    characters: [
      {
        name: "Marcus Tran",
        initials: "MT",
        title: "Engineering Lead",
        personality:
          "Pragmatic, time-pressured, and genuinely worried about shipping something that will embarrass the team. He has benchmarks but no eval framework.",
        color: "bg-teal-500/25 text-teal-200 ring-1 ring-teal-400/40",
      },
      {
        name: "Diana Reyes",
        initials: "DR",
        title: "VP of Product",
        personality:
          "Results-oriented and externally committed to the ship date. She needs a clear answer: are we shipping or not, and why?",
        color: "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40",
      },
    ],
    openingScene:
      "A small conference room. Marcus is already seated, laptop open to a doc full of red flags. Diana steps in, closes the door, and sits down across from you.",
  },
];

export const getScenario = (id: ScenarioId) => SCENARIOS.find(s => s.id === id)!;
