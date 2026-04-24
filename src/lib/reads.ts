import { ScenarioId } from "./scenarios";

export type ReadSlug = "rag" | "evals" | "discovery";
export type ReadIconKey = "rag" | "evals" | "discovery";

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
  scenario: {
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
    slug: "discovery",
    title: "AI Product Discovery",
    description: "How to figure out whether AI is the right solution before your team starts building.",
    readTime: "4 min read",
    iconKey: "discovery",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "AI product discovery is the process of figuring out whether there's a real problem worth solving, and whether AI is actually the right solution — before your team starts building.",
          "It's standard product discovery with one extra question: does this problem actually require AI, or are we reaching for it because it's exciting?",
        ],
      },
      {
        heading: "The AI-specific question",
        paragraphs: [
          "AI tends to be the right solution when three things are true. The problem involves pattern recognition across variable or unstructured inputs that are too complex for simple rules. The scale or speed of the problem exceeds what humans can handle manually. And users can tolerate some degree of error or imperfection in the output.",
          "When none of those are true, you're usually better off with a well-designed rule-based system, a better UI, or a cleaner workflow.",
        ],
      },
      {
        heading: "A concrete example",
        paragraphs: [
          "Users complain that finding relevant content in a learning platform is slow and frustrating. Possible solutions: better filters and search UI (not AI), keyword search improvements (not AI), semantic search that understands intent (AI), personalized recommendations based on role and history (AI). Discovery tells you which problem is actually worth solving — is the issue that the search algorithm is bad, or that users don't know how to articulate what they're looking for? One points to search engineering. The other points to AI.",
        ],
      },
      {
        heading: "What good discovery looks like",
        paragraphs: [
          "Good AI product discovery produces a specific problem statement (\"L&D curators spend 4–6 hours per learning track manually searching an 80,000-item library for relevant content\") and a testable AI hypothesis (\"an AI layer that surfaces a ranked shortlist of relevant content based on a track brief could reduce that search time by 60%\"). Both parts matter. The hypothesis is only useful if it's grounded in a real, specific problem.",
        ],
      },
    ],
    takeaway:
      "Lead every AI discovery conversation with the problem, not the technology. \"We should use AI for X\" is a hypothesis, not a discovery finding. The question to answer is: what is the specific user behavior, pain point, or outcome that AI would change — and how would you know if it worked?",
    scenario: {
      id: 3,
      name: "The Curator's Dilemma",
      blurb: "An L&D team drowns in manual curation. Run discovery before reaching for AI.",
    },
  },
];

export const getRead = (slug: string) => READS.find((r) => r.slug === slug);
