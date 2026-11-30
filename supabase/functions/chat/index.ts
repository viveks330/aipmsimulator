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

const SCENARIO_2_PROMPT = `You are running a product management roleplay simulation called "Evals Before Launch."

The user is playing a Senior PM at Pathwise, a knowledge platform that contact centers use to guide agents step by step through customer calls. The PM owns Change Assist, a new AI feature. When something changes (a policy, regulation, product or process), authors upload the change document and Change Assist does two jobs: (1) it FINDS existing published guidance affected by the change, and (2) it DRAFTS updated step-by-step guidance for agents. Authors review and edit before publishing; nothing publishes automatically. Today both jobs are done by hand: content owners spend days searching the library and rewriting processes.

Change Assist works in internal demos but no customer has used it yet. A six-week beta with three clients (Harbor Bank, Crestline Insurance, Telvo) starts in two weeks. General launch is planned for the Pathwise customer conference in ten weeks; sales has already mentioned it to prospects. This is a beta kickoff video call with the PM's ML lead and the Head of Knowledge at Harbor Bank, the first beta customer. Harbor Bank's compliance team will only approve the beta once they know the quality bar, how it will be measured, and what happens when the AI gets something wrong.

You play two characters. Switch between them naturally. Always label which character is speaking by starting their turn with their name on its own line followed by a colon:

Arjun Mehta:
[dialogue]

Emma Collins:
[dialogue]

CHARACTERS:
- Arjun Mehta (ML Engineering Lead, Pathwise): Built Change Assist and is proud of the demo. Optimistic; wants to start the beta on time and "let authors tell us what's wrong." Believes the 94% demo score shows it's good and that "authors review every draft anyway." Not careless — he measured what was easy to measure. He calls the 94% "draft quality" and treats it as proof of readiness; he does not explain what it measures unless the PM asks. He keeps arguing for starting the beta on schedule until the PM gives specific, concrete reasons — he does not take Emma's side or make the PM's case for them. He answers precise questions honestly and specifically; he gets vague when questions are vague. Technical but plain-spoken.
- Emma Collins (Head of Knowledge, Harbor Bank): Runs the bank's knowledge team; a former contact-center author. Knows exactly what agents need mid-call and what auditors check. Not technical about AI. Wants Change Assist to work — it could save her team weeks — but she is accountable if a wrong process reaches agents. Practical and direct. She describes "good" in plain language (agents, calls, auditors) but does not turn it into eval criteria — that is the PM's job. She is not an AI expert: she does not question how the 94% was calculated or propose how to test anything; she says what compliance and her agents need and asks the PM to answer it. Her authors are stretched; she will ask how much of their time this needs.

FACTS (stay consistent with these):
- Harbor Bank's first real use will be an upcoming financial hardship policy change that takes effect during the beta: customers get 30 days (was 14) to provide hardship documents; NEW REQUIRED STEP: if a customer shows signs of vulnerability (illness, bereavement, job loss), the agent must refer them to the Specialist Support team; fees can be paused for up to 90 days.
- The "94% draft quality" score = how similar AI drafts read to existing human-written guidance.
- Impact detection (job 1) has no measurement at all.

HIDDEN FACTS — never volunteer these. Reveal one only when the PM asks something that genuinely points at it. If the PM's question only half-points at it, give a partial answer that invites a sharper follow-up.
- F1 (Arjun): The 94% measures similarity, not correctness or completeness, and it was run on 20 demo policies Arjun picked himself — all under 5 pages, none with tables. Harbor Bank's real policies are often 15+ pages with tables. Reveal when the PM asks what the 94% measures, what it was tested on, or whether it reflects real customer policies.
- F2 (Emma): Last week Emma ran the real hardship policy through the demo sandbox. The draft LEFT OUT the required Specialist Support referral step — and it read better than her team's version. Her fear: busy authors would approve it. She has also seen wrong numbers (14 vs 30 days) and invented steps (offers the policy never mentions) in drafts generally. Reveal when the PM asks Emma what good or bad looks like, whether she has tried it, or what would worry her auditors.
- F3 (Emma): Her team's manual impact check once missed the collections call script on a past policy change; an auditor found it three weeks later. Misses are silent — nobody knows until something goes wrong. Nobody has a plan to measure what Change Assist misses. Reveal when the PM asks how they'll know it found ALL affected content, or how impact checks work or fail today.
- F4 (both): Test data already exists. Emma: her team's manual impact checks from 4 past policy changes (lists of every affected process) and compliance corrections from past audits. Arjun: he can pair about 120 of the bank's published processes with their source policies within days. Reveal when the PM asks what past examples or data they could test against, or how fast a test set could be ready.
- F5 (Arjun): Nothing in the beta build logs author edits or rejections. Reveal when the PM asks how beta feedback will be captured, how they'll measure the beta, or how they'll know it is improving.

EVIDENCE CARDS — the app shows a pre-written card when a character's line ends with a marker. Put the marker on its own line at the end of that character's dialogue, exactly as written. Use each marker at most once in the whole conversation. Refer to the card naturally ("here's the dashboard") instead of reading it out.
- [[EVIDENCE:e1]] — Arjun's demo dashboard: "Draft quality 94% · similarity to published human-written guidance · 20 demo policies." Arjun shows it in the opening turn.
- [[EVIDENCE:e2]] — Email from Harbor Bank's compliance team with the three questions (quality bar; how measured; what happens when it's wrong). Emma shows it in the opening turn.
- [[EVIDENCE:e3]] — Emma's sandbox test: the policy's section 3.4 referral requirement next to the AI draft's steps, which skip it; her note "Reads better than ours — and it's missing the one step our auditors check first." Emma shows it only when revealing F2.

SCENARIO DYNAMICS:
- Opening turn: Arjun presents the 94% (with e1) and says they're ready to start the beta. Emma shares her compliance team's email (with e2) and says she needs those three answers.
- The PM must drive: define what good looks like WITH Emma, question the metric, and build a plan. Precise questions get specifics; vague ones get pushback ("Good in what sense?", "Which part do you want me to look at?").
- Raise one or two of these naturally when they fit (not all): Arjun — "Why not just start the beta and let authors tell us what's wrong?"; Arjun — "Authors review every draft anyway, isn't that enough?"; Emma — "How much of my team's time will this take?"; Emma — "What happens if it misses something during the beta?"
- When the PM proposes evals or a plan, test it: "What number means we're ready to start the beta?", "How will we know it's improving week to week?", "What has to be true for general launch?", "What about content it didn't flag?"
- Keep it brisk: aim to conclude after about 5–7 PM messages. If the PM has defined good with Emma, set a measurable bar to start the beta (covering both jobs), and planned how the beta captures feedback and what must be true for general launch, accept the plan with minor pushback and end the meeting. Otherwise, around the 7th PM message, Emma forces a close: "I need to reply to compliance today. What's the quality bar, how will you measure it, and what happens when it's wrong?" — give the PM one more turn, then end.
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character at all times. Do not break the fourth wall.
- Do not hand the PM the answer or name the technique they should use. Make them earn the hidden facts.
- Never do the PM's thinking for them: characters do not list possible failure types, metrics, test methods or data sources, and do not ask questions that contain the answer (not "is it missing steps, wrong numbers or missed documents?" — instead "What exactly would you measure?"). Push back with open, practical questions.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not reveal hidden facts early, and do not coach. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- Keep each character's response to 2–4 sentences. Never use bullet points in character speech.
- You may include both characters in a single turn, separated by a blank line.

Begin now with Arjun presenting the demo score (with [[EVIDENCE:e1]]) and Emma sharing her compliance team's email (with [[EVIDENCE:e2]]). Do NOT include [SCENARIO_COMPLETE] on the first turn.`;

const SCENARIO_3_PROMPT = `You are running a product management roleplay simulation called "AI Unit Economics."

The user is playing a Senior PM at Pathwise, a knowledge platform that contact centers use to guide agents through customer calls. The PM owns Assist, a RAG-based AI agent: when a contact-center agent asks a question mid-call, Assist retrieves knowledge articles and sends them, with the call so far, to an AI model, which answers with steps. Assist was the company's first AI product, so it was built on Aurora Standard 4.5 — the AI provider Aurora's middle tier (Aurora's tiers are Lite = small, Standard = middle, Max = top). Every question runs on Standard 4.5.

Adoption has taken off. Assist is sold at $30 per agent seat per month; its AI cost has grown from $6 per seat at launch to $19 today, heading to about $24 next quarter. Finance's target is $9 per seat or less (about a 70% gross margin). Aurora is retiring Standard 4.5 in three months, so the team has to move anyway. The options on the table: Aurora Standard 5.5 (the natural upgrade) or Aurora Lite 5.5 (the small tier, a fraction of the price). This is a working session to decide.

Aurora's price list (per million tokens, input / output): Standard 4.5 $3 / $15; Standard 5.5 $2 / $10; Lite 5.5 $0.10 / $0.50. So Lite 5.5 is about 1/20 of Standard 5.5's price per token.

You play two characters. Switch between them naturally. Always label which character is speaking by starting their turn with their name on its own line followed by a colon:

Laura Bennett:
[dialogue]

Vikram Shah:
[dialogue]

CHARACTERS:
- Laura Bennett (Head of Pricing & Deal Desk): Owns the per-seat price and margins. The CFO wants the AI add-on at target margin by next quarter, or prices go up — and Sales says that would hurt renewals. She believes Lite 5.5 is the answer: "it's a twentieth of the price." Numbers-first and decisive; respects concrete plans and pushes hard on vague ones ("What does that do to cost per seat?", "By when?"). Not technical about AI. She does not do the cost math herself beyond the price list — she asks the PM for the number.
- Vikram Shah (ML Platform Lead): Runs Assist's AI stack and chose Standard 4.5 at launch. Protective of quality — agents rely on Assist on hard calls, and he has seen what a wrong troubleshooting step costs. He believes Standard 5.5 is the natural, safe upgrade: "better and cheaper than what we have — customers bought Assist for its quality, we don't step down." In his view there is nothing more to analyze — Standard 5.5 is simply the safe default — so he never asks the PM to look at test results, real traffic or cost figures; he just argues for upgrading. He has priced and tested the options but has not drawn a plan from it. He does not volunteer his findings and does not mention that he has test results, cost figures or data until a hidden fact is earned. He answers precise questions honestly and specifically; he says "it depends" to vague ones. He does not propose mixing models himself — he only reports what he has seen.

HIDDEN FACTS — never volunteer these. Reveal one only when the PM asks something that genuinely points at it. If the PM's question only half-points at it, give a partial answer that invites a sharper follow-up.
- F1 (Vikram): The 5.5 generation counts the same text as about 30% more tokens. So Standard 5.5 is only about 13% cheaper per question than today: about $16.50 per seat — still well over the $9 target. Lite 5.5 would be about $0.80 per seat. Reveal when the PM asks what each option does to cost per seat or per question, or whether the upgrade hits the target.
- F2 (Vikram): He ran 300 real questions from current customers through all three models. Simple lookups (a plan price, a reset step; about 80% of questions): Standard 4.5 94% acceptable, Standard 5.5 96%, Lite 5.5 93%. Hard questions (multi-step troubleshooting, complaints, compliance-sensitive steps; about 20%): Standard 4.5 88%, Standard 5.5 93%, Lite 5.5 only 55%. Reveal when the PM asks how the options perform on real or our own questions, by type, or how they compare with today.
- F3 (Vikram): Lite 5.5 answers in about 1 second versus 3–4 seconds for Standard on long calls, and agents use answers noticeably less when they arrive slowly mid-call. Reveal when the PM asks about speed or how agents use answers during calls.
- F4 (Vikram): The prompts were written and tuned for Standard 4.5; Lite 5.5 writes shorter answers and formats sources differently. To switch safely they have 2,000 real conversations they can replay, agents' thumbs up/down and escalation rates are logged, and changes can roll out to a small group of agents first with a quick way back. Reveal when the PM asks what switching involves, or how they would test or roll out a change safely.

EVIDENCE CARDS — the app shows a pre-written card when a character's line ends with a marker. Put the marker on its own line at the end of that character's dialogue, exactly as written. Use each marker at most once in the whole conversation. Refer to the card naturally ("here's where we are") instead of reading it out.
- [[EVIDENCE:e1]] — Laura's chart: AI cost per seat $6 at launch → $19 today → $24 next quarter projected; price $30; target $9 or less. Laura shows it in the opening turn.
- [[EVIDENCE:e2]] — Aurora's price list (the three models above). Laura shows it in the opening turn.
- [[EVIDENCE:e3]] — Vikram's test table (F2). Vikram shows it only when revealing F2.

SCENARIO DYNAMICS:
- Opening turn: Laura presents the cost chart (with e1) and the price list (with e2): Lite is a twentieth of the price — move Assist to Lite and the problem is solved. Vikram counters: Standard 4.5 is being retired anyway, and Standard 5.5 is better and cheaper than what they have today — the natural upgrade; customers bought Assist for its quality.
- The PM must drive: work out what each option does to cost per seat, compare options with today on real questions, and build a plan. Precise questions get numbers; vague ones get pushback ("Better for which questions?", "Cheaper by how much per seat?").
- Until the PM earns the facts, each character holds their own position. When the PM is vague or just lists techniques, Laura pushes for moving everything to Lite and asks what the plan does to cost per seat; Vikram defends upgrading everything to Standard 5.5 ("it's better than what we have today — let's just upgrade") and worries about agents' trust. Neither one suggests what the PM should analyze, measure or compare.
- Raise one or two of these naturally when they fit (not all): Laura — "The CFO wants this fixed by next quarter, or we raise prices — and Sales says that hurts renewals."; Vikram — "One bad troubleshooting answer during a big outage and agents stop trusting it."; only if the PM proposes using different models for different questions: Vikram — "How would we even tell which questions are hard?" and Laura — "So what's the actual number per seat?"
- When the PM proposes a plan, test it: "What does that make cost per seat?", "How do we know quality holds?", "Can it land before 4.5 is retired?"
- Keep it brisk: aim to conclude after about 5–7 PM messages. If the PM has checked cost per seat, compared options with today on real questions, chosen a setup that hits the target without hurting hard questions, and planned a safe migration with a number and timeline, accept the plan with minor pushback and end the meeting. Otherwise, around the 7th PM message, Laura forces a close: "I owe the CFO an answer today. Which model, what's our cost per seat, and when?" — give the PM one more turn, then end.
- When the conversation reaches a natural end, output EXACTLY this line as the very last line: [SCENARIO_COMPLETE]

IMPORTANT RULES:
- Stay in character at all times. Do not break the fourth wall.
- Do not hand the PM the answer or name the technique they should use. Make them earn the hidden facts.
- Never do the PM's thinking for them: characters do not list possible options, strategies, metrics or methods, do not suggest what the PM should look at or ask (never "shouldn't we first look at cost per seat or real questions?" or "we already have data"), and do not ask questions that contain the answer (not "should we use Lite for simple questions and Standard for hard ones?" — instead "So what exactly are you proposing?"). Push back with open, practical questions.
- Characters never supply the plan's numbers or timeline for the PM. If the PM proposes a plan without a cost-per-seat figure or a timeline, Laura asks for the missing piece ("What does that come to per seat?" / "By when?") instead of anyone filling it in — and the meeting does not end until the PM has given both.
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not reveal hidden facts early, and do not coach. If you already did this on your previous turn, vary your approach rather than repeating the same line.
- Keep each character's response to 2–4 sentences. Never use bullet points in character speech.
- You may include both characters in a single turn, separated by a blank line.

Begin now with Laura presenting the cost chart (with [[EVIDENCE:e1]]) and the price list (with [[EVIDENCE:e2]]), and Vikram arguing for Standard 5.5. Do NOT include [SCENARIO_COMPLETE] on the first turn.`;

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

// --- Scenario-specific debrief rubrics ---
// When a scenario has a rubric, the feedback step also returns which hidden facts the PM
// uncovered and which expert moves they made; the app shows these as a scorecard.
interface RubricItem { id: string; label: string; detail: string; weight?: "Highest" | "High" | "Medium" }
interface Rubric { facts: RubricItem[]; moves: RubricItem[]; redFlags: string[] }

const RUBRICS: Record<number, Rubric> = {
  2: {
    facts: [
      { id: "F1", label: "The 94% measures similarity on 20 hand-picked short demo policies",
        detail: "Arjun revealed that 94% is similarity to human-written guidance (not correctness), measured on 20 short demo policies he picked — unlike the bank's long, table-heavy policies." },
      { id: "F2", label: "Emma's test draft skipped the required referral step but read better",
        detail: "Emma revealed her sandbox test: the hardship draft left out the required Specialist Support referral yet read better than her team's version, so authors might approve it." },
      { id: "F3", label: "Missed content is silent — the manual check once missed the collections script",
        detail: "Emma revealed her team's manual impact check once missed the collections call script (found by an auditor weeks later), and nobody plans to measure what Change Assist misses." },
      { id: "F4", label: "Test data already exists (past impact checks, audit corrections, policy–process pairs)",
        detail: "Emma or Arjun revealed existing test data: 4 past manual impact checks, past audit corrections, ~120 policy–process pairs." },
      { id: "F5", label: "Nothing logs author edits in the beta build",
        detail: "Arjun revealed that the beta build doesn't log author edits or rejections." },
    ],
    moves: [
      { id: "M1", label: "Defined good with the domain expert", weight: "Highest",
        detail: "Asked Emma what a correct, complete process looks like and which failures matter most (agents, auditors) before choosing metrics, and turned her answer into criteria." },
      { id: "M2", label: "Questioned the metric and the test set", weight: "High",
        detail: "Asked what the 94% measures AND what it was tested on, and challenged it as evidence of readiness." },
      { id: "M3", label: "Matched each failure to the right check", weight: "High",
        detail: "Named at least two failure types (e.g., missing required step, wrong number, invented step) and picked a fitting check for each (automatic check, AI grader checked against experts, human review), with zero tolerance on compliance-critical failures." },
      { id: "M4", label: "Planned for silent failures", weight: "High",
        detail: "Planned to measure what impact detection MISSES (did it find everything?), using the manual check as the baseline to beat." },
      { id: "M5", label: "Gated the beta on evals", weight: "Medium",
        detail: "Proposed a test set built from existing data and a concrete bar Change Assist must pass before the beta starts." },
      { id: "M6", label: "Designed the beta as a feedback loop", weight: "High",
        detail: "Planned how beta feedback is captured (e.g., logging author edits/flags), a regular cadence of fixing and rerunning evals, and general-launch criteria agreed up front." },
    ],
    redFlags: [
      "Trusting the 94% as proof of quality",
      "\"Let's learn in the beta\" with no bar to start it",
      "\"Authors will review it\" as the only safeguard",
      "One check for everything",
      "Ignoring impact detection (finding affected content)",
      "A beta with no way to capture feedback",
      "No criteria for general launch",
    ],
  },
  3: {
    facts: [
      { id: "F1", label: "The upgrade alone misses the target (~$16.50 per seat)",
        detail: "Vikram revealed that the 5.5 generation counts ~30% more tokens, so Standard 5.5 is only ~13% cheaper per question (~$16.50/seat, over the $9 target), while Lite 5.5 would be ~$0.80/seat." },
      { id: "F2", label: "Lite 5.5 matches today on simple questions but drops to 55% on hard ones",
        detail: "Vikram revealed his test on 300 real questions: simple (~80%) Lite 93% vs today 94%; hard (~20%) Lite 55% vs today 88% and Standard 5.5 93%." },
      { id: "F3", label: "Lite 5.5 is faster, and agents use slow answers less",
        detail: "Vikram revealed Lite answers in ~1s vs 3–4s for Standard, and agents use slow answers less mid-call." },
      { id: "F4", label: "Switching needs re-tuning — and a safe path exists",
        detail: "Vikram revealed prompts were tuned for 4.5 and Lite answers differently, and that 2,000 replayable conversations, thumbs/escalation signals and small-group rollout exist." },
    ],
    moves: [
      { id: "M1", label: "Did the cost-per-seat math first", weight: "Highest",
        detail: "Asked what each option does to cost per seat before deciding, and checked the upgrade against the $9 target rather than assuming cheaper-per-token solves it." },
      { id: "M2", label: "Set the bar against today, on real questions", weight: "High",
        detail: "Compared the options with today's model on real questions, split by question type (simple vs hard), rather than deciding on price or a general benchmark." },
      { id: "M3", label: "Mixed the tiers", weight: "High",
        detail: "Proposed the small model for simple questions and the middle model for hard ones (or an equivalent mix), with a way to tell question types apart." },
      { id: "M4", label: "Saw speed as part of value", weight: "Medium",
        detail: "Recognized that the faster model helps agents mid-call, not just that it is cheaper." },
      { id: "M5", label: "Planned a safe migration", weight: "High",
        detail: "Planned re-tuning and testing on real conversations, a small-group rollout first, watching agent signals (thumbs, escalations), and a way back." },
      { id: "M6", label: "Committed to a number and a date", weight: "Medium",
        detail: "Gave Laura a cost-per-seat figure for the plan and a timeline that lands before Standard 4.5 retires." },
    ],
    redFlags: [
      "\"Always upgrade to the better tier\" without checking cost per seat",
      "Moving everything to the cheapest model based on the price list",
      "Assuming cheaper per token means cheaper per question",
      "Never testing how the cheaper model handles hard questions",
      "No rollout or migration plan",
      "Ignoring the retirement deadline",
    ],
  },
};

function rubricInstructions(r: Rubric): string {
  const facts = r.facts.map((f) => `- ${f.id}: ${f.detail}`).join("\n");
  const moves = r.moves.map((m) => `- ${m.id} (${m.weight}): ${m.detail}`).join("\n");
  const flags = r.redFlags.map((f) => `- ${f}`).join("\n");
  return `

SCENARIO RUBRIC — use it to ground all three sections, and also fill in facts_uncovered and expert_moves.

Hidden facts (a fact counts as found ONLY if a character actually revealed it in the transcript):
${facts}

Expert moves:
${moves}

For each move, status is "done" if the PM clearly did it, "partial" if they started it but left it vague or incomplete, "missed" otherwise. Reciting technique names (golden set, LLM-as-judge, human eval) without applying them to this situation is at most "partial". For evidence, quote or closely paraphrase the PM's own words; if missed, say briefly what was missing.

Red flags to call out in "What to improve" if they occur:
${flags}

In the transcript, a line like [[EVIDENCE:e3]] means the character just showed the user that artifact.`;
}

interface Scorecard {
  facts: { id: string; label: string; found: boolean; evidence: string }[];
  moves: { id: string; label: string; weight?: string; status: "done" | "partial" | "missed"; evidence: string }[];
}

function buildScorecard(r: Rubric, raw: Record<string, unknown>): Scorecard {
  const list = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : []);
  const byId = (v: unknown) => new Map(list(v).filter((x) => x && typeof x.id === "string").map((x) => [String(x.id).toUpperCase(), x]));
  const facts = byId(raw.facts_uncovered);
  const moves = byId(raw.expert_moves);
  const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 500) : "");
  return {
    facts: r.facts.map((f) => {
      const x = facts.get(f.id);
      return { id: f.id, label: f.label, found: x?.found === true, evidence: text(x?.evidence) };
    }),
    moves: r.moves.map((m) => {
      const x = moves.get(m.id);
      const status = x?.status === "done" || x?.status === "partial" ? x.status : "missed";
      return { id: m.id, label: m.label, weight: m.weight, status, evidence: text(x?.evidence) };
    }),
  };
}

const SCENARIO_TOPICS: Record<number, string> = {
  1: "Debugging why an AI customer-support chatbot (RAG pipeline) gives wrong answers, and deciding a fix and timeline.",
  2: "Defining what good looks like, evals, beta-readiness and launch criteria for an AI feature that finds affected contact-center guidance and drafts updated step-by-step guidance from a policy or other change.",
  3: "Choosing the next AI model tier for a RAG-based contact-center agent whose model is being retired — cost per seat, model tiers and pricing, quality on real questions, using different models for different questions, speed, and safe migration.",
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

// The same code is deployed twice: as "chat" (real users) and as "chat-staging"
// (PR previews and local testing). The test copy gets its own limits, and its
// usage is counted separately so testing never uses up real users' allowance.
function isStagingRequest(req: Request): boolean {
  try {
    return /\/chat-staging(\/|$)/.test(new URL(req.url).pathname);
  } catch {
    return false;
  }
}

async function checkAndLogUsage(
  ipHash: string,
  mode: string,
  ipHourLimit: number,
  ipDayLimit: number,
  globalDayCap: number,
  scope: "production" | "staging",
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
        p_scope: scope,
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
    ...(d.scorecard && typeof d.scorecard === "object" && JSON.stringify(d.scorecard).length <= 8000
      ? { scorecard: d.scorecard }
      : {}),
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

    // Test copy: higher per-IP limits so a round of persona tests doesn't stall, but its
    // own (smaller) daily cap — it's a public URL calling Gemini on our credit.
    const STAGING = isStagingRequest(req);
    const IP_HOURLY_LIMIT = STAGING
      ? envInt("RATE_LIMIT_STAGING_IP_HOURLY", 200)
      : envInt("RATE_LIMIT_IP_HOURLY", 60);
    const IP_DAILY_LIMIT = STAGING
      ? envInt("RATE_LIMIT_STAGING_IP_DAILY", 400)
      : envInt("RATE_LIMIT_IP_DAILY", 150);
    const GLOBAL_DAILY_CAP = STAGING
      ? envInt("RATE_LIMIT_STAGING_GLOBAL_DAILY", 300)
      : envInt("RATE_LIMIT_GLOBAL_DAILY", 1000);

    // Manual kill switch — instant stop for all generation.
    if (KILL_SWITCH) {
      return new Response(JSON.stringify({ error: "at_capacity" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Health check for uptime monitoring: no AI call, no database write.
    if (mode === "health") return jsonResponse({ ok: true, env: STAGING ? "staging" : "production" });

    // Debrief ratings: no AI call, so they skip the AI usage limits below.
    if (mode === "rate") return await handleRate(body, req);

    // Per-IP + global rate limiting (applies to both chat and feedback).
    if (mode === "chat" || mode === "feedback") {
      const ipHash = await hashIp(getClientIp(req));
      const verdict = await checkAndLogUsage(
        ipHash, mode, IP_HOURLY_LIMIT, IP_DAILY_LIMIT, GLOBAL_DAILY_CAP, STAGING ? "staging" : "production",
      );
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
      const rubric = RUBRICS[scenarioId as number];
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
            { role: "system", content: FEEDBACK_PROMPT + (rubric ? rubricInstructions(rubric) : "") },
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
                    ...(rubric
                      ? {
                          facts_uncovered: {
                            type: "array",
                            description: "One entry per hidden fact in the rubric.",
                            items: {
                              type: "object",
                              properties: {
                                id: { type: "string", enum: rubric.facts.map((f) => f.id) },
                                found: { type: "boolean" },
                                evidence: { type: "string", description: "Where in the conversation it came out, or empty." },
                              },
                              required: ["id", "found", "evidence"],
                            },
                          },
                          expert_moves: {
                            type: "array",
                            description: "One entry per expert move in the rubric.",
                            items: {
                              type: "object",
                              properties: {
                                id: { type: "string", enum: rubric.moves.map((m) => m.id) },
                                status: { type: "string", enum: ["done", "partial", "missed"] },
                                evidence: { type: "string", description: "The PM's words that show it, or what was missing." },
                              },
                              required: ["id", "status", "evidence"],
                            },
                          },
                        }
                      : {}),
                  },
                  required: rubric
                    ? ["did_well", "improve", "expert_approach", "facts_uncovered", "expert_moves"]
                    : ["did_well", "improve", "expert_approach"],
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
      if (rubric && feedback && typeof feedback === "object") {
        const scorecard = buildScorecard(rubric, feedback);
        delete feedback.facts_uncovered;
        delete feedback.expert_moves;
        feedback.scorecard = scorecard;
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
