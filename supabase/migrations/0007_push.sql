-- Suscripciones de avisos push (una por dispositivo). Solo las toca el servidor con la service_role: RLS activa y sin políticas.
create table push_subs (user_id uuid references auth.users on delete cascade, endpoint text, sub jsonb not null, created_at timestamptz not null default now(), primary key (user_id, endpoint));
alter table push_subs enable row level security;
