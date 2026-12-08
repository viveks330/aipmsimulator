# AI PM Simulator — notes for Claude Code

Roleplay training for AI product managers. React + Vite frontend on Vercel; one Supabase edge
function (`supabase/functions/chat/index.ts`) that calls the Google Gemini API directly.

## How changes ship
- Work on a branch, open a PR against `main`. CI (`.github/workflows/ci.yml`) runs on every PR;
  Vercel posts a preview link. CI also deploys the PR's edge function as a test copy,
  `chat-staging`; previews (and local dev with `VITE_CHAT_FUNCTION="chat-staging"` in `.env.local`)
  talk to it, so new prompts can be tried before merge. It shares the production database but
  has its own rate limits (200/hour per IP, 300/day total by default) that don't count against real
  users — see SAFETY.md. Persona test rounds of ~10 conversations fit comfortably.
- **Merging to `main` deploys everything**: Vercel builds the site; the `deploy-backend` job runs
  `supabase db push` and `supabase functions deploy chat` (needs repo secret `SUPABASE_ACCESS_TOKEN`).
  That token is a scoped 90-day token ("github-actions"), due for renewal around 2027-02-28.
- **Keep-alive:** the Supabase project is on the free plan, which pauses after ~7 days without
  database activity. `.github/workflows/keep-alive.yml` runs a read-only query every third day
  (same token). If it fails, renew the token; on a paid plan the workflow can be deleted.
- The repo owner reviews and merges. Don't merge PRs or push to `main` directly.

## Before opening a PR
```bash
npx tsc -p tsconfig.app.json --noEmit
npm run lint      # errors fail CI; warnings are fine
npm test
npm run build
```
The edge function is checked in CI with `deno check supabase/functions/chat/index.ts`.

## Conventions
- **Database changes:** add a new timestamped SQL file in `supabase/migrations/`. Never edit an
  applied migration. New tables get RLS enabled with no policies; only the edge function
  (service role) touches data.
- **AI models** are set by Supabase secrets `GEMINI_CHAT_MODEL`, `GEMINI_FEEDBACK_MODEL`,
  `GEMINI_GUARDRAIL_MODEL`, with defaults in the edge function. Gemini needs at least one user
  turn, hence the hidden "Begin the scenario." message.
- **Content** is data: scenarios in `src/lib/scenarios.ts`, Quick Reads in `src/lib/reads.ts`,
  system prompts in the edge function.
- **Evidence cards:** pre-written artifacts in a scenario's `evidence` map; the prompt makes a
  character end a line with `[[EVIDENCE:id]]` and the chat renders the card (`src/lib/evidence.ts`).
- **Scorecards:** a scenario with an entry in `RUBRICS` (edge function) gets hidden facts + expert
  moves graded in the debrief. Specs live outside the repo in `../Scenario Specs/`.
- **Safety layer** (rate limits, kill switch, guardrails) is documented in `SAFETY.md`; keep it
  current when behaviour changes.
- `npm run dev` (port 8080) uses the real backend, so real Gemini calls spend prepaid credit.
  For UI-only checks, stub `fetch` for `/functions/v1/chat` in the browser.
