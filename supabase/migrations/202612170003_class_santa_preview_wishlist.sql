begin;
create or replace function public.class_santa(p_action text,p_wishlist text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare ev mytraectory_santa.event%rowtype;
begin
 select * into ev from mytraectory_santa.event where singleton;
 if not found then return pg_catalog.jsonb_build_object('available',false); end if;
 if ev.preview_only then
  if auth.uid() is distinct from ev.organizer or not exists(select 1 from public.profiles where id=ev.organizer and role='teacher' and must_change_password is not true) then return pg_catalog.jsonb_build_object('available',false); end if;
  return mytraectory_santa.class_santa(case when p_action='save' then 'save' else 'state' end,p_wishlist) || '{"preview":true,"readiness":null,"recipient":null,"balls":null,"drawn":false}'::jsonb;
 end if;
 return mytraectory_santa.class_santa(p_action,p_wishlist);
end;$$;
revoke all on function public.class_santa(text,text) from public,anon,authenticated;
grant execute on function public.class_santa(text,text) to authenticated;
commit;
