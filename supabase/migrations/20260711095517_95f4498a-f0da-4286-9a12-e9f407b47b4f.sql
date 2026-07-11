create table if not exists public.api_usage (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  mode text not null,
  created_at timestamptz not null default now()
);

create index if not exists api_usage_created_at_idx on public.api_usage (created_at);
create index if not exists api_usage_ip_created_idx on public.api_usage (ip_hash, created_at);

grant all on public.api_usage to service_role;

alter table public.api_usage enable row level security;

create or replace function public.check_and_log_usage(
  p_ip_hash text,
  p_mode text,
  p_ip_hour_limit int,
  p_ip_day_limit int,
  p_global_day_cap int
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_global_today int;
  v_ip_hour int;
  v_ip_day int;
begin
  select count(*) into v_global_today from public.api_usage where created_at >= date_trunc('day', now());
  if v_global_today >= p_global_day_cap then
    return 'at_capacity';
  end if;

  select count(*) into v_ip_hour from public.api_usage
    where ip_hash = p_ip_hash and created_at >= now() - interval '1 hour';
  if v_ip_hour >= p_ip_hour_limit then
    return 'rate_limited';
  end if;

  select count(*) into v_ip_day from public.api_usage
    where ip_hash = p_ip_hash and created_at >= date_trunc('day', now());
  if v_ip_day >= p_ip_day_limit then
    return 'rate_limited';
  end if;

  insert into public.api_usage (ip_hash, mode) values (p_ip_hash, p_mode);
  return 'ok';
end;
$$;