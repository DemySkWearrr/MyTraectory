begin;
create table mytraectory_grading.grade10_control (
  singleton boolean primary key default true check(singleton),
  state text not null default 'locked' check(state in ('locked','open','closed'))
);
insert into mytraectory_grading.grade10_control default values;
create table mytraectory_grading.grade10_attempt (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  serial bigint generated always as identity unique,
  level text not null check(level in ('basic','advanced')),
  seed uuid not null default pg_catalog.gen_random_uuid(),
  answers jsonb not null default '{}'::jsonb,
  submitted_at timestamptz
);
alter table mytraectory_grading.grade10_control enable row level security;
alter table mytraectory_grading.grade10_attempt enable row level security;
revoke all on mytraectory_grading.grade10_control,mytraectory_grading.grade10_attempt from public,anon,authenticated;

create function mytraectory_grading.grade10_tasks(lvl text, seed uuid, version bigint)
returns jsonb language plpgsql immutable set search_path='' as $$
declare h bytea:=pg_catalog.decode(pg_catalog.md5(seed::text),'hex');
 a int:=10+pg_catalog.get_byte(h,0)%30; b int:=3+pg_catalog.get_byte(h,1)%7;
 start_at int:=2+pg_catalog.get_byte(h,2)%10; step int:=2+pg_catalog.get_byte(h,3)%5;
 n int:=4+pg_catalog.get_byte(h,4)%4; stop_at int:=start_at+step*n;
 context text:=(array['баллы','длина','температура','скорость'])[1+pg_catalog.get_byte(h,5)%4];
begin
 if lvl='basic' then return pg_catalog.jsonb_build_array(
   pg_catalog.jsonb_build_object('title','Алгоритм и порядок действий · 4 балла','body',pg_catalog.format('Введено число %s. Алгоритм сначала прибавляет %s, затем удваивает результат и выводит его. Запиши вход, промежуточное и итоговое значение. Объясни, как изменится результат, если поменять два действия местами.',a,b)),
   pg_catalog.jsonb_build_object('title','Блок-схема · 4 балла','body',pg_catalog.format('Устройство принимает число (%s). При числе не меньше %s оно выводит «норма», иначе «проверка». Опиши блок-схему текстом: фигуры, содержимое и стрелки «да/нет». Проверь число ровно %s.',context,a,a)),
   pg_catalog.jsonb_build_object('title','Условие в Python · 4 балла','body',pg_catalog.format('Напиши программу: она читает целое x, увеличивает его на %s и выводит «ДА», если новое значение строго больше %s; иначе выводит «НЕТ». Приведи два входа и ожидаемые ответы: на границе и сразу после неё.',b,a)));
 end if;
 return pg_catalog.jsonb_build_array(
   pg_catalog.jsonb_build_object('title','Декомпозиция и трассировка · 3 балла','body',pg_catalog.format(E'Назови три управляющие конструкции в алгоритме. Запиши x, total после первых трёх проходов и объясни назначение total.\n\nx = %s\ntotal = 0\nwhile x < %s:\n    if x %% 2 == 0:\n        total += x\n    x += %s\nprint(total)',start_at,stop_at,step)),
   pg_catalog.jsonb_build_object('title','Составное условие и while · 3 балла','body',pg_catalog.format(E'Цикл должен увеличивать x до достижения %s, но прекратить работу сразу, если сделано %s шагов. Даны x=%s и k=0. Предложи условие цикла и обе команды тела. Объясни, почему цикл закончится. Какой будет x при выходе, если на каждом шаге он увеличивается на %s?',stop_at,n-1,start_at,step)),
   pg_catalog.jsonb_build_object('title','range и накопление · 3 балла','body',pg_catalog.format(E'Вычисли значения count и total. Перечисли числа, по которым реально прошёл range.\n\ncount = 0\ntotal = 0\nfor x in range(%s, %s, %s):\n    if x > %s:\n        count += 1\n        total += x\nprint(count, total)',start_at,stop_at,step,start_at+step)),
   pg_catalog.jsonb_build_object('title','Неизвестное число повторений и максимум · 3 балла','body',pg_catalog.format('Напиши программу: по одному вводятся целые числа от 1 до 9999, ввод заканчивается нулём. Среди чисел, последняя цифра которых не меньше %s, выведи максимум; если таких нет, выведи «нет». Ноль не обрабатывай. Приведи два коротких теста: вариант с максимумом и вариант без подходящих чисел.',b)));
end;
$$;
revoke all on function mytraectory_grading.grade10_tasks(text,uuid,bigint) from public,anon,authenticated;

create function public.grade10_assessment(p_action text default 'status', p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); p record; st text; a mytraectory_grading.grade10_attempt;
begin
 select role, class_number, study_level, must_change_password into p from public.profiles where id=actor;
 if not found or p.must_change_password is true then raise exception 'Нет доступа' using errcode='42501'; end if;
 if p.role='teacher' then
   if p_action in ('open','closed','locked') then
      update mytraectory_grading.grade10_control set state=p_action where singleton;
   end if;
   select state into strict st from mytraectory_grading.grade10_control where singleton;
   if p_action in ('preview-basic','preview-advanced') then
      return pg_catalog.jsonb_build_object('state',st,'tasks',mytraectory_grading.grade10_tasks(pg_catalog.replace(p_action,'preview-',''),pg_catalog.gen_random_uuid(),0));
   end if;
   if p_action='results' then
      return pg_catalog.jsonb_build_object('state',st,'results',coalesce((
        select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('name',student.full_name,'serial',t.serial,'level',t.level,'submitted_at',t.submitted_at,'answers',t.answers,'tasks',mytraectory_grading.grade10_tasks(t.level,t.seed,t.serial)) order by student.full_name,t.serial)
        from mytraectory_grading.grade10_attempt t join public.profiles student on student.id=t.student_id
        where t.submitted_at is not null
      ),'[]'::jsonb));
   end if;
   return pg_catalog.jsonb_build_object('state',st);
 end if;
 if p.role is distinct from 'student' or p.class_number is distinct from 10 or p.study_level is null or p.study_level not in ('basic','advanced') then
   raise exception 'Работа только для 10 класса с назначенным уровнем' using errcode='42501';
 end if;
 if p_action not in ('status','start','save','submit') or p_action is null then raise exception 'Неизвестное действие'; end if;
 select state into strict st from mytraectory_grading.grade10_control where singleton for share;
 if st<>'open' or p_action='status' then return pg_catalog.jsonb_build_object('state',st,'submitted',exists(select 1 from mytraectory_grading.grade10_attempt t where t.student_id=actor and t.submitted_at is not null)); end if;
 if p_action='start' then
    insert into mytraectory_grading.grade10_attempt(student_id,level) values(actor,p.study_level) on conflict(student_id) do nothing;
 end if;
 select * into a from mytraectory_grading.grade10_attempt t where t.student_id=actor for update;
 if not found then raise exception 'Сначала открой работу'; end if;
 if a.submitted_at is not null then return pg_catalog.jsonb_build_object('state',st,'submitted',true); end if;
 if p_action in ('save','submit') then
    if p_answers is null or pg_catalog.jsonb_typeof(p_answers)<>'object' or pg_catalog.octet_length(p_answers::text)>48000
       or exists(select 1 from pg_catalog.jsonb_each(p_answers) j where j.key not in ('0','1','2') and (j.key<>'3' or a.level<>'advanced')
          or pg_catalog.jsonb_typeof(j.value)<>'string' or pg_catalog.length(j.value#>>'{}')>8000)
    then raise exception 'Некорректный формат ответа'; end if;
    if p_action='submit' and not exists(select 1 from pg_catalog.jsonb_each_text(p_answers) j where j.value ~ '[^[:space:]]') then
       raise exception 'Оставь хотя бы один непустой ответ перед сдачей';
    end if;
    update mytraectory_grading.grade10_attempt set answers=p_answers,
      submitted_at=case when p_action='submit' then pg_catalog.clock_timestamp() end
      where student_id=actor returning * into a;
 end if;
 if a.submitted_at is not null then return pg_catalog.jsonb_build_object('state',st,'submitted',true); end if;
 return pg_catalog.jsonb_build_object('state',st,'serial',a.serial,'level',a.level,'answers',a.answers,'tasks',mytraectory_grading.grade10_tasks(a.level,a.seed,a.serial));
end;
$$;
revoke all on function public.grade10_assessment(text,jsonb) from public,anon,authenticated;
grant execute on function public.grade10_assessment(text,jsonb) to authenticated;
commit;
