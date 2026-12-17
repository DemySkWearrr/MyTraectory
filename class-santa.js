/* Seasonal Secret Santa activity, accessible only via its authenticated RPC. */
(() => {
  'use strict';
  let identity = '', ticket = 0, opened = false;
  const node = (tag, value, cls) => {
    const e = document.createElement(tag);
    if (value != null) e.textContent = value;
    if (cls) e.className = cls;
    return e;
  };
  const button = (label, handler, cls = 'secondary') => {
    const e = node('button', label, cls); e.type = 'button'; e.addEventListener('click', handler); return e;
  };
  const dialog = node('dialog', null, 'santa-dialog');
  dialog.setAttribute('aria-labelledby', 'santa-title');
  document.body.append(dialog);
  const student = button('🎁 Тайный Санта', open), teacher = button('🎁 Тайный Санта', open);
  for (const [b, anchor] of [[student, 'studentMyCoursesButton'], [teacher, 'teacherGrade10Tab']]) {
    b.classList.add('hidden','santa-tab'); document.getElementById(anchor)?.after(b);
  }
  const css = node('style', `
    .santa-tab.secondary{position:relative;padding-top:16px;border-color:#c48548;background:linear-gradient(135deg,#612433,#421c27);color:#fff3de}
    .santa-tab::before,.santa-dialog::before{content:"";display:block;height:7px;background:radial-gradient(circle at 4px 3px,#ffd279 2px,transparent 3px) 0 0/32px 7px,radial-gradient(circle at 4px 3px,#f7919c 2px,transparent 3px) 16px 0/32px 7px;border-top:1px solid #b88758;border-radius:50%}
    .santa-tab::before{position:absolute;inset:4px 8px auto;pointer-events:none}.santa-dialog::before{margin-bottom:12px}
    .santa-drum{position:relative;width:min(100%,330px);height:238px;margin:18px auto 10px;border:2px solid #e4ad61;border-radius:50%;overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#79424a 0%,#411d31 75%);box-shadow:inset 0 0 25px #311627,0 0 10px #f2b46355}
    .santa-wheel{position:absolute;inset:0;animation:santa-spin 2.25s cubic-bezier(.16,.66,.31,1) both}
    .santa-ball-wrap{position:absolute;inset:0;transform:rotate(var(--angle));display:flex;justify-content:center;padding-top:15px}
    .santa-ball{display:grid;place-items:center;padding:4px;width:58px;height:58px;border-radius:50%;font-weight:800;letter-spacing:-.04em;color:#432035;font-size:clamp(9px,2.6vw,11px);background:radial-gradient(circle at 29% 25%,#fff6da,var(--tint,#ffbfa9) 65%,#c77281);box-shadow:0 3px 8px #1a101c77;transform:rotate(calc(-1 * var(--angle)))}
    @keyframes santa-spin{to{transform:rotate(790deg)}}
    .santa-dialog{color:var(--text);background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:clamp(14px,4vw,26px);width:min(94vw,560px);max-height:85dvh;overflow:auto}
    .santa-dialog::backdrop{background:#101323ce}.santa-dialog textarea{min-height:95px}
    .santa-dialog h2{margin:0;color:var(--text)}.santa-dialog .santa-wish{white-space:pre-wrap;overflow-wrap:anywhere}
    .santa-result{padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--panel2)}
    .santa-reveal{animation:santa-pop .42s ease-out}@keyframes santa-pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @media(prefers-reduced-motion:reduce){.santa-reveal,.santa-wheel{animation:none}}`);
  document.head.append(css);
  const session = () => typeof activeProfile !== 'undefined' && typeof previewMode !== 'undefined' && !previewMode &&
    !document.getElementById('app')?.classList.contains('hidden') && activeProfile && !activeProfile.must_change_password
    ? activeProfile : null;
  async function request(action, wishlist = null) {
    const { data, error } = await supabaseClient.rpc('class_santa', {p_action: action, p_wishlist: wishlist});
    if (error) throw error;
    return data;
  }
  function sync() {
    const profile = session();
    const role = profile?.role;
    const key = profile && (role === 'teacher' || (role === 'student' && profile.class_number === 8 && profile.class_letter === 'b')) ? profile.id : '';
    if (key === identity) return;
    identity = key; ticket++;
    student.classList.add('hidden'); teacher.classList.add('hidden');
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    if (!key) return;
    request('state').then(result => {
      if (identity === key && session()?.id === key && result?.available) {
        (role === 'teacher' ? teacher : student).classList.remove('hidden');
      }
    }).catch(() => {});
  }
  for (const id of ['app', 'teacherPanel', 'studentCourseNavigation']) {
    const el = document.getElementById(id);
    if (el) new MutationObserver(sync).observe(el, {attributes:true,attributeFilter:['class']});
  }
  sync();
  dialog.addEventListener('close', () => { opened = false; ticket++; dialog.replaceChildren(); });
  async function open() {
    if (!identity || session()?.id !== identity || dialog.open) return;
    opened = true; const mark = ++ticket;
    dialog.showModal(); header();
    const status = dialog.appendChild(node('p', 'Загружаем…'));
    try {
      const data = await request('state');
      if (opened && mark === ticket && data?.available) render(data, mark);
      else if (opened && mark === ticket) status.textContent = 'Не удалось открыть Тайного Санту.';
    } catch { if (opened && mark === ticket) status.textContent = 'Не удалось загрузить. Закрой вкладку и попробуй ещё раз.'; }
  }
  function header() {
    const heading = node('h2', '🎁 Тайный Санта · 8Б'); heading.id = 'santa-title';
    const row = node('div', null, 'row between');
    row.append(heading, button('Закрыть', () => dialog.close()));
    dialog.replaceChildren(row);
  }
  function animateDraw(data, mark) {
    header();
    const drum=node('div',null,'santa-drum'), wheel=node('div',null,'santa-wheel');
    drum.setAttribute('aria-hidden','true');
    const colors=['#fca5ab','#fcd078','#9eddc1','#ffad94','#a9cef0'];
    for (const [i,name] of data.balls.entries()) {
      const wrap=node('div',null,'santa-ball-wrap'),ball=node('span',name,'santa-ball');
      wrap.style.setProperty('--angle', `${(i/data.balls.length)*360}deg`);
      ball.style.setProperty('--tint',colors[i%colors.length]);
      wrap.append(ball);wheel.append(wrap);
    }
    drum.append(wheel);dialog.append(drum);
    const status=node('p','Лототрон крутится…','small');status.setAttribute('role','status');dialog.append(status);
    let done=false;
    const finish=()=>{if(!done && opened && ticket===mark){done=true;render(data,mark);}};
    wheel.addEventListener('animationend',finish,{once:true});window.setTimeout(finish,2400);
  }
  function render(data, mark) {
    header();
    if (data.preview && data.organizer) {
      dialog.append(node('p','Предпросмотр для учителя. Учеников сюда пока не пускаем. Имена и пожелания в демо вымышленные.'));
      if (!data.recipient) {
        dialog.append(button('Прокрутить демо-лототрон', () => {
          const balls=['Лада','Тимофей','Нина','Мила','Нестор','Марк','Алиса','Лев','Вера'];
          const name=balls[Math.floor(Math.random()*balls.length)];
          const shown={...data,balls,recipient:{name,wishlist:'Например, блокнот, ёлочная игрушка или набор наклеек.'}};
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) render(shown,mark);
          else animateDraw(shown,mark);
        },''));
      } else {
        const box=node('div',null,'santa-result santa-reveal');
        box.append(node('p','Демо: ты даришь подарок'),node('h3',data.recipient.name),node('p',data.recipient.wishlist,'santa-wish'));
        dialog.append(box,button('Прокрутить снова',()=>render({...data,recipient:null},mark)));
      }
      return;
    }
    dialog.append(node('p','Бюджет подарка: до 1 000 ₽. Пожелания увидит только твой Тайный Санта.'));
    const status = node('p', '', 'small'); status.setAttribute('role','status');
    const run = async (control, action, wishlist) => {
      control.disabled = true;
      try {
        const value = await request(action, wishlist);
        if (!opened || mark !== ticket) return;
        if (action === 'reveal' && value?.recipient && value.balls?.length &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          animateDraw(value, mark); return;
        }
        render(value, mark);
        if (action === 'save') dialog.querySelector('[role=status]').textContent = 'Пожелания сохранены.';
      } catch (e) {
        if (!opened || mark !== ticket) return;
        status.textContent = ['Ещё не все заполнили пожелания','Список уже закрыт','Введи от 1 до 700 символов'].includes(e?.message)
          ? e.message : 'Не удалось сохранить изменение. Попробуй ещё раз.';
        control.disabled = false;
      }
    };
    if (!data.drawn) {
      const form = node('form'), label = node('label','Мой список пожеланий'), field = node('textarea');
      field.id='santa-wishlist';label.htmlFor=field.id;field.maxLength=700;field.required=true;field.value=data.wishlist??'';
      field.placeholder='Что тебе нравится? Напиши пару идей и не добавляй личные контакты.';
      const submit=node('button','Сохранить пожелания');submit.type='submit';
      form.append(label,field,submit);dialog.append(form);
      form.addEventListener('submit', e => {e.preventDefault(); const wish=field.value.trim(); if (wish) run(submit,'save',wish); else status.textContent='Напиши хотя бы одно пожелание.';});
      dialog.append(node('p','Жеребьёвка ещё не проведена. До неё пожелания можно менять.','small'));
    } else if (data.recipient) {
      const box=node('div',null,'santa-result santa-reveal');
      box.append(node('p','Ты даришь подарок:'),node('h3',data.recipient.name),node('p',data.recipient.wishlist,'santa-wish')); dialog.append(box);
    } else {
      dialog.append(button('Крутить лототрон',e=>run(e.currentTarget,'reveal'), ''));
    }
    if (data.organizer && Array.isArray(data.readiness)) {
      const total=data.readiness.length, ready=data.readiness.filter(row=>row.ready).length;
      const list=node('details'), summary=node('summary',`Заполнили пожелания: ${ready} из ${total}`), ul=node('ul');
      for (const row of data.readiness) ul.append(node('li',`${row.name}: ${row.ready ? 'готово' : 'пока нет'}`));
      list.append(summary, ul);dialog.append(list);
      if (!data.drawn) {
        const refresh=button('Обновить готовность',e=>run(e.currentTarget,'state'));dialog.append(refresh);
        const draw=button('Провести жеребьёвку', () => {
          const confirmation=node('div',null,'santa-result');
          confirmation.append(node('p','После жеребьёвки пары нельзя перетасовать, а пожелания изменить. Запустить?'));
          confirmation.append(button('Да, распределить пары',e=>run(e.currentTarget,'draw'),''),button('Отмена',()=>{confirmation.remove();draw.disabled=false;}));
          draw.after(confirmation);draw.disabled=true;
        },'');
        draw.disabled = ready !== total;dialog.append(draw);
      }
    }
    dialog.append(status);
  }
})();
