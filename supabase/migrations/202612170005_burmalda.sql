begin;
create schema mytraectory_burmalda;
revoke all on schema mytraectory_burmalda from public,anon,authenticated;
create table mytraectory_burmalda.task (
 id smallint primary key, category text not null, prompt text not null, options text[] not null, correct smallint not null, hint text not null, explanation text not null,
 check (cardinality(options)=4 and correct between 0 and 3)
);
insert into mytraectory_burmalda.task values
(1,'Логика','Обгоняешь бегуна на втором месте. Каким теперь стал ты?',ARRAY['Первым','Вторым','Третьим','Не определить'],1,'Ты занял место бегуна, которого обогнал.','Ты занял второе место. Бегун на первом остался впереди.'),
(2,'Логика','В темноте лежат синие и красные носки. Сколько взять, чтобы точно получить два одного цвета?',ARRAY['2','4','3','5'],2,'Представь самый неудачный вариант для первых двух носков.','Первые два могут быть разных цветов, но третий совпадёт с одним из них.'),
(3,'Логика','Коля финишировал раньше Саши, а Маша позже Саши. Кто был посередине?',ARRAY['Саша','Коля','Маша','Недостаточно данных'],0,'Составь цепочку из трёх имён.','Порядок такой: Коля, Саша, Маша.'),
(4,'Логика','В коробках «яблоки», «груши» и «смесь» все ярлыки перепутаны. Из какой коробки взять один фрукт, чтобы определить содержимое всех трёх?',ARRAY['Яблоки','Груши','Из любой','Смесь'],3,'В коробке с неправильной надписью «смесь» не может быть смеси.','Фрукт из коробки «смесь» выдаёт её содержимое. Две оставшиеся коробки определяются по неверным ярлыкам.'),
(5,'Двоичный код','Какое десятичное число записано как 10110₂?',ARRAY['18','26','22','20'],2,'Разряды справа налево: 1, 2, 4, 8, 16.','10110₂ = 16 + 4 + 2 = 22.'),
(6,'Двоичный код','Как десятичное число 13 записать в двоичной системе?',ARRAY['1101','1011','1110','1001'],0,'Разложи 13 на сумму степеней двойки.','13 = 8 + 4 + 1, значит 1101₂.'),
(7,'Двоичный код','Сколько разных узоров можно задать тремя лампочками, если каждая либо включена, либо выключена?',ARRAY['6','9','3','8'],3,'Каждая дополнительная лампочка удваивает число узоров.','Вариантов 2 × 2 × 2 = 8, включая вариант, где всё выключено.'),
(8,'Двоичный код','А = 00, Б = 01, В = 10, Г = 11. Какое слово спрятано в 100001?',ARRAY['АВБ','ВАБ','БАВ','ВБА'],1,'Раздели строку слева на группы по два бита.','10 · 00 · 01 = В · А · Б.'),
(9,'Шифры','Каждую латинскую букву при шифровании сдвинули на одну вперёд: A → B. Какое слово было до JDF?',ARRAY['HBD','ICD','ICE','JCE'],2,'Чтобы расшифровать, отступи на один шаг назад.','J → I, D → C, F → E. Получается ICE.'),
(10,'Шифры','В зеркальном алфавите A ↔ Z, B ↔ Y, C ↔ X и так далее. Что было зашифровано как XZG?',ARRAY['CAR','DOG','CAB','CAT'],3,'Буква и её отражение находятся на одинаковом расстоянии от разных концов алфавита.','X ↔ C, Z ↔ A, G ↔ T: CAT.'),
(11,'Шифры','По ключу А = 3, К = 7, О = 4, Т = 9. Как записать слово КОТ?',ARRAY['479','749','794','947'],1,'Подставляй числа по порядку букв в слове.','К = 7, О = 4, Т = 9: 749.'),
(12,'Шифры','Шифр оставляет нужные буквы на нечётных местах. Что спрятано в «СAНBЕCГD»?',ARRAY['СНЕГ','AНBЕ','СВЕТ','ABCD'],0,'Возьми 1-ю, 3-ю, 5-ю и 7-ю буквы.','На нечётных местах стоят С, Н, Е и Г.'),
(13,'Кругозор','Где звук обычного звонка не дойдёт до тебя напрямую?',ARRAY['Под водой','По металлической трубе','В вакууме','В воздухе'],2,'Для распространения звуку нужны частицы вещества.','В вакууме нет среды для звуковой волны. В воде, воздухе и металле звук распространяется.'),
(14,'Кругозор','Два одинаковых кубика льда положили на деревянную и металлическую тарелки одной температуры, выше 0 °C. Где лёд обычно растает быстрее?',ARRAY['На металлической','На деревянной','Всегда одновременно','Лёд растает только на дереве'],0,'Важна не только температура, но и скорость передачи тепла.','Металл лучше проводит тепло и обычно быстрее передаёт его льду.'),
(15,'Кругозор','Все снимки снежинок в одной подборке симметричны. Паша решил, что любой кристалл снега идеально симметричен. Что не так?',ARRAY['Симметрии у снежинок не бывает','Снимки могли специально отобрать','Вывод верен для всей природы','У снежинок вообще нет формы'],1,'Может ли подборка отличаться от того, что мы нашли бы случайно?','Красивые симметричные снежинки могли отобрать для подборки. Такие снимки не доказывают, что других не бывает.'),
(16,'Кругозор','На карте 1 см соответствует 5 км. Прямая между двумя точками на карте равна 3 см. Какое расстояние по прямой на местности?',ARRAY['8 км','5 км','3 км','15 км'],3,'Каждый из трёх сантиметров соответствует ещё пяти километрам.','3 × 5 = 15 км. Маршрут по дороге может быть длиннее.');
create table mytraectory_burmalda.spin (
 id bigint generated always as identity primary key, student uuid not null references public.profiles(id), spun_at timestamptz not null default clock_timestamp(),
 task_id smallint references mytraectory_burmalda.task(id), coupon boolean not null, solved boolean not null default false,
 used_at timestamptz, used_by uuid references public.profiles(id), check(coupon=(task_id is null)), check((used_at is null)=(used_by is null))
);
create index burmalda_recent on mytraectory_burmalda.spin(student,spun_at desc,id desc);
create unique index burmalda_one_coupon on mytraectory_burmalda.spin(student) where coupon;
alter table mytraectory_burmalda.task enable row level security;
alter table mytraectory_burmalda.spin enable row level security;
revoke all on all tables in schema mytraectory_burmalda from public,anon,authenticated;
create function public.burmalda_winter(p_action text,p_id bigint default null,p_choice int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); r text; t smallint; last_spin timestamptz; rec mytraectory_burmalda.spin%rowtype;
 active boolean:=clock_timestamp()<'2027-01-11T00:00:00+03:00'::timestamptz; won boolean:=false; roll int; bytes bytea;
 note text; answered boolean; recent jsonb; has_coupon boolean;
begin
 select role into r from public.profiles where id=actor and must_change_password is not true and
   (role='teacher' or (role='student' and class_number=8 and lower(class_letter)='b'));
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
      select id into t from mytraectory_burmalda.task where id not in (select task_id from mytraectory_burmalda.spin where student=actor and task_id is not null order by spun_at desc,id desc limit 8) order by gen_random_uuid() limit 1;
   end if;
   insert into mytraectory_burmalda.spin(student,task_id,coupon) values(actor,t,won) returning * into rec;
   last_spin:=rec.spun_at;has_coupon:=has_coupon or won;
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
   'items',recent,'answered',answered,'message',note);
end; $$;
revoke all on function public.burmalda_winter(text,bigint,int) from public,anon,authenticated;
grant execute on function public.burmalda_winter(text,bigint,int) to authenticated;
commit;
