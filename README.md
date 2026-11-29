# AI PM Simulator

**Practice high-stakes AI product decisions through realistic roleplay. No slides. No theory. Just you, the situation, and the characters.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)

![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)

![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)

![Supabase](https://img.shields.io/badge/Supabase-Edge%20Functions-3ECF8E?logo=supabase&logoColor=white)

![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?logo=googlegemini&logoColor=white)

![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)

> **Status:** Early access / MVP in active development.

---

## What it is

AI PM Simulator is an interactive training tool for product managers working on (or breaking into) AI products. You step into a realistic, high-pressure workplace scenario, play the role of an experienced PM, and hold a live conversation with AI-played colleagues who push back, ask hard questions, and reveal information only when you earn it. When the meeting reaches a resolution, an expert AI coach gives you specific, grounded feedback on how you did — and what a seasoned AI PM would have done.

It's the difference between *reading* about how to handle a RAG incident and *actually sitting in the room* when the chatbot is giving customers wrong answers and everyone is looking at you.

## The problem it solves

"AI PM" is a young, fast-moving discipline, and the judgment it demands — debugging retrieval systems, defining evals, weighing model cost against quality, managing a safety incident, diagnosing why nobody trusts your feature — is mostly learned on the job, under real consequences. The existing resources are courses, blog posts, and frameworks: useful theory, but no **deliberate practice**.

There is almost nowhere to *rehearse* the actual decisions in a safe environment. AI PM Simulator fills that gap: a low-stakes place to make the high-stakes calls, get feedback, and build judgment before it counts for real.

## Who it's for

- **Aspiring / early-career PMs** who want to understand what AI PM work actually looks like day to day.

- **Experienced PMs transitioning into AI** who know product but want reps on AI-specific decisions (RAG, evals, model economics, guardrails).

- **PMs prepping for AI PM interviews**, where these exact situations show up as case questions.

- **Engineers, designers, and founders** curious about how AI product decisions get made.

---

## What it does — the core loop

```mermaid

flowchart LR

  A[Choose a scenario] --> B[Read the brief<br/>situation · your role · the people]

  B --> C[Enter the room<br/>live roleplay chat]

  C --> D[Drive the conversation<br/>ask, decide, defend]

  D --> E[Meeting resolves]

  E --> F[Expert AI feedback<br/>did well · improve · what a pro would do]

  F --> G[Quick Read<br/>go deeper on the concept]

```

Each scenario is a two-character meeting with built-in tension. The characters won't hand you the answer — a strong PM has to ask the right questions to surface the hidden facts, resist false binaries, and land a concrete, defensible decision. Weak, vague play leads to a weaker outcome and pointed feedback.

## Scenario library

The scenarios span the AI product lifecycle — **build it → measure it → scale it → protect it → grow it**:

| # | Scenario | The skill it trains | You're in the room with |

|---|----------|---------------------|--------------------------|

| 1 | **RAG Gone Wrong** | Debugging a live AI system under pressure; root-causing a RAG pipeline | AI Engineer · Head of Customer Success |

| 2 | **Evals Under Pressure** | Defining "good enough" and a go/no-go quality bar before shipping | Engineering Lead · VP of Product |

| 3 | **Ship It Cheaper** | AI product economics — cost/latency/quality trade-offs at scale | Director of BizOps/Finance · Staff Engineer |

| 4 | **The Bad Answer** | Responsible-AI incident response — guardrails, mitigation, comms | Head of Trust & Safety · Head of Growth |

| 5 | **Nobody's Using It** | Diagnosing AI adoption — trust/UX vs. distribution | Lead Product Designer · Head of Growth |

**Quick Reads** — each scenario has a companion explainer (RAG, AI evals, AI product economics, AI safety & guardrails, AI adoption & trust): short, practical primers on the concept behind the scenario, with a one-click jump into practicing it.

---

## Architecture

```mermaid

flowchart TD

  U([User / PM]) -->|selects scenario · sends messages| FE[React SPA<br/>Landing · Brief · Chat · Feedback · Reads]

  FE -->|POST · mode, scenarioId, messages| EF[Supabase Edge Function<br/>chat/index.ts]

  EF --> RL{Rate limit &<br/>credit kill-switch}

  RL -->|429 / 503| FE

  RL -->|ok| GR{Guardrails<br/>blocklist + classifier}

  GR -->|off_topic / inappropriate| FE

  GR -->|ok| GEM[(Google Gemini API<br/>chat · feedback · guardrail models)]

  GEM -->|SSE stream / tool call| EF

  EF -->|streamed reply / feedback JSON| FE

  EF -.->|logs| DB[(Supabase Postgres<br/>api_usage · guardrail_events · feedback_reports)]

```

**How it works, briefly:**

- The **frontend** is a single-page React app. Scenarios and Quick Reads are defined as **plain data** (`src/lib/scenarios.ts`, `src/lib/reads.ts`), so the whole content library is declarative and easy to extend.

- A single **Supabase edge function** handles the main modes:

  - `chat` — streams the roleplay back token-by-token (Server-Sent Events) for a live, typing feel.

  - `feedback` — generates structured coaching via a forced tool call, returning `did_well`, `improve`, and `expert_approach`.

  - `rate` — saves a user's 👍/👎 rating of the debrief (plus an optional note) to `feedback_reports`.

- AI calls go straight to the **Google Gemini API** (its OpenAI-compatible endpoint). Each job uses its own model, configurable without a code change.

- A **safety layer** sits in front of every generation: rate limits, a global credit kill-switch, and content guardrails (see below).

**The roleplay mechanic.** A single system prompt instructs the model to play *both* characters, label each turn, keep hidden facts until the PM asks for them, and end the meeting by emitting a sentinel token (`[SCENARIO_COMPLETE]`). The frontend strips that token and transitions to the feedback step — a clean way to let the conversation end *naturally* rather than after a fixed number of turns.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix), React Router, TanStack Query, react-markdown

- **Backend:** Supabase — Postgres + Deno Edge Functions

- **AI:** Google Gemini API — a fast model for streaming chat, a stronger model for feedback, a lite model for guardrail classification (set via `GEMINI_CHAT_MODEL`, `GEMINI_FEEDBACK_MODEL`, `GEMINI_GUARDRAIL_MODEL`)

- **Hosting & delivery:** Vercel (frontend), GitHub Actions (checks on every PR; database migrations + edge function deploy on merge to `main`)

- **Tooling:** Vitest + Testing Library, ESLint, Deno type-checking for the edge function

---

## Key product decisions

- **Roleplay over quizzes.** Judgment is built by doing, not by multiple choice. Everything is a live conversation with consequences.

- **Characters that make you earn it.** Two personas with genuine tension, and information revealed only in response to good questions — so shallow play produces a visibly weaker outcome.

- **Feedback is the product.** The debrief references what you actually said and contrasts it with expert behavior, because the learning happens in the reflection.

- **A lifecycle, not a grab-bag.** Scenarios are chosen to cover distinct, high-frequency AI PM skills across the product lifecycle rather than overlapping on one theme.

- **Open and frictionless for early access.** No sign-up wall — anyone can try it in seconds. Abuse and cost are handled by infrastructure (below), not by forcing accounts.

- **Encouraging by design.** Guardrails redirect rather than punish; the goal is to keep a stuck or curious user moving, not to demotivate them.

## Key architectural decisions

- **Gemini, called directly.** Chosen for latency and cost. The workload is split — a cheap, fast model for high-volume streaming chat, a stronger model for the once-per-session feedback where reasoning quality is visible, and a lite model for the guardrail classifier. Model names live in config, so a provider deprecation is a settings change, not a code change.

- **One edge function, several modes.** `chat`, `feedback` and `rate` share a single deployment for simplicity, each with its own system prompt and response shape (SSE stream vs. structured tool call).

- **Data-driven content.** Adding a scenario is mostly editing a data file plus a system prompt — no new routes or components — which keeps the content library fast to grow.

- **Structured feedback via a forced tool call** guarantees clean, parseable output every time instead of hoping the model returns well-formed sections.

- **Safety before scale.** A guardrail + rate-limit + kill-switch layer was built *before* any public launch, because the app spends real AI credits on every message.

- **Anonymous, protected by infrastructure.** Instead of auth, abuse is contained by hashed-IP rate limits and a global spend cap — the right trade-off for a top-of-funnel early-access tool.

## Safety, abuse & cost controls

Because every message spends AI credits, the app ships with a dedicated safety layer — all documented in **[SAFETY.md](./SAFETY.md)**:

- **Content guardrails** — a keyword blocklist plus a scenario-aware classifier flag *off-topic* messages (soft, dismissible warning up to a limit) and *inappropriate* messages (immediate hard stop), running *before* any expensive generation.

- **Rate limiting** — per-IP hourly and daily caps (via a salted IP hash + a Postgres counter), so no single user can abuse the system.

- **Global credit kill-switch** — a daily cap across *all* traffic that protects credits from a viral spike or aggregate abuse, plus a manual `KILL_SWITCH` panic button.

- **Lightweight analytics** — `api_usage` and `guardrail_events` tables give basic traffic and abuse visibility with no raw PII stored.
- **Debrief ratings** — users can rate each debrief 👍/👎 with an optional note; stored in `feedback_reports` with the debrief and transcript so inaccurate feedback can be reproduced.

See [SAFETY.md](./SAFETY.md) for every configurable knob and how to tune it.

---

## Project structure

```

aipmsimulator-main/

├── src/

│   ├── components/        # Landing, Brief, Chat, FeedbackScreen, TopNav, icons, ui/

│   ├── pages/             # Route pages (incl. Quick Reads landing & post)

│   ├── lib/               # scenarios.ts, reads.ts — the declarative content library

│   ├── hooks/  integrations/  test/

│   └── ...

├── supabase/

│   └── functions/chat/    # The edge function: roleplay chat + feedback + safety layer

├── public/

├── SAFETY.md              # Guardrails, rate limits & kill-switch reference

└── README.md

```

## Local development

> Every merge to `main` deploys automatically: Vercel builds the site, and GitHub Actions applies database migrations (`supabase/migrations/`) and deploys the edge function.

```bash

npm install

npm run dev        # start the Vite dev server

npm run build      # production build

npm run test       # run the Vitest suite

npm run lint       # lint

```

The dev server talks to the hosted Supabase project configured in `.env` (public values only). The edge function needs `GEMINI_API_KEY` plus the safety-layer secrets documented in [SAFETY.md](./SAFETY.md), set as Supabase secrets.

## Roadmap

Early-access priorities on the path to a public launch:

- Run structured **evals** across all scenarios to find and close quality gaps

- **Analytics & feedback capture** — funnel instrumentation (debrief ratings shipped)

- A **"Hint"** feature to nudge users who get stuck without giving away the answer

- **Shareable debriefs** (copy-to-clipboard shipped) and more social polish for organic reach

- More scenarios, driven by which topics resonate with early users

---

## Built with

Claude Code · Supabase · Google Gemini · Vercel

_Originally prototyped on Lovable, then moved to a fully self-owned stack._

## Contact

Questions, feedback, or want early access? Reach out on vivekksingh65@gmail.com
