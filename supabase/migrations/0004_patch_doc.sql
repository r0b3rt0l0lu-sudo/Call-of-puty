-- Guardado POR CAMPO para el resto de colecciones por documento (weeks, commweek, studyplan, sessions, briefs, exams).
-- Igual que patch_day: fila bloqueada, objetos intermedios creados, solo cambia la ruta indicada.
create or replace function patch_doc(p_table text, p_key text, p_path text[], p_value jsonb) returns void
language plpgsql security invoker as $$
declare kcol text; ktype text; cur jsonb; i int;
begin
  kcol := case p_table when 'weeks' then 'monday' when 'commweek' then 'monday' when 'studyplan' then 'monday' when 'sessions' then 'date' when 'briefs' then 'date' when 'exams' then 'id' end;
  if kcol is null then raise exception 'colección no permitida: %', p_table; end if;
  ktype := case when kcol = 'id' then 'text' else 'date' end;
  execute format('insert into %I(user_id, %I, data) values ($1, $2::%s, ''{}'') on conflict do nothing', p_table, kcol, ktype) using auth.uid(), p_key;
  execute format('select coalesce(data,''{}'') from %I where user_id = $1 and %I = $2::%s for update', p_table, kcol, ktype) into cur using auth.uid(), p_key;
  for i in 1 .. coalesce(array_length(p_path,1),1) - 1 loop
    if jsonb_typeof(cur #> p_path[1:i]) is distinct from 'object' and jsonb_typeof(cur #> p_path[1:i]) is distinct from 'array' then cur := jsonb_set(cur, p_path[1:i], '{}'::jsonb, true); end if;
  end loop;
  execute format('update %I set data = $3, updated_at = now() where user_id = $1 and %I = $2::%s', p_table, kcol, ktype) using auth.uid(), p_key, jsonb_set(cur, p_path, p_value, true);
end $$;
