
## Goal

Log guardrail events (off-topic and inappropriate flags) to the backend so abuse rates and false-positive tuning can be monitored later, without storing user message content.

## 1. New table via `supabase--migration`

`public.guardrail_events`:
- `id uuid primary key default gen_random_uuid()`
- `scenario_id int` (nullable — the client could theoretically omit it; we won't require it)
- `category text not null` (values will be `off_topic` or `inappropriate`; enforced by a CHECK constraint on the two literals — the values are static so this is safe)
- `created_at timestamptz not null default now()`

Grants + RLS:
- `GRANT ALL ON public.guardrail_events TO service_role;`
- No grants to `anon` or `authenticated` — client code never touches this table.
- `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
- No policies at all (the edge function uses the service role, which bypasses RLS; every other role is fully blocked).

Add a helpful analytics index: `CREATE INDEX ... ON public.guardrail_events (created_at DESC);`.

## 2. Edge function changes (`supabase/functions/chat/index.ts`)

Add a small `logGuardrailEvent(scenarioId, category)` helper:
- Reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `Deno.env`.
- POSTs to `${SUPABASE_URL}/rest/v1/guardrail_events` with headers `apikey`, `Authorization: Bearer <service_role>`, `Content-Type: application/json`, `Prefer: return=minimal`, body `{ scenario_id, category }`.
- Wraps the entire body in `try/catch` and swallows errors after `console.error` — never throws.
- If either env var is missing, logs a warning and returns.

Wire it into the chat branch: after `classifyMessage` returns and the verdict is `off_topic` or `inappropriate`, invoke `logGuardrailEvent(scenarioId, verdict)` **without** `await` (fire-and-forget). Attach a `.catch()` so an unhandled rejection can't crash the request. Return the guardrail JSON response as it does today — no ordering dependency on the insert.

## Not changing

- `classifyMessage`, scenario prompts, streaming path, feedback mode.
- Client (`Chat.tsx`) — the log is invisible to end users.
- No storage of message content, user ID, IP, or anything else beyond scenario ID + category + timestamp.

## Verification

- Migration applies cleanly.
- Send an off-topic message in the preview; confirm the chat still returns the guardrail JSON without extra delay, and that a row appears in `guardrail_events`.
- Send an inappropriate keyword hit; confirm same behavior with `category = 'inappropriate'`.
