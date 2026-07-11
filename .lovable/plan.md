Change only the fallback default values in `supabase/functions/chat/index.ts` so the rate-limit flow can be tested without setting actual env vars. Leave the env var names, `envInt` helper, and all other logic unchanged.

## Change

In `supabase/functions/chat/index.ts`, update the three fallback reads inside the request handler:

```typescript
const IP_HOURLY_LIMIT = envInt("RATE_LIMIT_IP_HOURLY", 3);
const IP_DAILY_LIMIT = envInt("RATE_LIMIT_IP_DAILY", 5);
const GLOBAL_DAILY_CAP = envInt("RATE_LIMIT_GLOBAL_DAILY", 100);
```

## What is not changing
- Environment variable names: `RATE_LIMIT_IP_HOURLY`, `RATE_LIMIT_IP_DAILY`, `RATE_LIMIT_GLOBAL_DAILY`.
- The `envInt` helper implementation.
- The kill-switch logic.
- The rate-limit check and RPC call.
- The frontend or any other files.

## Note
These are temporary test values to make it easy to verify the rate-limit UI paths. They should be reverted (or overridden by real env vars) before production use.