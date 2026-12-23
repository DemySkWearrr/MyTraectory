/* Student assessment hub; classification is explicit; existing server policies remain authoritative. */
(() => {
  'use strict';
  const definitions = [
    {key:'8b', kind:'Проверочная', title:'Блок-схемы', scope:'8Б класс', button:'studentGrade8bTab', view:'studentGrade8bView',
      audience:p=>p.classNumber===8&&p.classLetter==='b', status:()=>grade8bCall('status'), run:()=>grade8bStudent()},
    {key:'10', kind:'Проверочная', title:'Алгоритмы и программирование', scope:'10 класс · углублённый уровень', button:'studentGrade10Tab', view:'studentGrade10View',
      audience:p=>p.classNumber===10&&p.studyLevel==='advanced', status:()=>grade10Call('status'), run:()=>grade10Student()},
    {key:'11', kind:'Проверочная', title:'Информатика · пройденные темы', scope:'11 класс · углублённый уровень',
      audience:p=>p.classNumber===11&&p.studyLevel==='advanced', status:()=>call11('status'), custom:true},
    {key:'7b',kind:'Проверочная',title:'Кодирование и алгоритмы',scope:'7Б класс',audience:p=>p.classNumber===7&&String(p.classLetter).toLowerCase()==='b',status:()=>call7b('status'),custom:true},
  ];
  const byId=id=>document.getElementById(id);
  const el=(tag, cls, label)=>{
    const node=document.createElement(tag); if(cls)node.className=cls;
    if(label!==undefined)node.textContent=label; return node;
  };
  const button=(label,fn,cls='secondary')=>{
    const b=el('button',cls,label); b.type='button'; b.addEventListener('click',fn); return b;
  };
  let target=null, old=null, token=0, filter='Все работы';
  function unmount(){
    token++;
    if(custom11){custom11.dispose();custom11=null;}
    if(custom7b){custom7b.dispose();custom7b=null;}
    if(old){
      const {view,marker,stopTracking}=old;
      stopTracking();
      old=null;
      marker.replaceWith(view);
      grade10Reset();
    }
  }
  function trackDraft(view){
    let dirty=false;
    const edits=e=>{
      if(e.target?.matches?.('textarea,input[data-algo-field]'))dirty=true;
    };
    const action=e=>{
      const control=e.target?.closest?.('button[data-grade10-add],button[data-algo-action],.grade10-answer-method button[aria-pressed]');
      if(control&&!control.disabled&&control.getAttribute('aria-pressed')!=='true')dirty=true;
    };
    const saveConfirmation=/^(Черновик сохранён\.|Ответы (сохранены|приняты)\.|Работа сдана\.)/;
    const observe=new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===3&&saveConfirmation.test(n.textContent.trim()))))dirty=false;
    });
    observe.observe(view,{subtree:true,childList:true});
    view.addEventListener('input',edits,true);
    view.addEventListener('change',edits,true);
    view.addEventListener('click',action,true);
    return {
      isDirty:()=>dirty,
      stopTracking:()=>{
        observe.disconnect();
        view.removeEventListener('input',edits,true);
        view.removeEventListener('change',edits,true);
        view.removeEventListener('click',action,true);
      }
    };
  }
  function canLeave(){
    return !(old?.isDirty()||custom11?.dirty||custom7b?.dirty)||window.confirm('В работе есть несохранённые ответы. Уйти, не сохраняя их?');
  }
  function close(){
    unmount();
    if(target)target.replaceChildren();
    target=null;
  }
  function canShow(){
    return typeof user!=='undefined'&&user?.role==='student';
  }
  function hasPreview(){
    return typeof previewMode!=='undefined'&&previewMode;
  }
  function open(container){
    if(!(container instanceof HTMLElement))return;
    if(target!==container)close();
    target=container;filter='Все работы';render();
  }
  function render(focus=false){
    unmount();
    if(!target||!canShow())return;
    const generation=token;
    const root=el('div','mt-assessment-hub');
    const heading=el('h2','', 'Промежуточный контроль');
    heading.tabIndex=-1;
    root.append(el('span','mt-assessment-kicker','УЧЕБНЫЕ РЕЗУЛЬТАТЫ'),heading,
      el('p','mt-assessment-intro','Здесь собраны контрольные, проверочные и самостоятельные работы, назначенные твоему классу.'));
    const filters=['Все работы','Контрольная','Проверочная','Самостоятельная'];
    const labels={'Контрольная':'Контрольные','Проверочная':'Проверочные','Самостоятельная':'Самостоятельные'};
    const filterNav=el('div','mt-assessment-filters');
    filterNav.setAttribute('role','group');filterNav.setAttribute('aria-label','Вид работы');
    for(const key of filters){
      const b=button(labels[key]||key,()=>{filter=key;render();target?.querySelector('[aria-pressed="true"]')?.focus();}, key===filter?'':'secondary');
      b.setAttribute('aria-pressed',String(key===filter));
      filterNav.append(b);
    }
    const items=el('div','mt-assessment-items');
    root.append(filterNav,items);
    target.replaceChildren(root);
    if(focus)heading.focus();
    const available=definitions.filter(d=>d.audience(user)&&(filter==='Все работы'||filter===d.kind));
    if(!available.length){
      items.append(el('p','mt-assessment-empty','В этом разделе пока нет назначенных работ.'));return;
    }
    const preview=hasPreview();
    if(preview)root.append(el('p','mt-assessment-demo','Демонстрационный режим: личные результаты не загружаются, ответы не сохраняются.'));
    for(const def of available){
      const card=el('article','mt-assessment-card');
      const body=el('div','mt-assessment-body');
      const action=el('div','mt-assessment-action');
      const state=el('span','mt-assessment-state','Загрузка статуса…');
      state.setAttribute('role','status');
      body.append(el('span','mt-assessment-type',def.kind+' · '+def.scope),el('h3','',def.title));
      action.append(state);
      card.append(body,action);items.append(card);
      if(preview){state.textContent='Демо · доступна';if(def.custom)action.append(button('Посмотреть тренировку',()=>showWork(def)));continue;}
      const load=async ()=>{
        state.textContent='Загрузка статуса…';
        action.replaceChildren(state);
        try{
          const data=await def.status();
          if(generation!==token||!canShow()||!def.audience(user)||hasPreview())return;
          if(data?.submitted){state.textContent='Работа сдана';state.dataset.tone='done';}
          else if(data?.state==='open'){state.textContent='Доступна';state.dataset.tone='open';}
          else if(data?.state==='locked'){
            state.textContent='Скоро откроется';
            const at=Date.parse(data.opens_at);
            if(Number.isFinite(at)){
              const when=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(at);
              state.textContent='Откроется '+when+' (МСК)';
            }
          }else if(data?.state==='closed'){state.textContent='Приём завершён';}
          else throw new Error('Unrecognized status');
          action.append(button(data?.state==='open'&&!data.submitted?'Открыть работу':def.custom&&data?.state==='locked'?'Подготовиться':'Посмотреть статус',()=>showWork(def),data?.state==='open'&&!data.submitted?'':'secondary'));
        }catch{
          if(generation!==token||!canShow()||!def.audience(user)||hasPreview())return;
          state.textContent='Не удалось загрузить статус';
          action.append(button('Обновить',load));
        }
      };
      void load();
    }
  }
  function showWork(def){
    if(!target||!canShow()||!def.audience(user)||hasPreview()&&!def.custom)return;
    if(def.custom){
      unmount();const root=el('div','mt-assessment-hub');
      const back=button('← К списку работ',()=>{if(canLeave())render(true);});
      const host=el('div','mt-assessment-hub');root.append(back,host);target.replaceChildren(root);back.focus();(def.key==='7b'?assessment7b:assessment11)(host,hasPreview());return;
    }
    const view=byId(def.view);
    if(!view||!byId(def.button))return;
    unmount();
    const marker=document.createComment('assessment view location');
    view.before(marker);
    old={view,marker,...trackDraft(view)};
    const content=el('div','mt-assessment-hub');
    const back=button('← К списку работ',()=>{if(canLeave())render(true);});
    content.append(back,view);
    target.replaceChildren(content);
    back.focus();
    view.setAttribute('aria-label',def.kind+' · '+def.title);
    void def.run();
  }

  /* 11th grade, December 2026: only practice answers are public. The exam comes from the authenticated RPC. */
  const practice11 = {"basic":[["Информация","Что относится к устройствам вывода?","Монитор","Клавиатура","Мышь","Сканер","Монитор показывает информацию пользователю."],["Единицы данных","Сколько байтов в 96 битах?","12","8","96","768","В одном байте 8 бит: 96 / 8 = 12."],["Системы счисления","Переведи 1011₂ в десятичную систему.","11","9","13","15","8 + 0 + 2 + 1 = 11."],["Системы счисления","Как записать 6 в двоичной системе?","110","101","111","100","6 = 4 + 2 = 110₂."],["Логика","A=0, B=1. Чему равно A И B?","0","1","2","Нельзя узнать","И истинно, только если оба операнда истинны."],["Логика","A=0, B=1. Чему равно A ИЛИ B?","1","0","2","Нельзя узнать","ИЛИ истинно, если хотя бы один операнд истинен."],["Сети","Что обозначает IP-адрес?","Адрес узла в сети","Пароль от Wi-Fi","Название файла","Объём памяти","IP-адрес позволяет адресовать сетевые устройства."],["Безопасность","Какой пароль из примеров лучше защищает аккаунт?","R7!mQ2#vX9pL","123456789","password","qwerty2026","Длина и непредсказуемость повышают устойчивость пароля; не используй этот пример в реальности."],["Файлы","Почему нельзя открывать неизвестный .exe из письма?","Файл может запускать вредоносный код","Он обязательно удалит браузер","Это всегда обычное изображение","Это формат таблицы","EXE — исполняемый файл Windows. Открывай его только из проверенного источника."],["Таблицы","A1=6, A2=9, A3=3. Что вычислит =СУММ(A1:A3)?","18","6","9","12","Складываем три значения: 6+9+3 = 18."],["Алгоритмы","x=4; x=x*3; x=x-2. Каков x?","10","6","12","14","Сначала 4×3=12, затем 12−2=10."],["Ветвление","Если t<10, вывести «холодно», иначе «тепло». Каков ответ при t=10?","тепло","холодно","10","Ошибка","Строгое неравенство t<10 при t=10 ложно."],["Арифметика Python","Что вернёт 19 % 4?","3","4","5","0","Остаток: 19=4×4+3."],["Таблицы","Какая запись начинается знаком равенства и складывает значения A1 и B1?","=A1+B1","A1+B1","=A1*B1","=A1-B1","Формула начинается с =, плюс складывает значения."]],"advanced":[["Информационные процессы","Какова функция канала связи?","Передать данные от источника к приёмнику","Хранить все данные постоянно","Обязательно зашифровать информацию","Создать новый процессор","Канал обеспечивает передачу сигнала; помехи могут искажать его."],["Системы счисления","Переведи 2F₁₆ в десятичную систему.","47","32","31","49","2×16 + 15 = 47."],["Логика","При каких A и B истинно НЕ A И B?","A=0, B=1","A=1, B=1","A=0, B=0","A=1, B=0","НЕ A требует A=0, а конъюнкция требует B=1."],["Кодирование","Коды 0, 10, 110. Как добавить кратчайший код, чтобы ни один код не был началом другого?","111","1","11","00","1 и 11 — начала 10/110; 00 начинается с 0. Остаётся 111."],["Графика","Изображение 128×64, 4 цвета. Размер без заголовков и сжатия?","2048 байт","8192 байт","4096 байт","1024 байт","4 цвета = 2 бита на пиксель; 128×64×2/8 = 2048 байт."],["Звук","Моно, 8000 Гц, 8 бит, 3 с. Какой объём без сжатия?","24000 байт","192000 байт","48000 байт","8000 байт","8000×8×3/8 = 24000 байт."],["Компьютер","Какая память теряет данные при отключении питания?","ОЗУ","SSD","HDD","Флешка","ОЗУ хранит данные работающих программ; обычно оно энергозависимо."],["Безопасность","Что лучше всего описывает фишинг?","Попытка выманить данные через обман","Архивирование файлов","Сбой оперативной памяти","Сжатие изображений","Фишинг маскирует мошеннический запрос под доверенный источник."],["Сети","Найди адрес сети для 192.168.1.130/26.","192.168.1.128","192.168.1.130","192.168.1.192","192.168.1.0","Подсети /26 идут блоками по 64 адреса: 0, 64, 128, 192."],["Таблицы","Формула =$B1+C$2 копируется на одну строку вниз. Что получим?","=$B2+C$2","=$C2+C$3","=$B1+C$3","=$B1+C$2","Номер строки после B относительный, после C закреплён."],["SQL","Какой запрос вернёт количество строк таблицы books?","SELECT COUNT(*) FROM books","SELECT SUM(*) FROM books","SELECT books FROM COUNT","SELECT * FROM books","COUNT(*) подсчитывает строки."],["Графы","Длины рёбер A–B=4, B–C=5, A–C=12. Кратчайшее расстояние A→C?","9","12","4","17","Через B путь 4+5=9, что меньше 12."],["Трассировка","Что выведет Python?\ns=0\nfor i in range(1,5):\n    s+=i\nprint(s)","10","15","6","5","range(1,5) содержит 1,2,3,4, сумма 10."],["Циклы","x=3; пока x<20, x=x*2. Чему равен x после цикла?","24","12","20","48","3→6→12→24; при 24 условие ложно."],["Строки","Что вернёт 'ABRACADABRA'.count('A')?","5","4","6","11","Буква A встречается пять раз."],["Списки","Что вернёт sum([2,5,7][1:])?","12","14","7","5","Срез с индекса 1 содержит 5 и 7."],["Функции","f(x)=x*x-1. Чему равно f(5)?","24","25","9","20","25−1=24."],["Поиск и эффективность","Какое условие нужно для обычного бинарного поиска в массиве?","Массив предварительно отсортирован","Все элементы равны","Массив содержит меньше 10 чисел","В массиве только чётные числа","Сравнение с серединой позволяет исключить половину только при упорядоченных данных."]]};
  const opens11 = Date.parse('2026-12-23T11:00:00+03:00');
  const label11 = {basic:'базовый',advanced:'углублённый'};
  let custom11=null, teacher11Epoch=0;
  async function call11(action='status',answers=null){
    const {data,error}=await supabaseClient.rpc('grade11_dec26_assessment',{p_action:action,p_answers:answers});
    if(error)throw error;
    return data;
  }
  function shuffle11(items){
    const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
  }
  function practicePanel11(level){
    const panel=el('section','mt-assessment-hub');
    const header=el('h3','','Быстрые вопросы');
    const intro=el('p','mt-assessment-intro','Тренировка без оценок и ограничений. Выбери ответ, сразу получи объяснение и переходи к следующему вопросу.');
    const area=el('div','mt-assessment-hub');panel.append(header,intro,area);
    let list=shuffle11(practice11[level]||practice11.basic),i=0,score=0;
    function draw(){
      area.replaceChildren();
      if(i===list.length){
        area.append(el('strong','', 'Раунд завершён: '+score+' из '+list.length),button('Новый раунд',()=>{list=shuffle11(list);i=score=0;draw();}));return;
      }
      const [topic,prompt,right,...tail]=list[i],explain=tail.pop(),opts=shuffle11([right,...tail]);
      const card=el('div','mt-assessment-card');card.style.display='grid';card.style.gap='10px';
      const progress=el('span','mt-assessment-type',topic+' · '+(i+1)+'/'+list.length+' · верно: '+score);
      const q=el('strong','',prompt);q.style.whiteSpace='pre-wrap';
      const feedback=el('p','');feedback.setAttribute('role','status');
      const choices=el('div','mt-assessment-hub');let done=false;
      for(const opt of opts){
        const b=button(opt,()=>{
          if(done)return;done=true;
          for(const node of choices.children){node.disabled=true;if(node.textContent===right){node.style.borderColor='#37ad76';node.textContent='✓ '+node.textContent;}}
          if(opt===right){score++;feedback.textContent='Верно! '+explain;}
          else{b.style.borderColor='#d76666';feedback.textContent='Не совсем. Правильный ответ: '+right+'. '+explain;}
          card.append(button(i+1===list.length?'Результат':'Следующий вопрос →',()=>{i++;draw();},''));
        });b.style.textAlign='left';b.style.whiteSpace='normal';choices.append(b);
      }
      card.append(progress,q,choices,feedback);area.append(card);
    }
    draw();return panel;
  }

  function assessment11(host,demo=false){
    const sid=user?.id, level=user?.studyLevel||'basic';
    const state={dirty:false,timer:null,alive:true};custom11=state;
    state.dispose=()=>{state.alive=false;clearInterval(state.timer);};
    const active=()=>state.alive&&host.isConnected&&user?.id===sid&&user?.role==='student';
    const heading=el('h2','','Проверочная · Информатика');
    const status=el('p','mt-assessment-intro','Загрузка статуса…');status.setAttribute('role','status');
    const content=el('div','mt-assessment-hub');host.append(heading,status,content);
    let delta=0, checking=false,lastPoll=0, phase='';
    function showWaiting(data){
      phase='waiting';content.replaceChildren();
      const when=el('h3','','23 декабря, 11:00 МСК');
      const countdown=el('strong','','');countdown.style.fontSize='clamp(22px,6vw,36px)';
      const wait=el('div','mt-assessment-card');wait.style.display='grid';
      wait.append(el('span','mt-assessment-kicker','ДО НАЧАЛА'),when,countdown,el('p','mt-assessment-intro','8 заданий · 40 минут на работу (около 5 минут на задание). Подготовка доступна уже сейчас.'));
      content.append(wait,practicePanel11(level));
      status.textContent=demo?'Режим демонстрации: результаты не сохраняются.':'Проверочная ещё закрыта · '+(label11[level]||'базовый')+' уровень.';
      const remaining=()=>Math.max(0,opens11-(Date.now()+delta));
      function tick(){
        if(!active()){clearInterval(state.timer);return;}
        const seconds=Math.ceil(remaining()/1000);
        const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60;
        countdown.textContent=seconds?[h,m,s].map(x=>String(x).padStart(2,'0')).join(' : '):demo?'Время старта':'Проверяю открытие…';
        if(!demo&&(seconds===0||Date.now()-lastPoll>=30000)&&!checking&&Date.now()-lastPoll>4000)void refresh();
      }
      clearInterval(state.timer);state.timer=setInterval(tick,1000);tick();
    }
    function showStart(data){
      phase='ready';clearInterval(state.timer);content.replaceChildren();
      status.textContent='Работа доступна · '+(label11[data.level||level]||'базовый')+' уровень.';
      const card=el('div','mt-assessment-card');card.style.display='grid';
      card.append(el('strong','','8 заданий · 40 минут · одна попытка'),el('p','mt-assessment-intro','Выбери один ответ на каждый вопрос. Задания из восьми тем, вариант формируется индивидуально. Можно сохранять черновик, сдача окончательная.'));
      const start=button(data.started?'Продолжить работу':'Начать проверочную',async()=>{
        start.disabled=true;status.textContent='Открываю работу…';
        try{
          const result=await call11('start');if(!active())return;
          if(result.submitted||result.state!=='open')return handleStatus(result);
          if(!Array.isArray(result.tasks)||result.tasks.length!==8)throw Error('tasks');
          exam(result);
        }catch{if(active()){status.textContent='Не удалось открыть. Попробуй ещё раз.';start.disabled=false;}}
      },'');card.append(start);content.append(card);
    }
    function handleStatus(data){
      if(!active())return;
      if(data.server_now)delta=Date.parse(data.server_now)-Date.now();
      if(data.submitted){
        phase='submitted';clearInterval(state.timer);state.dirty=false;status.textContent='Работа сдана. Ответы сохранены у учителя.';content.replaceChildren();return;
      }
      if(data.state==='locked'){if(phase!=='waiting')showWaiting(data);return;}
      if(data.state==='open'){if(phase!=='ready')showStart(data);return;}
      if(data.state==='closed'){
        phase='closed';clearInterval(state.timer);status.textContent='Приём ответов завершён.';content.replaceChildren(practicePanel11(level),button('Обновить статус',refresh));return;
      }
      throw Error('status');
    }
    async function refresh(){
      if(checking||!active())return;checking=true;lastPoll=Date.now();
      try{const d=await call11('status');if(active())handleStatus(d);}
      catch{if(active()&&phase!=='waiting'){status.textContent='Не удалось загрузить статус. Тренировка доступна.';content.replaceChildren(practicePanel11(level),button('Обновить статус',refresh));}}
      finally{checking=false;}
    }
    function exam(data){
      phase='exam';clearInterval(state.timer);content.replaceChildren();
      status.textContent='Проверочная началась. 1 правильный ответ = 1 балл.';
      const answers={...(data.answers||{})},tasks=data.tasks;
      const progress=el('p','','');progress.setAttribute('role','status');
      const refreshCount=()=>progress.textContent='Ответы: '+Object.keys(answers).length+' из '+tasks.length;
      const feedback=el('p','');feedback.setAttribute('role','status');
      const form=el('div','mt-assessment-hub');
      content.append(progress,form);
      tasks.forEach((q,i)=>{
        const card=el('fieldset','mt-assessment-card');card.style.display='grid';card.style.gap='8px';card.style.margin='0';
        const title=el('legend','mt-assessment-type','Задание '+(i+1)+' · '+q.topic);const prompt=el('p','',q.prompt);prompt.style.whiteSpace='pre-wrap';
        card.append(title,prompt);
        for(const opt of q.options){
          const line=el('label','');line.style.display='flex';line.style.alignItems='start';line.style.gap='10px';line.style.cursor='pointer';
          const input=el('input');input.type='radio';input.name='grade11-'+q.id;input.value=opt.id;input.checked=answers[q.id]===opt.id;input.style.width='auto';input.style.marginTop='4px';
          input.addEventListener('change',()=>{answers[q.id]=opt.id;state.dirty=true;refreshCount();});
          const label=el('span','',opt.text);label.style.whiteSpace='pre-wrap';line.append(input,label);card.append(line);
        }
        form.append(card);
      });
      const row=el('div','mt-assessment-filters');
      const save=button('Сохранить черновик',()=>send(false));
      const submit=button('Сдать работу',()=>send(true),'');
      row.append(save,submit);content.append(row,feedback);refreshCount();
      let busy=false;
      async function send(final){
        if(busy||!active())return;
        if(final&&!confirm((Object.keys(answers).length<tasks.length?'Не на все вопросы дан ответ. ':'')+'Сдать работу окончательно?'))return;
        busy=true;save.disabled=submit.disabled=true;
        const inputs=[...form.querySelectorAll('input')];inputs.forEach(x=>x.disabled=true);
        feedback.textContent='Сохраняю…';
        try{
          const d=await call11(final?'submit':'save',answers);
          if(!active())return;
          if(d.submitted){state.dirty=false;handleStatus(d);return;}
          if(d.state==='closed'){feedback.textContent='Приём закрыт. Эти изменения не сохранены.';return;}
          if(!d.answers)throw Error('save');
          state.dirty=false;feedback.textContent='Черновик сохранён.';
        }catch{if(active())feedback.textContent='Сохранение не удалось. Ответы остались на экране, попробуй снова.';}
        finally{busy=false;save.disabled=submit.disabled=false;inputs.forEach(x=>x.disabled=false);}
      }
    }
    if(demo)showWaiting({state:'locked'});else void refresh();
  }

  async function teacher11(host,action='results'){
    if(user?.role!=='teacher'||hasPreview())return;
    const generation=++teacher11Epoch;
    const heading=el('h2','','Проверочная · 11 класс');
    const status=el('p','mt-assessment-intro','Загрузка…');
    const buttons=el('div','mt-assessment-filters');const details=el('div','mt-assessment-hub');
    host.replaceChildren(heading,status,buttons,details);
    try{
      const data=await call11(action);
      if(generation!==teacher11Epoch||host.classList.contains('hidden')||user?.role!=='teacher')return;
      status.textContent=({locked:'Откроется автоматически 23 декабря в 11:00 МСК. Тренировка уже доступна.',open:'Проверочная открыта для углублённого уровня.',closed:'Приём завершён.'})[data.state];
      buttons.append(button('Сданные работы',()=>teacher11(host,'results')),
        button('Пример · углубление',()=>teacher11(host,'preview-advanced')));
      if(data.state==='open')buttons.append(button('Завершить приём',()=>{if(confirm('Закрыть приём ответов 11 класса?'))void teacher11(host,'close');}));
      if(data.state==='closed')buttons.append(button('Возобновить приём',()=>{if(confirm('Возобновить приём 11 класса?'))void teacher11(host,'resume');}));
      details.append(el('p','mt-assessment-intro','Шкала: 7–8 = 5; 6 = 4; 4–5 = 3; 0–3 = 2. В электронный журнал оценки не отправляются.'));
      function renderQuestions(target,tasks,answers){
        for(const [i,q] of (tasks||[]).entries()){
          const card=el('div','mt-assessment-card');card.style.display='grid';
          const prompt=el('strong','',(i+1)+'. '+q.prompt);prompt.style.whiteSpace='pre-wrap';
          card.append(prompt);
          for(const opt of q.options){
            const correct=opt.id===q.correct,selected=answers&&answers[q.id]===opt.id;
            const line=el('p','',(correct?'✓ ':selected?'✗ ':'')+opt.text+(selected?' · ответ ученика':''));
            if(correct)line.style.color='#37ad76';if(selected&&!correct)line.style.color='#e56868';card.append(line);
          }
          target.append(card);
        }
      }
      if(data.tasks)renderQuestions(details,data.tasks,null);
      if(data.results){
        const submitted=data.results.filter(r=>r.submitted_at);
        details.append(el('strong','','Сдано: '+submitted.length+' · начали: '+data.results.length));
        if(!data.results.length)details.append(el('p','mt-assessment-intro','Работ пока нет.'));
        for(const r of data.results){
          const card=el('details','mt-assessment-card');card.style.display='block';
          card.append(el('summary','',r.name+' · '+label11[r.level]+' · '+(r.submitted_at?r.score+'/8 · оценка '+r.grade:'в процессе')));
          if(r.submitted_at)renderQuestions(card,r.tasks,r.answers);details.append(card);
        }
      }
    }catch{if(generation===teacher11Epoch){status.textContent='Не удалось загрузить проверочную.';buttons.append(button('Повторить',()=>teacher11(host,action)));}}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    const base=byId('teacherGrade10Tab'),baseView=byId('teacherGrade10View');
    if(!base||!baseView||byId('teacherGrade11Tab'))return;
    const tb=base.cloneNode(false);tb.id='teacherGrade11Tab';tb.textContent='Проверочная · 11';tb.setAttribute('aria-controls','teacherGrade11View');tb.setAttribute('aria-selected','false');base.after(tb);
    const tv=baseView.cloneNode(false);tv.id='teacherGrade11View';tv.setAttribute('aria-labelledby',tb.id);tv.classList.add('hidden');baseView.after(tv);
    const previous=selectTeacherTab;
    selectTeacherTab=function(key){
      if(user?.role!=='teacher'||hasPreview())return;
      previous(key);
      tv.classList.toggle('hidden',key!=='grade11');tb.setAttribute('aria-selected',String(key==='grade11'));
      if(key==='grade11')void teacher11(tv);else{teacher11Epoch++;tv.replaceChildren();}
    };
    tb.onclick=()=>selectTeacherTab('grade11');
    const reset=grade10Reset;
    grade10Reset=function(){reset();teacher11Epoch++;tv.classList.add('hidden');tv.replaceChildren();tb.setAttribute('aria-selected','false');};
  });

  /* 7B grade, December 2026: only practice answers are public. The exam comes from the authenticated RPC. */
  const practice7b = {"basic": [["Кодирование текста", "В таблице А = 00, Б = 01, В = 10, Г = 11. Как записывается слово ВАГ?", "100011", "101100", "001011", "110010", "В = 10, А = 00, Г = 11. Соединяем: 10|00|11."], ["Декодирование текста", "Коды букв: К = 000, О = 001, Т = 010. Какое слово зашифровано: 000001010?", "КОТ", "ТОК", "ОТК", "КТО", "Раздели строку на тройки: 000|001|010 — К, О, Т."], ["Объём текста", "Сообщение из 12 знаков. Каждый знак кодируется 4 битами. Сколько бит занимает сообщение?", "48 бит", "16 бит", "3 бита", "12 бит", "12 × 4 = 48 бит."], ["Цвет · RGB", "Какая из записей RGB задаёт чистый зелёный цвет?", "(0, 255, 0)", "(255, 0, 0)", "(0, 0, 255)", "(255, 255, 0)", "В RGB порядок каналов: красный, зелёный, синий. Включён только зелёный."], ["Цвет · RGB", "У пикселя RGB все три канала максимальны: (255, 255, 255). Какого он цвета?", "Белый", "Чёрный", "Синий", "Красный", "Красный, зелёный и синий свет максимальной яркости вместе дают белый."], ["Растровое изображение", "Картинка 8 × 6 пикселей. Каждый пиксель занимает 4 бита. Сколько бит содержит изображение без сжатия и заголовков?", "192 бита", "48 бит", "24 бита", "96 бит", "8 × 6 = 48 пикселей; 48 × 4 = 192 бита."], ["Кодирование звука", "Что показывает частота дискретизации звука?", "Количество измерений сигнала за секунду", "Сколько бит занимает одно измерение", "Длительность записи", "Количество каналов записи", "Частота — число отсчётов за секунду, а глубина кодирования — число бит на отсчёт."], ["Объём звука", "Условная моно-запись длится 4 секунды. За секунду делается 6 измерений, каждое занимает 8 бит. Каков объём данных без сжатия и заголовков?", "192 бита", "24 бита", "48 бит", "96 бит", "4 × 6 × 8 = 192 бита."], ["Объём звука", "Есть две несжатые записи одинаковой длительности, частоты и глубины кодирования. Одна моно (1 канал), другая стерео (2 канала). Как различаются объёмы звуковых данных?", "Стерео занимает вдвое больше", "Моно занимает вдвое больше", "Обе одинаковы", "Стерео занимает в 4 раза больше", "Стерео содержит отсчёты двух каналов, поэтому объём удваивается."], ["Исполнитель алгоритма", "Робот умеет только команды ВПРАВО и ВНИЗ; каждая перемещает его на одну клетку. Из (1, 1) нужно попасть в (3, 2). Пара координат означает (номер столбца, номер строки). Какая последовательность подходит?", "ВПРАВО, ВНИЗ, ВПРАВО", "ВНИЗ, ВНИЗ, ВПРАВО", "ВПРАВО, ВПРАВО, ВПРАВО", "ВНИЗ, ВПРАВО, ВНИЗ", "Нужно на 2 столбца вправо и на 1 строку вниз. Маршрут ВПРАВО, ВНИЗ, ВПРАВО это выполняет."], ["Свойства алгоритма", "Какую команду сможет выполнить робот без догадок, если умеет двигаться вперёд на заданное количество шагов?", "Пройди вперёд 3 шага", "Подойди куда-нибудь поближе", "Иди, пока не станет красиво", "Продвинься немного", "Команда содержит точное направление и число шагов."], ["Блок-схемы", "В блок-схеме нужно проверить условие «Введённое число больше 5?». Какой фигурой обозначают такую проверку?", "Ромб", "Прямоугольник", "Овал", "Стрелка", "Ромб означает проверку условия. Из него выходят ветви для разных результатов."]]};
  const opens7b = Date.parse('2026-12-23T14:30:00+03:00');
  const label7b = {basic:'7Б'};
  let custom7b=null, teacher7bEpoch=0;
  async function call7b(action='status',answers=null){
    const {data,error}=await supabaseClient.rpc('grade7b_dec26_assessment',{p_action:action,p_answers:answers});
    if(error)throw error;
    return data;
  }
  function shuffle7b(items){
    const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
  }
  function practicePanel7b(level){
    const panel=el('section','mt-assessment-hub');
    const header=el('h3','','Быстрые вопросы');
    const intro=el('p','mt-assessment-intro','Тренировка без оценок и ограничений. Выбери ответ, сразу получи объяснение и переходи к следующему вопросу.');
    const area=el('div','mt-assessment-hub');panel.append(header,intro,area);
    let list=shuffle7b(practice7b[level]||practice7b.basic),i=0,score=0;
    function draw(){
      area.replaceChildren();
      if(i===list.length){
        area.append(el('strong','', 'Раунд завершён: '+score+' из '+list.length),button('Новый раунд',()=>{list=shuffle7b(list);i=score=0;draw();}));return;
      }
      const [topic,prompt,right,...tail]=list[i],explain=tail.pop(),opts=shuffle7b([right,...tail]);
      const card=el('div','mt-assessment-card');card.style.display='grid';card.style.gap='10px';
      const progress=el('span','mt-assessment-type',topic+' · '+(i+1)+'/'+list.length+' · верно: '+score);
      const q=el('strong','',prompt);q.style.whiteSpace='pre-wrap';
      const feedback=el('p','');feedback.setAttribute('role','status');
      const choices=el('div','mt-assessment-hub');let done=false;
      for(const opt of opts){
        const b=button(opt,()=>{
          if(done)return;done=true;
          for(const node of choices.children){node.disabled=true;if(node.textContent===right){node.style.borderColor='#37ad76';node.textContent='✓ '+node.textContent;}}
          if(opt===right){score++;feedback.textContent='Верно! '+explain;}
          else{b.style.borderColor='#d76666';feedback.textContent='Не совсем. Правильный ответ: '+right+'. '+explain;}
          card.append(button(i+1===list.length?'Результат':'Следующий вопрос →',()=>{i++;draw();},''));
        });b.style.textAlign='left';b.style.whiteSpace='normal';choices.append(b);
      }
      card.append(progress,q,choices,feedback);area.append(card);
    }
    draw();return panel;
  }

  function assessment7b(host,demo=false){
    const sid=user?.id, level='basic';
    const state={dirty:false,timer:null,alive:true};custom7b=state;
    state.dispose=()=>{state.onDispose?.();state.alive=false;clearInterval(state.timer);};
    const active=()=>state.alive&&host.isConnected&&user?.id===sid&&user?.role==='student';
    const heading=el('h2','','Проверочная · Кодирование и алгоритмы');
    const status=el('p','mt-assessment-intro','Загрузка статуса…');status.setAttribute('role','status');
    const content=el('div','mt-assessment-hub');host.append(heading,status,content);
    let delta=0, checking=false,lastPoll=0, phase='';
    function showWaiting(data){
      phase='waiting';content.replaceChildren();
      const when=el('h3','','23 декабря, 14:30 МСК');
      const countdown=el('strong','','');countdown.style.fontSize='clamp(22px,6vw,36px)';
      const wait=el('div','mt-assessment-card');wait.style.display='grid';
      wait.append(el('span','mt-assessment-kicker','ДО НАЧАЛА'),when,countdown,el('p','mt-assessment-intro','6 заданий · 1 балл за каждый верный ответ. Подготовка доступна уже сейчас.'));
      content.append(wait,practicePanel7b(level));
      status.textContent=demo?'Режим демонстрации: результаты не сохраняются.':'Проверочная ещё закрыта · 7Б.';
      const remaining=()=>Math.max(0,opens7b-(Date.now()+delta));
      function tick(){
        if(!active()){clearInterval(state.timer);return;}
        const seconds=Math.ceil(remaining()/1000);
        const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60;
        countdown.textContent=seconds?[h,m,s].map(x=>String(x).padStart(2,'0')).join(' : '):demo?'Время старта':'Проверяю открытие…';
        if(!demo&&(seconds===0||Date.now()-lastPoll>=30000)&&!checking&&Date.now()-lastPoll>4000)void refresh();
      }
      clearInterval(state.timer);state.timer=setInterval(tick,1000);tick();
    }
    function showStart(data){
      phase='ready';clearInterval(state.timer);content.replaceChildren();
      status.textContent='Работа доступна · 7Б.';
      const card=el('div','mt-assessment-card');card.style.display='grid';
      card.append(el('strong','','6 заданий · одна попытка'),el('p','mt-assessment-intro','Выбери один ответ на каждый вопрос. Порядок вопросов и вариантов индивидуальный. По одному вопросу на экране. Если закрыть или свернуть страницу либо переключить вкладку на 7 секунд или больше, при возвращении текущий вопрос будет заменён. Остальные ответы сохраняются.'));
      const start=button(data.started?'Продолжить работу':'Начать проверочную',async()=>{
        start.disabled=true;status.textContent='Открываю работу…';
        try{
          const result=await call7b('start');if(!active())return;
          if(result.submitted||result.state!=='open')return handleStatus(result);
          if(!Array.isArray(result.tasks)||result.tasks.length!==6)throw Error('tasks');
          exam(result);
        }catch{if(active()){status.textContent='Не удалось открыть. Попробуй ещё раз.';start.disabled=false;}}
      },'');card.append(start);content.append(card);
    }
    function handleStatus(data){
      if(!active())return;
      if(data.server_now)delta=Date.parse(data.server_now)-Date.now();
      if(data.submitted){
        phase='submitted';clearInterval(state.timer);state.dirty=false;status.textContent='Работа сдана. Ответы сохранены у учителя.';content.replaceChildren();return;
      }
      if(data.state==='locked'){if(phase!=='waiting')showWaiting(data);return;}
      if(data.state==='open'){if(phase!=='ready')showStart(data);return;}
      if(data.state==='closed'){
        phase='closed';clearInterval(state.timer);status.textContent='Приём ответов завершён.';content.replaceChildren(practicePanel7b(level),button('Обновить статус',refresh));return;
      }
      throw Error('status');
    }
    async function refresh(){
      if(checking||!active())return;checking=true;lastPoll=Date.now();
      try{const d=await call7b('status');if(active())handleStatus(d);}
      catch{if(active()&&phase!=='waiting'){status.textContent='Не удалось загрузить статус. Тренировка доступна.';content.replaceChildren(practicePanel7b(level),button('Обновить статус',refresh));}}
      finally{checking=false;}
    }
    function exam(data){
      phase='exam';clearInterval(state.timer);content.replaceChildren();
      status.textContent='6 заданий · 1 балл за каждый верный ответ. Если уйти со страницы на 7 секунд, текущий вопрос изменится.';
      const key='mt:7b:20261223:'+sid;
      let local={};
      try{local=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
      let tasks=data.tasks, answers={...(data.answers||{})}, index=Math.max(0,Math.min(5,Number.isInteger(local.index)?local.index:0));
      for(const q of tasks){const v=local.answers?.[q.id];if(q.options.some(o=>o.id===v))answers[q.id]=v;}
      let away=local.away||null,busy=false,finished=false;
      // Only a recorded departure can trigger a replacement; never a periodic timer.
      const persist=()=>{try{localStorage.setItem(key,JSON.stringify({index,answers,away}));}catch{}};
      const clear=()=>{try{localStorage.removeItem(key);}catch{}};
      const progress=el('p','','');progress.setAttribute('role','status');
      const feedback=el('p','');feedback.setAttribute('role','status');
      const form=el('div','mt-assessment-hub');
      const nav=el('div','mt-assessment-filters');
      const row=el('div','mt-assessment-filters');
      const save=button('Сохранить черновик',()=>send(false));
      const submit=button('Сдать работу',()=>send(true),'');
      const retry=button('Продолжить проверочную',()=>void returned());retry.hidden=true;
      row.append(save,submit,retry);content.append(progress,nav,form,row,feedback);
      const locked=()=>busy||!!away;
      function draw(){
        const q=tasks[index];nav.replaceChildren();form.replaceChildren();
        progress.textContent='Задание '+(index+1)+' из 6 · Ответы: '+Object.keys(answers).length+' из 6';
        for(const [i,t] of tasks.entries()){
          const b=button(String(i+1)+(answers[t.id]?' ✓':''),()=>{if(locked())return;index=i;persist();draw();},i===index?'':'secondary');
          b.disabled=locked();b.setAttribute('aria-current',i===index?'step':'false');nav.append(b);
        }
        const card=el('fieldset','mt-assessment-card');card.style.display='grid';card.style.gap='8px';card.style.margin='0';
        card.append(el('legend','mt-assessment-type','Задание '+(index+1)+' · '+q.topic));
        const prompt=el('p','',q.prompt);prompt.style.whiteSpace='pre-wrap';card.append(prompt);
        for(const opt of q.options){
          const line=el('label','');line.style.display='flex';line.style.alignItems='start';line.style.gap='10px';line.style.cursor='pointer';
          const input=el('input');input.type='radio';input.name='grade7b-'+q.id;input.value=opt.id;input.checked=answers[q.id]===opt.id;input.style.width='auto';input.disabled=locked();
          input.addEventListener('change',()=>{if(locked())return;answers[q.id]=opt.id;state.dirty=true;persist();draw();});
          const label=el('span','',opt.text);label.style.whiteSpace='pre-wrap';line.append(input,label);card.append(line);
        }
        const next=button('Следующее задание →',()=>{if(!locked()&&index<5){index++;persist();draw();}});next.disabled=locked()||index===5;
        const prev=button('← Предыдущее',()=>{if(!locked()&&index>0){index--;persist();draw();}});prev.disabled=locked()||index===0;
        form.append(card,prev,next);
        save.disabled=submit.disabled=locked();
      }
      function departed(){
        if(finished||phase!=='exam'||away)return;
        away={at:Date.now(),id:tasks[index].id,event:String(Date.now())+'-'+Math.random().toString(36).slice(2)};
        persist();
      }
      async function returned(){
        if(!active()||finished||!away||busy||document.hidden)return;
        const record=away,elapsed=Date.now()-record.at;
        if(!Number.isFinite(elapsed)||elapsed<7000){away=null;persist();draw();return;}
        busy=true;retry.hidden=true;feedback.textContent='Обновляю текущее задание…';draw();
        try{
          const d=await call7b('replace',{task_id:record.id,event_id:record.event,away_ms:elapsed,answers});
          if(!active())return;
          if(d.submitted||d.state!=='open'){finished=true;clear();cleanup();handleStatus(d);return;}
          if(!Array.isArray(d.tasks)||d.tasks.length!==6||!d.answers)throw Error('variant');
          tasks=d.tasks;answers={...d.answers};away=null;state.dirty=false;persist();
          feedback.textContent=d.replaced?'Текущее задание заменено. Остальные ответы сохранены.':'Проверочная восстановлена.';
        }catch{if(active()){feedback.textContent='Не удалось обновить задание. Ответы сохранены на этом устройстве. Повтори попытку.';retry.hidden=false;}}
        finally{busy=false;if(active()&&!finished)draw();}
      }
      function visibility(){if(document.hidden)departed();else void returned();}
      const onHide=()=>departed(), onShow=()=>void returned();
      function cleanup(){document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',onHide);window.removeEventListener('pageshow',onShow);state.onDispose=null;}
      document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',onHide);window.addEventListener('pageshow',onShow);
      state.onDispose=()=>{if(!finished)departed();cleanup();};
      async function send(final){
        if(locked()||!active())return;
        if(final&&!confirm((Object.keys(answers).length<6?'Не на все вопросы дан ответ. ':'')+'Сдать работу окончательно?'))return;
        busy=true;draw();feedback.textContent='Сохраняю…';
        try{
          const d=await call7b(final?'submit':'save',answers);
          if(!active())return;
          if(d.submitted){finished=true;clear();cleanup();state.dirty=false;handleStatus(d);return;}
          if(d.state==='closed'){feedback.textContent='Приём закрыт. Эти изменения не сохранены.';return;}
          if(!d.answers)throw Error('save');
          state.dirty=false;feedback.textContent='Черновик сохранён.';
        }catch{if(active())feedback.textContent='Сохранение не удалось. Ответы остались на экране, попробуй снова.';}
        finally{busy=false;if(active()&&!finished){draw();if(away&&!document.hidden)void returned();}}
      }
      persist();draw();
      if(document.hidden)departed();else if(away)void returned();
    }
    if(demo)showWaiting({state:'locked'});else void refresh();
  }

  async function teacher7b(host,action='results'){
    if(user?.role!=='teacher'||hasPreview())return;
    const generation=++teacher7bEpoch;
    const heading=el('h2','','Проверочная · 7Б класс');
    const status=el('p','mt-assessment-intro','Загрузка…');
    const buttons=el('div','mt-assessment-filters');const details=el('div','mt-assessment-hub');
    host.replaceChildren(heading,status,buttons,details);
    try{
      const data=await call7b(action);
      if(generation!==teacher7bEpoch||host.classList.contains('hidden')||user?.role!=='teacher')return;
      status.textContent=({locked:'Откроется автоматически 23 декабря в 14:30 МСК. Тренировка уже доступна.',open:'Проверочная открыта для 7Б.',closed:'Приём завершён.'})[data.state];
      buttons.append(button('Сданные работы',()=>teacher7b(host,'results')),
        button('Посмотреть задания',()=>teacher7b(host,'preview-basic')));
      if(data.state==='open')buttons.append(button('Завершить приём',()=>{if(confirm('Закрыть приём ответов 7Б класса?'))void teacher7b(host,'close');}));
      if(data.state==='closed')buttons.append(button('Возобновить приём',()=>{if(confirm('Возобновить приём 7Б класса?'))void teacher7b(host,'resume');}));
      details.append(el('p','mt-assessment-intro','Шкала: 5–6 = 5; 4 = 4; 3 = 3; 0–2 = 2. В электронный журнал оценки не отправляются.'));
      function renderQuestions(target,tasks,answers){
        for(const [i,q] of (tasks||[]).entries()){
          const card=el('div','mt-assessment-card');card.style.display='grid';
          const prompt=el('strong','',(i+1)+'. '+q.prompt);prompt.style.whiteSpace='pre-wrap';
          card.append(prompt);
          for(const opt of q.options){
            const correct=opt.id===q.correct,selected=answers&&answers[q.id]===opt.id;
            const line=el('p','',(correct?'✓ ':selected?'✗ ':'')+opt.text+(selected?' · ответ ученика':''));
            if(correct)line.style.color='#37ad76';if(selected&&!correct)line.style.color='#e56868';card.append(line);
          }
          target.append(card);
        }
      }
      if(data.tasks)renderQuestions(details,data.tasks,null);
      if(data.results){
        const submitted=data.results.filter(r=>r.submitted_at);
        details.append(el('strong','','Сдано: '+submitted.length+' · начали: '+data.results.length));
        if(!data.results.length)details.append(el('p','mt-assessment-intro','Работ пока нет.'));
        for(const r of data.results){
          const card=el('details','mt-assessment-card');card.style.display='block';
          card.append(el('summary','',r.name+' · '+label7b[r.level]+' · '+(r.submitted_at?r.score+'/6 · оценка '+r.grade:'в процессе')));
          if(r.submitted_at)renderQuestions(card,r.tasks,r.answers);details.append(card);
        }
      }
    }catch{if(generation===teacher7bEpoch){status.textContent='Не удалось загрузить проверочную.';buttons.append(button('Повторить',()=>teacher7b(host,action)));}}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    const base=byId('teacherGrade11Tab'),baseView=byId('teacherGrade11View');
    if(!base||!baseView||byId('teacherGrade7bTab'))return;
    const tb=base.cloneNode(false);tb.id='teacherGrade7bTab';tb.textContent='Проверочная · 7Б';tb.setAttribute('aria-controls','teacherGrade7bView');tb.setAttribute('aria-selected','false');base.after(tb);
    const tv=baseView.cloneNode(false);tv.id='teacherGrade7bView';tv.setAttribute('aria-labelledby',tb.id);tv.classList.add('hidden');baseView.after(tv);
    const previous=selectTeacherTab;
    selectTeacherTab=function(key){
      if(user?.role!=='teacher'||hasPreview())return;
      previous(key);
      tv.classList.toggle('hidden',key!=='grade7b');tb.setAttribute('aria-selected',String(key==='grade7b'));
      if(key==='grade7b')void teacher7b(tv);else{teacher7bEpoch++;tv.replaceChildren();}
    };
    tb.onclick=()=>selectTeacherTab('grade7b');
    const reset=grade10Reset;
    grade10Reset=function(){reset();teacher7bEpoch++;tv.classList.add('hidden');tv.replaceChildren();tb.setAttribute('aria-selected','false');};
  });

  window.MTStudentAssessments={open,close,canLeave};
})();

