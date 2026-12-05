-- Persistent awards, computed from server-owned study events, and personal avatars.
alter table public.profiles add column avatar_path text;

create table public.user_achievements (
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);
alter table public.user_achievements enable row level security;
grant select on public.user_achievements to authenticated;
revoke insert, update, delete on public.user_achievements from authenticated, anon;
create policy "Read own awards" on public.user_achievements for select to authenticated
  using (user_id = (select auth.uid()));

create function public.sync_achievements() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  metrics jsonb;
  unlocked jsonb;
  earned jsonb;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select jsonb_build_object(
    'sessions', count(*) filter (where e.total_count > 0),
    'reviews', coalesce(sum(e.total_count) filter (where e.kind = 'review'), 0),
    'perfect', count(*) filter (where e.total_count >= 10 and e.correct_count = e.total_count),
    'correct', coalesce(sum(e.correct_count), 0),
    'games', count(*) filter (where e.kind = 'game' and e.total_count > 0),
    'streak', coalesce((select streak_count from public.profiles where id = uid), 0),
    'xp', coalesce((select xp from public.profiles where id = uid), 0)
  ) into metrics from public.study_events e where e.user_id = uid;

  with definitions(id, metric, target) as (
    values
      -- ACHIEVEMENT_THRESHOLDS
      ('first-steps', 'sessions', 1),
      ('sessions-5', 'sessions', 5),
      ('sessions-10', 'sessions', 10),
      ('sessions-25', 'sessions', 25),
      ('sessions-50', 'sessions', 50),
      ('sessions-100', 'sessions', 100),
      ('streak-3', 'streak', 3),
      ('streak-7', 'streak', 7),
      ('streak-14', 'streak', 14),
      ('streak-30', 'streak', 30),
      ('streak-60', 'streak', 60),
      ('streak-100', 'streak', 100),
      ('xp-100', 'xp', 100),
      ('xp-500', 'xp', 500),
      ('xp-1000', 'xp', 1000),
      ('xp-2500', 'xp', 2500),
      ('xp-5000', 'xp', 5000),
      ('xp-10000', 'xp', 10000),
      ('reviewer-50', 'reviews', 50),
      ('reviewer-100', 'reviews', 100),
      ('reviewer-500', 'reviews', 500),
      ('reviewer-1000', 'reviews', 1000),
      ('perfect', 'perfect', 1),
      ('perfect-5', 'perfect', 5),
      ('perfect-10', 'perfect', 10),
      ('correct-100', 'correct', 100),
      ('correct-500', 'correct', 500),
      ('correct-1000', 'correct', 1000),
      ('game-1', 'games', 1),
      ('game-10', 'games', 10),
      ('game-25', 'games', 25),
      ('game-50', 'games', 50)
  ), inserted as (
    insert into public.user_achievements (user_id, badge_id)
    select uid, d.id from definitions d where (metrics ->> d.metric)::bigint >= d.target
    on conflict do nothing returning badge_id
  ) select coalesce(jsonb_agg(badge_id), '[]'::jsonb) into unlocked from inserted;
  select coalesce(jsonb_agg(badge_id order by earned_at, badge_id), '[]'::jsonb)
    into earned from public.user_achievements where user_id = uid;
  return jsonb_build_object('metrics', metrics, 'earned', earned, 'newlyUnlocked', unlocked);
end;
$$;
revoke all on function public.sync_achievements() from public, anon;
grant execute on function public.sync_achievements() to authenticated;

-- Baseline historical awards and record the new result in one transaction/round trip.
create function public.record_study_with_achievements(p_kind text, p_item_type text, p_correct integer, p_total integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  result jsonb;
  awards jsonb;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  perform 1 from public.profiles where id = uid for update;
  perform public.sync_achievements();
  result := public.record_study_event(p_kind, p_item_type, p_correct, p_total)::jsonb;
  awards := public.sync_achievements();
  return result || jsonb_build_object('achievements', awards->'newlyUnlocked', 'achievementUserId', uid);
end;
$$;
revoke all on function public.record_study_with_achievements(text,text,integer,integer) from public, anon;
grant execute on function public.record_study_with_achievements(text,text,integer,integer) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/webp']);
create policy "Upload own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Read own avatar objects" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Delete own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
