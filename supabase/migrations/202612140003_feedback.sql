begin;
create table mytraectory_grading.feedback (
 id bigint generated always as identity primary key,
 student_id uuid not null references public.profiles(id) on delete cascade,
 category text not null check(category in ('question','suggestion')),
 body text not null check(pg_catalog.length(body) between 3 and 1200),
 created_at timestamptz not null default pg_catalog.clock_timestamp(),
 read_at timestamptz
);
create index feedback_student_recent on mytraectory_grading.feedback(student_id,created_at desc);
alter table mytraectory_grading.feedback enable row level security;
revoke all on table mytraectory_grading.feedback from public, anon, authenticated;
create function public.platform_feedback(
 p_action text, p_kind text default null, p_body text default null, p_id bigint default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); r text; msg text;
begin
 select role into r from public.profiles where id=actor and must_change_password is not true;
 if not found then raise exception 'Нет доступа' using errcode='42501'; end if;
 if r='student' and p_action='send' then
   msg:=pg_catalog.regexp_replace(coalesce(p_body,''),'^[[:space:]]+|[[:space:]]+$','','g');
   if p_kind is null or p_kind not in ('question','suggestion') or pg_catalog.length(msg) not between 3 and 1200 then
      raise exception 'Сообщение должно содержать от 3 до 1200 символов' using errcode='22023';
   end if;
   perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('platform-feedback:'||actor::text,0));
   if (select count(*) from mytraectory_grading.feedback where student_id=actor and created_at>pg_catalog.clock_timestamp()-interval '1 minute')>=3 then
      raise exception 'За минуту можно отправить не больше трёх сообщений' using errcode='P0001';
   end if;
   insert into mytraectory_grading.feedback(student_id,category,body) values(actor,p_kind,msg);
   return '{"sent":true}'::jsonb;
 end if;
 if r='teacher' and p_action='list' then
   return pg_catalog.jsonb_build_object('items',coalesce((
     select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(f) order by f.id desc)
     from (select m.id,m.category,m.body,m.created_at,m.read_at,s.full_name,s.class_number,s.class_letter
       from mytraectory_grading.feedback m join public.profiles s on s.id=m.student_id
       where p_id is null or m.id<p_id order by m.id desc limit 31) f
   ),'[]'::jsonb));
 end if;
 if r='teacher' and p_action='read' then
   update mytraectory_grading.feedback set read_at=coalesce(read_at,pg_catalog.clock_timestamp()) where id=p_id;
   return pg_catalog.jsonb_build_object('changed',found);
 end if;
 raise exception 'Нет доступа' using errcode='42501';
end;
$$;
revoke all on function public.platform_feedback(text,text,text,bigint) from public,anon,authenticated;
grant execute on function public.platform_feedback(text,text,text,bigint) to authenticated;
commit;
