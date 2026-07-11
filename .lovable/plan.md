# Plan: Configurable rate-limit thresholds in chat edge function

## Goal
Move the three hardcoded rate-limit thresholds in `supabase/functions/chat/index.ts` from constants to runtime environment variables, so we can tune them from Lovable Cloud secrets without redeploying code.

## Changes

### 1. Add `envInt` helper
Insert a small helper near the top of `supabase/functions/chat/index.ts`:

```typescript
function envInt(name: string, fallback: number): number {
  const raw = Deno.env.get(name);
  const n = raw ? parseInt(raw, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
```

### 2. Replace hardcoded constants with per-request env reads
Find this block:

```typescript
const KILL_SWITCH = Deno.env.get("KILL_SWITCH") === "on";
const IP_HOURLY_LIMIT = 60;
const IP_DAILY_LIMIT = 150;
const GLOBAL_DAILY_CAP = 1000;
```

Change it to:

```typescript
const KILL_SWITCH = Deno.env.get("KILL_SWITCH") === "on";
```

Then, inside the `Deno.serve(async (req) => { ... })` request handler, add the three threshold reads after the body parse (before `KILL_SWITCH` check):

```typescript
const IP_HOURLY_LIMIT = envInt("RATE_LIMIT_IP_HOURLY", 60);
const IP_DAILY_LIMIT = envInt("RATE_LIMIT_IP_DAILY", 150);
const GLOBAL_DAILY_CAP = envInt("RATE_LIMIT_GLOBAL_DAILY", 1000);
```

### 3. Keep RPC call and kill switch unchanged
`checkAndLogUsage` continues to receive `IP_HOURLY_LIMIT`, `IP_DAILY_LIMIT`, and `GLOBAL_DAILY_CAP` exactly as before. The `KILL_SWITCH` logic is untouched.

## Fallback behavior
- Missing env var → fallback default.
- Non-numeric or malformed value → fallback default.
- Zero or negative value → fallback default.
- Fallback defaults match current production values: 60, 150, 1000.

## Out of scope
- No new secrets or database changes.
- No frontend changes.
- No behavior changes when env vars are not set.