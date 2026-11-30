import { ScenarioId } from "./scenarios";

export type ReadSlug = "rag" | "evals" | "economics" | "safety" | "adoption";
export type ReadIconKey = "rag" | "evals" | "economics" | "safety" | "adoption";

export interface ReadSection {
  heading: string;
  paragraphs: string[];
}

/** A hand-picked outside piece for readers who want more depth. Link only; never excerpt. */
export interface FurtherReading {
  title: string;
  author: string;
  url: string;
  /** One line on why it's worth the reader's time. */
  why: string;
}

export interface Read {
  slug: ReadSlug;
  title: string;
  description: string;
  readTime: string;
  iconKey: ReadIconKey;
  sections: ReadSection[];
  takeaway: string;
  furtherReading?: FurtherReading[];
  scenario?: {
    id: ScenarioId;
    name: string;
    blurb: string;
  };
}

export const READS: Read[] = [
  {
    slug: "rag",
    title: "Retrieval-Augmented Generation (RAG)",
    description: "Why your AI knows things it wasn't trained on — and what breaks when it doesn't.",
    readTime: "4 min read",
    iconKey: "rag",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "RAG is an architectural pattern where instead of relying solely on what an AI model learned during training, you retrieve relevant information from an external knowledge source at the moment a user asks a question — and feed that information into the model's context before it generates a response.",
          "The result: the model's answer is grounded in your actual documents, not just its training data. This is why your customer support chatbot can answer questions about a product feature that launched last month, even though the model was trained a year ago.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "When a user submits a query, the system first searches a knowledge base (your product docs, support articles, internal wikis — whatever you've indexed) and retrieves the most relevant chunks of text. Those chunks are then appended to the user's question and sent to the language model together. The model reads both and generates a response grounded in what was retrieved.",
          "The four moving parts are: the knowledge base (your content), the chunking strategy (how that content is split up for indexing), the retrieval system (how relevant chunks are found), and the prompt (how the retrieved content is presented to the model).",
        ],
      },
      {
        heading: "A concrete example",
        paragraphs: [
          "A company builds a chatbot on top of their help center using RAG. A user asks: \"How do I export my data?\" The system retrieves the three most relevant help articles about data export, passes them to the model along with the question, and the model synthesizes a clear answer from those articles — rather than guessing or hallucinating.",
          "Without RAG, the model might confidently give an answer that's outdated, incomplete, or simply wrong because it's working from training data alone.",
        ],
      },
      {
        heading: "Where it breaks",
        paragraphs: [
          "RAG failures usually happen in one of four places. The knowledge base has gaps or outdated content. The chunking splits documents in ways that destroy context. The retrieval system returns irrelevant results because the query and the indexed content don't match semantically. Or the prompt doesn't handle uncertainty well — the model fills in gaps instead of saying it doesn't know.",
          "Most PMs reach for the model when something goes wrong. In RAG systems, the model is usually the last place to look.",
        ],
      },
    ],
    takeaway:
      "When your RAG-powered feature gives wrong answers, resist the urge to swap the model. Start with the retrieval: are the right documents being returned for the query? Then check the knowledge base: is the content accurate and current? The prompt and the model are usually the last things to touch. The quality of a RAG system is mostly a content and retrieval problem, not a model problem.",
    scenario: {
      id: 1,
      name: "RAG Gone Wrong",
      blurb: "A live customer support bot is giving wrong answers. Diagnose the failure under pressure.",
    },
  },
  {
    slug: "evals",
    title: "AI Evals",
    description: "How to define what good looks like for an AI feature — and measure it before and after you ship.",
    readTime: "5 min read",
    iconKey: "evals",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Evals — short for evaluations — are how you systematically measure whether your AI feature does what you intended. Not just \"does it run\" but \"are its outputs actually good enough for the people who rely on them.\"",
          "In traditional software, you write tests with one right answer. AI outputs are probabilistic and \"correct\" is often a judgment call, so evals are how you turn \"what does good look like?\" into something you can check — before launch and every time the model or prompt changes.",
        ],
      },
      {
        heading: "Start by defining good — with the people who know",
        paragraphs: [
          "Evals start with a product decision, not a tool. Before picking metrics, sit down with the domain experts — the people who can tell a correct output from a convincing one — and write down what good looks like in plain language, and which failures would really hurt.",
          "Then rank failures by cost. Some can never happen (a missing required step, a wrong number in regulated guidance); others are tolerable (clunky wording). That ranking decides where you need zero tolerance and where \"mostly right\" is fine.",
        ],
      },
      {
        heading: "Match each failure to the right check",
        paragraphs: [
          "Automatic, rule-based checks are fast and cheap for anything you can define exactly: does every number match the source? Is a required phrase present? Use them wherever you can.",
          "An AI grader (\"LLM-as-judge\") scales judgment calls — is every required step present? Did it invent anything? — but only trust it after checking its verdicts against your experts on a labeled sample.",
          "Human review is the gold standard for questions like \"could a real user follow this?\" Use it on a small sample, and to keep the AI grader honest.",
          "User signals — edits, rejections, thumbs-down, flags — show real-world quality once people use the feature. Plan to capture them before you need them.",
        ],
      },
      {
        heading: "Measure what the AI misses",
        paragraphs: [
          "Some AI jobs fail silently. If a feature's job is to find things — affected documents, risky transactions, relevant results — the dangerous error is the item it never flagged, because nobody sees it. Accuracy on what it did return tells you nothing about what it missed.",
          "For these jobs, build an answer key (a past case where people found everything by hand) and measure how much the AI finds. Compare it with today's manual process: the bar is usually \"at least as good as people,\" not perfection.",
        ],
      },
      {
        heading: "A concrete example",
        paragraphs: [
          "A procurement software company builds an AI feature that reads vendor contracts and pulls out the obligations that matter: renewal dates, notice periods, price increases. Internal testers rate its summaries 4.5 out of 5. But they were rating how clearly the summaries read, on contracts they picked themselves.",
          "A strong PM starts with the customer's legal operations lead. For her, good means every obligation is found, every date and amount matches the contract exactly, and nothing is invented. The worst failure isn't a clumsy summary. It's a renewal date the AI never flagged, because nobody checks the clause the AI didn't show them.",
          "So the test set comes from contracts her team has already reviewed by hand, where the full list of obligations is known. Before any customer pilots it, the AI must find at least as many obligations as her team did, with zero wrong dates. During the pilot, every correction a user makes is logged and added to the test set, evals rerun after each fix, and the bar for general launch is agreed before the pilot starts.",
        ],
      },
      {
        heading: "Evals before and during a beta",
        paragraphs: [
          "A beta isn't where you start measuring — it's where you sharpen. Gate the beta on offline evals so customers don't find the obvious failures for you, then run the beta as a loop: capture feedback, add real failures to your test set, fix, rerun, release.",
          "Decide the general-launch criteria before the beta starts. Otherwise \"are we ready?\" becomes a debate instead of a measurement.",
        ],
      },
    ],
    takeaway:
      "Before any conversation about how to run evals, ask the people who know: what does a good output look like, and which failures would really hurt? Write it down. That definition is your eval criteria — and it's the most important thing a PM brings to the team. Then measure what the AI gets wrong, and what it misses.",
    furtherReading: [
      {
        title: "Your AI Product Needs Evals",
        author: "Hamel Husain",
        url: "https://hamel.dev/blog/posts/evals/",
        why: "The classic case for building evals early, from looking at real data to a test set that grows with every failure.",
      },
      {
        title: "Using LLM-as-a-Judge For Evaluation: A Complete Guide",
        author: "Hamel Husain",
        url: "https://hamel.dev/blog/posts/llm-judge/",
        why: "How to build an AI grader you can trust: start from a domain expert's pass/fail calls and check the grader against them.",
      },
      {
        title: "Task-Specific LLM Evals that Do & Don't Work",
        author: "Eugene Yan",
        url: "https://eugeneyan.com/writing/evals/",
        why: "Which metrics actually work for common jobs like summarizing and extracting, and why generic similarity scores mislead.",
      },
    ],
    scenario: {
      id: 2,
      name: "Evals Before Launch",
      blurb: "Your AI feature demos at 94%. Define what good looks like with your beta customer before launch.",
    },
  },
  {
    slug: "economics",
    title: "AI Product Economics",
    description:
      "Why your AI feature's unit economics can quietly break — and how PMs choose models to fix cost without wrecking quality.",
    readTime: "5 min read",
    iconKey: "economics",
    sections: [
      {
        heading: "What inference cost actually is",
        paragraphs: [
          "Every time your feature calls a model, you pay for it. Providers charge per token — roughly, per word or word-piece — for what you send in (the instructions, retrieved documents and conversation so far) and for what the model sends back. One call costs fractions of a cent, which is easy to ignore in a demo.",
          "It stops being small when the feature works. Successful features get used more often, with longer conversations, and the bill grows faster than revenue. That's why AI features can look healthy at launch and turn unprofitable six months later.",
        ],
      },
      {
        heading: "Cost per seat: the number that matters",
        paragraphs: [
          "Price per token is the provider's number; your number is cost per customer unit — per seat, per conversation or per resolved case — compared with what you charge for it. If an AI add-on sells for $30 per agent per month and costs $19 to run, the margin is already thin, and it gets worse as agents use it more.",
          "So when a model decision comes up, translate every option into cost per seat (or per conversation) before debating it. \"A twentieth of the price per token\" and \"10% cheaper per seat\" can describe the same choice.",
        ],
      },
      {
        heading: "Model tiers: the price–quality trade-off",
        paragraphs: [
          "Most providers offer tiers: a small, fast, cheap model; a middle tier that balances quality and price; and a top tier for the hardest work. The gap is large — a small model can cost a twentieth of the middle tier per token.",
          "Newer generations shift the lines. A new small model often matches the previous generation's middle tier on everyday questions, and a new middle tier may be cheaper per token than the old one. But check the fine print: newer models can count the same text as more tokens, so \"cheaper per token\" isn't always \"cheaper per question.\"",
        ],
      },
      {
        heading: "Use the right model for each job",
        paragraphs: [
          "The trap is treating model choice as one global setting — everything on the cheapest model to hit a cost target, or everything on the best model to protect quality. Most products send a mix of easy and hard work.",
          "Route simple questions to the small model and keep the stronger model for the hard minority — you keep quality where it matters and pay small-model prices for most traffic. The same applies to supporting jobs: guardrails that check questions for off-topic, inappropriate or personal data are classification tasks and usually run well on the smallest tier.",
          "Other levers stack on top: send less with each call (fewer retrieved documents, a summary instead of the full conversation), cache repeated requests, and cap answer length.",
        ],
      },
      {
        heading: "Set the bar against today, then migrate safely",
        paragraphs: [
          "When you change models, the useful question is usually \"is this at least as good as what users get today?\" — measured on your own real questions, split by type, not on a provider benchmark. Averages hide problems: a model that's fine on 80% of questions can fail badly on the 20% that matter most.",
          "Then migrate like any risky change: re-tune prompts for the new model, replay real conversations, roll out to a small group first, watch user signals such as thumbs-down and escalations, and keep a quick way back.",
        ],
      },
      {
        heading: "A counter-example: better and cheaper",
        paragraphs: [
          "Sometimes the decision is easy. The next version of the small model you already use can be both better and cheaper — an upgrade that cuts cost. Still check it on your own questions, re-tune what you send, and confirm it actually brings cost per seat to where you need it.",
        ],
      },
      {
        heading: "How this looks with real models (as of November 2026)",
        paragraphs: [
          "This snapshot will date — prices and models change with every release. In Anthropic's Claude family, for example: Claude Sonnet 4.5 (middle tier, launched at $3 / $15 per million input / output tokens) was retired on November 30, 2026; its successor Claude Sonnet 5.5 costs $2 / $10, and the small Claude Haiku 5.5 costs $0.10 / $0.50 for prompts up to 100K tokens. The 5-series models count the same text as roughly 30% more tokens than earlier ones, which narrows the real saving per question. Other providers follow the same tiered pattern.",
        ],
      },
    ],
    takeaway:
      "Translate every model option into cost per seat before you debate it, measure quality against what users get today on your own questions, and use different models for different jobs — small for the easy majority, stronger for the hard minority. Then migrate like any risky change: test on real conversations, roll out small, and keep a way back.",
    scenario: {
      id: 3,
      name: "AI Unit Economics",
      blurb: "Your AI agent's model is being retired. Upgrade the tier or step down — do the math before you decide.",
    },
  },
  {
    slug: "safety",
    title: "AI Safety & Guardrails",
    description:
      "When your AI produces a harmful output, the response is a product decision — here's how to think about it.",
    readTime: "4 min read",
    iconKey: "safety",
    sections: [
      {
        heading: "Why bad outputs are a PM problem, not a bug",
        paragraphs: [
          "LLM-powered features are probabilistic. Given enough traffic and enough variety, they will occasionally produce outputs that are wrong, misleading, or genuinely harmful — even when the model is well-behaved on average. This isn't a bug you fix once; it's a property of the system you design around.",
          "That makes safety a product responsibility, not just a model or legal one. Deciding which failures are acceptable, which need to be prevented, and how to respond when one slips through is a PM call.",
        ],
      },
      {
        heading: "Input guardrails, output guardrails, monitoring",
        paragraphs: [
          "Input guardrails act before the model runs. Classifiers detect risky intents (regulated advice, self-harm, prompt injection) and route them to a refusal, a template, or a human. They're cheap and stop the worst categories at the door.",
          "Output guardrails act after the model responds. They check the generated text against rules (no financial advice, no PII, no unsupported claims) and block or rewrite before it reaches the user. They catch what input filtering misses.",
          "Monitoring is what tells you either of these is failing. Logging inputs and outputs, flagging low-confidence answers, sampling for human review — without this, you have no idea what your feature is actually doing in production, and no way to size an incident when one hits.",
        ],
      },
      {
        heading: "Sizing the blast radius before you react",
        paragraphs: [
          "When a bad output goes public, the instinct is to react to the loudest signal — the screenshot, the tweet, the journalist. The first PM move is to get the facts: how concentrated is the failure (one category or many), how many users were affected, is there evidence anyone acted on the bad output, and can you tell from your logs at all.",
          "The answers determine everything. A failure isolated to one intent category with no evidence of downstream harm calls for a very different response than a systemic failure across the whole feature.",
        ],
      },
      {
        heading: "Proportionate response",
        paragraphs: [
          "A full shutdown is not always the safest choice — it removes a feature many users rely on, and it doesn't fix the underlying gap. A proportionate response usually disables or hard-guardrails the specific failing category (e.g. refuse all regulated financial-advice queries with a human handoff), keeps the safe uses live, and commits publicly to what happened and what's changing.",
          "The durable fix is rarely a single patch. It's a guardrail so the same category can't slip through again, monitoring so you'd catch it if it did, and a red-team eval you run before re-enabling anything.",
        ],
      },
    ],
    takeaway:
      "In an AI incident, get the facts on blast radius before you react. Respond proportionately (targeted guardrail beats reflexive shutdown), speak honestly to users about what happened, and treat monitoring plus guardrails as the durable fix — a one-time patch just resets the clock until the next incident.",
  },
  {
    slug: "adoption",
    title: "AI Adoption & Trust",
    description:
      "A working model isn't a used feature. Why AI adoption stalls and how to diagnose it.",
    readTime: "4 min read",
    iconKey: "adoption",
    sections: [
      {
        heading: "A good model is not a delivered feature",
        paragraphs: [
          "It's easy to conflate model quality with product success. The demo is impressive, the eval scores are strong, internal reviewers love it — and then in production, adoption is flat. This is one of the most common patterns in AI product work.",
          "The gap is that a working model only produces value if users find it, try it, and rely on it. Any of those three can fail on its own, and each fails for different reasons and needs a different fix.",
        ],
      },
      {
        heading: "Separate the funnel",
        paragraphs: [
          "Break adoption into three stages: reach (what share of users ever encounter the feature), activation (of those who encounter it, how many try it), and retention (of those who try it, how many come back).",
          "Where the drop-off actually lives determines what to fix. A feature that no one discovers has a distribution problem. A feature people try once and abandon has a value or trust problem. Both look the same on a flat usage chart and lead to opposite fixes.",
        ],
      },
      {
        heading: "Distribution vs trust — opposite fixes",
        paragraphs: [
          "\"Never discovered it\" is a placement and prompting problem. The feature is buried, the entry point doesn't appear at the moment it would be useful, or users don't understand what it does. The fix is surfacing it in the right context — not redesigning the output.",
          "\"Tried once and didn't return\" is a value or trust problem. Users saw the output and decided it wasn't worth relying on. More traffic to a feature people don't trust doesn't help; it just produces more one-time trials.",
        ],
      },
      {
        heading: "Trust levers for AI specifically",
        paragraphs: [
          "AI outputs carry a specific kind of doubt: users can't easily tell if the answer is right. Trust levers reduce that doubt. Citations and sources let users verify. Confidence signals let users know when to double-check. Editability lets users correct rather than abandon. Transparency about what the model can and can't do sets expectations.",
          "These aren't cosmetic. For AI features, the UI around the output is often more decisive for adoption than the output itself.",
        ],
      },
    ],
    takeaway:
      "Before building a fix, locate where users actually fall off. Distribution problems and trust problems look the same on a usage chart but need opposite fixes — diagnose the funnel first, then design. And for AI specifically, the UI around the output (citations, confidence, editability) often drives trust more than the model quality does.",
  },
];

export const getRead = (slug: string) => READS.find((r) => r.slug === slug);
