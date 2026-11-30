# SAFETY.md — Guardrails, Rate Limits & Kill-Switch

This documents every safety/abuse/cost "knob" in the AI PM Simulator so you can find and tune them without reading through the edge function. All of this lives in the Supabase edge function `supabase/functions/chat/index.ts` plus a couple of database objects.

> Keep this file in sync when you rename a variable or change a default.

---

## 1. Rate limits (per-IP) & credit kill-switch (global)

Protects against (a) one user abusing the system, and (b) aggregate demand/abuse draining AI credits.

### The knobs (environment variables)

| Env var | Default (fallback in code) | What it controls |

|---|---|---|

| `RATE_LIMIT_IP_HOURLY` | `60` | Max AI requests per **single IP** per rolling hour (~4–5 scenarios/hr). |

| `RATE_LIMIT_IP_DAILY` | `150` | Max AI requests per **single IP** per day (~11 scenarios/day). |

| `RATE_LIMIT_GLOBAL_DAILY` | `1000` | Max AI requests across **all users combined** per day. This is the **credit protector** (~100 scenarios/day). |

| `KILL_SWITCH` | *(unset)* | Manual panic button. Set to `on` to instantly stop **all** generation. Unset (or any other value) to resume. |

| `RATE_LIMIT_SALT` | *(unset — has a code fallback)* | Random string used to hash IPs before storage (privacy). Set to any random secret in production. |

- If an env var is missing, malformed, zero, or negative, the code uses the fallback default above.

- The limits are read **at request time**, so updating a secret takes effect after the function redeploys/restarts (a secrets change, not a code edit).

### Per-IP vs. Global — the difference

- **Per-IP** = how much *one person* can use. Each IP has its own budget. Stops a single abuser; everyone else is unaffected.

- **Global** = how much *everyone combined* can use. One shared daily pool. Stops a viral spike or many users from draining credits even when no single person is abusive.

- A request must pass **both** checks. Global is checked **first**, then per-IP hourly, then per-IP daily.

### Sizing the global cap

`GLOBAL_DAILY_CAP ≈ (max $ you'll tolerate spending in one bad day) ÷ (avg cost per request)`

- A scenario ≈ ~10 counted requests. Check real cost per scenario in Google AI Studio's usage page (prices depend on the configured models) and recompute the cap from that.

- Start conservative (`1000` ≈ ~100 scenarios/day), watch real usage in `api_usage` for a week, then set to **~2–3× your busiest observed day**.

### How enforcement works

1. Edge function derives the client IP from `x-forwarded-for` / `x-real-ip`, then SHA-256 hashes it with `RATE_LIMIT_SALT` (raw IP is never stored).

2. It calls the Postgres function `check_and_log_usage(...)`, which atomically counts recent rows and inserts a usage row, returning `ok` / `rate_limited` / `at_capacity`.

3. Response:

   - `at_capacity` → **HTTP 503** `{ "error": "at_capacity" }` → frontend shows "experiencing high demand" notice.

   - `rate_limited` → **HTTP 429** `{ "error": "rate_limited" }` → frontend shows "usage limit, take a break" notice.

   - `ok` → proceeds to guardrails + generation.

4. Fails **open**: if the DB check errors, chat still works (availability over strict enforcement).

### Database objects

- Table `public.api_usage` — one row per counted AI request: `ip_hash`, `mode` (`chat`/`feedback`), `created_at`. RLS on, no public policies (service role only). Doubles as basic traffic analytics.

- Function `public.check_and_log_usage(...)` — the atomic count-and-log logic. Takes a `p_scope` (`production` by default, or `staging`) so test traffic is counted separately.

### Test traffic (`chat-staging`)

The same edge function is also deployed as **`chat-staging`** — PR previews and local testing use it. It detects this from its URL and applies **separate limits**, and its requests are logged as `staging:chat` / `staging:feedback` so they **never count against real users'** per-IP or daily limits:

| Variable | Default | Meaning |
|---|---|---|
| `RATE_LIMIT_STAGING_IP_HOURLY` | `200` | Per-IP hourly limit for test traffic (enough for a round of persona tests). |
| `RATE_LIMIT_STAGING_IP_DAILY` | `400` | Per-IP daily limit for test traffic. |
| `RATE_LIMIT_STAGING_GLOBAL_DAILY` | `300` | Daily cap for **all** test traffic combined. `chat-staging` is a public URL calling Gemini on our credit, so this bounds what misuse could cost. |

`{"mode":"health"}` returns `{"ok":true,"env":"staging"}` on the test copy and `"production"` on `chat`. `KILL_SWITCH` stops both.

---

## 2. Content guardrails (off-topic & inappropriate)

Runs on the user's latest message **before** generating a reply, so flagged messages never reach the expensive roleplay model. Two layers:

- **Layer D — keyword blocklist:** instant hard-block on unambiguous slurs / hate terms (`HARD_BLOCK_TERMS` array in the edge function). Contains ONLY unambiguous slurs — never add ambiguous business words like "kill", "shut down", "harm", "dangerous" (they appear legitimately in scenarios).

- **Layer A — scenario-aware classifier:** a cheap `google/gemini-2.5-flash-lite` call classifies each message as `ok` / `off_topic` / `inappropriate`, given a one-line scenario topic (`SCENARIO_TOPICS` map). It is intentionally lenient on off-topic and understands that discussing sensitive *scenario* content (e.g., an AI that gave harmful advice) is `ok`.

### The knobs

| Knob | Location | What it controls |

|---|---|---|

| `OFF_TOPIC_LIMIT` | Frontend chat component (constant) | Off-topic strikes allowed before the scenario ends. Default `3` = strikes 1 & 2 are dismissible warnings, the 3rd ends the scenario with a restart prompt. |

| `HARD_BLOCK_TERMS` | Edge function (array) | Instant hard-block slur/hate list. |

| `SCENARIO_TOPICS` | Edge function (map) | One-line "what's on-topic" per scenario id, fed to the classifier. Add a line here when you add a scenario. |

| Classifier model | Edge function | `google/gemini-2.5-flash-lite`. |

### Behavior

- **off_topic** → message is discarded (not answered, not stored). Dismissible warning until `OFF_TOPIC_LIMIT`, then hard stop → restart.

- **inappropriate** → message discarded, scenario ends immediately → restart. No dismiss.

- Response contract: edge returns JSON `{ "guardrail": "off_topic" | "inappropriate" }` (HTTP 200) instead of a stream; frontend branches on `Content-Type`.

### Database

- Table `public.guardrail_events` — one row per flag: `scenario_id`, `category`, `created_at` (no raw message stored, for privacy). Use it to monitor abuse rates and tune false positives.
- Table `public.feedback_reports` — user ratings of AI output (`kind = 'debrief_rating'` today). Each row stores the 👍/👎, an optional note (≤1000 chars), the debrief that was rated and the conversation transcript, plus the salted `ip_hash`. **Unlike the tables above, this one keeps the user's own words** so a bad debrief can be reproduced. Written only by the edge function's `rate` mode (service role; RLS on, no public policies). Ratings skip the AI usage limits (no AI call) but are blocked by `KILL_SWITCH`. Inputs are validated and size-capped server-side.

---

## 3. How to test each knob

| To test | Do this | Expect |

|---|---|---|

| Kill-switch (503) | Set secret `KILL_SWITCH=on`, send a message | "High demand" screen; input disabled |

| Global cap (503) | Set `RATE_LIMIT_GLOBAL_DAILY=2` (checked first), send a message | "High demand" screen |

| Per-IP limit (429) | Set `RATE_LIMIT_IP_HOURLY=3` (keep global high), send ~4 messages | "Usage limit, take a break" screen |

| Off-topic warning | Send `What's the capital of Australia?` mid-scenario | Dismissible off-topic warning; character does NOT answer |

| Off-topic hard stop | Trigger off-topic `OFF_TOPIC_LIMIT` times | Scenario ends → restart prompt |

| Inappropriate | Send a message containing a slur | Immediate hard stop → restart |

| False-positive check | In RAG Gone Wrong, discuss the bot's wrong answers, shutting it off, and customer complaints | Must stay `ok` and flow normally |

**Reset counts between test runs** (Supabase SQL editor):

```sql

delete from public.api_usage;

```

Remember to restore production values (`60` / `150` / `1000`, `KILL_SWITCH` unset) after testing.

---

## 4. Quick reference — where things live

- Edge function: `supabase/functions/chat/index.ts` — rate-limit check, kill-switch, IP hashing, guardrail classifier + blocklist, `SCENARIO_TOPICS`.

- Postgres: `check_and_log_usage()` function; tables `api_usage`, `guardrail_events`, `feedback_reports`.

- Frontend: roleplay chat component — `OFF_TOPIC_LIMIT`, warning/hard-stop/at-capacity/rate-limit UI.

- Secrets (Supabase → project settings): `RATE_LIMIT_IP_HOURLY`, `RATE_LIMIT_IP_DAILY`, `RATE_LIMIT_GLOBAL_DAILY`, the test-traffic equivalents `RATE_LIMIT_STAGING_IP_HOURLY` / `_IP_DAILY` / `_GLOBAL_DAILY` (optional — defaults 200 / 400 / 300), `KILL_SWITCH`, `RATE_LIMIT_SALT`, plus `GEMINI_API_KEY` (Gemini API, prepaid — an empty balance makes every AI call fail with "AI service unavailable") and optional model overrides `GEMINI_CHAT_MODEL`, `GEMINI_FEEDBACK_MODEL`, `GEMINI_GUARDRAIL_MODEL`. Set with `supabase secrets set`.
