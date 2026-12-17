begin;
create schema mytraectory_santa;
revoke all on schema mytraectory_santa from public,anon,authenticated;
create table mytraectory_santa.event (
  singleton boolean primary key default true check(singleton),
  organizer uuid not null references public.profiles(id),
  drawn_at timestamptz
);
create table mytraectory_santa.member (
  profile_id uuid primary key references public.profiles(id),
  ball_name text not null check(pg_catalog.char_length(ball_name) between 1 and 30),
  wishlist text check(pg_catalog.char_length(wishlist) between 1 and 700),
  recipient uuid unique references mytraectory_santa.member(profile_id),
  check(recipient <> profile_id)
);
alter table mytraectory_santa.event enable row level security;
alter table mytraectory_santa.member enable row level security;
revoke all on all tables in schema mytraectory_santa from public,anon,authenticated;

create function public.class_santa(p_action text, p_wishlist text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  actor_role text;
  ev mytraectory_santa.event%rowtype;
  me mytraectory_santa.member%rowtype;
  is_organizer boolean;
  message text;
  names uuid[];
  i int;
  n int;
  recipient_data jsonb;
begin
  select role into actor_role from public.profiles
    where id=actor and must_change_password is not true
    and (role='teacher' or (role='student' and class_number=8 and pg_catalog.lower(class_letter)='b'));
  if not found then return pg_catalog.jsonb_build_object('available',false); end if;
  if p_action in ('save','draw') then
    select * into ev from mytraectory_santa.event where singleton for update;
  else
    select * into ev from mytraectory_santa.event where singleton;
  end if;
  if not found then return pg_catalog.jsonb_build_object('available',false); end if;
  select * into me from mytraectory_santa.member where profile_id=actor;
  if not found then return pg_catalog.jsonb_build_object('available',false); end if;
  is_organizer := ev.organizer=actor and actor_role='teacher';
  if p_action='save' then
    if ev.drawn_at is not null then raise exception 'Список уже закрыт'; end if;
    message := pg_catalog.regexp_replace(coalesce(p_wishlist,''),'^[[:space:]]+|[[:space:]]+$','','g');
    if pg_catalog.char_length(message) not between 1 and 700 then
      raise exception 'Введи от 1 до 700 символов';
    end if;
    update mytraectory_santa.member set wishlist=message where profile_id=actor;
    me.wishlist := message;
  elsif p_action='draw' then
    if not is_organizer then raise exception 'Нет доступа' using errcode='42501'; end if;
    if ev.drawn_at is null then
      if exists(select 1 from mytraectory_santa.member where wishlist is null) then
        raise exception 'Ещё не все заполнили пожелания';
      end if;
      select pg_catalog.array_agg(profile_id order by pg_catalog.gen_random_uuid())
        into names from mytraectory_santa.member;
      n := pg_catalog.cardinality(names);
      if n is distinct from 9 then raise exception 'Неверный состав участников'; end if;
      for i in 1..n loop
        update mytraectory_santa.member set recipient=names[(i % n)+1]
          where profile_id=names[i];
      end loop;
      update mytraectory_santa.event set drawn_at=pg_catalog.clock_timestamp()
        where singleton returning drawn_at into ev.drawn_at;
    end if;
  elsif p_action='reveal' then
    if ev.drawn_at is not null then
      select pg_catalog.jsonb_build_object('name',case when p.role='teacher' then m.ball_name else p.full_name end,'wishlist',m.wishlist)
        into recipient_data
        from mytraectory_santa.member m join public.profiles p on p.id=m.profile_id
        where m.profile_id=me.recipient;
    end if;
  elsif p_action is distinct from 'state' then
    raise exception 'Неизвестное действие' using errcode='22023';
  end if;
  return pg_catalog.jsonb_build_object('available',true,'organizer',is_organizer,
     'drawn',ev.drawn_at is not null,'wishlist',me.wishlist,'recipient',recipient_data,
    'balls',case when recipient_data is not null then (
      select pg_catalog.jsonb_agg(m.ball_name order by pg_catalog.gen_random_uuid()) from mytraectory_santa.member m
    ) else null end,
    'readiness',case when is_organizer then (
      select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('name',p.full_name,'ready',m.wishlist is not null) order by p.full_name)
      from mytraectory_santa.member m join public.profiles p on p.id=m.profile_id
    ) else null end);
end; $$;
revoke all on function public.class_santa(text,text) from public,anon,authenticated;
grant execute on function public.class_santa(text,text) to authenticated;
commit;
