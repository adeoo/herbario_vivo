-- Herbário Vivo database (Supabase / Postgres).
-- Applied as migration "init_schema" on project herbario-vivo (utjgzmxnyxiqgmtzaeta).
-- Tables: profiles, pairs (partner invites), finds (each photo), clareira_runs (puzzle results).
-- Row level security: you see your own rows and your partner's; nobody else's.
-- (full SQL below)
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  lang text not null default 'en',
  tutorial_done boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.pairs (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid references public.profiles(id) on delete cascade,
  invite_email text not null,
  status text not null default 'pending' check (status in ('pending','active','ended')),
  created_at timestamptz not null default now()
);
create unique index pairs_one_open_a on public.pairs(a) where status <> 'ended';
create unique index pairs_one_open_b on public.pairs(b) where status <> 'ended' and b is not null;

create table public.finds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  pair_id uuid references public.pairs(id) on delete set null,
  plant_id text not null,
  lat double precision, lng double precision, zone text, confidence real,
  together boolean not null default false,
  note text, thumb text,
  created_at timestamptz not null default now()
);
create index finds_pair on public.finds(pair_id);
create index finds_user on public.finds(user_id);

create table public.clareira_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  pair_id uuid references public.pairs(id) on delete set null,
  scenario text not null, week text not null,
  stars int not null check (stars between 0 and 3),
  animals text[] not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.my_pair() returns uuid language sql stable security definer set search_path = public as $$
  select id from pairs where status = 'active' and (a = auth.uid() or b = auth.uid()) limit 1 $$;
create or replace function public.my_partner() returns uuid language sql stable security definer set search_path = public as $$
  select case when a = auth.uid() then b else a end from pairs where status = 'active' and (a = auth.uid() or b = auth.uid()) limit 1 $$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, email, name) values (new.id, lower(new.email), coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.pairs enable row level security;
alter table public.finds enable row level security;
alter table public.clareira_runs enable row level security;

create policy "own or partner profile" on public.profiles for select to authenticated
  using (id = auth.uid() or id = public.my_partner()
         or id in (select a from public.pairs where status='pending' and invite_email = lower(auth.jwt()->>'email')));
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "see my pairs" on public.pairs for select to authenticated
  using (a = auth.uid() or b = auth.uid() or (status='pending' and invite_email = lower(auth.jwt()->>'email')));
create policy "see pair finds" on public.finds for select to authenticated
  using (user_id = auth.uid() or (pair_id is not null and pair_id = public.my_pair()));
create policy "delete own finds" on public.finds for delete to authenticated using (user_id = auth.uid());
create policy "see pair runs" on public.clareira_runs for select to authenticated
  using (user_id = auth.uid() or (pair_id is not null and pair_id = public.my_pair()));
create policy "insert own runs" on public.clareira_runs for insert to authenticated
  with check (user_id = auth.uid() and (pair_id is null or pair_id = public.my_pair()));

-- invite_partner(email), accept_invite(pair), leave_pair(), record_find(...): see migration init_schema.
-- record_find marks a find "together" when the partner found the same plant within 10 minutes and ~60 m.
