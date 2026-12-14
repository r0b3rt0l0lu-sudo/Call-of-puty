-- Para la API de servicio (solo versión personal): parche por campo en nombre de un usuario concreto.
-- Solo la puede llamar service_role; el cliente (anon/authenticated) no.
create or replace function patch_day_for(p_user uuid, p_date date, p_path text[], p_value jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare r int; cur jsonb; i int;
begin
  insert into days(user_id, date, data) values (p_user, p_date, '{}') on conflict do nothing;
  select coalesce(data,'{}') into cur from days where user_id = p_user and date = p_date for update;
  for i in 1 .. coalesce(array_length(p_path,1),1) - 1 loop
    if jsonb_typeof(cur #> p_path[1:i]) is distinct from 'object' then cur := jsonb_set(cur, p_path[1:i], '{}'::jsonb, true); end if;
  end loop;
  update days set data = jsonb_set(cur, p_path, p_value, true), rev = rev + 1, updated_at = now() where user_id = p_user and date = p_date returning rev into r;
  return r;
end $$;
revoke all on function patch_day_for(uuid, date, text[], jsonb) from public, anon, authenticated;
grant execute on function patch_day_for(uuid, date, text[], jsonb) to service_role;
