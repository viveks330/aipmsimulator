## Goal
Verify the chat edge function enforces the temporary rate-limit fallbacks: `RATE_LIMIT_IP_HOURLY=3` and `RATE_LIMIT_IP_DAILY=5` per IP hash, returning HTTP 429 with `{ error: "rate_limited" }` once exceeded.

## Approach
Use `supabase--curl_edge_functions` to hit `/chat` repeatedly from the sandbox. All requests originate from the same server IP → same hashed identity, so the counters accumulate naturally.

## Steps
1. **Baseline check** — call `supabase--read_query` on `api_usage` filtered to the current hour to see the starting count for this IP hash (so results are interpretable even if prior test traffic exists).
2. **Hourly cap test** — send sequential POSTs to `/chat` with a minimal valid body (`{"mode":"chat","scenarioId":1,"messages":[]}`), stopping as soon as we get a 429. Expect the first N (≤3) to return 200 (SSE stream) and the next one to return `429 { error: "rate_limited" }`.
3. **Daily cap test** — if the hourly limit trips first (expected), note that daily can't be independently verified this hour without waiting an hour. Report this limitation; the daily cap would require either time passage or temporarily raising `RATE_LIMIT_IP_HOURLY` above 5.
4. **Verify logging** — read `api_usage` again to confirm rows were inserted for the successful calls only (rejected requests should not increment).
5. **Report** — summarize: status codes observed, response bodies for the 429, row counts before/after, and whether behavior matches spec.

## Notes
- No code changes. Read-only verification via existing tools.
- If step 2 shows the hourly counter already ≥ 3 from prior testing, the very first call this turn should 429 — still a valid confirmation.
