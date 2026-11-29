-- W2-3 (and later W2-2): user feedback on AI output.
-- Written only by the `chat` edge function with the service role; RLS on with
-- no policies, so the browser (anon key) can neither read nor write it.
create table if not exists public.feedback_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('debrief_rating', 'message_flag')),
  scenario_id int not null,
  rating text check (rating in ('up', 'down')),
  comment text check (char_length(comment) <= 1000),
  debrief jsonb,     -- the feedback the user rated
  transcript jsonb,  -- the conversation that produced it, for reproduction
  ip_hash text       -- same salted hash as api_usage, to spot/remove spam
);

create index if not exists feedback_reports_created_at_idx on public.feedback_reports (created_at desc);
create index if not exists feedback_reports_kind_rating_idx on public.feedback_reports (kind, rating);

grant all on public.feedback_reports to service_role;

alter table public.feedback_reports enable row level security;
