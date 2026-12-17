begin;

-- Keep the existing cooldown, and require the latest puzzle to be solved.
create or replace function public.burmalda_winter(p_action text,p_id bigint default null,p_choice int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); r text; t smallint; last_spin timestamptz; rec mytraectory_burmalda.spin%rowtype;
 active boolean:=clock_timestamp()<'2027-01-11T00:00:00+03:00'::timestamptz; won boolean:=false; roll int; bytes bytea;
 pending_id bigint; note text; answered boolean; recent jsonb; has_coupon boolean; pool_done boolean:=false;
begin
 select role into r from public.profiles where id=actor and must_change_password is not true and
   role in ('teacher','student');
 if not found then return '{"available":false}'::jsonb; end if;
 if r='teacher' then
   if p_action='redeem' then
     update mytraectory_burmalda.spin set used_at=clock_timestamp(),used_by=actor where id=p_id and coupon and used_at is null;
   elsif p_action is distinct from 'state' then raise exception 'Нет доступа' using errcode='42501'; end if;
   return jsonb_build_object('available',true,'teacher',true,'active',active,
     'spin_count',(select count(*) from mytraectory_burmalda.spin),
     'coupons',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',p.full_name,'issued',s.spun_at,'used',s.used_at is not null) order by s.spun_at desc)
       from mytraectory_burmalda.spin s join public.profiles p on p.id=s.student where s.coupon),'[]'::jsonb));
 end if;
 if p_action in ('spin','answer') then perform pg_advisory_xact_lock(hashtextextended('burmalda:'||actor::text,0)); end if;
 select max(spun_at),coalesce(bool_or(coupon),false) into last_spin,has_coupon from mytraectory_burmalda.spin where student=actor;
 select case when s.task_id is not null and s.solved is not true then s.id end
   into pending_id from mytraectory_burmalda.spin s
   where s.student=actor order by s.spun_at desc,s.id desc limit 1;
 if p_action='spin' and active and pending_id is null and (last_spin is null or last_spin+interval '2 hours'<=clock_timestamp()) then
   if not has_coupon then
    loop
      bytes:=uuid_send(gen_random_uuid()); roll:=get_byte(bytes,0)*256+get_byte(bytes,1); exit when roll<65400;
    end loop;
    won:=roll%200=0;
   end if;
   if not won then
      select q.id into t from mytraectory_burmalda.task q where not exists(
        select 1 from mytraectory_burmalda.spin s where s.student=actor and s.task_id=q.id
      ) order by (q.category is not distinct from (
        select q2.category from mytraectory_burmalda.spin s2 join mytraectory_burmalda.task q2 on q2.id=s2.task_id where s2.student=actor order by s2.id desc limit 1
      )),gen_random_uuid() limit 1;
   end if;
   if won or t is not null then
     insert into mytraectory_burmalda.spin(student,task_id,coupon) values(actor,t,won) returning * into rec;
     last_spin:=rec.spun_at;has_coupon:=has_coupon or won;
     if not won then pending_id:=rec.id; end if;
   else pool_done:=true; end if;
 elsif p_action='answer' then
   if p_choice is null or p_choice not between 0 and 3 then raise exception 'Выбери один вариант'; end if;
   select s.* into rec from mytraectory_burmalda.spin s where s.id=p_id and s.student=actor and not s.coupon;
   if not found then raise exception 'Задание недоступно' using errcode='42501'; end if;
   select rec.solved or correct=p_choice, case when rec.solved or correct=p_choice then explanation else hint end
      into answered,note from mytraectory_burmalda.task where id=rec.task_id;
   if answered then
     update mytraectory_burmalda.spin set solved=true where id=p_id;
     if pending_id=p_id then pending_id:=null; end if;
   end if;
 elsif p_action not in ('state','spin') or p_action is null then raise exception 'Нет доступа' using errcode='42501';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'coupon',s.coupon,'used',s.used_at is not null,'solved',s.solved,
   'category',t.category,'prompt',t.prompt,'options',t.options,'explanation',case when s.solved then t.explanation else null end) order by s.spun_at desc,s.id desc),'[]'::jsonb)
 into recent from (select * from mytraectory_burmalda.spin where student=actor order by spun_at desc,id desc limit 8) s
 left join mytraectory_burmalda.task t on t.id=s.task_id;
 return jsonb_build_object('available',active or last_spin is not null,'teacher',false,'active',active,'hasCoupon',has_coupon,
   'couponUsed',exists(select 1 from mytraectory_burmalda.spin where student=actor and coupon and used_at is not null),
   'serverNow',clock_timestamp(),'nextAt',last_spin+interval '2 hours','justSpun',rec.id is not null and p_action='spin',
   'pendingTaskId',pending_id,'items',recent,'answered',answered,'message',note,'poolDone',pool_done);
end; $$;
revoke all on function public.burmalda_winter(text,bigint,int) from public,anon,authenticated;
grant execute on function public.burmalda_winter(text,bigint,int) to authenticated;
commit;
