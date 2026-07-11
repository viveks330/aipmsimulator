## Add Scenarios 3–5

### 1. `src/lib/scenarios.ts`
- Widen `ScenarioId` to `1 | 2 | 3 | 4 | 5`.
- Widen `iconKey` to `"rag" | "evals" | "economics" | "safety" | "adoption"`.
- Append the three new scenario objects (Ship It Cheaper, The Bad Answer, Nobody's Using It) with the exact copy provided.

### 2. `src/components/ScenarioIcons.tsx`
Add three new icons matching the existing 48×48, `fill="none"`, `strokeWidth=1.6` style with a single accent color:
- `EconomicsIcon` — descending bar chart with a coin/`$` accent (using `hsl(var(--secondary))` for down-trend + primary coin).
- `SafetyIcon` — shield outline with a `!` accent inside (`hsl(var(--warning))`).
- `AdoptionIcon` — funnel narrowing to 1–2 small dots at bottom (accent `hsl(var(--primary))`).

### 3. `src/components/Landing.tsx`
- Import the three new icons.
- Add `economics`, `safety`, `adoption` entries to `ICON_MAP`.
- Layout untouched (grid already handles 3+).

### 4. `supabase/functions/chat/index.ts` (required for the new scenarios to actually run)
- Add `SCENARIO_3_PROMPT`, `SCENARIO_4_PROMPT`, `SCENARIO_5_PROMPT`, each following the two-character, `[SCENARIO_COMPLETE]`-terminated format used by the existing prompts (characters, dynamics, and goal drawn from each scenario's provided data).
- Extend the scenario selector in `chat` mode to route ids 3/4/5 to the new prompts. Feedback mode is generic; no change needed.

### 5. `src/components/FeedbackScreen.tsx`
- Extend the `goDeeper` map with entries for scenarios 3, 4, 5. Since only three Quick Reads exist (rag, evals, discovery), map 3/4/5 to the closest existing Quick Read:
  - 3 → `evals` ("AI Evals" — quality bar / measurement)
  - 4 → `evals` ("AI Evals" — closest existing)
  - 5 → `discovery` ("AI Product Discovery")
- If you'd prefer to leave the "Go Deeper" row hidden for scenarios without a dedicated Quick Read, say so and I'll gate it behind an optional map instead.

### Out of scope
- No changes to Scenarios 1 & 2 (data, prompts, or icons).
- No new Quick Reads authored; only remapping existing ones.
- No design token or layout changes.

### Note
The user request only listed steps 1–3. Steps 4 and 5 are included because without them the new scenarios would 500 on the first chat turn (no system prompt) and crash the feedback screen (undefined `goDeeper`). If you want these deferred, remove them from the plan before approving.
