-- CourtCrowd: check-ins
-- Paste this whole file into Supabase → SQL Editor → New query → Run. (Run it once.)
--
-- What it creates:
--   * check_ins table: one row each time a player taps "I'm here" at a court
--   * security rules: players can only read their OWN check-ins (nobody can see who is where)
--   * check_in() / check_out(): the only way to add or end a check-in
--   * court_activity(): how many players are at a court right now, by skill (totals only)
--
-- A check-in is "active" while checked_out_at is empty and expires_at is in the future.
-- Check-ins expire automatically 2 hours after checking in.

-- Skill levels a player can pick when checking in.
create type public.skill_level as enum ('beginner', 'intermediate', 'advanced');

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Which court. For now this matches the ids in the app (e.g. 'court-1').
  -- Phase 4 moves courts into the database and this will point at that table.
  court_id text not null,
  skill_level public.skill_level not null,
  checked_in_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 hours',
  checked_out_at timestamptz
);

-- Makes "who is at this court right now" fast to look up.
create index check_ins_court_active_idx on public.check_ins (court_id, expires_at)
  where checked_out_at is null;

-- A player can only have one open check-in at a time.
create unique index check_ins_one_open_per_user on public.check_ins (user_id)
  where checked_out_at is null;

-- ---------- Security rules (Row Level Security) ----------
alter table public.check_ins enable row level security;

-- Logged-in players can read only their own check-ins.
create policy "Players can read their own check-ins"
  on public.check_ins for select
  to authenticated
  using (user_id = (select auth.uid()));

-- No insert/update/delete rules: the app can't change rows directly.
-- All changes go through check_in() and check_out() below, which enforce the rules.

-- ---------- Check in ----------
create or replace function public.check_in(p_court_id text, p_skill_level public.skill_level)
returns public.check_ins
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.check_ins;
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to check in';
  end if;
  if p_court_id is null or length(p_court_id) = 0 or length(p_court_id) > 100 then
    raise exception 'Invalid court';
  end if;

  -- Close any check-in the player still has open (at another court, or an expired one).
  update public.check_ins
     set checked_out_at = least(now(), expires_at)
   where user_id = auth.uid()
     and checked_out_at is null;

  insert into public.check_ins (user_id, court_id, skill_level)
  values (auth.uid(), p_court_id, p_skill_level)
  returning * into result;

  return result;
end;
$$;

-- ---------- Check out ----------
create or replace function public.check_out()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to check out';
  end if;

  update public.check_ins
     set checked_out_at = least(now(), expires_at)
   where user_id = auth.uid()
     and checked_out_at is null;
end;
$$;

-- ---------- Court activity (totals only, no names) ----------
create or replace function public.court_activity(p_court_id text)
returns table (players integer, beginner integer, intermediate integer, advanced integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    count(*)::integer,
    count(*) filter (where skill_level = 'beginner')::integer,
    count(*) filter (where skill_level = 'intermediate')::integer,
    count(*) filter (where skill_level = 'advanced')::integer
  from public.check_ins
  where court_id = p_court_id
    and checked_out_at is null
    and expires_at > now();
$$;

-- ---------- Who may call what ----------
revoke all on function public.check_in(text, public.skill_level) from public, anon;
revoke all on function public.check_out() from public, anon;
grant execute on function public.check_in(text, public.skill_level) to authenticated;
grant execute on function public.check_out() to authenticated;

-- Anyone (even logged out) can see how busy a court is.
revoke all on function public.court_activity(text) from public;
grant execute on function public.court_activity(text) to anon, authenticated;
