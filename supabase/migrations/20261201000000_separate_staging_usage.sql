-- Separate test traffic (the chat-staging function) from real users' rate limits.
--
-- Test requests are logged with mode 'staging:<mode>' and only count against the
-- test limits; production counts ignore them, so testing never uses up real users'
-- per-IP or daily allowance. Backward compatible: p_scope defaults to 'production',
-- so callers that don't pass it behave exactly as before.

drop function if exists public.check_and_log_usage(text, text, int, int, int);

create or replace function public.check_and_log_usage(
  p_ip_hash text,
  p_mode text,
  p_ip_hour_limit int,
  p_ip_day_limit int,
  p_global_day_cap int,
  p_scope text default 'production'
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_staging boolean := (p_scope = 'staging');
  v_mode text := case when p_scope = 'staging' then 'staging:' || p_mode else p_mode end;
  v_global_today int;
  v_ip_hour int;
  v_ip_day int;
begin
  select count(*) into v_global_today from public.api_usage
    where created_at >= date_trunc('day', now())
      and (mode like 'staging:%') = v_staging;
  if v_global_today >= p_global_day_cap then
    return 'at_capacity';
  end if;

  select count(*) into v_ip_hour from public.api_usage
    where ip_hash = p_ip_hash
      and created_at >= now() - interval '1 hour'
      and (mode like 'staging:%') = v_staging;
  if v_ip_hour >= p_ip_hour_limit then
    return 'rate_limited';
  end if;

  select count(*) into v_ip_day from public.api_usage
    where ip_hash = p_ip_hash
      and created_at >= date_trunc('day', now())
      and (mode like 'staging:%') = v_staging;
  if v_ip_day >= p_ip_day_limit then
    return 'rate_limited';
  end if;

  insert into public.api_usage (ip_hash, mode) values (p_ip_hash, v_mode);
  return 'ok';
end;
$$;

revoke execute on function public.check_and_log_usage(text, text, int, int, int, text) from public, anon, authenticated;
grant execute on function public.check_and_log_usage(text, text, int, int, int, text) to service_role;

comment on table public.api_usage is
  'One row per counted AI request (chat/feedback). Test traffic from chat-staging is logged as staging:<mode> and counted separately. Used by check_and_log_usage() for per-IP and global rate limits. Service role only.';
