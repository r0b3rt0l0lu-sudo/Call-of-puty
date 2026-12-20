-- Cupo de IA atómico: reserva antes de llamar a Claude (sin carrera entre peticiones simultáneas) y devuelve el uso si falla.
create or replace function reserve_ai(p_user uuid, p_month text, p_kind text, p_limit int) returns boolean
language plpgsql security definer set search_path = public as $$
declare used int;
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text || p_month));
  select coalesce(sum(count), 0) into used from ai_usage where user_id = p_user and month = p_month;
  if used >= p_limit then return false; end if;
  insert into ai_usage(user_id, month, kind, count, tokens) values (p_user, p_month, p_kind, 1, 0)
  on conflict (user_id, month, kind) do update set count = ai_usage.count + 1;
  return true;
end $$;
create or replace function refund_ai(p_user uuid, p_month text, p_kind text) returns void
language sql security definer set search_path = public as $$
  update ai_usage set count = greatest(0, count - 1) where user_id = p_user and month = p_month and kind = p_kind;
$$;
revoke all on function reserve_ai(uuid, text, text, int), refund_ai(uuid, text, text) from public, anon, authenticated;
grant execute on function reserve_ai(uuid, text, text, int), refund_ai(uuid, text, text) to service_role;
