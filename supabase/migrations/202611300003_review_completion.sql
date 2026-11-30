begin;
-- A regular submission is credited only once the teacher accepts it.
-- Existing progress and marks are not rewritten by the migration itself.
-- Capture existing work at rollout; legacy records keep the old workflow.
lock table public.student_progress,public.showcase_progress in share row exclusive mode;
create table mytraectory_grading.review_completion_legacy (
  user_id uuid not null, course_id text not null, lesson_id text not null,
  primary key(user_id,course_id,lesson_id)
);
alter table mytraectory_grading.review_completion_legacy enable row level security;
revoke all on mytraectory_grading.review_completion_legacy from public, anon, authenticated;
insert into mytraectory_grading.review_completion_legacy
select user_id,course_id,lesson_id from public.student_progress
 where completed or answer ~ '[^[:space:]]'
union
select user_id,course_id,lesson_id from public.showcase_progress
 where completed or answer ~ '[^[:space:]]'
union
select user_id,course_id,lesson_id from mytraectory_grading.submissions where kind='lesson'
on conflict do nothing;

-- Work that is already awaiting corrections belongs to the new workflow.
delete from mytraectory_grading.review_completion_legacy x
using mytraectory_grading.submissions s
where (x.user_id,x.course_id,x.lesson_id)=(s.user_id,s.course_id,s.lesson_id)
  and s.kind='lesson' and s.status='incorrect' and s.method='teacher'
  and (exists(select from public.student_progress p where
       (p.user_id,p.course_id,p.lesson_id,p.answer)=(s.user_id,s.course_id,s.lesson_id,s.answer))
    or exists(select from public.showcase_progress p where
       (p.user_id,p.course_id,p.lesson_id,p.answer)=(s.user_id,s.course_id,s.lesson_id,s.answer)));

create function mytraectory_grading.is_review_legacy(u uuid,c text,l text)
returns boolean language sql stable set search_path='' as $$
 select exists (select from mytraectory_grading.review_completion_legacy x
  where (x.user_id,x.course_id,x.lesson_id)=(u,c,l))
$$;
revoke all on function mytraectory_grading.is_review_legacy(uuid,text,text) from public, anon, authenticated;

create or replace function mytraectory_grading.output(s mytraectory_grading.submissions)
returns jsonb language sql stable set search_path='' as $$
 select (pg_catalog.to_jsonb(s) - 'reviewed_by') || pg_catalog.jsonb_build_object(
   'legacy_completion',s.kind='lesson' and mytraectory_grading.is_review_legacy(s.user_id,s.course_id,s.lesson_id))
$$;

create function mytraectory_grading.sync_review_completion()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.kind <> 'lesson' then return new; end if;
  if new.status='incorrect' and new.method='teacher' then
    delete from mytraectory_grading.review_completion_legacy x
    where (x.user_id,x.course_id,x.lesson_id)=(new.user_id,new.course_id,new.lesson_id);
  elsif mytraectory_grading.is_review_legacy(new.user_id,new.course_id,new.lesson_id) then
    return new;
  end if;
  if new.course_id in ('game','ege') then
    update public.student_progress p set completed=(new.status='correct')
     where (p.user_id,p.course_id,p.lesson_id,p.answer)=(new.user_id,new.course_id,new.lesson_id,new.answer)
       and p.completed is distinct from (new.status='correct');
  else
    update public.showcase_progress p set completed=(new.status='correct')
     where (p.user_id,p.course_id,p.lesson_id,p.answer)=(new.user_id,new.course_id,new.lesson_id,new.answer)
       and p.completed is distinct from (new.status='correct');
  end if;
  return new;
end;
$$;
revoke all on function mytraectory_grading.sync_review_completion() from public, anon, authenticated;
create trigger sync_review_completion
after insert or update of status, answer on mytraectory_grading.submissions
for each row execute function mytraectory_grading.sync_review_completion();

-- Client writes are not a source of credit for registered assignment lessons.
-- Do not erase a historical self-mark unless this particular answer/mark changes.
create function mytraectory_grading.guard_review_completion()
returns trigger language plpgsql security definer set search_path='' as $$
declare verdict text;
begin
  if mytraectory_grading.is_review_legacy(new.user_id,new.course_id,new.lesson_id) then return new; end if;
  if not exists (select from mytraectory_grading.catalog c
     where (c.course_id,c.lesson_id)=(new.course_id,new.lesson_id)) then return new; end if;
  select s.status into verdict from mytraectory_grading.submissions s
   where (s.user_id,s.course_id,s.lesson_id,s.kind,s.answer)
       =(new.user_id,new.course_id,new.lesson_id,'lesson',new.answer);
  if tg_op='UPDATE' and verdict is null
    and old.completed is not distinct from new.completed
    and old.answer is not distinct from new.answer then return new; end if;
  new.completed := coalesce(verdict='correct',false);
  return new;
end;
$$;
revoke all on function mytraectory_grading.guard_review_completion() from public, anon, authenticated;
create trigger guard_review_completion
before insert or update on public.student_progress
for each row execute function mytraectory_grading.guard_review_completion();
create trigger guard_review_completion
before insert or update on public.showcase_progress
for each row execute function mytraectory_grading.guard_review_completion();

notify pgrst,'reload schema';
commit;
