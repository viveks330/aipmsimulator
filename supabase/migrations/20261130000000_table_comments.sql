-- Describe each table so its purpose is visible in the Supabase dashboard.
comment on table public.api_usage is
  'One row per counted AI request (chat/feedback). Used by check_and_log_usage() for per-IP and global rate limits. Service role only.';
comment on table public.guardrail_events is
  'One row per message flagged by the content guardrail (off_topic / inappropriate). No message text stored. Service role only.';
comment on table public.feedback_reports is
  'User feedback on AI output: debrief ratings (and later message flags), with the debrief + transcript for reproduction. Stores user-written text. Service role only.';
