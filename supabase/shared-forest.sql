-- Shared forest: one forest for the two partners, each on their own phone.
-- Migration "shared_forest". It only ADDS things (names start with "forest"). It reads who your partner is
-- through my_pair(), and never changes the live game's tables, functions or rows.
--
-- Nobody can read or write these tables directly, not even signed in. Everything goes through the functions
-- below, and each one works out by itself whose forest it is, so a phone cannot ask for someone else's.

create table public.forests (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid,                              -- the pair it belongs to, or ...
  user_id uuid,                              -- ... the player, while they have no partner
  version int not null default 1,            -- goes up by 1 on every save
  state json not null,                       -- the forest, as src/forest/engine.js makes it (json keeps the order, jsonb does not)
  acks jsonb not null default '{}',          -- for each phone, the last move that is already inside `state`
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,                   -- "start over" hides a forest, it is never deleted
  check (num_nonnulls(pair_id, user_id) = 1)
);
create unique index forests_one_per_pair on public.forests(pair_id) where archived_at is null;
create unique index forests_one_per_player on public.forests(user_id) where archived_at is null;

create table public.forest_finds (
  id uuid primary key,                       -- made by the phone, so sending the same find twice saves it once
  user_id uuid not null,
  pair_id uuid,
  plant_id text not null,
  lat double precision, lng double precision, acc real, zone text, confidence real,
  together boolean not null default false,
  note text, thumb text not null,
  stage text, "group" text, name text, day date,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);
create index forest_finds_pair on public.forest_finds(pair_id) where archived_at is null;
create index forest_finds_user on public.forest_finds(user_id) where archived_at is null;

alter table public.forests enable row level security;       -- no policies on purpose: closed
alter table public.forest_finds enable row level security;
revoke all on public.forests, public.forest_finds from public, anon, authenticated;

-- The caller's own forest. Everything below starts here.
create function public.forest_mine() returns public.forests
language sql stable security definer set search_path = '' as $$
  select f.* from public.forests f, (select public.my_pair() as pair) m
  where f.archived_at is null and auth.uid() is not null
    and case when m.pair is null then f.user_id = auth.uid() else f.pair_id = m.pair end $$;

-- What is new? Sends the whole forest only when the phone has another one or an older version.
create function public.forest_open(p_id uuid default null, p_version int default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare f public.forests;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  f := public.forest_mine();
  if f.id is null then return json_build_object('id', null); end if;
  if f.id = p_id and f.version = p_version then return json_build_object('id', f.id, 'same', true); end if;
  return json_build_object('id', f.id, 'version', f.version, 'state', f.state, 'acks', f.acks);
end $$;

-- Saves only on top of the newest version. If the partner saved first, nothing is written and the newest
-- forest comes back; the phone puts its moves on top of that one and tries again.
create function public.forest_save(p_id uuid, p_version int, p_state json, p_device text, p_seq bigint) returns json
language plpgsql security definer set search_path = '' as $$
declare f public.forests; pair uuid := public.my_pair(); got public.forests;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_state is null or json_typeof(p_state) <> 'object' or p_state->>'v' is null or octet_length(p_state::text) > 3000000
     or p_device is null or length(p_device) > 64 or p_seq is null then raise exception 'bad forest'; end if;
  if p_id is null then
    insert into public.forests(pair_id, user_id, state, acks)
    values (pair, case when pair is null then auth.uid() end, p_state, jsonb_build_object(p_device, p_seq))
    on conflict do nothing returning * into got;
  else
    f := public.forest_mine();
    -- an old copy of the game must not overwrite a forest made by a newer one
    if f.id = p_id and (p_state->>'v')::int < (f.state->>'v')::int then raise exception 'game too old'; end if;
    update public.forests set state = p_state, version = version + 1, updated_at = now(), acks = acks || jsonb_build_object(p_device, p_seq)
    where id = p_id and id = f.id and version = p_version and archived_at is null returning * into got;
  end if;
  if got.id is not null then return json_build_object('ok', true, 'id', got.id, 'version', got.version); end if;
  return public.forest_open();
end $$;

-- Start over, for both partners. The old forest and finds are kept, hidden. Needs the id, so two taps restart once.
create function public.forest_restart(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare f public.forests := public.forest_mine();
begin
  if f.id is null or f.id is distinct from p_id then return; end if;
  update public.forests set archived_at = now() where id = f.id;
  update public.forest_finds set archived_at = now() where archived_at is null
    and (user_id = auth.uid() or (f.pair_id is not null and pair_id = f.pair_id));
end $$;

-- Your finds and your partner's. Photos are sent only for finds the phone does not have yet.
create function public.forest_finds_list(p_known uuid[] default '{}') returns json
language plpgsql security definer set search_path = '' as $$
declare pair uuid := public.my_pair();
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  -- finds from before you had a partner become shared, like in the live game
  if pair is not null then update public.forest_finds set pair_id = pair where user_id = auth.uid() and pair_id is null; end if;
  return (select coalesce(json_agg(json_build_object(
      'id', id, 'user_id', user_id, 'plant_id', plant_id, 'lat', lat, 'lng', lng, 'acc', acc, 'zone', zone, 'confidence', confidence,
      'together', together, 'note', note, 'thumb', case when id = any(p_known) then null else thumb end,
      'stage', stage, 'group', "group", 'name', name, 'day', day, 'created_at', created_at) order by created_at), '[]')
    from public.forest_finds where archived_at is null and (user_id = auth.uid() or (pair is not null and pair_id = pair)));
end $$;

create function public.forest_find_add(p jsonb) returns json
language plpgsql security definer set search_path = '' as $$
declare pair uuid := public.my_pair(); f public.forest_finds; other uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if coalesce(length(p->>'thumb'), 0) not between 1 and 400000 then raise exception 'photo required'; end if;
  -- one at a time for each pair: two photos at the same second must still see each other
  perform pg_advisory_xact_lock(hashtextextended(coalesce(pair, auth.uid())::text, 0));
  insert into public.forest_finds(id, user_id, pair_id, plant_id, lat, lng, acc, zone, confidence, note, thumb, stage, "group", name, day, created_at)
  values ((p->>'id')::uuid, auth.uid(), pair, left(p->>'plant_id', 60), (p->>'lat')::float8, (p->>'lng')::float8, (p->>'acc')::real, left(p->>'zone', 60),
    (p->>'confidence')::real, left(nullif(p->>'note', ''), 200), p->>'thumb', left(p->>'stage', 4), left(p->>'group', 20), left(p->>'name', 120), (p->>'day')::date, clock_timestamp())
  on conflict (id) do nothing returning * into f;
  if f.id is null then   -- sent before: the answer got lost on the way
    select * into f from public.forest_finds where id = (p->>'id')::uuid and user_id = auth.uid();
    if f.id is null then raise exception 'bad find'; end if;
  elsif pair is not null and f.lat is not null and f.plant_id <> 'other' then
    -- "together" = the same plant, within 10 minutes and about 60 metres (the live game's rule)
    select o.id into other from public.forest_finds o
     where o.pair_id = pair and o.user_id <> auth.uid() and o.plant_id = f.plant_id and o.lat is not null and o.archived_at is null
       and abs(extract(epoch from (o.created_at - f.created_at))) <= 600
       and 12742000 * asin(least(1, sqrt(power(sin(radians(o.lat - f.lat) / 2), 2) + cos(radians(f.lat)) * cos(radians(o.lat)) * power(sin(radians(o.lng - f.lng) / 2), 2)))) <= 60
     order by o.created_at desc limit 1;
    if other is not null then update public.forest_finds set together = true where id in (other, f.id); f.together := true; end if;
  end if;
  return json_build_object('id', f.id, 'together', f.together, 'created_at', f.created_at);
end $$;

create function public.forest_find_delete(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.forest_finds where id = p_id and user_id = auth.uid() $$;

-- Only signed-in players may call these; forest_mine is internal.
revoke execute on function public.forest_mine(), public.forest_open(uuid, int), public.forest_save(uuid, int, json, text, bigint),
  public.forest_restart(uuid), public.forest_finds_list(uuid[]), public.forest_find_add(jsonb), public.forest_find_delete(uuid) from public, anon, authenticated;
grant execute on function public.forest_open(uuid, int), public.forest_save(uuid, int, json, text, bigint),
  public.forest_restart(uuid), public.forest_finds_list(uuid[]), public.forest_find_add(jsonb), public.forest_find_delete(uuid) to authenticated;
