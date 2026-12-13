-- Mi día · esquema base. JSONB por día/semana; tablas normales para métricas, uso de IA y suscripción.
create table profiles (user_id uuid primary key references auth.users on delete cascade, config jsonb not null default '{}', locale text not null default 'es', plan text not null default 'free');
create table days      (user_id uuid references auth.users on delete cascade, date date, data jsonb not null default '{}', rev int not null default 0, updated_at timestamptz not null default now(), primary key (user_id, date));
create table weeks     (user_id uuid references auth.users on delete cascade, monday date, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (user_id, monday));
create table commweek  (user_id uuid references auth.users on delete cascade, monday date, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (user_id, monday));
create table studyplan (user_id uuid references auth.users on delete cascade, monday date, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (user_id, monday));
create table exams     (user_id uuid references auth.users on delete cascade, id text, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (user_id, id));
create table sessions  (user_id uuid references auth.users on delete cascade, date date, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (user_id, date));
create table kv        (user_id uuid references auth.users on delete cascade, key text, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (user_id, key)); -- subjhours, quad, german, coach, settings:*, avatar, stocks
create table briefs    (user_id uuid references auth.users on delete cascade, date date, data jsonb not null default '{}', primary key (user_id, date));
create table indicator_logs (user_id uuid references auth.users on delete cascade, indicator text, date date, value numeric not null, meta jsonb default '{}', primary key (user_id, indicator, date));
create table ai_usage  (user_id uuid references auth.users on delete cascade, month text, kind text, count int not null default 0, tokens int not null default 0, primary key (user_id, month, kind));
create table subscriptions (user_id uuid primary key references auth.users on delete cascade, stripe_customer text, status text, price_id text);

-- RLS: cada usuario solo ve lo suyo
do $$ declare t text; begin
  foreach t in array array['profiles','days','weeks','commweek','studyplan','exams','sessions','kv','briefs','indicator_logs','ai_usage','subscriptions'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own_rows on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop; end $$;
-- ai_usage y subscriptions solo las escribe el servidor (service_role): el cliente solo lee
drop policy own_rows on ai_usage;      create policy read_own on ai_usage      for select using (user_id = auth.uid());
drop policy own_rows on subscriptions; create policy read_own on subscriptions for select using (user_id = auth.uid());

-- Guardado POR CAMPO: cambia solo la ruta indicada, de forma atómica (dos pestañas no se pisan).
create or replace function patch_day(p_date date, p_path text[], p_value jsonb) returns int
language plpgsql security invoker as $$
declare r int; cur jsonb; i int;
begin
  insert into days(user_id, date, data) values (auth.uid(), p_date, '{}') on conflict do nothing;
  -- for update: serializa dos escrituras simultáneas del mismo día (dos pestañas no se pisan)
  select coalesce(data,'{}') into cur from days where user_id = auth.uid() and date = p_date for update;
  -- jsonb_set solo crea la última clave: creamos a mano los objetos intermedios que falten
  for i in 1 .. coalesce(array_length(p_path,1),1) - 1 loop
    if jsonb_typeof(cur #> p_path[1:i]) is distinct from 'object' then
      cur := jsonb_set(cur, p_path[1:i], '{}'::jsonb, true);
    end if;
  end loop;
  update days set data = jsonb_set(cur, p_path, p_value, true), rev = rev + 1, updated_at = now()
    where user_id = auth.uid() and date = p_date returning rev into r;
  return r;
end $$;
