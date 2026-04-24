## Add Scenario 3: "The Curator's Dilemma"

### 1. `src/lib/scenarios.ts`
- Update `ScenarioId` type to `1 | 2 | 3`.
- Extend `iconKey` union with `"curator"`.
- Append Scenario 3 entry: code `SCENARIO 03`, title, full 3-paragraph situation, role, goal, characters Maya Rao (violet/purple chip) and Arjun Mehta (emerald/green chip), opening scene, `iconKey: "curator"`.

### 2. `src/components/ScenarioIcons.tsx`
- Add `CuratorIcon`: layered stack (3 offset rounded rects) with a small sparkle/AI glow accent in the corner, matching the existing stroke + warning/secondary accent style.

### 3. `src/components/Landing.tsx`
- Map over `SCENARIOS` instead of hardcoding two cards (or add a 3rd card explicitly).
- Grid: `md:grid-cols-2 lg:grid-cols-3` so all three sit in a row on desktop, 2+1 on md, stacked on mobile.
- Wire `iconKey === "curator"` to `<CuratorIcon />`.

### 4. `src/components/Brief.tsx`
- Under the Characters list, when `scenario.id === 3`, render an italic muted line: *"Note: You may not be the only one on the call."*

### 5. `supabase/functions/chat/index.ts`
- Add `SCENARIO_3_PROMPT` containing the full system prompt provided (Maya + Arjun discovery call, dynamics, conclusion, `[SCENARIO_COMPLETE]` tag rules).
- Update the scenario selector to route `scenarioId === 3` to the new prompt for both `chat` and `feedback` modes (feedback already generic — just ensure transcript is forwarded; no prompt change needed beyond inclusion in the system-prompt switch used for chat mode).

### Out of scope
- No changes to Scenarios 1 & 2 prompts, cards, or chat/feedback components.
- No changes to design tokens or feedback system prompt.