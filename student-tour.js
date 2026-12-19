/* Guided walk-through. Only the spotlighted control and the tour's exit are active. */
(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const VERSION='2026-12-navigation-v1';
  function mount({account,navigate,toggleMenu,mode,isDemo}){
    const app=byId('app'), notice=byId('mtUpdateNotice');
    const invite=document.createElement('dialog'), panel=document.createElement('section'), shade=document.createElement('div');
    let index=-1, active=null, pointed=null, returnFocus=null, offered=null, raf=0, focusPending=false;
    const fallbackSeen=new Set();
    function key(id){return 'mt:navigation-tour:'+VERSION+':'+id;}
    function seen(id){try{return fallbackSeen.has(id)||localStorage.getItem(key(id))==='seen';}catch{return fallbackSeen.has(id);}}
    function record(id){if(!id||id==='demo-only')return;fallbackSeen.add(id);try{localStorage.setItem(key(id),'seen');}catch{}}
    function safeFocus(node){if(visible(node))node.focus({preventScroll:true});}
    function visible(node){return Boolean(node?.isConnected&&node.getClientRects().length&&!node.closest('[hidden],.hidden')&&!node.disabled);}
    invite.id='mtTourInvite';invite.setAttribute('aria-labelledby','mtTourInviteTitle');
    invite.innerHTML='<p class="mt-tour-eyebrow">ПЕРВЫЙ ВХОД</p><h2 id="mtTourInviteTitle">Добро пожаловать!</h2><p>За минуту покажем, где открыть урок, найти проверочную и настроить уведомления.</p><div class="mt-tour-actions"><button type="button" id="mtTourAccept">Начать знакомство</button><button type="button" class="secondary" id="mtTourLater">Позже</button></div>';
    panel.id='mtTourPanel';panel.hidden=true;panel.setAttribute('aria-labelledby','mtTourTitle');
    panel.innerHTML='<div class="mt-tour-top"><p id="mtTourCount" class="mt-tour-eyebrow"></p><button class="secondary" type="button" id="mtTourSkip">Выйти из тура</button></div><h2 id="mtTourTitle"></h2><p id="mtTourCopy"></p><button id="mtTourFinish" type="button" hidden>Завершить знакомство</button>';
    shade.id='mtTourShade';shade.hidden=true;shade.setAttribute('aria-hidden','true');
    document.body.append(invite,shade,panel);
    if(notice)notice.hidden=false;
    const replay=document.createElement('section');replay.className='mt-panel mt-tour-replay';
    replay.innerHTML='<div><p class="mt-tour-eyebrow">ПОДСКАЗКИ</p><h2>Как пользоваться платформой</h2></div><button type="button" class="secondary" id="mtTourReplay">Повторить знакомство</button>';
    byId('mtSettingsPane').append(replay); replay.hidden=!account();
    const pick=s=>document.querySelector(s), stepNav=name=>pick('#mtStudentNav [data-mt-go="'+name+'"]');
    const popupItem=name=>pick('#mtProfilePopup [data-mt-go="'+name+'"]');
    const inbox=byId('studentNotificationsDialog');
    const demoBell=document.createElement('button'), demoTg=document.createElement('button'), demoInbox=document.createElement('dialog'), demoTgInfo=document.createElement('dialog');
    demoBell.type=demoTg.type='button';demoBell.className=demoTg.className='secondary';
    demoBell.id='mtTourDemoBell';demoTg.id='mtTourDemoTg';
    demoBell.innerHTML=byId('studentNotificationsButton').querySelector('svg').outerHTML;demoBell.setAttribute('aria-label','Уведомления · демо');
    demoTg.textContent='Подключить Telegram';demoBell.hidden=demoTg.hidden=true;
    byId('mtHeaderActions').insertBefore(demoBell,byId('mtProfileMenu'));
    byId('mtTelegramSlot').append(demoTg);
    demoInbox.className=demoTgInfo.className='mt-tour-demo-dialog';
    demoInbox.innerHTML='<div class="mt-tour-top"><h2>Уведомления · демо</h2><button id="mtDemoInboxClose" class="secondary" type="button">Закрыть</button></div><p><strong>Цикл for</strong><br>Работа зачтена · 5</p><p class="small">Это пример, не работа ученика.</p>';
    demoTgInfo.innerHTML='<div class="mt-tour-top"><h2>Telegram · демо</h2><button id="mtDemoTgClose" class="secondary" type="button">Закрыть</button></div><p>Ученику здесь доступна ссылка на бота и ввод кода. В демо аккаунт Telegram не привязывается.</p>';
    document.body.append(demoInbox,demoTgInfo);
    demoBell.onclick=()=>demoInbox.showModal();byId('mtDemoInboxClose').onclick=()=>demoInbox.close();
    demoTg.onclick=()=>demoTgInfo.showModal();byId('mtDemoTgClose').onclick=()=>demoTgInfo.close();
    const currentInbox=()=>isDemo()?demoInbox:inbox;
    const tgTarget=()=>isDemo()?demoTg:byId('studentTelegramButton');

    const steps=[
      {group:1,title:'Нажми «Обучение»',copy:'Здесь твои школьные курсы и витрина дополнительных проектов.',target:()=>stepNav('learning')},
      {group:2,title:()=>visible(byId('lessonResumeButton'))?'Открой урок':'Посмотри витрину курсов',copy:()=>visible(byId('lessonResumeButton'))?'Эта кнопка откроет следующее занятие. Можно выбрать и другой урок из списка.':'Пока у тебя нет назначенных занятий. На витрине можно выбрать дополнительный курс.',target:()=>visible(byId('lessonResumeButton'))?byId('lessonResumeButton'):byId('studentShowcaseButton')},
      {group:3,title:'Нажми «Промежуточный контроль»',copy:'Здесь назначенные контрольные, проверочные и самостоятельные работы, их сроки и статусы.',target:()=>stepNav('assessments')},
      {group:4,title:'Нажми на колокольчик',copy:'Сюда приходят результаты проверки. Цифра рядом показывает новые уведомления.',target:()=>isDemo()?demoBell:byId('studentNotificationsButton')},
      {group:4,title:'Здесь видно, какую работу проверили',copy:'Название, результат и оценка, если она есть. Нажми «Закрыть», чтобы продолжить.',target:()=>isDemo()?byId('mtDemoInboxClose'):byId('studentNotificationsClose'),inbox:true},
      {group:5,title:'Нажми на своё имя',copy:'Откроется меню с личным кабинетом, настройками и выходом.',target:()=>byId('mtProfileToggle')},
      {group:5,title:'Нажми «Личный кабинет»',copy:'Там можно менять фото и смотреть прогресс, баллы и список своих курсов.',target:()=>popupItem('profile'),menu:true},
      {group:6,title:'Нажми «Настройки»',copy:'Здесь можно изменить пароль и настроить уведомления в Telegram.',target:()=>popupItem('settings'),menu:true},
      {group:7,title:()=>visible(tgTarget())?'Открой настройки Telegram':'Telegram можно подключить позже',copy:()=>visible(tgTarget())?'По желанию открой бота и подтверди привязку кодом. После этого уведомления будут приходить, даже если сайт закрыт.':'Привязка сейчас недоступна. Когда она появится, найдёшь её здесь, в «Настройках».',target:()=>visible(tgTarget())?tgTarget():byId('mtTourFinish'),end:true}
    ];
    const value=x=>typeof x==='function'?x():x;
    const activeStep=()=>index>=0&&active===account()?.id?steps[index]:null;
    function clearPoint(){
      if(pointed){pointed.classList.remove('mt-tour-point');pointed.removeAttribute('aria-describedby');}
      pointed=null;
    }
    function stop(complete=false,restore=true){
      if(complete)record(active);
      const running=index!==-1;
      index=-1;active=null;focusPending=false;
      cancelAnimationFrame(raf);raf=0;clearPoint();
      shade.hidden=panel.hidden=true;
      if(running)toggleMenu(false);
      for(const dialog of [inbox,demoInbox])if(dialog.hasAttribute('data-mt-tour-inbox')){dialog.removeAttribute('data-mt-tour-inbox');if(dialog.open)dialog.close();}
      demoBell.hidden=demoTg.hidden=true;document.body.classList.remove('mt-tour-demo');
      document.body.append(shade,panel);
      document.body.classList.remove('mt-tour-running');
      if(restore)safeFocus(returnFocus?.closest('dialog:not([open])')?byId('studentNotificationsButton'):returnFocus);
      returnFocus=null;
    }
    function updateCopy(step){
      byId('mtTourCount').textContent='Шаг '+step.group+' из 7';
      byId('mtTourTitle').textContent=value(step.title);
      byId('mtTourCopy').textContent=value(step.copy);
      byId('mtTourFinish').hidden=!(step.end&&!visible(tgTarget()));
    }
    function place(scroll=false){
      const step=activeStep();if(!step)return;
      const panelInbox=currentInbox();
      const host=step.inbox&&panelInbox.open?panelInbox:document.body;
      if(shade.parentNode!==host){document.body.append(shade,panel);host.append(shade,panel);}
      for(const dialog of [inbox,demoInbox])dialog.toggleAttribute('data-mt-tour-inbox',host===dialog);
      const target=step.target();
      if(!visible(target)){
        clearPoint();shade.hidden=true;
        return;
      }
      if(pointed!==target){clearPoint();pointed=target;target.classList.add('mt-tour-point');target.setAttribute('aria-describedby','mtTourTitle mtTourCopy');}
      if(scroll)target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      const r=target.getBoundingClientRect();
      const cx=r.x+r.width/2, cy=r.y+r.height/2;
      const radius=Math.max(54,Math.ceil(Math.hypot(r.width,r.height)/2+17));
      shade.style.setProperty('--mt-spot-x',cx+'px');
      shade.style.setProperty('--mt-spot-y',cy+'px');
      shade.style.setProperty('--mt-spot-r',radius+'px');
      shade.hidden=false;
      panel.classList.toggle('mt-tour-top-dock',target!==byId('mtTourFinish')&&cy>innerHeight*.57);
      if(focusPending){focusPending=false;safeFocus(target);}
    }
    function schedulePlace(scroll=false){
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>place(scroll));
    }
    function showStep(next){
      if(account()?.id!==active)return;
      index=next;focusPending=true;
      const step=steps[index];updateCopy(step);
      panel.hidden=false;document.body.classList.add('mt-tour-running');
      toggleMenu(Boolean(step.menu));
      schedulePlace(true);
    }
    function begin(){
      const who=account();if(!who)return;
      if(mode()!=='learning'){
        navigate('learning',false);
        if(mode()!=='learning')return; // Preserve an assessment draft if the student declines to leave.
      }
      if(invite.open)invite.close();
      if(index<0)returnFocus=document.activeElement;
      active=who.id;
      if(isDemo()){demoBell.hidden=demoTg.hidden=false;document.body.classList.add('mt-tour-demo');}
      showStep(0);
    }
    function allowed(node){
      return Boolean(node&&(pointed?.contains(node)||byId('mtTourSkip').contains(node)));
    }
    function protect(e){
      if(!activeStep()||allowed(e.target))return;
      if(e.cancelable)e.preventDefault();
      e.stopImmediatePropagation();
    }
    for(const kind of ['pointerdown','pointerup','mousedown','touchstart','contextmenu','auxclick','dblclick'])
      window.addEventListener(kind,protect,{capture:true,passive:false});
    window.addEventListener('click',e=>{
      const step=activeStep();if(!step)return;
      if(!allowed(e.target)){protect(e);return;}
      if(!pointed?.contains(e.target))return;
      if(step.end){stop(true,false);return;} // Only the student's real click opens the Telegram settings.
      const current=index,target=pointed;
      setTimeout(()=>{
        if(current!==index||pointed!==target||!activeStep())return;
        if(current===3&&!currentInbox().open)return;
        if(current===4&&currentInbox().open)return;
        showStep(current+1);
      },0);
    },true);
    window.addEventListener('keydown',e=>{
      if(!activeStep())return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stop(true);return;}
      if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();safeFocus(document.activeElement===pointed?byId('mtTourSkip'):pointed||byId('mtTourSkip'));return;}
      if(!allowed(e.target)){protect(e);return;}
      if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))e.preventDefault();
    },true);
    window.addEventListener('focusin',e=>{if(activeStep()&&!allowed(e.target))queueMicrotask(()=>{if(activeStep()&&!allowed(document.activeElement))safeFocus(pointed||byId('mtTourSkip'));});},true);
    window.addEventListener('wheel',e=>{if(activeStep()&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
    window.addEventListener('resize',()=>{if(activeStep())schedulePlace();});
    window.addEventListener('scroll',()=>{if(activeStep())schedulePlace();},true);
    byId('mtTourAccept').onclick=begin;
    byId('mtTourLater').onclick=()=>invite.close();
    invite.addEventListener('close',()=>{record(offered);offered=null;});
    byId('mtTourReplay').onclick=begin;
    if(byId('mtTourDemo'))byId('mtTourDemo').onclick=begin;
    if(byId('mtUpdateLaunch'))byId('mtUpdateLaunch').onclick=()=>{inbox.close();queueMicrotask(begin);};
    byId('mtTourSkip').onclick=()=>stop(true);
    function ready(detail){
      const who=account();if(!who||detail?.accountId!==who.id)return;
      const url=new URL(location.href);
      if(url.searchParams.get('tour')==='update'){
        url.searchParams.delete('tour');history.replaceState(history.state,'',url);
        begin();return;
      }
      if(detail.firstLogin&&!seen(who.id)&&!invite.open){offered=who.id;invite.showModal();}
    }
    document.addEventListener('mt:student-ready',e=>ready(e.detail));
    if(typeof mtStudentReady!=='undefined'&&mtStudentReady)ready(mtStudentReady);
    new MutationObserver(()=>{
      const who=account();replay.hidden=!who;
      if(active&&active!==who?.id)stop(false,false);
      if(invite.open&&offered!==who?.id)invite.close();
      if(activeStep())schedulePlace();
    }).observe(app,{attributes:true,attributeFilter:['class','data-mt-page']});
    new MutationObserver(()=>{const s=activeStep();if(s?.end){updateCopy(s);schedulePlace();}})
      .observe(byId('mtTelegramSlot'),{attributes:true,subtree:true,childList:true,attributeFilter:['hidden']});
  }
  window.MTStudentTour={mount};
})();
