/* Winter puzzle wheel. Server decides cooldown, questions and prizes. */
(()=>{
  'use strict';
  const make=(tag,text=null,cls='')=>{const e=document.createElement(tag);if(text!==null)e.textContent=text;e.className=cls;return e;};
  const btn=(title,fn,cls='secondary')=>{const e=make('button',title,cls);e.type='button';e.addEventListener('click',fn);return e;};
  const dialog=make('dialog',null,'bw-dialog');dialog.setAttribute('aria-labelledby','bw-title');document.body.append(dialog);
  const entry=document.getElementById('burmaldaHeader');
  if(!entry)return;
  entry.addEventListener('click',open);
  document.head.append(make('style',`
   header .bw-tab.secondary{color:#ffebc1;background:linear-gradient(115deg,#284448,#623441);border:1px solid #bf8c60;white-space:nowrap;line-height:1.2;padding:.65rem .8rem}
   header .bw-tab.secondary:hover{filter:brightness(1.16)}
   header .bw-tab:focus-visible{outline:2px solid #ffe4a3;outline-offset:3px}
   @media(max-width:430px){header .bw-tab.secondary{font-size:13px}}
   .bw-dialog{width:min(94vw,680px);max-height:88dvh;padding:clamp(14px,4vw,26px);border:1px solid #bd895d;border-radius:21px;background:var(--panel);color:var(--text);overflow:auto}
   .bw-dialog::backdrop{background:#120e21be}.bw-dialog h2{margin:0}
   .bw-sub{margin:8px 0 12px}.bw-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
   .bw-box{background:var(--panel2);border:1px solid var(--border);border-radius:15px;padding:13px;min-width:0}.bw-box h3{margin:0 0 5px}
   .bw-stage{width:min(100%,312px);margin:4px auto 12px;position:relative;padding:15px 6px 3px}
   .bw-wheel{width:100%;aspect-ratio:1;position:relative;border:6px solid #e7b865;border-radius:50%;background:conic-gradient(#7a3545 0 12.5%,#275955 12.5% 25%,#604979 25% 37.5%,#344b70 37.5% 50%,#aa6f2a 50% 62.5%,#275955 62.5% 75%,#7a3545 75% 87.5%,#344b70 87.5% 100%);box-shadow:0 7px 0 #936043,0 0 18px #f0ae6944;transition:transform 2.55s cubic-bezier(.12,.67,.22,1)}
   .bw-wheel::after{content:'✷';position:absolute;inset:37% 37%;display:grid;place-items:center;font-size:clamp(18px,8vw,38px);border:3px solid #e9ba72;background:radial-gradient(#ffe4a9,#dfab61);color:#6d293d;border-radius:50%;box-shadow:0 4px 10px #27172080}
   .bw-pointer{position:absolute;z-index:1;left:50%;top:4px;width:0;height:0;transform:translateX(-50%);border-left:11px solid transparent;border-right:11px solid transparent;border-top:25px solid #ffe0a1;filter:drop-shadow(0 3px 1px #541e30)}
   .bw-sector{position:absolute;transform:translate(-50%,-50%);font-size:clamp(12px,5vw,21px);font-weight:900;color:#fff6de;text-shadow:0 2px 3px #201026;line-height:1}
   .bw-center{text-align:center}.bw-result{color:#ffdf99;font-weight:700}.bw-dialog summary{cursor:pointer}
   .bw-answers{display:grid;gap:7px}.bw-answers button{text-align:left;min-width:0;overflow-wrap:anywhere}
   .bw-coupon-list{padding:0;list-style:none}.bw-coupon-list li{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid var(--border);padding:9px 0}
   @media(max-width:620px){.bw-layout{grid-template-columns:1fr}.bw-stage{width:min(85%,275px)}}
   @media(prefers-reduced-motion:reduce){.bw-wheel{transition:none}}
  `));
  let current='', timer=null,generation=0;
  const session=()=>typeof activeProfile!=='undefined'&&typeof previewMode!=='undefined'&&!previewMode&&
    !document.getElementById('app')?.classList.contains('hidden')&&activeProfile&&!activeProfile.must_change_password?activeProfile:null;
  async function rpc(action,id=null,choice=null){
    const {data,error}=await supabaseClient.rpc('burmalda_winter',{p_action:action,p_id:id,p_choice:choice});
    if(error)throw error;return data;
  }
  function sync(){
    const me=session(),key=me?.id??'';
    if(current===key)return;
    current=key;
    if(dialog.open)dialog.close();
  }
  for(const id of ['app','teacherPanel','studentCourseNavigation']){
    const e=document.getElementById(id);
    if(e)new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['class']});
  }
  sync();
  const stop=()=>{if(timer!==null){clearInterval(timer);timer=null;}};
  dialog.addEventListener('close',()=>{generation++;stop();dialog.replaceChildren();});
  const active=(mark)=>dialog.open&&mark===generation&&current&&session()?.id===current;
  function shell(){
    stop();const h=make('h2','🎡 Новогодняя Бурмалда');h.id='bw-title';
    const top=make('div',null,'row between');top.append(h,btn('Закрыть',()=>dialog.close()));dialog.replaceChildren(top);
  }
  async function open(){
    if(dialog.open)return;
    const me=session();
    const mark=++generation;dialog.showModal();shell();
    if(!me){
      const guest=document.getElementById('login');
      const loginVisible=guest&&!guest.classList.contains('hidden');
      dialog.append(make('p',loginVisible?'Здесь праздничное колесо с задачками на логику, двоичные коды, шифры и кругозор. Чтобы играть, войди в личный кабинет.':'Вращения доступны в личном кабинете после входа и смены временного пароля.'));
      if(loginVisible)dialog.append(btn('Ко входу',()=>{dialog.close();document.getElementById('username')?.focus();}));
      return;
    }
    current=me.id;
    if(me.role!=='teacher' && me.role!=='student'){
      dialog.append(make('p','Это новогоднее колесо с головоломками для учеников платформы.'));
      return;
    }
    const wait=make('p','Загружаем колесо…');dialog.append(wait);
    try{const d=await rpc('state');if(active(mark)&&d?.available)render(d,mark);else if(active(mark))wait.textContent='Колесо сейчас недоступно.';}
    catch{if(active(mark))wait.textContent='Не удалось загрузить колесо. Закрой окно и попробуй снова.';}
  }
  const symbols=['🧩','01','🔐','✦','5','01','🧩','✦'];
  const target={ 'Логика':0,'Двоичный код':1,'Шифры':2,'Кругозор':3 };
  function wheel(){
    const stage=make('div',null,'bw-stage');stage.setAttribute('aria-hidden','true');
    const disk=make('div',null,'bw-wheel');stage.append(make('span',null,'bw-pointer'),disk);
    symbols.forEach((symbol,i)=>{
      const angle=(i+0.5)*Math.PI/4, e=make('span',symbol,'bw-sector');
      e.style.left=`${50+36*Math.sin(angle)}%`;e.style.top=`${50-36*Math.cos(angle)}%`;disk.append(e);
    });
    return {stage,disk};
  }
  function teacher(d,mark){
    dialog.append(make('p',d.active?'Для всех классов. Купон не ставит оценку автоматически.':'Сезон завершён. Список уже выданных купонов остаётся доступным.','bw-sub'));
    const layout=make('div',null,'bw-layout'),board=make('div',null,'bw-box bw-center'),prizes=make('div',null,'bw-box');
    const {stage,disk}=wheel();board.append(stage);
    let rounds=0;board.append(btn('Покрутить демо',()=>{disk.style.transform=`rotate(${++rounds*1440-22.5}deg)`;}));
    board.append(make('p','Демо не расходует попытку и не выдаёт купон.','small'));
    prizes.append(make('h3','Купоны на «5»'),make('p',`Всего вращений: ${d.spin_count}`,'small'));
    const status=make('p','','small');status.setAttribute('role','status');
    const send=async(action,id,b)=>{b.disabled=true;try{const fresh=await rpc(action,id);if(active(mark))render(fresh,mark);}catch{if(active(mark)){status.textContent='Не удалось обновить. Попробуй ещё раз.';b.disabled=false;}}};
    if(d.coupons?.length){
      const list=make('ul',null,'bw-coupon-list');
      for(const row of d.coupons){
        const li=make('li'), time=new Date(row.issued).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'});
        li.append(make('span',`${row.name} · ${time}`));
        if(row.used)li.append(make('span','Учтён','pill'));
        else li.append(btn('Отметить учтённым',e=>send('redeem',row.id,e.currentTarget)));
        list.append(li);
      }
      prizes.append(list);
    }else{prizes.append(make('p','Пока никто не выиграл.','small'));}
    prizes.append(btn('Обновить',e=>send('state',null,e.currentTarget)),status);
    layout.append(board,prizes);dialog.append(layout);
  }
  function student(d,mark,focus=null){
    dialog.append(make('p','Логика, двоичные коды, шифры и кругозор. Новое вращение доступно через два часа и только после правильного ответа на последнее задание.','bw-sub'));
    const grid=make('div',null,'bw-layout'), left=make('div',null,'bw-box bw-center'),right=make('div',null,'bw-box');
    const {stage,disk}=wheel();left.append(stage);
    if(d.justSpun&&d.items?.[0]){
      const prize=d.items[0], index=prize.coupon?4:(target[prize.category]??0);
      disk.style.transition='none';disk.style.transform=`rotate(${-(index+.5)*45}deg)`;
    }
    const clock=make('p','','small'), status=make('p','','small');status.setAttribute('role','status');
    let busy=false;
    const pending=d.pendingTaskId??null;
    const next=d.nextAt?Date.parse(d.nextAt):0;const offset=Date.parse(d.serverNow)-Date.now();
    const time=()=>Math.max(0,next-(Date.now()+offset));
    const spin=btn('Крутить колесо',async()=>{
      if(busy||pending!==null||time()>0||!d.active)return;
      busy=true;spin.disabled=true;
      try{
        const fresh=await rpc('spin');
        if(!active(mark))return;
        if(!fresh.justSpun){render(fresh,mark);return;}
        const result=fresh.items[0],index=result.coupon?4:(target[result.category]??0);
        disk.style.transition='';
        disk.style.transform=`rotate(${1800-(index+.5)*45}deg)`;
        status.textContent='Колесо крутится…';
        if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)render(fresh,mark,{id:result.id});
        else window.setTimeout(()=>{if(active(mark))render(fresh,mark,{id:result.id});},2600);
      }catch{if(active(mark)){busy=false;status.textContent='Не удалось прокрутить. Попробуй ещё раз.';tick();}}
    },'');
    function tick(){
      if(!d.active||d.poolDone){clock.textContent=d.poolDone?'Ты уже прошёл весь банк заданий.':'Праздничный сезон завершён.';spin.disabled=true;return;}
      if(pending!==null){clock.textContent='Чтобы крутить снова, реши последнее задание.';spin.disabled=true;return;}
      const seconds=Math.ceil(time()/1000);
      clock.textContent=seconds>0?`Следующее вращение через ${Math.floor(seconds/3600)} ч ${Math.floor(seconds/60)%60} мин ${seconds%60} с`:'Можно крутить.';
      spin.disabled=busy||seconds>0;
    }
    left.append(spin,clock,make('p',d.hasCoupon?'Один купон за сезон. Дальше выпадают головоломки.':'Шанс купона на «5» — 0,5% до первой победы. Размер секторов не показывает шанс.','small'));
    if(d.hasCoupon)left.append(make('p',d.couponUsed?'Твой купон уже отмечен учителем.':'Твой купон на «5» сохранён. Покажи его учителю.','bw-result'));
    left.append(status);grid.append(left,right);dialog.append(grid);tick();if(d.active)timer=setInterval(tick,1000);
    right.append(make('h3','Твои задания'));
    if(!d.items?.length){right.append(make('p','Крутани колесо, чтобы получить первую головоломку.','small'));return;}
    for(const item of d.items){
      if(item.coupon){
        if(item.id===d.items[0].id)right.append(make('p','✦ Выпал редкий купон на «5»!','bw-result'));
        continue;
      }
      const section=make('details',null,'bw-box');section.open=item.id===(focus?.id??pending??d.items.find(x=>!x.coupon)?.id);
      const summary=make('summary',`${item.solved?'✓ ':''}${item.category}`);section.append(summary,make('p',item.prompt));
      if(item.solved){section.append(make('p',item.explanation,'good'));}
      else{
        const answers=make('div',null,'bw-answers');
        item.options.forEach((answer,index)=>answers.append(btn(answer,async()=>{
          [...answers.children].forEach(e=>e.disabled=true);
          try{const fresh=await rpc('answer',item.id,index);if(active(mark))render(fresh,mark,{id:item.id,message:fresh.message});}
          catch{if(active(mark)){feedback.textContent='Ответ не сохранился. Попробуй ещё раз.';[...answers.children].forEach(e=>e.disabled=false);}}
        })));
        const feedback=make('p',focus?.id===item.id&&focus.message?`Подсказка: ${focus.message}`:'','small');feedback.setAttribute('role','status');
        section.append(answers,feedback);
      }
      right.append(section);
    }
  }
  function render(d,mark,focus=null){
    shell();if(d.teacher)teacher(d,mark);else student(d,mark,focus);
  }
})();
