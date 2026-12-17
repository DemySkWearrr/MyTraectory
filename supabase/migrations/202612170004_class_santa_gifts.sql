begin;
alter table mytraectory_santa.member drop constraint member_wishlist_check,
 add constraint member_wishlist_check check(pg_catalog.char_length(wishlist) between 1 and 12000);
create or replace function public.class_santa(p_action text,p_wishlist text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 ev mytraectory_santa.event%rowtype;
 actor uuid:=auth.uid(); parsed jsonb; gift jsonb; items jsonb:='[]'::jsonb;
 title text; link text; payload text;
begin
 if p_action='save_gifts' then
  select * into ev from mytraectory_santa.event where singleton for update;
 else
  select * into ev from mytraectory_santa.event where singleton;
 end if;
 if not found then return '{"available":false}'::jsonb; end if;
 if ev.preview_only and (actor is distinct from ev.organizer or not exists(
  select 1 from public.profiles where id=ev.organizer and role='teacher' and must_change_password is not true
 )) then return '{"available":false}'::jsonb; end if;
 if p_action='save_gifts' then
  if not exists(select 1 from mytraectory_santa.member m join public.profiles p on p.id=m.profile_id
    where m.profile_id=actor and p.must_change_password is not true and
      ((p.role='teacher' and actor=ev.organizer) or (p.role='student' and p.class_number=8 and pg_catalog.lower(p.class_letter)='b'))
  ) then return '{"available":false}'::jsonb; end if;
  if p_wishlist is null or pg_catalog.char_length(p_wishlist)>12000 then raise exception 'Список подарков слишком длинный'; end if;
  begin parsed:=p_wishlist::jsonb; exception when invalid_text_representation then raise exception 'Не удалось прочитать список подарков'; end;
  if parsed->>'v' is distinct from '1' or pg_catalog.jsonb_typeof(parsed->'gifts') is distinct from 'array' then
   raise exception 'Не удалось прочитать список подарков'; end if;
  if pg_catalog.jsonb_array_length(parsed->'gifts') not between 1 and 8 then raise exception 'Добавь от 1 до 8 подарков'; end if;
  for gift in select value from pg_catalog.jsonb_array_elements(parsed->'gifts') loop
   title:=pg_catalog.btrim(gift->>'name'); link:=pg_catalog.btrim(coalesce(gift->>'url',''));
   if pg_catalog.jsonb_typeof(gift->'name') is distinct from 'string' or pg_catalog.char_length(title) not between 1 and 120 then
    raise exception 'Укажи название каждого подарка'; end if;
   if (gift ? 'url' and pg_catalog.jsonb_typeof(gift->'url') is distinct from 'string') or
    (link<>'' and (pg_catalog.char_length(link)>1200 or link !~* '^https?://[^[:space:]/?#]+[^[:space:]]*$')) then
    raise exception 'Вставь ссылку, которая начинается с https:// или http://'; end if;
   items:=items||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('name',title,'url',link));
  end loop;
  payload:=pg_catalog.jsonb_build_object('v',1,'gifts',items)::text;
  if pg_catalog.char_length(payload)>12000 then raise exception 'Список подарков слишком длинный'; end if;
  update mytraectory_santa.member set wishlist=payload where profile_id=actor;
 end if;
 if ev.preview_only then
  return mytraectory_santa.class_santa(case when p_action='save' then 'save' else 'state' end,p_wishlist)
   || '{"preview":true,"readiness":null,"recipient":null,"balls":null,"drawn":false}'::jsonb;
 end if;
 return mytraectory_santa.class_santa(case when p_action='save_gifts' then 'state' else p_action end,p_wishlist);
end;$$;
revoke all on function public.class_santa(text,text) from public,anon,authenticated;
grant execute on function public.class_santa(text,text) to authenticated;
commit;
