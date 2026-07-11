
## Goal

Update `src/components/Chat.tsx` to handle the new guardrail JSON response from the chat edge function, with off-topic strikes, a hard-stop on the 3rd strike, and immediate termination on inappropriate messages. Add a Restart action that returns the scenario to its opening turn.

## Response detection

In `runStream`, after `fetch(...)` returns OK, check `resp.headers.get("content-type")`. If it includes `application/json`, `await resp.json()` and branch on `data.guardrail` instead of reading an SSE stream. If `content-type` is `text/event-stream` (or anything non-JSON), keep the existing streaming path unchanged.

## New state in `Chat`

- `offTopicStrikes: number` (default 0).
- `guardrailBanner: { kind: "off_topic"; strike: number } | null` — dismissible inline warning.
- `hardStop: { kind: "off_topic_limit" | "inappropriate" } | null` — full-screen/blocking stop with Restart.
- Constant `const OFF_TOPIC_LIMIT = 3;` at module scope.

## Guardrail handling (inside `runStream`, replacing where streaming would begin when JSON is detected)

Both branches must remove the just-sent user message so it is not resent later. `runStream` is called with `history` that already includes the user turn — pop the trailing `role === "user"` entry from that history and call `setApiMessages(prunedHistory)`. Also clear `streamingText`, set `streaming` to false.

- `guardrail === "off_topic"`:
  - `const nextStrikes = offTopicStrikes + 1; setOffTopicStrikes(nextStrikes);`
  - If `nextStrikes >= OFF_TOPIC_LIMIT`: set `hardStop = { kind: "off_topic_limit" }` and clear `guardrailBanner`.
  - Else: set `guardrailBanner = { kind: "off_topic", strike: nextStrikes }`.
  - Do NOT call `finish(...)`; the user is expected to try again.

- `guardrail === "inappropriate"`:
  - Set `hardStop = { kind: "inappropriate" }`.
  - Clear `guardrailBanner`.
  - Do NOT call `onComplete` / feedback flow (per the user's spec this is an immediate hard stop, not a debrief).

- Any other `guardrail` value: treat as `"ok"` fallback — leave state as-is and show a generic error toast.

## UI additions

- **Off-topic banner** (rendered above the composer, only when `guardrailBanner && !hardStop`):
  - Text: `"That's off-topic for this scenario — try to stay in the room. (Reminder ${strike} of ${OFF_TOPIC_LIMIT - 1})"`.
  - Supportive tone, amber/subtle style (matches existing amber hover on End Scenario).
  - "Dismiss & continue" button clears `guardrailBanner`.

- **Hard-stop overlay** (rendered when `hardStop`, uses the same modal treatment as `ConfirmDialog`):
  - `off_topic_limit`: heading "Let's reset." Body: "You've gone off-topic too many times. Restart the scenario to jump back in." Single primary button: **Restart scenario**.
  - `inappropriate`: heading "Scenario ended." Body: "This message violates our usage policy, so the scenario has ended. Please restart and keep it professional." Single primary button: **Restart scenario**. No dismiss.

- **Composer**: disable the textarea and Send button whenever `hardStop` is set (in addition to existing `streaming || completed` gating).

## Restart

Add `function restart()`:
- `setApiMessages([])`, `setStreamingText("")`, `setOffTopicStrikes(0)`, `setGuardrailBanner(null)`, `setHardStop(null)`, `setCompleted(false)`, `setInput("")`.
- Reset `startedRef.current = false` and then call `void runStream([])` (or set `startedRef.current = true` before the call to prevent the mount effect from firing again). This mirrors the initial opening-turn kickoff.

Wire `restart` to the Restart button in the hard-stop overlay.

## Not changing

- Edge function.
- Feedback flow, `onComplete`, `onExit`, End Scenario / confirm dialog.
- Message parsing/streaming path when the response is SSE.
- SEO / other components.

## Verification

- `bun run build` (or the project's typecheck) must pass.
- Manually confirm three flows by driving the preview: normal message streams; off-topic reply shows banner and removes user message; three off-topic messages triggers hard stop; inappropriate message triggers immediate hard stop; Restart returns to opening turn.
