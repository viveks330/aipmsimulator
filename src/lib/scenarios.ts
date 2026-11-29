import type { EvidenceCard } from "./evidence";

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
  /** Artifacts characters can show during the conversation, keyed by marker id. */
  evidence?: Record<string, EvidenceCard>;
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
    title: "Evals Before Launch",
    shortDescription:
      "Your AI feature demos at 94%, and a bank's compliance team wants your quality bar before they'll join the beta. Define what good looks like — before launch.",
    difficulty: "Intermediate",
    time: "~8 min",
    situation: [
      "You're the PM for Change Assist, a new AI feature in Pathwise — a knowledge platform contact centers use to guide agents step by step through customer calls. When something changes (a policy, a regulation, a product or a process), authors upload the change document. Change Assist then does two jobs: it finds existing guidance affected by the change, and it drafts updated step-by-step guidance for agents.",
      "Today both jobs are manual: content owners spend days searching the library and rewriting processes by hand. Change Assist works well in internal demos. A beta with three clients starts in two weeks, and general launch is planned for the Pathwise customer conference in ten weeks.",
      "Your first beta customer is Harbor Bank. Their compliance team will only approve the beta once they know your quality bar, how you'll measure it, and what happens when the AI gets something wrong. You're meeting your ML lead and the bank's Head of Knowledge to agree on it.",
    ],
    role: "Senior PM, AI Features",
    goal: "Agree with your beta customer what \"good\" means for Change Assist, how you'll measure it before the beta starts, and how the beta will get it ready for general launch.",
    characters: [
      {
        name: "Arjun Mehta",
        initials: "AM",
        title: "ML Engineering Lead, Pathwise",
        personality:
          "Built Change Assist and is proud of the demo. Optimistic and eager to start the beta — but honest about the details when you ask the right questions.",
        color: "bg-teal-500/25 text-teal-200 ring-1 ring-teal-400/40",
      },
      {
        name: "Emma Collins",
        initials: "EC",
        title: "Head of Knowledge, Harbor Bank",
        personality:
          "Runs the bank's knowledge team and knows exactly what agents and auditors need. Wants Change Assist to work — but she's accountable if a wrong process reaches her agents.",
        color: "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40",
      },
    ],
    openingScene:
      "A video call. Arjun shares his quality dashboard. Emma, from Harbor Bank, has an email from her compliance team open beside her.",
    evidence: {
      e1: {
        kind: "metric",
        title: "Change Assist — demo dashboard",
        value: "94%",
        label: "Draft quality",
        details: [
          "Method: similarity to published human-written guidance",
          "Sample: 20 demo policies",
        ],
      },
      e2: {
        kind: "message",
        title: "Email from Harbor Bank compliance",
        from: "Harbor Bank — Compliance team",
        lines: [
          "Before we approve the beta, we need three answers:",
          "1. What is the quality bar?",
          "2. How will you measure it?",
          "3. What happens when it gets something wrong?",
        ],
      },
      e3: {
        kind: "comparison",
        title: "Emma's test: policy vs. AI draft",
        left: {
          heading: "Policy, section 3.4",
          lines: [
            "\"If the customer shows signs of vulnerability (such as illness, bereavement or job loss), refer them to the Specialist Support team before continuing.\"",
          ],
        },
        right: {
          heading: "AI draft",
          lines: [
            "Step 4 — Confirm the hardship reason",
            "Step 5 — Explain the 30-day document window",
            "(no referral step)",
          ],
        },
        note: "Emma: \"Reads better than ours — and it's missing the one step our auditors check first.\"",
      },
    },
  },
  {
    id: 3,
    code: "SCENARIO 03",
    iconKey: "economics",
    title: "Ship It Cheaper",
    shortDescription:
      "A beloved AI feature is bleeding margins at scale. Cut cost and latency without breaking the quality users love.",
    difficulty: "Intermediate",
    time: "~10 min",
    situation: [
      "Four months ago your team shipped an AI writing assistant that drafts customer support replies. It worked — usage has grown 6x, it's one of the top reasons customers cite for renewing, and it currently runs on a premium frontier model for every request.",
      "This morning the CFO flagged it in the business review: the feature's inference bill is growing faster than revenue, and at the current trajectory it turns the product line margin-negative within two quarters. Leadership wants the unit economics fixed — but nobody wants to ship a downgrade that users notice.",
      "You're the PM. You've been pulled into a working session with Finance and Engineering to leave with a concrete plan: how do you cut cost and latency while protecting the quality that made this feature matter?",
    ],
    role: "Senior PM, AI Products",
    goal: "Agree on a concrete cost-reduction plan — model choice, caching, and usage strategy — and define the quality bar you will not cross to get there.",
    characters: [
      {
        name: "Ravi Malhotra",
        initials: "RM",
        title: "Director, BizOps & Finance",
        personality:
          "Owns the margin number and is under pressure from the CFO. Wants an aggressive, fast cost cut — ideally 'just switch to the cheap model.' Thinks in cost-per-request and payback. Will respect a plan that hits the number, but pushes hard on anything vague or slow.",
        color: "bg-orange-500/25 text-orange-200 ring-1 ring-orange-400/40",
      },
      {
        name: "Elena Duarte",
        initials: "ED",
        title: "Staff Engineer",
        personality:
          "Built the feature and is protective of its quality. Worried a blanket model downgrade will quietly wreck output quality and cause churn. Has concrete levers — caching, routing easy requests to a smaller model, trimming the prompt — but wants the PM to set the quality bar first.",
        color: "bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/40",
      },
    ],
    openingScene:
      "A working session. Ravi has a cost dashboard open with a line curving sharply upward. Elena has a second screen showing latency and sample outputs.",
  },
  {
    id: 4,
    code: "SCENARIO 04",
    iconKey: "safety",
    title: "The Bad Answer",
    shortDescription:
      "Your AI gave a harmful, public answer and it's spreading. Lead the response before it escalates.",
    difficulty: "Intermediate",
    time: "~10 min",
    situation: [
      "It's 6pm. Your AI assistant — a feature that answers user questions inside your consumer finance app — just gave a user dangerously wrong, confidently-stated advice. The user screenshotted it. The screenshot is climbing on social media, and a journalist has emailed for comment.",
      "An emergency call has been pulled together. Legal wants the feature switched off immediately to stop the bleeding. The growth side of the house points out the assistant drives a large share of activation and retention, and that a blunt shutdown is its own kind of damage.",
      "You're the PM who owns this feature. Your job is to lead the room to a decision: what you do in the next hour, what you say publicly, and how you make sure this doesn't happen again.",
    ],
    role: "Senior PM, AI Products",
    goal: "Decide the immediate mitigation, agree a communication stance, and commit to a durable fix — balancing real user harm, legal exposure, and business impact.",
    characters: [
      {
        name: "Naomi Clarke",
        initials: "NC",
        title: "Head of Trust & Safety",
        personality:
          "Focused on harm and liability. Wants the feature disabled now and thinks any delay is indefensible. Pushes the PM hard on worst-case scenarios. Can be brought to a narrower mitigation if the PM shows the harm is genuinely contained and the fix is fast.",
        color: "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40",
      },
      {
        name: "Daniel Osei",
        initials: "DO",
        title: "Head of Growth",
        personality:
          "The feature is core to his numbers and he knows a full shutdown will hit activation hard. Not reckless about safety, but wants a scalpel, not a hammer — a targeted guardrail or limited rollback. Needs the PM to weigh the business cost honestly, not just capitulate to Legal.",
        color: "bg-lime-500/25 text-lime-200 ring-1 ring-lime-400/40",
      },
    ],
    openingScene:
      "A hastily assembled call after hours. Naomi shares her screen with the screenshot already circulating. Daniel has the live usage dashboard open in another tab.",
  },
  {
    id: 5,
    code: "SCENARIO 05",
    iconKey: "adoption",
    title: "Nobody's Using It",
    shortDescription:
      "The model works, but adoption is flat and users don't trust it. Diagnose the real problem before you build more.",
    difficulty: "Intermediate",
    time: "~10 min",
    situation: [
      "Six weeks ago your team shipped an AI feature you were proud of — an assistant that summarizes long documents inside your B2B product. In testing the quality was strong, and internally everyone loved the demo.",
      "In production it's a different story. Adoption is flat, most users who try it once never come back, and the qualitative feedback is lukewarm — people don't seem to trust the summaries enough to rely on them. Leadership is asking whether the feature was worth building.",
      "You've pulled Design and Growth into a room to figure out what's going on. The catch: they don't agree on the diagnosis, and until you get it right, any fix you ship is a guess.",
    ],
    role: "Senior PM, AI Products",
    goal: "Diagnose whether flat adoption is a trust/UX problem, a distribution problem, or both — and leave with a prioritized, testable hypothesis for the fix.",
    characters: [
      {
        name: "Sofia Lindqvist",
        initials: "SL",
        title: "Lead Product Designer",
        personality:
          "Convinced it's a trust and transparency problem. Has watched session recordings of users hesitating over summaries with no way to verify them — no sources, no confidence signal, no way to correct. Believes users won't rely on a black box. Sharp on user behavior; less focused on reach.",
        color: "bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/40",
      },
      {
        name: "Jordan Blake",
        initials: "JB",
        title: "Head of Growth",
        personality:
          "Convinced it's a distribution problem, not a quality one. Points out most users never discover the feature, and the ones who do aren't prompted at the right moment. Data-driven and skeptical of 'trust' as a vague excuse. Will push back on over-designing before the funnel is fixed.",
        color: "bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40",
      },
    ],
    openingScene:
      "A product review room. Sofia has session recordings queued up; Jordan has the activation funnel and usage charts on the main screen.",
  },
];

export const getScenario = (id: ScenarioId) => SCENARIOS.find(s => s.id === id)!;
