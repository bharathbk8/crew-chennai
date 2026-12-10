-- Crew Chennai database schema for Supabase (Postgres).
-- Run this once in Supabase → SQL Editor. Safe to re-run: it drops and recreates
-- views and functions, and only creates tables that don't exist yet.

create extension if not exists pgcrypto;

-- ───────────────────────── Profiles ─────────────────────────
-- One row per person. user_id links to Supabase Auth; sample/seed profiles have no user_id.
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9-]{3,40}$'),
  name text not null,
  area text,
  sports text[] not null default '{}',
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  bio text default '',
  pbs jsonb not null default '[]',
  weekly_km jsonb,
  looking_for text[] not null default '{}',
  verified boolean not null default false,          -- phone verified / vouched
  women_only_access boolean not null default false, -- set by a coordinator after verification
  is_moderator boolean not null default false,
  hidden boolean not null default false,            -- moderators hide reported profiles
  created_at timestamptz not null default now()
);

-- The profile id of whoever is calling. Used as a column default everywhere,
-- so the browser never sends (and can never fake) who it is.
create or replace function public.me() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.profiles where user_id = auth.uid()
$$;

create or replace function public.is_moderator() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_moderator from public.profiles where user_id = auth.uid()), false)
$$;

-- Create a profile automatically when someone signs in for the first time.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  base text := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'member'), '[^a-zA-Z0-9]+', '-', 'g'));
begin
  base := trim(both '-' from left(base, 30));
  if length(base) < 3 then base := 'member'; end if;
  insert into public.profiles (user_id, handle, name, verified)
  values (
    new.id,
    base || '-' || substr(md5(new.id::text), 1, 4),
    coalesce(new.raw_user_meta_data->>'full_name', 'New member'),
    new.phone is not null
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ───────────────────────── Groups ─────────────────────────
create table if not exists public.groups (
  slug text primary key check (slug ~ '^[a-z0-9-]{3,60}$'),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  sports text[] not null,
  city text not null default 'Chennai',
  area text not null,
  meeting_points jsonb not null default '[]',
  schedule jsonb not null default '[]',
  beginner_friendly boolean not null default true,
  women_only boolean not null default false,
  founded int,
  member_count int not null default 0,
  coordinators text[] not null default '{}', -- profile handles
  pace_groups text[],
  what_to_bring text[] not null default '{}',
  rules text[] not null default '{}',
  free boolean not null default true,
  fee_note text,
  verified boolean not null default false,
  color text not null default '#e2562b',
  highlights text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_by uuid references public.profiles(id) default public.me(),
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_slug text references public.groups(slug) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade default public.me(),
  status text not null default 'active' check (status in ('active','requested')),
  created_at timestamptz not null default now(),
  primary key (group_slug, profile_id)
);

-- Women-only groups: joining creates a request that a coordinator approves.
create or replace function public.group_member_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select women_only from public.groups where slug = new.group_slug) then
    new.status := 'requested';
  end if;
  return new;
end $$;
drop trigger if exists group_member_status on public.group_members;
create trigger group_member_status before insert on public.group_members
for each row execute function public.group_member_status();

create or replace function public.group_member_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.status = 'active' then
    update public.groups set member_count = member_count + 1 where slug = new.group_slug;
  elsif tg_op = 'DELETE' and old.status = 'active' then
    update public.groups set member_count = greatest(member_count - 1, 0) where slug = old.group_slug;
  end if;
  return null;
end $$;
drop trigger if exists group_member_count on public.group_members;
create trigger group_member_count after insert or delete on public.group_members
for each row execute function public.group_member_count();

-- ───────────────────────── Sessions & RSVPs ─────────────────────────
-- Sessions are generated from each group's weekly schedule; an RSVP points at
-- (group, schedule slot, date).
create table if not exists public.rsvps (
  group_slug text references public.groups(slug) on delete cascade,
  slot_index int not null,
  session_date date not null,
  profile_id uuid references public.profiles(id) on delete cascade default public.me(),
  created_at timestamptz not null default now(),
  primary key (group_slug, slot_index, session_date, profile_id)
);

-- ───────────────────────── Races ─────────────────────────
create table if not exists public.races (
  slug text primary key,
  name text not null,
  sport text not null check (sport in ('run','cycle','swim','tri')),
  date date not null,
  city text not null,
  location text,
  distances text[] not null default '{}',
  travel_note text,
  registration_note text,
  description text,
  lat double precision,
  lng double precision,
  color text default '#e2562b'
);

create table if not exists public.race_entries (
  race_slug text references public.races(slug) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade default public.me(),
  distance text,
  goal text,
  needs text[] not null default '{}',
  offering text[] not null default '{}',
  note text default '' check (length(note) <= 400),
  created_at timestamptz not null default now(),
  primary key (race_slug, profile_id)
);

-- ───────────────────────── Routes ─────────────────────────
create table if not exists public.routes (
  slug text primary key,
  name text not null,
  sport text not null,
  area text,
  distance_km numeric,
  elevation_m int,
  surface text,
  best_time text,
  safety text,
  description text,
  start jsonb,
  water text
);

-- ───────────────────────── Messages ("Say hi") ─────────────────────────
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  from_profile uuid not null references public.profiles(id) on delete cascade default public.me(),
  to_profile uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 500),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Send a message by handle, with a simple anti-spam limit (20 new messages a day).
create or replace function public.say_hi(to_handle text, body text) returns void
language plpgsql security definer set search_path = public as $$
declare
  sender uuid := public.me();
  target uuid;
begin
  if sender is null then raise exception 'Sign in first'; end if;
  select id into target from public.profiles where handle = to_handle and not hidden;
  if target is null then raise exception 'Profile not found'; end if;
  if target = sender then raise exception 'That is you!'; end if;
  if (select count(*) from public.messages where from_profile = sender and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Daily message limit reached. Try again tomorrow.';
  end if;
  insert into public.messages (from_profile, to_profile, body) values (sender, target, body);
end $$;

-- ───────────────────────── Reports ─────────────────────────
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade default public.me(),
  target_kind text not null check (target_kind in ('profile','group','message')),
  target_id text not null,
  reason text not null,
  details text default '',
  status text not null default 'open' check (status in ('open','actioned','dismissed')),
  created_at timestamptz not null default now()
);

-- ───────────────────────── Public views ─────────────────────────
drop view if exists public.profiles_public;
create view public.profiles_public as
select p.handle, p.name, p.area, p.sports, p.level, p.bio, p.pbs, p.weekly_km, p.looking_for,
       p.verified, p.women_only_access, p.created_at,
       coalesce(array_agg(m.group_slug) filter (where m.group_slug is not null and not g.women_only and m.status = 'active'), '{}') as group_slugs
from public.profiles p
left join public.group_members m on m.profile_id = p.id
left join public.groups g on g.slug = m.group_slug
where not p.hidden
group by p.id;

drop view if exists public.race_entries_public;
create view public.race_entries_public as
select e.race_slug, p.handle, e.distance, e.goal, e.needs, e.offering, e.note, e.created_at
from public.race_entries e join public.profiles p on p.id = e.profile_id
where not p.hidden;

drop view if exists public.rsvp_counts;
create view public.rsvp_counts as
select group_slug, slot_index, session_date, count(*)::int as n
from public.rsvps group by 1, 2, 3;

grant select on public.profiles_public, public.race_entries_public, public.rsvp_counts to anon, authenticated;

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.rsvps enable row level security;
alter table public.races enable row level security;
alter table public.race_entries enable row level security;
alter table public.routes enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- Profiles: the full row (with user_id) is only readable by its owner and moderators.
-- Everyone else reads profiles_public.
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for select using (user_id = auth.uid() or public.is_moderator());
drop policy if exists "edit own profile" on public.profiles;
create policy "edit own profile" on public.profiles for update using (user_id = auth.uid())
  with check (user_id = auth.uid());
-- Stop people promoting themselves: trust columns only change via moderators or the dashboard.
create or replace function public.protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_moderator() then
    new.verified := old.verified;
    new.women_only_access := old.women_only_access;
    new.is_moderator := old.is_moderator;
    new.hidden := old.hidden;
    new.user_id := old.user_id;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns before update on public.profiles
for each row execute function public.protect_profile_columns();

drop policy if exists "approved groups are public" on public.groups;
create policy "approved groups are public" on public.groups for select
  using (status = 'approved' or created_by = public.me() or public.is_moderator());
drop policy if exists "propose a group" on public.groups;
create policy "propose a group" on public.groups for insert to authenticated
  with check (status = 'pending' and created_by = public.me() and verified = false);
drop policy if exists "moderators manage groups" on public.groups;
create policy "moderators manage groups" on public.groups for update using (public.is_moderator());

drop policy if exists "memberships visible" on public.group_members;
create policy "memberships visible" on public.group_members for select
  using (profile_id = public.me() or not (select women_only from public.groups where slug = group_slug));
drop policy if exists "join" on public.group_members;
create policy "join" on public.group_members for insert to authenticated with check (profile_id = public.me());
drop policy if exists "leave" on public.group_members;
create policy "leave" on public.group_members for delete using (profile_id = public.me());

drop policy if exists "own rsvps" on public.rsvps;
create policy "own rsvps" on public.rsvps for select using (profile_id = public.me());
drop policy if exists "rsvp" on public.rsvps;
create policy "rsvp" on public.rsvps for insert to authenticated with check (profile_id = public.me());
drop policy if exists "un-rsvp" on public.rsvps;
create policy "un-rsvp" on public.rsvps for delete using (profile_id = public.me());

drop policy if exists "races public" on public.races;
create policy "races public" on public.races for select using (true);
drop policy if exists "routes public" on public.routes;
create policy "routes public" on public.routes for select using (true);

drop policy if exists "own race entries" on public.race_entries;
create policy "own race entries" on public.race_entries for all to authenticated
  using (profile_id = public.me()) with check (profile_id = public.me());

drop policy if exists "my messages" on public.messages;
create policy "my messages" on public.messages for select using (from_profile = public.me() or to_profile = public.me());
drop policy if exists "mark read" on public.messages;
create policy "mark read" on public.messages for update using (to_profile = public.me());

drop policy if exists "file a report" on public.reports;
create policy "file a report" on public.reports for insert to authenticated with check (reporter_id = public.me());
drop policy if exists "moderators read reports" on public.reports;
create policy "moderators read reports" on public.reports for select using (public.is_moderator());
drop policy if exists "moderators handle reports" on public.reports;
create policy "moderators handle reports" on public.reports for update using (public.is_moderator());

-- Names for the people in your own conversations (used by the My account inbox).
create or replace function public.names_for(ids uuid[]) returns table (id uuid, name text)
language sql stable security definer set search_path = public as $$
  select p.id, p.name from public.profiles p
  where p.id = any(ids)
    and exists (select 1 from public.messages m
                where (m.from_profile = p.id or m.to_profile = p.id)
                  and (m.from_profile = public.me() or m.to_profile = public.me()))
$$;

-- ───────────────────────── v2: check-ins, coaches, buddies, race links ─────────────────────────
alter table public.groups add column if not exists first_time text[];
alter table public.races add column if not exists official_url text;
alter table public.races add column if not exists verified_on date;
alter table public.races add column if not exists registration_open boolean;

-- "I went": check-ins to group sessions that already happened. Counts showing up, not km.
create table if not exists public.checkins (
  group_slug text references public.groups(slug) on delete cascade,
  slot_index int not null,
  session_date date not null check (session_date <= current_date and session_date >= current_date - 7),
  profile_id uuid references public.profiles(id) on delete cascade default public.me(),
  created_at timestamptz not null default now(),
  primary key (group_slug, slot_index, session_date, profile_id)
);
alter table public.checkins enable row level security;
drop policy if exists "check in" on public.checkins;
create policy "check in" on public.checkins for insert to authenticated with check (profile_id = public.me());
drop policy if exists "undo check in" on public.checkins;
create policy "undo check in" on public.checkins for delete using (profile_id = public.me());
drop policy if exists "own checkins" on public.checkins;
create policy "own checkins" on public.checkins for select using (profile_id = public.me());

drop view if exists public.checkins_public;
create view public.checkins_public as
select p.handle, c.group_slug, c.session_date
from public.checkins c
join public.profiles p on p.id = c.profile_id
join public.groups g on g.slug = c.group_slug
where not p.hidden and not g.women_only and c.session_date >= current_date - 70;

-- Coaches, physios and other experts. A listing belongs to a profile.
create table if not exists public.coaches (
  profile_id uuid primary key references public.profiles(id) on delete cascade default public.me(),
  role text not null check (role in ('running','swim','triathlon','cycling','physio','nutrition','strength')),
  headline text not null,
  specialties text[] not null default '{}',
  areas text[] not null default '{}',
  mode text[] not null default '{in person}',
  price_band text not null default '₹₹' check (price_band in ('free','₹','₹₹','₹₹₹')),
  free_intro boolean not null default false,
  languages text[] not null default '{English,Tamil}',
  credentials text[] not null default '{}',
  years_experience int,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.coaches enable row level security;
drop policy if exists "list myself" on public.coaches;
create policy "list myself" on public.coaches for insert to authenticated with check (profile_id = public.me() and approved = false);
drop policy if exists "edit my listing" on public.coaches;
create policy "edit my listing" on public.coaches for update using (profile_id = public.me() or public.is_moderator());
drop policy if exists "remove my listing" on public.coaches;
create policy "remove my listing" on public.coaches for delete using (profile_id = public.me());

drop view if exists public.coaches_public;
create view public.coaches_public as
select p.handle, p.name, p.bio, c.role, c.headline, c.specialties, c.areas, c.mode, c.price_band, c.free_intro,
       c.languages, c.credentials, c.years_experience
from public.coaches c join public.profiles p on p.id = c.profile_id
where c.approved and not p.hidden;

-- Buddies for early-morning and late-evening sessions.
create table if not exists public.buddy_posts (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade default public.me(),
  sport text not null check (sport in ('run','cycle')),
  area text not null,
  days int[] not null,
  time text not null,
  pace text default '',
  distance text default '',
  note text default '' check (length(note) <= 300),
  wants_woman boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.buddy_posts enable row level security;
drop policy if exists "post buddy" on public.buddy_posts;
create policy "post buddy" on public.buddy_posts for insert to authenticated with check (profile_id = public.me());
drop policy if exists "manage own buddy posts" on public.buddy_posts;
create policy "manage own buddy posts" on public.buddy_posts for update using (profile_id = public.me());
drop policy if exists "delete own buddy posts" on public.buddy_posts;
create policy "delete own buddy posts" on public.buddy_posts for delete using (profile_id = public.me());

drop view if exists public.buddy_posts_public;
create view public.buddy_posts_public as
select b.id, p.handle, b.sport, b.area, b.days, b.time, b.pace, b.distance, b.note, b.wants_woman
from public.buddy_posts b join public.profiles p on p.id = b.profile_id
where b.active and not p.hidden and b.created_at > now() - interval '60 days';

grant select on public.checkins_public, public.coaches_public, public.buddy_posts_public to anon, authenticated;
