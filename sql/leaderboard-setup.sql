-- Sad Alien — global speedrun leaderboard (Supabase)
-- Run once: Supabase → SQL Editor → New query → paste all of this → Run.
-- Then put the project URL + anon/publishable key in sad-alien/config.js.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.sad_alien_scores (
  id         text primary key,                 -- hash of the player's device key (never the key itself)
  name       text not null check (char_length(name) between 1 and 14),
  time_s     integer not null check (time_s between 300 and 360000),  -- finish time in seconds (5 min to 100 h)
  fresh      boolean not null default true,    -- run started on a new save with the timer on
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sad_alien_scores enable row level security;
grant select on public.sad_alien_scores to anon, authenticated;

drop policy if exists "Anyone can read the board" on public.sad_alien_scores;
create policy "Anyone can read the board" on public.sad_alien_scores
  for select to anon, authenticated using (true);
-- No insert/update/delete policies: players can only write through the function below.

create or replace function public.sad_alien_submit(p_secret text, p_name text, p_time integer, p_fresh boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id   text;
  v_name text := left(coalesce(nullif(btrim(p_name), ''), 'Pip'), 14);
begin
  if p_secret is null or char_length(p_secret) < 32 or char_length(p_secret) > 128 then
    raise exception 'invalid key';
  end if;
  if p_time is null or p_time < 300 or p_time > 360000 then
    raise exception 'invalid time';
  end if;
  v_id := encode(extensions.digest(p_secret, 'sha256'), 'hex');
  insert into public.sad_alien_scores as s (id, name, time_s, fresh)
  values (v_id, v_name, p_time, coalesce(p_fresh, false))
  on conflict (id) do update
    set name       = excluded.name,
        fresh      = case when excluded.time_s < s.time_s then excluded.fresh else s.fresh end,
        time_s     = least(s.time_s, excluded.time_s),
        updated_at = case when excluded.time_s < s.time_s then now() else s.updated_at end;
end;
$$;

revoke all on function public.sad_alien_submit(text, text, integer, boolean) from public;
grant execute on function public.sad_alien_submit(text, text, integer, boolean) to anon, authenticated;

-- Handy for picking a prize winner (run in SQL Editor):
-- select rank() over (order by time_s, updated_at) as place, name, time_s/3600 as h, (time_s/60)%60 as m, time_s%60 as s, fresh, updated_at
-- from public.sad_alien_scores order by time_s, updated_at limit 25;
