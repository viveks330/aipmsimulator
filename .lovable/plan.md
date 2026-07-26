Task: Add one new rule to the IMPORTANT RULES section of each of the five scenario prompts in `supabase/functions/chat/index.ts`.

The rule is inserted as the second bullet in each IMPORTANT RULES list, immediately after the existing "stay in character" bullet, using the exact text provided.

Locations to update:

1. SCENARIO_1_PROMPT — after line 36: `- Do not offer the PM the answer. Let them work for it.`
2. SCENARIO_2_PROMPT — after line 71: `- Stay in character. No coaching, no hints.`
3. SCENARIO_3_PROMPT — after line 106: `- Do not hand the PM the answer. Make them earn Elena's levers and force the trade-off.`
4. SCENARIO_4_PROMPT — after line 140: `- Do not hand the PM the answer. Make them earn the facts about blast radius and the fix.`
5. SCENARIO_5_PROMPT — after line 174: `- Do not hand the PM the answer. Make them earn the recordings and the funnel data.`

New rule text to insert verbatim:

```
- If the PM's message is very short, hedging (e.g. "I'm not sure," "..."), or doesn't engage with what you just said, don't wait passively — respond the way your character naturally would when a colleague seems unsure: restate your point more concretely, or ask a narrower, more specific question. Do not state the PM technique they should use, do not reveal scenario information early, and do not break character to coach them directly. If you already did this on your previous turn, vary your approach rather than repeating the same line.
```

No other changes to the file, to backend logic, or to frontend code will be made.

After the edit, the plan is to run a TypeScript/type-check or build to confirm the file remains valid and no syntax errors were introduced.