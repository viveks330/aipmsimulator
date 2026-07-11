import { ScenarioId } from "./scenarios";

export type ReadSlug = "rag" | "evals" | "economics" | "safety" | "adoption";
export type ReadIconKey = "rag" | "evals" | "economics" | "safety" | "adoption";

export interface ReadSection {
  heading: string;
  paragraphs: string[];
}

export interface Read {
  slug: ReadSlug;
  title: string;
  description: string;
  readTime: string;
  iconKey: ReadIconKey;
  sections: ReadSection[];
  takeaway: string;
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
    description: "How to measure whether your AI feature is actually working before and after you ship.",
    readTime: "4 min read",
    iconKey: "evals",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Evals — short for evaluations — are the process of systematically measuring whether your AI feature is working the way you intended. Not just \"does it run\" but \"does it produce outputs that are actually good.\"",
          "In traditional software, you write unit tests. In AI, outputs are probabilistic — the same input can produce different outputs, and \"correct\" is often subjective. Evals are how you build a structured answer to the question: what does good look like, and are we hitting it?",
        ],
      },
      {
        heading: "The four main types",
        paragraphs: [
          "Human evaluation is the gold standard. Real people review outputs and score them against defined criteria. It's high quality but slow, expensive, and doesn't scale. Best for establishing ground truth or calibrating other eval methods.",
          "Automated rule-based evals check for specific, measurable properties: does the output stay under a word count? Does it contain required keywords? Does it avoid prohibited terms? Fast and cheap, but limited to things you can define as rules.",
          "LLM-as-judge uses another language model to evaluate your model's outputs. You write a grading prompt and have a model score responses on criteria like accuracy, tone, or helpfulness. Scalable and surprisingly effective — but the judge model has its own biases and blind spots.",
          "User feedback loops treat real-world usage as an eval signal — thumbs up/down ratings, edits users make to AI-generated content, features users ignore. Lags behind the other methods but reflects actual utility, not just lab quality.",
        ],
      },
      {
        heading: "A concrete example",
        paragraphs: [
          "You're shipping an AI writing assistant that drafts performance reviews. Before launch, you define three success criteria: the draft accurately reflects the employee data provided, the tone is professional and constructive, and the output requires fewer than two rounds of editing. You run a sample of 50 drafts through human eval, use LLM-as-judge for tone at scale, and set up a thumbs-down tracking metric for post-launch. That's a minimal viable eval framework.",
        ],
      },
      {
        heading: "Why this is a PM problem, not just an engineering problem",
        paragraphs: [
          "You can't run evals until someone has defined what \"good\" means — and that's a product decision, not a technical one. Engineering can build the eval pipeline, but they can't tell you whether a \"mostly accurate\" output is acceptable or whether a 15% hallucination rate is a ship-stopper. That judgment belongs to the PM.",
        ],
      },
    ],
    takeaway:
      "Before any conversation about how to run evals, ask: what does a good output look like for this feature? Write it down in plain language. That definition is your eval criteria, and it's the most important thing you can bring to your engineering team. Without it, evals are just numbers without meaning.",
    scenario: {
      id: 2,
      name: "Evals Under Pressure",
      blurb: "An exec wants to ship next week. Define what 'good' means before evals can even begin.",
    },
  },
  {
    slug: "economics",
    title: "AI Product Economics",
    description:
      "Why your AI feature's unit economics can quietly break — and how PMs fix cost without wrecking quality.",
    readTime: "4 min read",
    iconKey: "economics",
    sections: [
      {
        heading: "What inference cost actually is",
        paragraphs: [
          "Every time your feature calls a model, you pay for it. Most providers charge per token — roughly, per word — for both what you send in (the prompt and context) and what the model sends back. That per-call cost is small in isolation and easy to ignore in a demo.",
          "It stops being small when the feature works. Cost scales with cost-per-request × volume, and both usually grow together: successful features drive more usage, more usage means longer prompts and more retries, and the bill compounds faster than revenue. This is why AI features can look profitable at launch and margin-negative six months later.",
        ],
      },
      {
        heading: "The cost / latency / quality triangle",
        paragraphs: [
          "Cost, latency, and quality trade off against each other. Bigger models are usually higher quality but slower and more expensive. Smaller models are cheaper and faster but weaker on the hardest requests. Prompts that carry a lot of context produce better answers but cost more per call.",
          "The trap is treating this as a single global setting — a blanket downgrade to the cheapest model to hit a cost target, or a blanket upgrade to the best model to hit a quality target. In production, the right setting is almost never uniform across all requests.",
        ],
      },
      {
        heading: "The main levers",
        paragraphs: [
          "Route by difficulty. Most requests are easy and can be served by a smaller, cheaper model; only the hard ones need the premium model. A router or cascade (try small first, escalate on low confidence) captures most of the savings without touching the hard-tail quality.",
          "Cache repeated requests. A surprising share of production traffic is near-duplicate. Response caching for common queries and prompt caching for shared system prompts both cut cost and latency at once, with no quality risk.",
          "Trim the prompt. Long system prompts and context windows are paid for on every call. Shortening them, removing dead instructions, and passing only the context a request actually needs is often the fastest cost win. Streaming shorter outputs (or capping length) helps too.",
        ],
      },
      {
        heading: "Define the quality floor first",
        paragraphs: [
          "Any cost cut can degrade output, and the degradation is often invisible in aggregate metrics — it shows up as slow churn, not a broken dashboard. Before making a cut, define what a regression looks like: a golden set of representative requests, a measurable quality bar (human-rated, LLM-as-judge, or task-specific), and a canary rollout that would catch a drop.",
          "This turns cost work from a gamble into an engineering problem. You know what you're trading and you can prove you didn't cross the line.",
        ],
      },
    ],
    takeaway:
      "Don't treat all requests the same. Segment by difficulty, take the cheap safe wins first (caching, prompt trimming, routing easy requests to smaller models), and never cut cost without a quality bar you can measure a regression against — otherwise you'll ship a silent downgrade you only notice in churn.",
    scenario: {
      id: 3,
      name: "Ship It Cheaper",
      blurb: "A popular AI feature is going margin-negative. Cut cost without breaking quality.",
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
    scenario: {
      id: 4,
      name: "The Bad Answer",
      blurb: "Your AI gave a harmful, public answer. Lead the response before it escalates.",
    },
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
    scenario: {
      id: 5,
      name: "Nobody's Using It",
      blurb: "The model works but nobody uses it. Diagnose trust vs distribution before building more.",
    },
  },
];

export const getRead = (slug: string) => READS.find((r) => r.slug === slug);
