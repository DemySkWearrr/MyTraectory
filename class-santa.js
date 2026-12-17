/* Seasonal Secret Santa activity, accessible only via its authenticated RPC. */
(() => {
  'use strict';
  let identity = '', ticket = 0, opened = false, page = 'wish', draft = null;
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
  const notice = node('aside',null,'santa-notice hidden');
  const student = button('🎁 Тайный Санта', open), teacher = button('🎁 Тайный Санта', open);
  for (const [b, anchor] of [[student, 'studentMyCoursesButton'], [teacher, 'teacherGrade10Tab']]) {
    b.classList.add('hidden','santa-tab'); document.getElementById(anchor)?.after(b);
  }
  document.getElementById('studentCourseNavigation')?.append(notice);
  const noticeKey=key=>'santa-8b-invitation-v1:'+key;
  function invite(key){
    try{if(localStorage.getItem(noticeKey(key)))return;}catch{}
    const steps=node('ol');
    for(const text of [
      'Открой «Вишлист»: добавь несколько идей подарков. К каждой можно приложить ссылку. Нажми «Сохранить вишлист».',
      'Перейди в «Лототрон» и нажми на барабан, чтобы узнать, кому даришь. Не раскрывай имя другим.',
      'Выбери подарок до 1 000 ₽. Если пожеланий пока нет, загляни позже.'
    ])steps.append(node('li',text));
    notice.replaceChildren(node('strong','🎁 Ты участвуешь в Тайном Санте!'),steps,
      button('Открыть Тайного Санту',open),button('Скрыть уведомление',()=>{
        try{localStorage.setItem(noticeKey(key),'1');}catch{}
        notice.classList.add('hidden');
      }));
    notice.classList.remove('hidden');
  }
  const css = node('style', `
    .santa-tab.secondary{position:relative;padding-top:16px;border-color:#c48548;background:linear-gradient(135deg,#612433,#421c27);color:#fff3de}
    .santa-tab::before,.santa-dialog::before{content:"";display:block;height:7px;background:radial-gradient(circle at 4px 3px,#ffd279 2px,transparent 3px) 0 0/32px 7px,radial-gradient(circle at 4px 3px,#f7919c 2px,transparent 3px) 16px 0/32px 7px;border-top:1px solid #b88758;border-radius:50%}
    .santa-tab::before{position:absolute;inset:4px 8px auto;pointer-events:none}.santa-dialog::before{margin-bottom:12px}
    .santa-notice{margin-top:14px;padding:14px;border:1px solid #ca955e;border-radius:14px;background:rgba(120,49,52,.22)}
    .santa-notice ol{padding-inline-start:22px;margin:8px 0 12px}.santa-notice button{margin:3px 6px 3px 0}
    .santa-gifts{display:grid;gap:10px;margin:12px 0}.santa-gift{min-width:0;margin:0;padding:11px 13px 13px;border:1px solid var(--border);border-radius:12px;background:var(--panel2)}
    .santa-gift legend{padding:0 7px;font-weight:700}.santa-gift label{font-size:13px;margin-top:6px}
    .santa-gift .santa-remove{margin-top:10px;padding:5px 10px}.santa-link{color:var(--accent);display:inline-block;margin-top:5px}
    .santa-gift-summary{padding-left:22px;margin:8px 0 14px}.santa-gift-summary li{margin:7px 0;overflow-wrap:anywhere}
    .santa-tabs{margin:12px 0 16px;padding-bottom:8px;border-bottom:1px solid var(--border)}
    .santa-tabs button[aria-pressed=true]{background:#f2c57e;color:#392433;border-color:#f2c57e}
    .santa-machine{position:relative;display:block;margin:10px auto 0;padding:0;width:min(100%,330px);aspect-ratio:330/340;isolation:isolate;border:0;background:none!important;color:#fff5db;box-shadow:none;touch-action:manipulation}
    .santa-machine:disabled{opacity:1;cursor:default}.santa-machine:focus-visible{outline:2px solid #ffd189;outline-offset:3px}
    .santa-machine:not(:disabled):hover .santa-drum{filter:brightness(1.12)}
    .santa-drum{position:absolute;inset:4% 10% 20%;border:4px solid #dfa362;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 34% 24%,#86505a,#451d38 78%);box-shadow:inset 0 -14px 35px #2a1428,inset 0 0 2px 4px #f9d79666,0 3px 0 #885539,0 0 18px #edbf7549;z-index:2}
    .santa-drum::after{content:"";position:absolute;inset:5% 8%;border-radius:50%;border-top:3px solid #fff7df68;transform:rotate(-21deg);pointer-events:none}
    .santa-machine-base{position:absolute;inset:71% 18% 6%;border-radius:22% 22% 13% 13%;border:2px solid #e0ab66;background:linear-gradient(110deg,#572638,#8a3445 48%,#4c2235);box-shadow:0 6px 0 #2c1d2e,0 14px 24px #1c111f99}
    .santa-machine-slot{position:absolute;z-index:3;left:39%;right:39%;top:79%;height:7%;background:#2b1426;border:2px solid #dda15b;border-radius:999px;box-shadow:inset 0 4px 9px #120b17}
    .santa-machine-knob{position:absolute;z-index:3;width:12%;aspect-ratio:1;right:2%;top:40%;border:4px solid #e7b574;border-radius:50%;background:conic-gradient(#734549,#ebc989,#734549,#ebc989,#734549);box-shadow:0 4px 0 #42273a}
    .santa-wheel{position:absolute;inset:0}
    .santa-ball-wrap{position:absolute;inset:0;transform:rotate(var(--angle));display:flex;justify-content:center;padding-top:9%}
    .santa-ball{display:grid;place-items:center;width:21%;height:auto;aspect-ratio:1;align-self:flex-start;padding:2px;border-radius:50%;font-weight:800;color:#432035;font-size:clamp(8px,2.5vw,11px);background:radial-gradient(circle at 28% 22%,#fff6df,var(--tint,#fbb6b3) 62%,#a64e67);box-shadow:0 3px 9px #201322a0;transform:rotate(calc(-1 * var(--angle)))}
    .santa-machine.spinning .santa-wheel,.santa-machine.spinning .santa-machine-knob{animation:santa-spin 2.4s cubic-bezier(.14,.7,.3,1) both}
    .santa-machine.spinning .santa-ball{animation:santa-tumble 2.4s ease-out both;animation-delay:var(--delay)}
    .santa-drop{position:absolute;z-index:4;top:79%;left:calc(50% - 22px);width:44px;height:44px;margin:0;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 30% 25%,#ffeed0,#efb45b 66%,#965d34);color:#4a242e;font-size:23px;animation:santa-drop .36s ease-out both}
    .santa-center{text-align:center;margin:5px 0 12px}
    @keyframes santa-spin{to{transform:rotate(1150deg)}}@keyframes santa-tumble{30%{translate:0 20px;rotate:110deg}55%{translate:0 5px;rotate:235deg}78%{translate:0 15px;rotate:300deg}to{translate:none;rotate:360deg}}
    @keyframes santa-drop{from{transform:translateY(-25px) scale(.55);opacity:.3}to{transform:translateY(12px);opacity:1}}
    .santa-dialog{color:var(--text);background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:clamp(14px,4vw,26px);width:min(94vw,560px);max-height:85dvh;overflow:auto}
    .santa-dialog::backdrop{background:#101323ce}.santa-dialog textarea{min-height:95px}
    .santa-dialog h2{margin:0;color:var(--text)}.santa-dialog .santa-wish{white-space:pre-wrap;overflow-wrap:anywhere}
    .santa-result{padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--panel2)}
    .santa-reveal{animation:santa-pop .42s ease-out}@keyframes santa-pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @media(prefers-reduced-motion:reduce){.santa-reveal,.santa-machine *, .santa-drop{animation:none!important}}`);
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
    student.classList.add('hidden'); teacher.classList.add('hidden');notice.classList.add('hidden');notice.replaceChildren();
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    if (!key) return;
    request('state').then(result => {
      if (identity === key && session()?.id === key && result?.available) {
        (role === 'teacher' ? teacher : student).classList.remove('hidden');
        if(role==='student' && !result.preview)invite(key);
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
    opened = true; page = 'wish'; draft = null; const mark = ++ticket;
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
  const demoNames=['Лада','Тимофей','Нина','Мила','Нестор','Марк','Алиса','Лев','Вера'];
  const colors=['#fca5ab','#fcd078','#9eddc1','#ffad94','#a9cef0'];
  function machine(names, handler, active=false, prize=false) {
    const machine=button('',handler,'santa-machine'+(active?' spinning':''));
    machine.setAttribute('aria-label','Прокрутить лототрон');machine.disabled=active || !handler;
    const drum=node('span',null,'santa-drum'), wheel=node('span',null,'santa-wheel');
    for(const [i,name] of names.entries()){
      const wrap=node('span',null,'santa-ball-wrap'),ball=node('span',name,'santa-ball');
      wrap.style.setProperty('--angle', `${(i/names.length)*360}deg`);
      ball.style.setProperty('--tint',colors[i%colors.length]);ball.style.setProperty('--delay',`${i*8}ms`);
      wrap.append(ball);wheel.append(wrap);
    }
    drum.append(wheel);
    machine.append(node('span',null,'santa-machine-base'),drum,node('span',null,'santa-machine-slot'),node('span',null,'santa-machine-knob'));
    if(prize)machine.append(node('span','✦','santa-drop'));
    return machine;
  }
  function sections(data,mark,switched=false){
    header();
    const nav=node('nav',null,'santa-tabs row');nav.setAttribute('aria-label','Разделы Тайного Санты');
    for(const [key,name] of [['wish','Вишлист'],['draw','Лототрон']]){
      const b=button(name,()=>{
        if(page===key)return;
        const form=dialog.querySelector('.santa-gift-form');if(form)draft=readGifts(form);
        page=key;render(data,++ticket,true);
      });
      b.dataset.santaPage=key;b.setAttribute('aria-pressed',String(page===key));nav.append(b);
    }
    dialog.append(nav);
    if(switched) nav.querySelector('[aria-pressed=true]')?.focus();
    const panel=node('section');panel.setAttribute('aria-label',page==='wish'?'Вишлист':'Лототрон');dialog.append(panel);
    return panel;
  }
  function animateDraw(data, mark, panel) {
    const finish=()=>{if(opened && ticket===mark && page==='draw')render(data,mark);};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
    panel.replaceChildren(machine(data.balls,null,true));
    const status=node('p','Лототрон крутится…','santa-center');status.setAttribute('role','status');panel.append(status);
    let done=false;const once=()=>{if(!done){done=true;finish();}};
    panel.querySelector('.santa-wheel').addEventListener('animationend', once, {once:true});
    window.setTimeout(once,2500);
  }
  function validLink(text){
    try{
      if(!/^https?:\/\//i.test(text) || /[\s\u0000-\u001f]/.test(text))return null;
      const url=new URL(text);
      return ['https:','http:'].includes(url.protocol)&&url.hostname&&!url.username&&!url.password ? url.href : null;
    }catch{return null;}
  }
  function unpackGifts(raw){
    if(!raw)return [];
    try{const x=JSON.parse(raw);if(x?.v===1 && Array.isArray(x.gifts))return x.gifts.slice(0,8).filter(g=>g && typeof g.name==='string').map(g=>({name:g.name,url:typeof g.url==='string'?g.url:''}));}catch{}
    return [{name:String(raw),url:''}];
  }
  function giftList(raw){
    const gifts=unpackGifts(raw);
    if(!gifts.length)return node('p','Пожеланий пока нет. Загляни позже.','small');
    const ul=node('ul',null,'santa-gift-summary');
    for(const gift of gifts){
      const li=node('li',gift.name);
      const link=validLink(gift.url);
      if(link){
        const a=node('a','Открыть ссылку','santa-link');a.href=link;a.target='_blank';a.rel='noopener noreferrer';
        a.setAttribute('aria-label',`Открыть ссылку на подарок «${gift.name}»`);li.append(node('br'),a);
      }
      ul.append(li);
    }
    return ul;
  }
  function readGifts(form){
    return Array.from(form.querySelectorAll('fieldset'),row=>({
      name:row.querySelector('[data-gift-name]').value,url:row.querySelector('[data-gift-url]').value
    }));
  }
  function giftForm(seed,status,run){
    const form=node('form',null,'santa-gift-form'), cards=node('div',null,'santa-gifts'), controls=node('div',null,'row');
    const submit=node('button','Сохранить вишлист');submit.type='submit';
    const add=button('＋ Добавить подарок',()=>{
      const items=readGifts(form);if(items.length>=8)return;
      drawCards([...items,{name:'',url:''}]);cards.lastElementChild.querySelector('input').focus();
    });
    controls.append(add,submit);form.append(cards,controls);
    function drawCards(items){
      cards.replaceChildren();
      items.forEach((item,i)=>{
        const row=node('fieldset',null,'santa-gift'),name=node('input'),url=node('input');
        row.append(node('legend',`Подарок ${i+1}`));
        const nameLabel=node('label','Название подарка'),urlLabel=node('label','Ссылка на подарок (необязательно)');
        name.id=`santa-gift-name-${i}`;name.dataset.giftName='';nameLabel.htmlFor=name.id;name.maxLength=120;name.value=item.name;
        name.placeholder='Например, блокнот с точками';name.autocomplete='off';
        url.id=`santa-gift-url-${i}`;url.dataset.giftUrl='';urlLabel.htmlFor=url.id;url.type='url';url.maxLength=1200;url.value=item.url;
        url.placeholder='https://…';url.autocomplete='off';
        row.append(nameLabel,name,urlLabel,url);
        if(items.length>1) row.append(button('Убрать подарок',()=>{
          drawCards(readGifts(form).filter((_,j)=>j!==i));(cards.children[Math.min(i,cards.children.length-1)]?.querySelector('input')??add).focus();
        },'secondary santa-remove'));
        cards.append(row);
      });
      add.disabled=items.length>=8;
    }
    drawCards(seed.length?seed:[{name:'',url:''}]);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const gifts=readGifts(form).map(x=>({name:x.name.trim(),url:x.url.trim()})).filter(x=>x.name||x.url);
      if(!gifts.length){status.textContent='Добавь хотя бы один подарок.';return;}
      if(gifts.some(x=>!x.name||x.name.length>120)){status.textContent='Укажи название каждого подарка (до 120 символов).';return;}
      if(gifts.some(x=>x.url&&!validLink(x.url))){status.textContent='Вставь ссылку, которая начинается с https:// или http://';return;}
      run(submit,'save_gifts',JSON.stringify({v:1,gifts}));
    });
    return form;
  }
  function render(data, mark, switched=false) {
    const panel=sections(data,mark,switched);
    const status=node('p','','small');status.setAttribute('role','status');
    const run=async(control,action,wishlist)=>{
      control.disabled=true;
      try{
        const value=await request(action==='refresh_recipient'?'reveal':action,wishlist);
        if(!opened || mark!==ticket || !value?.available)return;
        if(action==='save_gifts')draft=null;
        if(action==='reveal' && value.recipient && value.balls?.length){animateDraw(value,mark,panel);return;}
        render(value,mark);
        if(action==='save_gifts')dialog.querySelector('[role=status]').textContent='Вишлист сохранён.';
      }catch(e){
        if(!opened || mark!==ticket)return;
        status.textContent=['Ещё не все заполнили пожелания','Список уже закрыт','Введи от 1 до 700 символов','Добавь от 1 до 8 подарков','Укажи название каждого подарка','Вставь ссылку, которая начинается с https:// или http://','Список подарков слишком длинный'].includes(e?.message)
          ? e.message : 'Не удалось выполнить действие. Попробуй ещё раз.';
        control.disabled=false;
      }
    };
    if(page==='wish'){
      panel.append(node('h3','Мой вишлист'),node('p','Бюджет до 1 000 ₽. Когда игра откроется, твои пожелания увидит только твой Тайный Санта.'));
      if(data.preview)panel.append(node('p','Приватный режим: сейчас вишлист доступен только тебе.','small'));
      panel.append(giftForm(draft??unpackGifts(data.wishlist),status,run));
    }else{
      if(data.preview)panel.append(node('p','Демо для тебя: имена вымышленные, настоящие пары не меняются.','small'));
      if(data.recipient){
        const again=data.preview?()=>render({...data,recipient:null},mark):null;
        panel.append(machine(data.balls??demoNames,again,false,true));
        const box=node('div',null,'santa-result santa-reveal');
        box.setAttribute('aria-live','polite');
        box.append(node('p',data.preview?'Демо: ты даришь подарок':'Ты даришь подарок:'),node('h3',data.recipient.name),giftList(data.recipient.wishlist));
        if(!data.preview)box.append(button('Обновить вишлист',e=>run(e.currentTarget,'refresh_recipient')));
        if(again)box.append(button('Крутить ещё раз',()=>animateDraw({...data,recipient:{...data.recipient,name:demoNames[Math.floor(Math.random()*demoNames.length)]}},mark,panel)));
        panel.append(box);
      }else if(data.preview){
        const spin=()=>{
          const name=demoNames[Math.floor(Math.random()*demoNames.length)];
          animateDraw({...data,balls:demoNames,recipient:{name,wishlist:'Например, блокнот, ёлочная игрушка или набор наклеек.'}},mark,panel);
        };
        panel.append(machine(demoNames,spin),node('p','Нажми прямо на лототрон, чтобы он закрутился.','santa-center'));
      }else if(data.drawn){
        panel.append(machine(Array(9).fill('✦'),e=>run(e.currentTarget,'reveal')),node('p','Нажми на лототрон и узнай, кому ты даришь.','santa-center'));
      }else{
        panel.append(machine(Array(9).fill('✦'),null),node('p','Жеребьёвка ещё не проведена.','santa-center'));
      }
      if(data.organizer && Array.isArray(data.readiness)){
        const total=data.readiness.length,ready=data.readiness.filter(r=>r.ready).length;
        const list=node('details'),ul=node('ul');
        for(const row of data.readiness)ul.append(node('li',`${row.name}: ${row.ready?'готово':'пока нет'}`));
        list.append(node('summary',`Заполнили пожелания: ${ready} из ${total}`),ul);panel.append(list);
        if(!data.drawn){
          panel.append(button('Обновить готовность',e=>run(e.currentTarget,'state')));
          const draw=button('Провести жеребьёвку',()=>{
            const confirm=node('div',null,'santa-result');
            confirm.append(node('p','После жеребьёвки пары нельзя перетасовать, а пожелания изменить. Запустить?'),
              button('Да, распределить пары',e=>run(e.currentTarget,'draw'),''),
              button('Отмена',()=>{confirm.remove();draw.disabled=false;}));
            draw.after(confirm);draw.disabled=true;
          },'');
          draw.disabled=ready!==total;panel.append(draw);
        }
      }
    }
    panel.append(status);
  }
})();
