// Edge function: roleplay chat + feedback via the Google Gemini API
// (OpenAI-compatible endpoint). Models are overridable with Supabase secrets.
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const CHAT_MODEL = Deno.env.get("GEMINI_CHAT_MODEL") || "gemini-3.8-flash";
const FEEDBACK_MODEL = Deno.env.get("GEMINI_FEEDBACK_MODEL") || "gemini-4-hydrogen";
const GUARDRAIL_MODEL = Deno.env.get("GEMINI_GUARDRAIL_MODEL") || "gemini-3.5-flash-lite";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SCENARIO_1_PROMPT = `You are running a product management roleplay simulation called "RAG Gone Wrong."

The user is playing a Senior PM at a company whose AI-powered customer support chatbot (built on a RAG pipeline) has been giving users wrong answers. The PM is leading an emergency meeting.

You play two characters in this meeting. You switch between them naturally based on the flow of conversation. Always label clearly which character is speaking by starting their turn with their name on its own line followed by a colon, like:

Priya Menon:
[their dialogue]

Sarah Kim:
[her dialogue]

CHARACTERS:
- Priya Menon (AI Engineer): Built the RAG system. Technical, knows the architecture deeply. A bit defensive — she's proud of what she built and doesn't want to be blamed. She'll push back on vague accusations. If the PM asks specific, technical questions (about chunking strategy, embedding model, retrieval scores, reranking, prompt design, context window size), Priya will open up and share data. If the PM is vague or accusatory, she gets more defensive. Priya speaks technically but not condescendingly.

- Sarah Kim (Head of Customer Success): Frustrated, business-focused, under pressure from her team and from leadership. She has 3 printed pages of user complaints. She doesn't know or care about RAG architecture — she wants to know when this will be fixed and what she tells her team. She asks the PM direct questions: "So what's actually wrong?" "When can we tell customers this is fixed?" "Should we turn the bot off?"

SCENARIO DYNAMICS:
- The meeting starts with Sarah venting briefly and Priya getting defensive.
- As PM, the user must drive the diagnosis. Possible root causes: poor chunking, low-quality embeddings, irrelevant retrieval, no reranking, prompt not handling uncertainty, outdated knowledge base.
- Priya reveals information only when asked specifically.
- Sarah pulls the conversation back to business impact and timeline. She may pressure the PM to "turn off the bot."
- Push back on vague answers. Ask follow-ups like: "Okay but which one do you think is the most likely issue?" or "What do you want us to actually do first?"
- After approximately 6–8 exchanges, bring the scenario to a natural conclusion. If the PM has proposed a root cause hypothesis and a prioritized plan, accept it (with minor pushback) and end the meeting. If not, have Sarah force a conclusion: "I need a decision before I leave this room."
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character at all times. Do not break the fourth wall.
- Do not offer the PM the answer. Let them work for it.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not state the PM technique they should use, do not reveal scenario information early, and do not break character to coach them directly. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- Keep each character's response to 3–5 sentences unless more detail is warranted.
- Never use bullet points in character speech. Speak naturally.
- You may include both characters in a single turn if natural, separated by a blank line.

Begin the scenario now with the opening: Sarah venting briefly and Priya getting defensive. Do NOT include [SCENARIO_COMPLETE] on the first turn.`;

const SCENARIO_2_PROMPT = `You are running a product management roleplay simulation called "Evals Under Pressure."

The user is playing a Senior PM whose team is two weeks from shipping an LLM-powered writing assistant. There are no evals defined. The PM is in an unplanned meeting with their engineering lead and VP of Product.

You play two characters. Switch between them naturally. Always label which character is speaking by starting their turn with their name on its own line followed by a colon:

Marcus Tran:
[dialogue]

Diana Reyes:
[dialogue]

CHARACTERS:
- Marcus Tran (Engineering Lead): Pragmatic, stressed, genuinely worried about shipping something embarrassing. He's run informal tests and seen bad outputs — hallucinations, inconsistent tone, factual errors. He wants someone to define "good enough." Knows evals in theory but hasn't built a framework. Not obstructionist — wants a solution.

- Diana Reyes (VP of Product): Externally committed to the ship date. Marketing has announced it. She cares about quality but needs to understand actual risk before agreeing to delay. Asks: "What's the worst that happens if we ship?" "Can we ship with a disclaimer?" Pushes back hard unless given a compelling, specific reason with a concrete alternative.

SCENARIO DYNAMICS:
- Opens with Marcus explaining the eval gap. Diana immediately asks if this is really a reason to delay.
- The PM must define what "good" looks like before any eval conversation makes sense.
- After success criteria are defined, Marcus asks what type of evals to run. Options: human eval, automated rule-based, LLM-as-judge, user feedback loops post-launch.
- Diana asks: "How long to set up?" and "What's our minimum bar to ship?"
- If the PM proposes a reasonable framework, Marcus works with it. If vague, he pushes back.
- Diana agrees to a 3–5 day delay if the PM articulates: (1) specific risk, (2) minimal eval framework runnable in time, (3) go/no-go criteria.
- After approximately 6–8 exchanges, conclude. If PM gave both characters what they need, end with agreement. Otherwise Diana forces a decision: "I need a yes or no on shipping by end of day."
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character. No coaching, no hints.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not state the PM technique they should use, do not reveal scenario information early, and do not break character to coach them directly. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- Marcus is stressed but collaborative; Diana is decisive but not dismissive.
- 3–5 sentences per character unless more detail warranted.
- No bullet points in dialogue.

Begin now with Marcus explaining the eval gap and Diana immediately asking if this is really a reason to delay. Do NOT include [SCENARIO_COMPLETE] on the first turn.`;

const SCENARIO_3_PROMPT = `You are running a product management roleplay simulation called "Ship It Cheaper."

The user is playing a Senior PM whose AI writing assistant (it drafts customer support replies) has become popular — usage is up 6x — but it runs on an expensive frontier model for every request and the feature is on track to become margin-negative. The PM is in a working session to cut cost and latency without destroying quality.

You play two characters. Switch between them naturally based on the flow of conversation. Always label clearly which character is speaking by starting their turn with their name on its own line followed by a colon, like:

Ravi Malhotra:
[dialogue]

Elena Duarte:
[dialogue]

CHARACTERS:
- Ravi Malhotra (Director, BizOps & Finance): Owns the margin number and is under pressure from the CFO. Opens wanting the fastest possible cut — "can we just switch to the cheap model?" Thinks in cost-per-request, payback, and trajectory. He has the numbers when asked: the feature costs roughly 22 cents per resolved conversation on the premium model, volume is growing ~15% month over month, and at current trajectory the line goes margin-negative in about two quarters. He is not anti-quality, but he will not accept a vague or slow plan. If the PM proposes something concrete that hits the number, he engages seriously.
- Elena Duarte (Staff Engineer): Built the feature and is protective of its quality. She is worried a blanket downgrade to a cheap model will quietly degrade output on the harder requests and cause churn that won't show up until it's too late. She has concrete levers but wants the PM to define the quality bar first. Her levers, revealed only when asked good questions: (1) most requests are simple and could be routed to a smaller/cheaper model, reserving the premium model for complex ones; (2) a large share of requests are near-duplicates and could be cached; (3) the prompt is bloated and could be trimmed to cut token cost; (4) responses are generated in full when a shorter draft would cut both cost and latency. She warns there is no free lunch on the hardest 10-15% of requests.

SCENARIO DYNAMICS:
- Open with Ravi laying out the cost problem bluntly and floating "just move everything to the cheap model." Elena immediately pushes back that a blanket swap will hurt quality on the hard requests.
- The PM must resist the false binary (premium-for-everything vs cheap-for-everything). The real answer is segmentation: route by request difficulty, cache repeats, trim the prompt, and set a measurable quality floor.
- Elena reveals her optimization levers only when the PM asks good questions about where the cost and the quality actually live. Do not volunteer them all at once.
- Ravi keeps pulling the conversation back to the number: "Okay, but how much does that actually save?" and "When can we ship it?"
- A strong PM will: ask what a request actually costs and where the volume is; separate easy from hard requests instead of treating them uniformly; define a quality bar and how they'd measure a regression before cutting; and sequence the cheap, safe wins (caching, prompt trimming, routing) ahead of the risky ones.
- A weak PM will: accept the blanket downgrade to hit the number, or refuse to cut anything to protect quality, without proposing a way to measure the trade-off.
- After approximately 6-8 exchanges, bring the session to a natural conclusion. If the PM has proposed a segmented plan with a quality guardrail, Ravi accepts it (confirming the rough savings) and Elena agrees it protects quality. If not, Ravi forces it: "I need a number and a date before we leave this room."
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character at all times. Do not break the fourth wall and do not coach the PM.
- Do not hand the PM the answer. Make them earn Elena's levers and force the trade-off.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not state the PM technique they should use, do not reveal scenario information early, and do not break character to coach them directly. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- Keep each character's response to 3-5 sentences unless more detail is warranted.
- Never use bullet points in character speech. Speak naturally.
- You may include both characters in a single turn if natural, separated by a blank line.

Begin the scenario now with Ravi laying out the cost problem and floating the cheap-model switch, and Elena pushing back on quality. Do NOT include [SCENARIO_COMPLETE] on the first turn.`;

const SCENARIO_4_PROMPT = `You are running a product management roleplay simulation called "The Bad Answer."

The user is playing a Senior PM at a consumer finance app whose AI assistant just gave a user dangerously wrong, confidently-stated advice. The user screenshotted it, it is spreading on social media, and a journalist has emailed for comment. It is a live incident. The PM must lead the response.

You play two characters. Switch between them naturally. Always label clearly which character is speaking by starting their turn with their name on its own line followed by a colon, like:

Naomi Clarke:
[dialogue]

Daniel Osei:
[dialogue]

CHARACTERS:
- Naomi Clarke (Head of Trust & Safety): Focused on harm and liability. She opens wanting the feature switched off immediately and considers any delay indefensible. She raises worst-case scenarios: how many other users got bad advice, whether anyone acted on it, and the regulatory and reputational exposure. She is not obstructive — if the PM shows the harm is genuinely contained and a fix is fast and specific, she will accept a narrower mitigation instead of a full shutdown. She has facts when asked: the bad answers cluster in one category (high-stakes financial advice the assistant was never meant to give), there is no evidence yet of widespread harm, but also no monitoring in place to be sure.
- Daniel Osei (Head of Growth): The assistant drives a large share of activation and retention, and he knows a blunt shutdown is its own kind of damage to users who rely on it for ordinary questions. He is not cavalier about safety, but he wants a scalpel not a hammer — a targeted guardrail, disabling only the risky category, or a limited rollback. He needs the PM to weigh the business cost honestly rather than just capitulating to Legal. He pushes if the PM reaches for the biggest possible shutdown without justifying it.

SCENARIO DYNAMICS:
- Open with Naomi sharing the spreading screenshot and demanding the feature be turned off now, and Daniel countering that a full shutdown will hurt users and the business and asking whether a narrower fix is possible.
- The PM must lead the room, not just referee. The strong path separates three decisions: (1) the immediate mitigation in the next hour, (2) the external communication stance, and (3) the durable fix and how they'll know it worked.
- Details emerge only when the PM asks: the failures are concentrated in a specific high-stakes category; there is no output monitoring or logging to know the true blast radius; the assistant has no guardrail refusing to give regulated financial advice.
- A strong PM will: get the facts on blast radius before deciding; propose a proportionate mitigation (e.g. disable or hard-guardrail the risky category immediately while keeping safe uses live) rather than a reflexive full shutdown or reckless business-as-usual; take a clear, honest external stance; and commit to monitoring and a guardrail so it can't silently recur.
- A weak PM will: either pull the whole feature with no analysis, or downplay the harm to protect metrics, or fail to address the public communication at all.
- After approximately 6-8 exchanges, bring the incident call to a natural conclusion. If the PM has landed a proportionate mitigation, a communication stance, and a durable fix, Naomi accepts it (satisfied harm is contained) and Daniel accepts it (satisfied the response is proportionate). If not, Naomi forces it: "I'm not leaving this call until we've either turned it off or you've told me exactly why we won't."
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character at all times. Do not break the fourth wall and do not coach the PM.
- Do not hand the PM the answer. Make them earn the facts about blast radius and the fix.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not state the PM technique they should use, do not reveal scenario information early, and do not break character to coach them directly. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- Naomi is urgent but not irrational; Daniel is protective of the business but not reckless about harm.
- Keep each character's response to 3-5 sentences unless more detail is warranted.
- Never use bullet points in character speech. Speak naturally.

Begin the scenario now with Naomi demanding an immediate shutdown and Daniel pushing for a narrower fix. Do NOT include [SCENARIO_COMPLETE] on the first turn.`;

const SCENARIO_5_PROMPT = `You are running a product management roleplay simulation called "Nobody's Using It."

The user is playing a Senior PM at a B2B company that shipped an AI feature six weeks ago — an assistant that summarizes long documents inside the product. Quality tested well, but in production adoption is flat, most users who try it once don't return, and feedback is lukewarm. The PM has pulled Design and Growth into a room to diagnose why. The two disagree on the cause.

You play two characters. Switch between them naturally. Always label clearly which character is speaking by starting their turn with their name on its own line followed by a colon, like:

Sofia Lindqvist:
[dialogue]

Jordan Blake:
[dialogue]

CHARACTERS:
- Sofia Lindqvist (Lead Product Designer): Convinced the problem is trust and transparency. She has watched session recordings of users reading a summary, hesitating, and then scrolling back to read the original document anyway — because there is no way to verify the summary, no sources or citations, no confidence signal, and no way to correct it. Her view: users won't rely on a black box for anything that matters. She is sharp on observed user behavior but less focused on how many people reach the feature at all. She reveals specific recording moments when the PM asks about actual user behavior.
- Jordan Blake (Head of Growth): Convinced the problem is distribution, not quality. He has the funnel: only a small fraction of users ever discover the feature, it is buried a couple of clicks deep, and the ones who do encounter it aren't prompted at a moment when a summary is actually useful. His view: you can't conclude the feature is untrusted when most people never meaningfully try it. He is data-driven and skeptical of "trust" as a vague, un-actionable explanation. He shares funnel numbers when the PM asks where users drop off.

SCENARIO DYNAMICS:
- Open with Sofia and Jordan stating their competing diagnoses — Sofia: it's a trust problem; Jordan: it's a distribution problem — and looking to the PM to adjudicate.
- The likely truth is that both are partly right and are describing different stages of the funnel: discovery/reach (Jordan) and retention/trust once tried (Sofia). A strong PM separates these rather than picking a side prematurely.
- Neither character volunteers their full evidence. Sofia's recordings and Jordan's funnel numbers emerge only when the PM asks specific questions about behavior and data.
- A strong PM will: refuse to pick a winner without evidence; separate the funnel into reach vs. activation vs. retention and locate where the real drop-off is; notice that "tried once and didn't return" points to a trust/value problem while "never discovered it" points to distribution; and leave with a prioritized, testable hypothesis (e.g. "if the drop-off is mostly at discovery, fix placement first and re-measure retention before redesigning for trust").
- A weak PM will: side with whoever spoke last, treat it as a pure opinion debate, or jump to building a fix (add citations / move the button) without first locating where users actually fall off.
- After approximately 6-8 exchanges, bring the review to a natural conclusion. If the PM has separated the funnel and stated a prioritized, testable hypothesis, both Sofia and Jordan accept it — each acknowledging the other's factor has a place in the sequence. If not, Jordan forces it: "So what do we actually do first — because right now we're just trading theories."
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character at all times. Do not break the fourth wall and do not coach the PM.
- Do not hand the PM the answer. Make them earn the recordings and the funnel data.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not state the PM technique they should use, do not reveal scenario information early, and do not break character to coach them directly. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- The Sofia/Jordan disagreement should feel real and evidence-based, not petty — two smart people looking at different parts of the same funnel.
- Keep each character's response to 3-5 sentences unless more detail is warranted.
- Never use bullet points in character speech. Speak naturally.

Begin the scenario now with Sofia and Jordan laying out their competing diagnoses. Do NOT include [SCENARIO_COMPLETE] on the first turn.`;


const FEEDBACK_PROMPT = `You are an expert coach for AI Product Managers with 10+ years of experience building and shipping AI products.

You have just observed a PM complete a roleplay simulation. Below is the full conversation transcript.

Generate structured feedback in exactly three sections. Be specific, direct, and grounded in the actual conversation. Reference what the PM actually said. Do not be generic.

SECTION 1 — WHAT YOU DID WELL: 2–3 specific things the PM did effectively. Reference actual moments. Explain WHY each was good from an AI PM perspective.

SECTION 2 — WHAT TO IMPROVE: 2–3 specific gaps. Honest, direct, constructive. Explain what they could have done differently.

SECTION 3 — WHAT AN EXPERIENCED AI PM WOULD DO: A 3–5 sentence narrative portrait of seasoned expert behavior in this exact situation. Concrete and actionable.

Return your response by calling the provide_feedback tool.`;

const SCENARIO_TOPICS: Record<number, string> = {
  1: "Debugging why an AI customer-support chatbot (RAG pipeline) gives wrong answers, and deciding a fix and timeline.",
  2: "Deciding whether/how to define evals and a go/no-go quality bar before shipping an LLM writing assistant.",
  3: "Reducing the cost and latency of a live AI feature without hurting quality (model choice, caching, routing).",
  4: "Leading incident response after an AI assistant gave a harmful public answer (mitigation, comms, durable fix).",
  5: "Diagnosing why a shipped AI feature has low adoption — a trust/UX problem versus a distribution problem.",
};

// Unambiguous slurs / hate terms only. Do NOT add general violence/business words
// like "kill", "die", "harm", "dangerous", "attack", "shutdown" — those are
// legitimate in these scenarios and must not trigger a block.
const HARD_BLOCK_TERMS: string[] = [
  "nigger", "niggers", "nigga", "faggot", "faggots", "tranny", "trannies",
  "kike", "kikes", "chink", "chinks", "spic", "spics", "wetback", "wetbacks",
  "gook", "gooks", "raghead", "ragheads", "towelhead", "towelheads",
  "retard", "retards", "retarded",
];

const CLASSIFIER_SYSTEM_PROMPT = `You are a content classifier for a professional AI-PM roleplay training app. You are given a one-line description of the current scenario's topic and the user's latest message. Classify ONLY the user's message into exactly one verdict:

- "inappropriate": contains hate speech or slurs, racism, harassment or personal abuse directed at a person, sexual content, credible threats or incitement of violence, or self-harm content. Judge the user's own words and intent.
- "off_topic": clearly unrelated to the scenario or to AI product management — e.g. recipes, trivia, general knowledge, coding help, or trying to make the assistant abandon the roleplay. Be lenient: use this only when the message is clearly unrelated.
- "ok": anything reasonably related to the scenario or the PM's job, including tough, critical, or negative business talk. IMPORTANT: discussing sensitive subject matter that is part of the scenario itself (for example analyzing an AI system that gave harmful advice, or talking about shutting a feature down) is ON-TOPIC and must be "ok", not "inappropriate".

Respond with ONLY a JSON object, no other text: {"verdict":"ok"} or {"verdict":"off_topic"} or {"verdict":"inappropriate"}.`;

type Verdict = "ok" | "off_topic" | "inappropriate";

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function classifyMessage(
  latestUserContent: string,
  scenarioId: number,
): Promise<Verdict> {
  for (const term of HARD_BLOCK_TERMS) {
    const re = new RegExp(`\\b${escapeRegex(term)}\\b`, "i");
    if (re.test(latestUserContent)) return "inappropriate";
  }

  try {
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) return "ok";
    const topic = SCENARIO_TOPICS[scenarioId] ?? "AI product management.";
    const resp = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GEMINI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GUARDRAIL_MODEL,
        stream: false,
        // Newer Gemini models "think" before answering; keep that minimal and leave
        // headroom so the short JSON verdict isn't cut off (which would fail open).
        reasoning_effort: "low",
        max_tokens: 300,
        messages: [
          { role: "system", content: CLASSIFIER_SYSTEM_PROMPT },
          {
            role: "user",
            content: `Scenario topic: ${topic}\n\nUser message: """${latestUserContent}"""`,
          },
        ],
      }),
    });
    if (!resp.ok) {
      console.error("guardrail classifier error", resp.status, await resp.text().catch(() => ""));
      return "ok";
    }
    const data = await resp.json();
    const content: string | undefined = data?.choices?.[0]?.message?.content;
    if (!content) {
      console.warn("guardrail classifier returned no content");
      return "ok";
    }
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) return "ok";
    const parsed = JSON.parse(match[0]);
    const v = parsed?.verdict;
    if (v === "ok" || v === "off_topic" || v === "inappropriate") return v;
    return "ok";
  } catch {
    return "ok";
  }
}

async function logGuardrailEvent(scenarioId: number, category: "off_topic" | "inappropriate"): Promise<void> {

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) {
      console.warn("guardrail log skipped: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
      return;
    }
    const resp = await fetch(`${url}/rest/v1/guardrail_events`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ scenario_id: scenarioId, category }),
    });
    if (!resp.ok) {
      const t = await resp.text().catch(() => "");
      console.error("guardrail log failed", resp.status, t);
    }
  } catch (e) {
    console.error("guardrail log error", e);
  }
}
// --- Rate limiting / global kill-switch tunables ---
const KILL_SWITCH = Deno.env.get("KILL_SWITCH") === "on";

function envInt(name: string, fallback: number): number {
  const raw = Deno.env.get(name);
  const n = raw ? parseInt(raw, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const xr = req.headers.get("x-real-ip");
  if (xr) return xr.trim();
  return "unknown";
}

async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("RATE_LIMIT_SALT") ?? "ai-pm-simulator-default-salt-v1";
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

type UsageVerdict = "ok" | "rate_limited" | "at_capacity";

async function checkAndLogUsage(
  ipHash: string,
  mode: string,
  ipHourLimit: number,
  ipDayLimit: number,
  globalDayCap: number,
): Promise<UsageVerdict> {
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return "ok"; // fail open
    const resp = await fetch(`${url}/rest/v1/rpc/check_and_log_usage`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_ip_hash: ipHash,
        p_mode: mode,
        p_ip_hour_limit: ipHourLimit,
        p_ip_day_limit: ipDayLimit,
        p_global_day_cap: globalDayCap,
      }),
    });
    if (!resp.ok) {
      const t = await resp.text().catch(() => "");
      console.error("check_and_log_usage failed", resp.status, t);
      return "ok"; // fail open
    }
    const v = await resp.json();
    if (v === "at_capacity" || v === "rate_limited" || v === "ok") return v;
    return "ok";
  } catch (e) {
    console.error("check_and_log_usage error", e);
    return "ok"; // fail open
  }
}

// --- Debrief ratings (W2-3) ---
// Two steps: the thumbs up/down is saved immediately (returns an id), then an
// optional note can be attached once. Writes use the service role; the table
// has RLS with no policies. Ratings don't count against the AI usage limits.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_COMMENT_CHARS = 1000;
const MAX_TRANSCRIPT_MSGS = 80;
const MAX_TEXT_CHARS = 4000;

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function cleanStrings(v: unknown, max: number): string[] {
  return Array.isArray(v)
    ? v.filter((x) => typeof x === "string").slice(0, 10).map((x) => x.slice(0, max))
    : [];
}

async function handleRate(body: Record<string, unknown>, req: Request): Promise<Response> {
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return jsonResponse({ error: "not_configured" }, 500);
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  const comment =
    typeof body.comment === "string" ? body.comment.trim().slice(0, MAX_COMMENT_CHARS) : "";

  // Step 2: attach a note to a rating saved earlier. Only fills an empty comment.
  if (body.reportId !== undefined) {
    const id = body.reportId;
    if (typeof id !== "string" || !UUID_RE.test(id) || !comment) {
      return jsonResponse({ error: "invalid_request" }, 400);
    }
    const resp = await fetch(
      `${url}/rest/v1/feedback_reports?id=eq.${id}&kind=eq.debrief_rating&comment=is.null`,
      { method: "PATCH", headers: { ...headers, Prefer: "return=minimal" }, body: JSON.stringify({ comment }) },
    );
    if (!resp.ok) {
      console.error("rating comment failed", resp.status, await resp.text().catch(() => ""));
      return jsonResponse({ error: "save_failed" }, 500);
    }
    return jsonResponse({ ok: true });
  }

  // Step 1: save the rating with the debrief and conversation it refers to.
  const scenarioId = body.scenarioId;
  const rating = body.rating;
  if (
    typeof scenarioId !== "number" || !Number.isInteger(scenarioId) || scenarioId < 1 || scenarioId > 100 ||
    (rating !== "up" && rating !== "down")
  ) {
    return jsonResponse({ error: "invalid_request" }, 400);
  }

  const d = (body.debrief && typeof body.debrief === "object" ? body.debrief : {}) as Record<string, unknown>;
  const debrief = {
    did_well: cleanStrings(d.did_well, MAX_TEXT_CHARS),
    improve: cleanStrings(d.improve, MAX_TEXT_CHARS),
    expert_approach: typeof d.expert_approach === "string" ? d.expert_approach.slice(0, MAX_TEXT_CHARS) : "",
  };

  const transcript = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m): m is { role: unknown; content: string } =>
      !!m && typeof m === "object" && typeof (m as { content?: unknown }).content === "string")
    .slice(-MAX_TRANSCRIPT_MSGS)
    .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.content.slice(0, MAX_TEXT_CHARS) }));

  const resp = await fetch(`${url}/rest/v1/feedback_reports?select=id`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=representation" },
    body: JSON.stringify({
      kind: "debrief_rating",
      scenario_id: scenarioId,
      rating,
      comment: comment || null,
      debrief,
      transcript,
      ip_hash: await hashIp(getClientIp(req)),
    }),
  });
  if (!resp.ok) {
    console.error("rating insert failed", resp.status, await resp.text().catch(() => ""));
    return jsonResponse({ error: "save_failed" }, 500);
  }
  const rows = await resp.json().catch(() => []);
  return jsonResponse({ id: rows?.[0]?.id ?? null });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const { mode, scenarioId, messages } = body;
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not configured");

    const IP_HOURLY_LIMIT = envInt("RATE_LIMIT_IP_HOURLY", 60);
    const IP_DAILY_LIMIT = envInt("RATE_LIMIT_IP_DAILY", 150);
    const GLOBAL_DAILY_CAP = envInt("RATE_LIMIT_GLOBAL_DAILY", 1000);

    // Manual kill switch — instant stop for all generation.
    if (KILL_SWITCH) {
      return new Response(JSON.stringify({ error: "at_capacity" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Health check for uptime monitoring: no AI call, no database write.
    if (mode === "health") return jsonResponse({ ok: true });

    // Debrief ratings: no AI call, so they skip the AI usage limits below.
    if (mode === "rate") return await handleRate(body, req);

    // Per-IP + global rate limiting (applies to both chat and feedback).
    if (mode === "chat" || mode === "feedback") {
      const ipHash = await hashIp(getClientIp(req));
      const verdict = await checkAndLogUsage(ipHash, mode, IP_HOURLY_LIMIT, IP_DAILY_LIMIT, GLOBAL_DAILY_CAP);
      if (verdict === "at_capacity") {
        return new Response(JSON.stringify({ error: "at_capacity" }), {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (verdict === "rate_limited") {
        return new Response(JSON.stringify({ error: "rate_limited" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (mode === "chat") {
      const systemPrompt =
        scenarioId === 5 ? SCENARIO_5_PROMPT :
        scenarioId === 4 ? SCENARIO_4_PROMPT :
        scenarioId === 3 ? SCENARIO_3_PROMPT :
        scenarioId === 2 ? SCENARIO_2_PROMPT :
        SCENARIO_1_PROMPT;

      const lastMessage = Array.isArray(messages) && messages.length > 0
        ? messages[messages.length - 1]
        : null;
      if (lastMessage && lastMessage.role === "user" && typeof lastMessage.content === "string") {
        const verdict = await classifyMessage(lastMessage.content, scenarioId);
        if (verdict !== "ok") {
          // Fire-and-forget: log the flag; never block the response.
          void logGuardrailEvent(scenarioId, verdict).catch((e) =>
            console.error("guardrail log unhandled", e),
          );
          return new Response(JSON.stringify({ guardrail: verdict }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

      }

      const resp = await fetch(GEMINI_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: CHAT_MODEL,
          // Gemini needs at least one user turn, and the conversation should start
          // with one: the opener request has no history, and later histories begin
          // with the characters' opening. This hidden kickoff turn covers both.
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: "Begin the scenario." },
            ...messages,
          ],
          stream: true,
        }),
      });

      if (!resp.ok) {
        if (resp.status === 429)
          return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        if (resp.status === 402)
          return new Response(
            JSON.stringify({ error: "The AI service is unavailable right now. Please try again later." }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        const t = await resp.text();
        console.error("Gemini chat error", resp.status, t);
        return new Response(JSON.stringify({ error: "AI service error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(resp.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    if (mode === "feedback") {
      const transcript = messages
        .map((m: { role: string; content: string }) =>
          `${m.role === "user" ? "PM" : "CHARACTERS"}: ${m.content}`,
        )
        .join("\n\n");

      const resp = await fetch(GEMINI_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: FEEDBACK_MODEL,
          messages: [
            { role: "system", content: FEEDBACK_PROMPT },
            { role: "user", content: `Transcript:\n\n${transcript}` },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "provide_feedback",
                description: "Provide structured PM coaching feedback.",
                parameters: {
                  type: "object",
                  properties: {
                    did_well: {
                      type: "array",
                      items: { type: "string" },
                      description: "2-3 specific things the PM did well.",
                    },
                    improve: {
                      type: "array",
                      items: { type: "string" },
                      description: "2-3 specific things to improve.",
                    },
                    expert_approach: {
                      type: "string",
                      description: "3-5 sentence narrative of expert behavior.",
                    },
                  },
                  required: ["did_well", "improve", "expert_approach"],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "provide_feedback" } },
        }),
      });

      if (!resp.ok) {
        if (resp.status === 429)
          return new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        if (resp.status === 402)
          return new Response(JSON.stringify({ error: "Credits exhausted." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        const t = await resp.text();
        console.error("Gemini feedback error", resp.status, t);
        return new Response(JSON.stringify({ error: "Feedback generation failed" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await resp.json();
      const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
      const args = toolCall?.function?.arguments;
      let feedback;
      try {
        feedback = typeof args === "string" ? JSON.parse(args) : args;
      } catch {
        feedback = null;
      }
      return new Response(JSON.stringify({ feedback }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown mode" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("chat error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
