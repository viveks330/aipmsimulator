
## Goal

Add a two-layer guardrail on the user's latest message in `mode === "chat"` inside `supabase/functions/chat/index.ts`, before the roleplay model is called. Feedback mode is untouched.

## Changes to `supabase/functions/chat/index.ts`

1. **Add module-level constants** (near the top, next to the scenario prompts):
   - `SCENARIO_TOPICS: Record<number, string>` — the exact 5-entry map from the spec.
   - `HARD_BLOCK_TERMS: string[]` — a small list of unambiguous slurs / hate-speech terms only. Explicitly excludes business-legitimate words like "kill", "die", "harm", "dangerous", "attack", "shut down", "shutdown".
   - `CLASSIFIER_SYSTEM_PROMPT` — the classifier prompt verbatim from the spec.

2. **Add `classifyMessage(latestUserContent, scenarioId)`** helper:
   - **Layer D (keyword)**: lowercase the message and test each `HARD_BLOCK_TERMS` entry with a case-insensitive `\bterm\b` regex (escaping any regex metachars). Any match → return `"inappropriate"` immediately, no AI call.
   - **Layer C (classifier)**: POST to `https://ai.gateway.lovable.dev/v1/chat/completions` with `model: "google/gemini-2.5-flash-lite"`, `stream: false`, `max_tokens: 20`, system = `CLASSIFIER_SYSTEM_PROMPT`, user = `Scenario topic: ${SCENARIO_TOPICS[scenarioId]}\n\nUser message: """${latestUserContent}"""`.
   - Parse `choices[0].message.content` as JSON; return its `verdict` if it's one of the three allowed strings, else `"ok"`.
   - Any thrown error, non-OK response, or malformed JSON → return `"ok"` (fail open).

3. **Wire into the `chat` branch**, immediately before the existing streaming fetch:
   - Look at `messages[messages.length - 1]`.
   - If it exists AND `role === "user"`, `await classifyMessage(last.content, scenarioId)`.
   - If verdict !== `"ok"`, return:
     ```
     new Response(JSON.stringify({ guardrail: verdict }), {
       status: 200,
       headers: { ...corsHeaders, "Content-Type": "application/json" },
     })
     ```
   - Otherwise (verdict `"ok"`, or last message not from user — e.g. the initial opening turn where `messages` is `[]`) fall through to the existing streaming call unchanged.

## Not changing

- Feedback mode.
- Scenario prompts, streaming pipeline, error handling for the roleplay model.
- Client (`src/components/Chat.tsx`).

## Note for the user (not part of this change)

The current client (`Chat.tsx`) reads every 2xx response as an SSE stream. When the guardrail returns `{ guardrail: "..." }` as JSON, the client will silently show an empty assistant turn (no crash, but no user-visible message explaining the block). If you want the block to actually surface as a toast or in-chat notice ("That message is off-topic for this scenario — try again."), that needs a small follow-up in `Chat.tsx`. Say the word and I'll add it in a follow-up plan.
