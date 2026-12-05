-- Private study tools. Saved reading words share the existing SRS scheduler.
alter table public.srs_cards drop constraint srs_cards_item_type_check;
alter table public.srs_cards add constraint srs_cards_item_type_check check (item_type in ('kana','vocab','kanji','reading_word'));
alter table public.srs_cards add column last_practiced_at timestamptz, add column last_practice_correct boolean;

create table public.reading_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  jp text not null check (length(jp) between 1 and 160),
  reading text not null default '' check (length(reading) <= 300),
  meaning text not null check (length(meaning) between 1 and 1000),
  context text not null check (length(context) <= 4000),
  lesson_id text not null references public.reading_lessons(id),
  lesson_title text not null,
  created_at timestamptz not null default now(),
  unique(user_id,jp)
);
alter table public.reading_words enable row level security;
grant select on public.reading_words to authenticated;
revoke insert,update,delete on public.reading_words from authenticated,anon;
create policy "Read own reading words" on public.reading_words for select to authenticated using(user_id=(select auth.uid()));

create function public.save_reading_word(p_jp text,p_reading text,p_meaning text,p_context text,p_lesson_id text,p_lesson_title text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); word_id uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if p_jp is null or p_meaning is null or p_context is null or p_lesson_title is null or length(p_lesson_title)>300 then raise exception 'invalid_word'; end if;
  insert into public.reading_words(user_id,jp,reading,meaning,context,lesson_id,lesson_title)
  values(uid,p_jp,coalesce(p_reading,''),p_meaning,p_context,p_lesson_id,p_lesson_title)
  on conflict(user_id,jp) do update set reading=excluded.reading,meaning=excluded.meaning,context=excluded.context,lesson_id=excluded.lesson_id,lesson_title=excluded.lesson_title
  returning id into word_id;
  insert into public.srs_cards(user_id,item_type,item_id) values(uid,'reading_word',word_id::text)
  on conflict(user_id,item_type,item_id) do nothing;
  return word_id;
end;
$$;
revoke all on function public.save_reading_word(text,text,text,text,text,text) from public,anon;
grant execute on function public.save_reading_word(text,text,text,text,text,text) to authenticated;

create function public.remove_reading_word(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if not exists(select 1 from public.reading_words where id=p_id and user_id=uid) then return false; end if;
  delete from public.srs_cards where user_id=uid and item_type='reading_word' and item_id=p_id::text;
  delete from public.reading_words where user_id=uid and id=p_id;
  return true;
end;
$$;
revoke all on function public.remove_reading_word(uuid) from public,anon;
grant execute on function public.remove_reading_word(uuid) to authenticated;

-- Canonical questions are seeded from the repository's existing N5 content.
create table public.mock_exam_catalog(id text primary key,payload jsonb not null);
alter table public.mock_exam_catalog enable row level security;
revoke all on public.mock_exam_catalog from authenticated,anon;
create table public.mock_exam_attempts (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  completed_at timestamptz not null default now(),
  elapsed_seconds integer not null check(elapsed_seconds between 0 and 900),
  correct_count integer not null check(correct_count between 0 and 18),
  total_count integer not null default 18 check(total_count=18),
  sections jsonb not null,
  questions jsonb not null
);
create index mock_exam_attempts_user_time on public.mock_exam_attempts(user_id,completed_at desc);
alter table public.mock_exam_attempts enable row level security;
grant select on public.mock_exam_attempts to authenticated;
revoke insert,update,delete on public.mock_exam_attempts from authenticated,anon;
create policy "Read own exam attempts" on public.mock_exam_attempts for select to authenticated using(user_id=(select auth.uid()));

create function public.submit_mock_exam(p_id uuid,p_answers jsonb,p_elapsed integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); detail jsonb; section_results jsonb; correct integer; result jsonb;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select to_jsonb(a) into result from public.mock_exam_attempts a where a.id=p_id and a.user_id=uid;
  if result is not null then return result; end if;
  if p_id is null or p_elapsed is null or p_elapsed not between 0 and 900 or jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>18 then raise exception 'invalid_attempt'; end if;
  if (select count(distinct a->>'id') from jsonb_array_elements(p_answers) a)<>18 then raise exception 'duplicate_question'; end if;
  if (select count(*) from jsonb_array_elements(p_answers) a join public.mock_exam_catalog q on q.id=a->>'id')<>18 then raise exception 'unknown_question'; end if;
  if (select count(*) from jsonb_array_elements(p_answers) a where a->>'id' like 'mv-%')<>4
     or (select count(*) from jsonb_array_elements(p_answers) a where a->>'id' like 'mk-%')<>4
     or (select count(*) from jsonb_array_elements(p_answers) a join public.mock_exam_catalog q on q.id=a->>'id' where q.payload->>'section'='grammar')<>6
     or (select count(*) from jsonb_array_elements(p_answers) a join public.mock_exam_catalog q on q.id=a->>'id' where q.payload->>'section'='reading')<>4 then raise exception 'invalid_sections'; end if;
  if exists(select 1 from jsonb_array_elements(p_answers) a join public.mock_exam_catalog q on q.id=a->>'id'
    where a->>'selected' is not null and not exists(select 1 from jsonb_array_elements_text(q.payload->'options') o where o=a->>'selected')) then raise exception 'invalid_answer'; end if;
  select jsonb_agg(q.payload||jsonb_build_object('selected',a.item->>'selected','isCorrect',coalesce(a.item->>'selected'=q.payload->'options'->>((q.payload->>'answerIndex')::integer),false)) order by a.ord)
    into detail from jsonb_array_elements(p_answers) with ordinality a(item,ord) join public.mock_exam_catalog q on q.id=a.item->>'id';
  select count(*) into correct from jsonb_array_elements(detail) d where (d->>'isCorrect')::boolean;
  select jsonb_agg(x.section_result order by x.key) into section_results from (
    select d->>'section' key,jsonb_build_object('key',d->>'section','label',max(d->>'sectionLabel'),'correct',count(*) filter(where (d->>'isCorrect')::boolean),'total',count(*)) section_result
    from jsonb_array_elements(detail) d group by d->>'section'
  ) x;
  insert into public.mock_exam_attempts(id,user_id,elapsed_seconds,correct_count,sections,questions)
    values(p_id,uid,p_elapsed,correct,section_results,detail) on conflict(id) do nothing;
  select to_jsonb(a) into result from public.mock_exam_attempts a where a.id=p_id and a.user_id=uid;
  if result is null then raise exception 'invalid_attempt'; end if;
  return result;
end;
$$;
revoke all on function public.submit_mock_exam(uuid,jsonb,integer) from public,anon;
grant execute on function public.submit_mock_exam(uuid,jsonb,integer) to authenticated;
