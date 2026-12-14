-- Uso de IA: incremento atómico, solo desde el servidor (service_role).
create or replace function bump_ai_usage(p_user uuid, p_month text, p_kind text, p_tokens int default 0) returns int
language sql security definer set search_path = public as $$
  insert into ai_usage(user_id, month, kind, count, tokens) values (p_user, p_month, p_kind, 1, p_tokens)
  on conflict (user_id, month, kind) do update set count = ai_usage.count + 1, tokens = ai_usage.tokens + excluded.tokens
  returning count;
$$;
revoke all on function bump_ai_usage(uuid, text, text, int) from public, anon, authenticated;
grant execute on function bump_ai_usage(uuid, text, text, int) to service_role;
