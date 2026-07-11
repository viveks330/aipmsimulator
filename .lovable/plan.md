## Remove Scenario 3 ("The Curator's Dilemma")

Delete all traces of Scenario 3 while leaving Scenarios 1 and 2 untouched.

### 1. `src/lib/scenarios.ts`
- Narrow `ScenarioId` back to `1 | 2`.
- Remove `"curator"` from the `iconKey` union.
- Delete the Scenario 3 entry from `SCENARIOS`.

### 2. `src/components/ScenarioIcons.tsx`
- Remove the `CuratorIcon` export.

### 3. `src/components/Landing.tsx`
- Drop `CuratorIcon` from imports and from `ICON_MAP`.
- Grid stays as-is; with two scenarios it renders 2-up on desktop / stacked on mobile (the `lg:grid-cols-3` class is harmless with 2 items, but I'll simplify to `md:grid-cols-2` for a cleaner two-column layout).

### 4. `src/components/Brief.tsx`
- Remove the `scenario.id === 3` italic note ("You may not be the only one on the call.").

### 5. `src/components/FeedbackScreen.tsx`
- Remove the `3: { topic: "AI Product Discovery", href: "/reads/discovery" }` entry from the `goDeeper` map. Type it as `Record<1 | 2, ...>` to stay type-safe.

### 6. `supabase/functions/chat/index.ts`
- Delete `SCENARIO_3_PROMPT` and remove the `scenarioId === 3` branch from the prompt selector so only Scenario 1 and 2 routes remain.

### Out of scope / untouched
- Scenarios 1 and 2 data, prompts, cards, chat, feedback, and Quick Reads pages (including `/reads/discovery` if it exists — the user only asked to remove the scenario, not the reading). If you also want the Discovery Quick Read removed, say so and I'll add it.

Approve and I'll implement.