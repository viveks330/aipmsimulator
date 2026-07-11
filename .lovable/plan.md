## Plan

Update `supabase/functions/chat/index.ts` to restore the temporary rate-limit fallback defaults to production values. No other changes.

### Change

Lines 381–383 inside the request handler:

```diff
- const IP_HOURLY_LIMIT = envInt("RATE_LIMIT_IP_HOURLY", 3);
- const IP_DAILY_LIMIT = envInt("RATE_LIMIT_IP_DAILY", 5);
- const GLOBAL_DAILY_CAP = envInt("RATE_LIMIT_GLOBAL_DAILY", 100);
+ const IP_HOURLY_LIMIT = envInt("RATE_LIMIT_IP_HOURLY", 60);
+ const IP_DAILY_LIMIT = envInt("RATE_LIMIT_IP_DAILY", 150);
+ const GLOBAL_DAILY_CAP = envInt("RATE_LIMIT_GLOBAL_DAILY", 1000);
```

Env var names and all surrounding logic remain unchanged. This restores the production fallbacks after the temporary test values.