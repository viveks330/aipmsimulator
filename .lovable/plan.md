## Goal

Handle the new backend responses gracefully in the roleplay chat (`src/components/Chat.tsx`) without red crash toasts, without the feedback screen firing, and keeping the transcript visible.

- HTTP 429 `{ error: "rate_limited" }`
- HTTP 503 `{ error: "at_capacity" }`

## Changes (frontend only, `src/components/Chat.tsx`)

1. **Extend `HardStop` type**: add two new kinds — `"rate_limited"` and `"at_capacity"` — so the existing hard-stop plumbing (input disabled, no feedback screen, restart affordance) can be reused.

2. **In `runStream`'s non-OK branch (currently near lines 97–112)**: before the generic toast path, parse the JSON body once. If `resp.status === 429` and body `error === "rate_limited"` → strip the just-sent user turn from history (same pattern the guardrail branch uses), clear `streamingText`, and `setHardStop({ kind: "rate_limited" })`. If `resp.status === 503` and body `error === "at_capacity"` → same treatment with `kind: "at_capacity"`. Do NOT set `lastError` for these (no red Retry banner), do NOT show a toast. Fall through to the existing 429/402/generic handling only when the body doesn't match these shapes.

3. **Inline notice UI** (above the input, styled like the existing amber `guardrailBanner`, not the red `lastError` block — so it reads as a calm notice, not a crash):
   - `rate_limited`: "You've hit the usage limit for now — take a short break and come back in a bit."
   - `at_capacity`: "We're experiencing high demand right now. Please try again a little later — thanks for your patience!"
   - Both include a small "Restart scenario" button that calls the existing `restart()`.

4. **Input already disabled** via `inputDisabled = streaming || completed || !!hardStop` — no change needed. Placeholder already reads "Restart the scenario to continue…" when `hardStop` is set.

5. **Do NOT open `HardStopDialog`** for these two kinds — the inline notice is enough (the dialog is a firmer stop reserved for the guardrail cases). Update the render condition to `hardStop && (hardStop.kind === "off_topic_limit" || hardStop.kind === "inappropriate")`.

6. **Feedback screen is not triggered**: `finish()` is only called from the success path or the End Scenario button — no change needed to keep it from firing.

## Out of scope

- No backend changes.
- No changes to guardrail, retry, or feedback flow.
- No new dependencies.
