begin;
with
 seq(n) as (select generate_series(1,48)),
 bits as (
 select n,n+20 a,n+86 b,n+168 c,ltrim(((n+168)::bit(12))::text,'0') digits,
  (array['FOX','ICE','SUN','MOON','STAR','TREE','GIFT','SNOW'])[n%8+1] word,n%25+1 shift,
  chr(65+n%24)||chr(66+(n/24))||'X'||'Z' codeword,
  replace(replace(replace((n/27)::text||((n/9)%3)::text||((n/3)%3)::text||(n%3)::text,'0','К'),'1','Л'),'2','М') letters
 from seq
 ), pool as (
 select f.* from bits s cross join lateral (values
 (1000+n,'Логика',format('В мешке жетоны %s цветов, каждого цвета много. Сколько жетонов минимум надо вытянуть вслепую, чтобы два точно совпали по цвету?',n+2),
 array[(n+3)::text,(n+2)::text,(n+1)::text,(n+4)::text],
 'Сначала представь вариант, где ни одна пара ещё не совпала.',
 format('В худшем случае первые %s будут разных цветов. Следующий обязательно повторит один цвет.',n+2)),
 (2000+n,'Логика',format('Три одинаковых принтера напечатали %s карточек за 4 минуты. Сколько карточек за те же 4 минуты напечатают пять таких принтеров?',3*(n+2)),
 array[(5*(n+2))::text,(4*(n+2))::text,(6*(n+2))::text,(n+2)::text],
 'Сначала посчитай, сколько карточек печатает один принтер.',
 format('Один принтер печатает %s карточек за 4 минуты. Пять принтеров напечатают %s.',n+2,5*(n+2))),
 (3000+n,'Логика',format('Есть %s участников. Один стол вмещает четырёх. Сколько столов нужно минимум, чтобы посадить всех?',4*n+3),
 array[(n+1)::text,n::text,(n+2)::text,(n+3)::text],
 'Если после деления остались люди, им нужен ещё один стол.',
 format('За %s столами разместятся %s участников. Троим нужен ещё один стол.',n,4*n)),
 (4000+n,'Двоичный код',format('Какое десятичное число зашифровано двоичным кодом %s₂?',ltrim((a::bit(12))::text,'0')),
 array[a::text,(a+2)::text,(a-1)::text,(a+4)::text],
 'Начинай справа: веса разрядов идут 1, 2, 4, 8, 16 и дальше удваиваются.',
 format('Сумма весов разрядов, где стоит единица, равна %s.',a)),
 (5000+n,'Двоичный код',format('Какая двоичная запись соответствует числу %s₁₀?',b),
 array[ltrim((b::bit(12))::text,'0'),ltrim(((b+1)::bit(12))::text,'0'),ltrim(((b-2)::bit(12))::text,'0'),ltrim(((b+4)::bit(12))::text,'0')],
 'Разложи число на сумму степеней двойки или проверь варианты по разрядам.',
 format('%s в двоичной системе записывается как %s.',b,ltrim((b::bit(12))::text,'0'))),
 (6000+n,'Двоичный код',format('Сколько единиц в двоичной записи %s₂?',digits),
 array[length(replace(digits,'0',''))::text,(length(replace(digits,'0',''))-1)::text,(length(replace(digits,'0',''))+1)::text,(length(replace(digits,'0',''))+2)::text],
 'Считай только единицы. Ведущие нули не влияют на ответ.',
 format('Если вычеркнуть нули, останутся %s единиц.',length(replace(digits,'0','')))),
 (7000+n,'Шифры',format('Шифр Цезаря сдвигает каждую латинскую букву на %s вперёд по кругу. Зашифровано %s. Какое слово было до шифрования?',shift,translate(word,'ABCDEFGHIJKLMNOPQRSTUVWXYZ',substr('ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ',shift+1,26))),
 array[word,'MAP','WIND','BALL'],
 'Для расшифровки двигайся по алфавиту назад, после A переходи к Z.',
 format('Повернув каждую букву назад на %s, получаем %s.',shift,word)),
 (8000+n,'Шифры',format('В шифре каждые две соседние буквы поменяли местами: ABCD стало BADC. Как выглядело %s до шифрования?',codeword),
 array[substr(codeword,2,1)||substr(codeword,1,1)||'ZX',codeword,reverse(codeword),'XZ'||substr(codeword,2,1)||substr(codeword,1,1)],
 'Разбей четыре буквы на две пары. Меняй места внутри каждой, а не между парами.',
 format('На входе было %s: меняются местами первая со второй и третья с четвёртой.',substr(codeword,2,1)||substr(codeword,1,1)||'ZX')),
 (9000+n,'Шифры',format('Ключ: К = 0, Л = 1, М = 2. Какой код соответствует записи %s, включая ведущие нули?',letters),
 array[(n/27)::text||((n/9)%3)::text||((n/3)%3)::text||(n%3)::text,
 (n/27)::text||((n/9)%3)::text||((n/3)%3)::text||((n+1)%3)::text,
 (n/27)::text||((n/9)%3)::text||((n/3)%3)::text||((n+2)%3)::text,
 (n/27)::text||((n/9)%3)::text||((n/3+1)%3)::text||(n%3)::text],
 'Переписывай код первой, второй, третьей и четвёртой буквы по порядку.',
 format('Заменяем каждую букву по ключу и получаем %s.',(n/27)::text||((n/9)%3)::text||((n/3)%3)::text||(n%3)::text)),
 (10000+n,'Кругозор',format('На карте два пункта разделяет %s см. Масштаб: 1 см соответствует 4 км. Каково расстояние по прямой?',n+1),
 array[(4*(n+1))||' км',(3*(n+1))||' км',(4*(n+1)-1)||' км',(5*(n+1))||' км'],
 'Сколько километров приходится на каждый сантиметр?',
 format('%s см × 4 км на сантиметр = %s км. Длина маршрута по дороге может быть больше.',n+1,4*(n+1))),
 (11000+n,'Кругозор',format('Три измерения: %s, %s и %s. Медиана — число посередине после сортировки. Какова медиана?',n+2,n+9,n-1),
 array[(n+2)::text,(n+9)::text,(n-1)::text,(n+5)::text],
 'Расставь числа от меньшего к большему.',
 format('Порядок такой: %s, %s, %s. Посередине %s.',n-1,n+2,n+9,n+2)),
 (12000+n,'Кругозор',format('Эхо вернулось через %s мс. Звук проходит 340 м за секунду, 1000 мс = 1 с. Как далеко стена?',(n+2)*100),
 array[((n+2)*17)||' м',((n+2)*34)||' м',((n+3)*17)||' м',((n+1)*17)||' м'],
 'За это время звук успел пройти до стены и обратно.',
 format('Полный путь звука %s м. До стены вдвое меньше: %s м.',(n+2)*34,(n+2)*17))
 ) as f(id,category,prompt,choices,hint,explanation)
 ), shuffled as (
 select pool.*, array(select choice from unnest(choices) with ordinality as x(choice,i) order by (i+pool.id)%4) opts from pool
 )
insert into mytraectory_burmalda.task(id,category,prompt,options,correct,hint,explanation)
select id,category,prompt,opts,array_position(opts,choices[1])-1,hint,explanation from shuffled;
create unique index burmalda_no_task_repeat on mytraectory_burmalda.spin(student,task_id) where task_id is not null;
create or replace function public.burmalda_winter(p_action text,p_id bigint default null,p_choice int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); r text; t smallint; last_spin timestamptz; rec mytraectory_burmalda.spin%rowtype;
 active boolean:=clock_timestamp()<'2027-01-11T00:00:00+03:00'::timestamptz; won boolean:=false; roll int; bytes bytea;
 note text; answered boolean; recent jsonb; has_coupon boolean; pool_done boolean:=false;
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
 if p_action='spin' and active and (last_spin is null or last_spin+interval '2 hours'<=clock_timestamp()) then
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
   else pool_done:=true; end if;
 elsif p_action='answer' then
   if p_choice is null or p_choice not between 0 and 3 then raise exception 'Выбери один вариант'; end if;
   select s.* into rec from mytraectory_burmalda.spin s where s.id=p_id and s.student=actor and not s.coupon;
   if not found then raise exception 'Задание недоступно' using errcode='42501'; end if;
   select rec.solved or correct=p_choice, case when rec.solved or correct=p_choice then explanation else hint end
      into answered,note from mytraectory_burmalda.task where id=rec.task_id;
   if answered then update mytraectory_burmalda.spin set solved=true where id=p_id; end if;
 elsif p_action not in ('state','spin') or p_action is null then raise exception 'Нет доступа' using errcode='42501';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'coupon',s.coupon,'used',s.used_at is not null,'solved',s.solved,
   'category',t.category,'prompt',t.prompt,'options',t.options,'explanation',case when s.solved then t.explanation else null end) order by s.spun_at desc,s.id desc),'[]'::jsonb)
 into recent from (select * from mytraectory_burmalda.spin where student=actor order by spun_at desc,id desc limit 8) s
 left join mytraectory_burmalda.task t on t.id=s.task_id;
 return jsonb_build_object('available',active or last_spin is not null,'teacher',false,'active',active,'hasCoupon',has_coupon,
   'couponUsed',exists(select 1 from mytraectory_burmalda.spin where student=actor and coupon and used_at is not null),
   'serverNow',clock_timestamp(),'nextAt',last_spin+interval '2 hours','justSpun',rec.id is not null and p_action='spin',
   'items',recent,'answered',answered,'message',note,'poolDone',pool_done);
end; $$;
revoke all on function public.burmalda_winter(text,bigint,int) from public,anon,authenticated;
grant execute on function public.burmalda_winter(text,bigint,int) to authenticated;
commit;
