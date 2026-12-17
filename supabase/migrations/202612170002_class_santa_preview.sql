begin;
alter table mytraectory_santa.event add column preview_only boolean not null default true;
alter function public.class_santa(text,text) set schema mytraectory_santa;
revoke all on function mytraectory_santa.class_santa(text,text) from public,anon,authenticated;
create function public.class_santa(p_action text,p_wishlist text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare ev mytraectory_santa.event%rowtype;
begin
 select * into ev from mytraectory_santa.event where singleton;
 if not found then return pg_catalog.jsonb_build_object('available',false); end if;
 if ev.preview_only then
  if auth.uid() is distinct from ev.organizer or not exists(select 1 from public.profiles where id=ev.organizer and role='teacher' and must_change_password is not true) then return pg_catalog.jsonb_build_object('available',false); end if;
  return pg_catalog.jsonb_build_object('available',true,'organizer',true,'preview',true,'drawn',false,'wishlist',null,'readiness',null,'recipient',null);
 end if;
 return mytraectory_santa.class_santa(p_action,p_wishlist);
end;$$;
revoke all on function public.class_santa(text,text) from public,anon,authenticated;
grant execute on function public.class_santa(text,text) to authenticated;
commit;
