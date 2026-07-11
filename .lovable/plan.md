## What's actually happening

The "Connection error." toast in the chat screen comes from a single `catch` block in `src/components/Chat.tsx` around the `fetch` to the edge function. It fires whenever the browser's `fetch` itself throws — typically transient network blips, an extension/ad-blocker intercepting the request, or the tab losing focus/being backgrounded during the initial stream. The edge function is healthy (verified end-to-end from the preview: 200 with a valid SSE stream, opening scene rendered correctly), so this is a client-side resilience gap, not a backend bug.

Two problems with today's behavior:
1. Every thrown error becomes the same opaque "Connection error." — no signal about what went wrong or whether it's safe to retry.
2. There's no retry. A single transient blip leaves the user stuck staring at the toast with no way forward except leaving the scenario.

## Fix (frontend only, `src/components/Chat.tsx`)

1. **Distinguish error types in the catch.** Log the underlying error and pick a clearer message: offline (`!navigator.onLine`) → "You appear to be offline."; abort → silent; anything else → "Couldn't reach the characters. Check your connection and try again."

2. **One automatic silent retry on the initial opening turn only** (history is empty). If the retry also fails, surface the toast plus an inline "Retry" affordance.

3. **Inline retry UI when a stream fails mid-scenario.** Add a lightweight state `lastError: { history: ApiMsg[] } | null`. On failure, render a small inline block above the input: "Couldn't reach the characters. [Retry]". Clicking Retry calls `runStream(lastError.history)` again. Sending a new message also clears it.

4. **Handle non-2xx more explicitly.** Today `!resp.ok` shows a generic toast unless it's 429/402. Add a fallback that reads the JSON `error` field when present so real backend messages (e.g. "AI gateway error") surface instead of the generic string.

No changes to the edge function, guardrail logic, scenarios, or feedback flow.

## Out of scope

- No backend changes.
- No new dependencies.
- Not changing the streaming protocol or the guardrail JSON short-circuit.