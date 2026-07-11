
CREATE TABLE public.guardrail_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id int,
  category text NOT NULL CHECK (category IN ('off_topic', 'inappropriate')),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.guardrail_events TO service_role;

ALTER TABLE public.guardrail_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX guardrail_events_created_at_idx ON public.guardrail_events (created_at DESC);
