-- Fixed personal variant, closed interpreter and separately recorded grade for 8Б lesson 8b_08.
begin;

alter table mytraectory_grading.submissions drop constraint submissions_kind_check;
alter table mytraectory_grading.submissions add constraint submissions_kind_check
  check (kind in ('lesson','ege_practice','algorithm_blocks'));

create table mytraectory_grading.algorithm_seed (
  singleton boolean primary key default true check(singleton),
  salt uuid not null default pg_catalog.gen_random_uuid()
);
insert into mytraectory_grading.algorithm_seed default values;

create table mytraectory_grading.algorithm_variants (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  version integer not null default 1 check(version = 1),
  lower_value integer not null check(lower_value between 5 and 35),
  upper_value integer not null check(upper_value - lower_value between 6 and 37),
  include_lower boolean not null,
  include_upper boolean not null,
  private_hash text not null check(private_hash ~ '^[a-f0-9]{32}$'),
  created_at timestamptz not null default pg_catalog.clock_timestamp()
);

create table mytraectory_grading.algorithm_attempts (
  user_id uuid not null references mytraectory_grading.algorithm_variants(user_id) on delete cascade,
  attempt integer not null check(attempt between 1 and 3),
  blocks jsonb not null check(pg_catalog.jsonb_typeof(blocks) = 'array'),
  passed integer not null check(passed between 0 and 12),
  mark integer not null check(mark in (2,3,4,5)),
  valid_syntax boolean not null,
  submitted_at timestamptz not null,
  primary key(user_id,attempt),
  unique(user_id,blocks)
);
alter table mytraectory_grading.algorithm_seed enable row level security;
alter table mytraectory_grading.algorithm_variants enable row level security;
alter table mytraectory_grading.algorithm_attempts enable row level security;
revoke all on mytraectory_grading.algorithm_seed,mytraectory_grading.algorithm_variants,mytraectory_grading.algorithm_attempts from public,anon,authenticated;

create function mytraectory_grading.algorithm_variant(p_actor uuid,p_course_id text,p_lesson_id text)
returns mytraectory_grading.algorithm_variants
language plpgsql volatile set search_path='' as $$
declare
  v mytraectory_grading.algorithm_variants;
  h text;
  l integer;
begin
  if p_course_id is distinct from 'game' or p_lesson_id is distinct from '8b_08'
    or p_actor is null or not mytraectory_grading.authorized_lesson(p_actor,p_course_id,p_lesson_id)
  then raise exception 'Algorithm task is not assigned to this student' using errcode='42501'; end if;
  if mytraectory_grading.is_review_legacy(p_actor,p_course_id,p_lesson_id) then
    raise exception 'This assignment predates the block exercise' using errcode='42501';
  end if;
  select * into v from mytraectory_grading.algorithm_variants a where a.user_id=p_actor;
  if found then return v; end if;
  select pg_catalog.md5(s.salt::text || ':' || p_actor::text || ':8b_08:v1') into strict h
  from mytraectory_grading.algorithm_seed s where s.singleton;
  l:=5+pg_catalog.get_byte(pg_catalog.decode(h,'hex'),0)%31;
  insert into mytraectory_grading.algorithm_variants(user_id,lower_value,upper_value,include_lower,include_upper,private_hash)
  values (p_actor,l,l+6+pg_catalog.get_byte(pg_catalog.decode(h,'hex'),1)%32,
    pg_catalog.get_byte(pg_catalog.decode(h,'hex'),3)%2=0,
    pg_catalog.get_byte(pg_catalog.decode(h,'hex'),4)%2=0,h)
  on conflict(user_id) do nothing;
  select * into strict v from mytraectory_grading.algorithm_variants a where a.user_id=p_actor;
  return v;
end;
$$;

create function mytraectory_grading.algorithm_tokens(lo integer,hi integer)
returns table(id text,label text)
language sql immutable set search_path='' as $$
  values
    ('read','Ввести x'),
    ('if','ЕСЛИ'),
    ('elif','ИНАЧЕ ЕСЛИ'),
    ('else','ИНАЧЕ'),
    ('lt_lo','x < '||lo),('le_lo','x ≤ '||lo),('gt_lo','x > '||lo),('ge_lo','x ≥ '||lo),
    ('lt_hi','x < '||hi),('le_hi','x ≤ '||hi),('gt_hi','x > '||hi),('ge_hi','x ≥ '||hi),
    ('print_low','Вывести: мало'),('print_mid','Вывести: в норме'),('print_high','Вывести: много')
$$;

create function mytraectory_grading.algorithm_condition(op text,x integer,lo integer,hi integer)
returns boolean language sql immutable set search_path='' as $$
  select case op
    when 'lt_lo' then x < lo when 'le_lo' then x <= lo
    when 'gt_lo' then x > lo when 'ge_lo' then x >= lo
    when 'lt_hi' then x < hi when 'le_hi' then x <= hi
    when 'gt_hi' then x > hi when 'ge_hi' then x >= hi
    else false end
$$;

create function mytraectory_grading.algorithm_score(lo integer,hi integer,include_lo boolean,include_hi boolean,h text,b jsonb)
returns table(passed integer,valid_syntax boolean)
language plpgsql immutable set search_path='' as $$
declare
  x integer;
  expected text;
  actual text;
  n integer:=0;
  first_mid integer:=lo+case when include_lo then 0 else 1 end;
  last_mid integer:=hi-case when include_hi then 0 else 1 end;
  jitter integer:=pg_catalog.get_byte(pg_catalog.decode(h,'hex'),2)%5;
  compare constant text[]:=array['lt_lo','le_lo','gt_lo','ge_lo','lt_hi','le_hi','gt_hi','ge_hi'];
  outputs constant text[]:=array['print_low','print_mid','print_high'];
begin
  if b->>0 <> 'read' or b->>1 <> 'if' or not (b->>2=any(compare)) or not (b->>3=any(outputs))
    or b->>4 <> 'elif' or not (b->>5=any(compare)) or not (b->>6=any(outputs))
    or b->>7 <> 'else' or not (b->>8=any(outputs))
  then return query select 0,false; return; end if;

  -- Four cases per output, including the four decision-boundary points.
  foreach x in array array[first_mid-20-jitter,first_mid-8-jitter,first_mid-2,first_mid-1,first_mid,first_mid+1,last_mid-1,last_mid,last_mid+1,last_mid+2,last_mid+8+jitter,last_mid+20+jitter]
  loop
    expected:=case when x < first_mid then 'print_low' when x > last_mid then 'print_high' else 'print_mid' end;
    actual:=case
      when mytraectory_grading.algorithm_condition(b->>2,x,lo,hi) then b->>3
      when mytraectory_grading.algorithm_condition(b->>5,x,lo,hi) then b->>6
      else b->>8 end;
    if actual=expected then n:=n+1; end if;
  end loop;
  return query select n,true;
end;
$$;

create function mytraectory_grading.algorithm_output(p_actor uuid)
returns jsonb language sql stable set search_path='' as $$
  select pg_catalog.jsonb_build_object(
    'grade',mytraectory_grading.output(s) || pg_catalog.jsonb_build_object(
      'mark',a.mark,'passed',a.passed,'total',12,'attempts_used',a.attempt),
    'passed',a.passed,'total',12,'blocks',a.blocks,'mark',a.mark,
    'attempts_used',a.attempt,'attempts_remaining',case when a.mark=5 then 0 else 3-a.attempt end,
    'locked',a.mark=5 or a.attempt=3
  )
  from mytraectory_grading.algorithm_attempts a
  join mytraectory_grading.submissions s on s.user_id=a.user_id
    and s.course_id='game' and s.lesson_id='8b_08' and s.kind='algorithm_blocks'
  where a.user_id=p_actor
  order by a.attempt desc limit 1
$$;

create function public.get_algorithm_block_exercise(p_course_id text,p_lesson_id text)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  v mytraectory_grading.algorithm_variants;
begin
  if p_course_id='game' and p_lesson_id='8b_08'
    and mytraectory_grading.authorized_lesson(actor,p_course_id,p_lesson_id)
    and mytraectory_grading.is_review_legacy(actor,p_course_id,p_lesson_id) then
    return pg_catalog.jsonb_build_object('exempt',true);
  end if;
  v:=mytraectory_grading.algorithm_variant(actor,p_course_id,p_lesson_id);
  return pg_catalog.jsonb_build_object(
    'course_id',p_course_id,'lesson_id',p_lesson_id,'kind','algorithm_blocks',
    'version',v.version,'lower',v.lower_value,'upper',v.upper_value,
    'include_lower',v.include_lower,'include_upper',v.include_upper,'max_attempts',3,
    'rubric',pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object('min',0,'max',5,'mark',2),
      pg_catalog.jsonb_build_object('min',6,'max',8,'mark',3),
      pg_catalog.jsonb_build_object('min',9,'max',11,'mark',4),
      pg_catalog.jsonb_build_object('min',12,'max',12,'mark',5)),
    'tokens',(select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id)
      from mytraectory_grading.algorithm_tokens(v.lower_value,v.upper_value) t),
    'initial_order',(select pg_catalog.jsonb_agg(t.id order by pg_catalog.md5(v.private_hash || ':' || t.id),t.id)
      from mytraectory_grading.algorithm_tokens(v.lower_value,v.upper_value) t),
    'submission',mytraectory_grading.algorithm_output(actor)
  );
end;
$$;

create function public.submit_algorithm_block_exercise(
  p_course_id text,p_lesson_id text,p_version integer,p_blocks jsonb
) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  v mytraectory_grading.algorithm_variants;
  prior mytraectory_grading.algorithm_attempts;
  successes integer;
  syntax_ok boolean;
  mark integer;
  cnt integer;
  summary text;
  msg text;
  t timestamptz;
begin
  v:=mytraectory_grading.algorithm_variant(actor,p_course_id,p_lesson_id);
  if p_version is distinct from v.version then
    raise exception 'Algorithm variant changed; reload before submitting' using errcode='40001';
  end if;

  if pg_catalog.jsonb_typeof(p_blocks) is distinct from 'array' or pg_catalog.pg_column_size(p_blocks)>2000 then
    raise exception 'Submit an array of block IDs' using errcode='22023';
  end if;
  if pg_catalog.jsonb_array_length(p_blocks) <> 9 or exists(
    select 1 from pg_catalog.jsonb_array_elements(p_blocks) e(value)
    where pg_catalog.jsonb_typeof(e.value)<>'string' or not exists (
      select from mytraectory_grading.algorithm_tokens(v.lower_value,v.upper_value) tk
      where e.value=pg_catalog.to_jsonb(tk.id)))
  then raise exception 'Submit exactly nine allowed blocks' using errcode='22023'; end if;

  perform mytraectory_grading.lock_task(actor,p_course_id,p_lesson_id,'algorithm_blocks');
  select * into prior from mytraectory_grading.algorithm_attempts a
  where a.user_id=actor order by a.attempt desc limit 1;
  if exists(select from mytraectory_grading.algorithm_attempts a where a.user_id=actor and a.blocks=p_blocks)
  then return mytraectory_grading.algorithm_output(actor); end if;
  if prior.attempt=3 or prior.mark=5 then
    raise exception 'Algorithm attempts are closed' using errcode='55000';
  end if;
  cnt:=coalesce(prior.attempt,0)+1;
  select q.passed,q.valid_syntax into successes,syntax_ok
    from mytraectory_grading.algorithm_score(v.lower_value,v.upper_value,v.include_lower,v.include_upper,v.private_hash,p_blocks) q;
  mark:=case when successes=12 then 5 when successes>=9 then 4 when successes>=6 then 3 else 2 end;
  select pg_catalog.string_agg(tk.label, ' · ' order by e.n) into summary
    from pg_catalog.jsonb_array_elements_text(p_blocks) with ordinality e(id,n)
    join mytraectory_grading.algorithm_tokens(v.lower_value,v.upper_value) tk on tk.id=e.id;
  summary:=pg_catalog.format('Вариант: %s%s; %s%s. Блоки: %s',
    case when v.include_lower then '[' else '(' end,v.lower_value,v.upper_value,
    case when v.include_upper then ']' else ')' end,summary);
  msg:=case when syntax_ok then '' else 'Порядок блоков не образует программу. ' end ||
    pg_catalog.format('Пройдено %s из 12 проверок. Оценка %s. Попытка %s из 3.',successes,mark,cnt);
  t:=pg_catalog.clock_timestamp();
  insert into mytraectory_grading.algorithm_attempts(user_id,attempt,blocks,passed,mark,valid_syntax,submitted_at)
    values(actor,cnt,p_blocks,successes,mark,syntax_ok,t);
  insert into mytraectory_grading.submissions as s
   (user_id,course_id,lesson_id,kind,answer,status,method,feedback,revision,submitted_at)
   values(actor,p_course_id,p_lesson_id,'algorithm_blocks',summary,
    case when mark=5 then 'correct' else 'incorrect' end,'automatic',msg,1,t)
  on conflict(user_id,course_id,lesson_id,kind) do update
   set answer=excluded.answer,status=excluded.status,feedback=excluded.feedback,
      revision=s.revision+1,submitted_at=excluded.submitted_at;
  return mytraectory_grading.algorithm_output(actor);
end;
$$;

-- Extend the reader only. The common lesson submission/review entry points still reject
-- algorithm_blocks, so algorithm grades cannot be edited via the manual review interface.
create or replace function public.list_lesson_grades(p_user_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  actor_role text;
begin
  select p.role::text into actor_role from public.profiles p
    where p.id=actor and not coalesce(p.must_change_password,false);
  if actor_role is null or actor_role not in ('student','teacher')
    or (actor_role = 'student' and p_user_id is not null and p_user_id <> actor) then
    raise exception 'Grade access forbidden' using errcode='42501';
  end if;
  return coalesce((
    select pg_catalog.jsonb_agg(mytraectory_grading.output(s) || case when s.kind='algorithm_blocks'
      then (mytraectory_grading.algorithm_output(s.user_id)->'grade') else '{}'::jsonb end
      order by s.submitted_at desc)
    from mytraectory_grading.submissions s
    where (actor_role='teacher' and (p_user_id is null or s.user_id=p_user_id) or s.user_id=actor)
      and (s.kind<>'lesson'
        or (s.course_id in ('game','ege') and exists (select from public.student_progress p
            where (p.user_id,p.course_id,p.lesson_id,p.answer)=(s.user_id,s.course_id,s.lesson_id,s.answer)))
        or (s.course_id not in ('game','ege') and exists (select from public.showcase_progress p
            where (p.user_id,p.course_id,p.lesson_id,p.answer)=(s.user_id,s.course_id,s.lesson_id,s.answer))))
  ), '[]'::jsonb);
end;
$$;

revoke all on function mytraectory_grading.algorithm_variant(uuid,text,text),
  mytraectory_grading.algorithm_tokens(integer,integer),
  mytraectory_grading.algorithm_condition(text,integer,integer,integer),
  mytraectory_grading.algorithm_score(integer,integer,boolean,boolean,text,jsonb),
  mytraectory_grading.algorithm_output(uuid) from public,anon,authenticated;
revoke all on function public.get_algorithm_block_exercise(text,text),
  public.submit_algorithm_block_exercise(text,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.get_algorithm_block_exercise(text,text),
  public.submit_algorithm_block_exercise(text,text,integer,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
