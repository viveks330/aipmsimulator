## Goal

Protect the chat edge function from runaway AI credit usage by adding per-IP rate limits, a global daily cap, and a manual kill-switch. Users are anonymous, so identify them by SHA-256-hashed IP (salted).

## 1. Database migration

Create `public.api_usage` table:
- `id uuid pk`, `ip_hash text`, `mode text`, `created_at timestamptz`
- Two indexes: on `created_at`, and composite on `(ip_hash, created_at)`
- `GRANT ALL ON public.api_usage TO service_role` (edge function only; no anon/authenticated grants)
- Enable RLS with no policies (locked to service role)

Create `public.check_and_log_usage(p_ip_hash, p_mode, p_ip_hour_limit, p_ip_day_limit, p_global_day_cap) returns text` as `security definer`, exactly as specified — atomically checks global daily cap → per-IP hour → per-IP day, inserts a row if all pass, and returns `'at_capacity' | 'rate_limited' | 'ok'`.

## 2. Edge function `supabase/functions/chat/index.ts`

At the very top of the request handler, before the guardrail classifier and before any AI gateway call, for BOTH `chat` and `feedback` modes:

- Constants:
  - `KILL_SWITCH = Deno.env.get("KILL_SWITCH") === "on"`
  - `IP_HOURLY_LIMIT = 60`
  - `IP_DAILY_LIMIT = 150`
  - `GLOBAL_DAILY_CAP = 1000`

- Flow:
  1. If `KILL_SWITCH`, return 503 `{ error: "at_capacity" }`.
  2. Extract client IP: first entry of `x-forwarded-for`, else `x-real-ip`, else `"unknown"`.
  3. Hash IP with Web Crypto SHA-256, salted with `Deno.env.get("RATE_LIMIT_SALT")` (fallback constant string). Raw IPs never stored.
  4. Create a service-role Supabase client (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`).
  5. `supabase.rpc("check_and_log_usage", { p_ip_hash, p_mode: mode, p_ip_hour_limit, p_ip_day_limit, p_global_day_cap })`.
  6. Verdict:
     - `"at_capacity"` → 503 `{ error: "at_capacity" }`
     - `"rate_limited"` → 429 `{ error: "rate_limited" }`
     - `"ok"` or RPC error → fail open, continue to existing guardrail + generation flow.

All new responses include existing `corsHeaders` and `Content-Type: application/json`.

## Out of scope

- No frontend changes (the chat client's existing 429/402 handling already covers these responses gracefully).
- Guardrail logic, scenarios, feedback prompts unchanged.
- No new secret is required now; `RATE_LIMIT_SALT` uses a fallback if unset. Optional to add later via `add_secret` for stronger hashing.
