(() => {
  'use strict';
  const app=$('app'), header=$('mtHeaderActions');
  if(!app || !header) return;
  const ico=(d)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
  const person=ico('<circle cx="12" cy="8" r="3.1"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>');
  const book=ico('<path d="M12 5.5c-2.5-1.5-5.5-1.8-9-1v14c3.5-.8 6.5-.5 9 1 2.5-1.5 5.5-1.8 9-1v-14c-3.5-.8-6.5-.5-9 1m0 0v14"/>');
  const checks=ico('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2m-6 10 2 2 4-5"/>');
  const trainerIcon=ico('<path d="m9 6-6 6 6 6m6-12 6 6-6 6m-2-15-2 18"/>');
  const gear=ico('<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="7"/>');
  const exit=ico('<path d="M11 4H5v16h6m4-12 4 4-4 4m4-4H9"/>');
  header.insertAdjacentHTML('beforeend',`<div id="mtProfileMenu" hidden><button type="button" class="secondary mt-profile-button" id="mtProfileToggle" aria-expanded="false" aria-controls="mtProfilePopup"><span class="mt-head-label"><b id="mtHeaderStudent"></b><small id="mtHeaderClass"></small></span><span class="mt-avatar" data-mt-avatar>${person}</span><span class="mt-down" aria-hidden="true"></span></button><div id="mtProfilePopup" hidden><button type="button" data-mt-go="profile">${person} Личный кабинет</button><button type="button" data-mt-go="settings">${gear} Настройки</button><button type="button" data-mt-go="logout">${exit} Выйти</button></div></div>`);
  app.querySelector('.grid').insertAdjacentHTML('beforebegin',`
    <nav id="mtStudentNav" aria-label="Разделы ученика" hidden><button type="button" data-mt-go="learning">${book} Обучение</button><button type="button" data-mt-go="assessments">${checks} Промежуточный контроль</button><button type="button" data-mt-go="trainers">${trainerIcon} Тренажёры</button></nav>
    <section id="mtProfilePane" class="mt-pane" aria-labelledby="mtProfileTitle" hidden>
      <div class="mt-panel mt-profile-summary"><div class="mt-avatar mt-avatar-large" data-mt-avatar>${person}</div><div class="mt-person-copy"><p class="mt-eyebrow">ЛИЧНЫЙ КАБИНЕТ</p><h1 id="mtProfileTitle"></h1><p id="mtProfileDetails"></p></div><div class="mt-photo-actions"><label for="mtPhotoInput" class="mt-photo-label">Изменить фото</label><input id="mtPhotoInput" type="file" accept="image/jpeg,image/png,image/webp" class="mt-visually-hidden"><button id="mtRemovePhoto" type="button" class="secondary" hidden>Удалить фото</button><p class="small" id="mtPhotoStatus" role="status"></p></div></div>
      <div class="mt-stat-grid" id="mtStats"></div>
      <section class="mt-panel mt-course-progress"><div class="mt-section-head"><div><p class="mt-eyebrow">УЧЕБНЫЙ ПРОГРЕСС</p><h2>Мои курсы</h2></div><button class="secondary" type="button" data-mt-go="learning">Перейти к обучению →</button></div><div id="mtProfileCourses"></div></section>
    </section>
    <section id="mtSettingsPane" class="mt-pane" aria-labelledby="mtSettingsTitle" hidden>
      <div class="mt-panel mt-section-head"><div><p class="mt-eyebrow">ЛИЧНЫЙ КАБИНЕТ</p><h1 id="mtSettingsTitle">Настройки</h1><p class="small">Уведомления и безопасность аккаунта.</p></div><button type="button" class="secondary" data-mt-go="profile">К профилю</button></div>
      <div class="mt-settings-grid"><section class="mt-panel"><span class="mt-chip">УВЕДОМЛЕНИЯ</span><h2>Telegram</h2><p>Бот сообщит, когда работу зачтут или вернут на доработку. Показывать ли оценку в Telegram, решаешь ты.</p><div id="mtTelegramSlot"></div><p id="mtTelegramUnavailable" class="small" hidden>Подключение пока недоступно.</p></section>
      <section class="mt-panel"><span class="mt-chip">БЕЗОПАСНОСТЬ</span><h2>Пароль</h2><p>При смене понадобится текущий пароль.</p><button id="mtPasswordOpen" class="secondary" type="button">Сменить пароль</button></section></div>
    </section>
    <section id="mtAssessPane" class="mt-pane" aria-label="Промежуточный контроль" hidden></section>
    <section id="mtTrainersPane" class="mt-pane" aria-label="Тренажёры" hidden><div class="mt-panel"><div class="mt-section-head"><div><p class="mt-eyebrow">ПРАКТИКА</p><h1>Тренажёры</h1><p class="small">Учись и создавай без оценок. Работы творческих редакторов остаются на устройстве.</p></div></div>
      <div class="mt-trainer-grid">
        <article class="mt-trainer-card"><div class="mt-trainer-art mt-art-python" aria-hidden="true">${trainerIcon}<span>01</span></div><p class="mt-eyebrow">ПРОГРАММИРОВАНИЕ</p><h2>Python</h2><p>Пиши код и проверяй его работу прямо здесь.</p><div class="mt-trainer-actions"><button type="button" id="mtOpenPython">Запустить</button><a href="python-trainer.html?v=20261222" target="_blank" rel="noopener">В отдельной вкладке ↗</a></div></article>
        <article class="mt-trainer-card"><div class="mt-trainer-art mt-art-vector" aria-hidden="true">${ico('<path d="M5 18C5 5 19 5 19 18"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M5 8h14M5 5v6M19 5v6"/>')}<span>02</span></div><p class="mt-eyebrow">ДИЗАЙН · 2D</p><h2>Векторная графика</h2><p>Рисуй кистями и пером, редактируй узлы, работай со слоями, цветом и текстурой.</p><div class="mt-trainer-actions"><a class="mt-trainer-open" href="vector-trainer.html?v=20261225-v2" target="_blank" rel="noopener">Открыть редактор ↗</a></div></article>
        <article class="mt-trainer-card"><div class="mt-trainer-art mt-art-sculpt" aria-hidden="true">${ico('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/><path d="m7.5 4.5 9 5v10"/>')}<span>03</span></div><p class="mt-eyebrow">ЦИФРОВАЯ ЛЕПКА · 3D</p><h2>3D-скульптинг</h2><p>Работай с кистями, сеткой и локальными участками модели. Лепи, сглаживай и экспортируй объёмные формы.</p><div class="mt-trainer-actions"><a class="mt-trainer-open" href="sculpt-trainer.html?v=20261225-v2" target="_blank" rel="noopener">Открыть мастерскую ↗</a></div></article>
      </div><div id="mtTrainersFrame"></div><p class="small mt-trainer-note">Векторная и 3D-мастерские открываются отдельно, чтобы не замедлять уроки. 3D требует поддержки WebGL. Экспортируй свои проекты перед выходом, особенно на общих компьютерах.</p></div></section>
  `);
  const slot=$('mtTelegramSlot');
  if($('studentTelegramButton'))slot.append($('studentTelegramButton'));
  const pd=document.createElement('dialog');pd.id='mtPasswordDialog';pd.setAttribute('aria-labelledby','mtPasswordTitle');
  pd.innerHTML=`<div class="mt-section-head"><div><p class="mt-eyebrow">БЕЗОПАСНОСТЬ</p><h2 id="mtPasswordTitle">Смена пароля</h2></div><button class="secondary" type="button" id="mtPasswordClose">Закрыть</button></div>
  <form><label for="mtCurrentPassword">Текущий пароль</label><input type="password" id="mtCurrentPassword" autocomplete="current-password" maxlength="128" required><label for="mtNewPassword">Новый пароль</label><input type="password" id="mtNewPassword" autocomplete="new-password" minlength="8" maxlength="128" required><label for="mtConfirmPassword">Повтори новый пароль</label><input type="password" id="mtConfirmPassword" autocomplete="new-password" minlength="8" maxlength="128" required><p class="small" id="mtPasswordStatus" role="status"></p><button type="submit" id="mtPasswordSave">Сохранить пароль</button></form>`;
  document.body.append(pd);
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
  const account=()=>!app.classList.contains('hidden')&&user?.role==='student'?user:null;
  const lessonKeys=['studentWelcomeCard','studentResultsCard','studentLessonsCard','studentLessonCard'];
  function headerName(name){
    const words=String(name??'').trim().split(/\s+/).filter(Boolean);
    // Keep surname + given name from the school format (Фамилия Имя Отчество).
    if(words.length===3){
      const patronymic=/(?:ович|евич|овна|евна|ична|инична|ильич|фомич)$/iu;
      // Some old imports use Имя Отчество Фамилия.
      if(patronymic.test(words[1])&&!patronymic.test(words[2]))return [words[2],words[0]].join(' ');
    }
    return words.slice(0,2).join(' ');
  }
  const nameClass=u=>u.classNumber?teacherClassName(u.classNumber,u.classLetter):'Класс не назначен';
  let owner=null,mode='learning',photo='', photoVersion=0, photoBusy=false, passwordBusy=false, syncing=false;
  const bucketName='student-avatars-v1';
  const avatars=()=>document.querySelectorAll('[data-mt-avatar]');
  function paintAvatar(blob){
    if(photo)URL.revokeObjectURL(photo);
    photo=blob?URL.createObjectURL(blob):'';
    for(const node of avatars()){
      if(photo){const img=el('img');img.src=photo;img.alt='';node.replaceChildren(img);}
      else node.innerHTML=person;
    }
    $('mtRemovePhoto').hidden=!photo || previewMode;
  }
  async function loadAvatar(){
    const who=owner, version=++photoVersion;
    if(!who||previewMode||!supabaseClient)return;
    try{
      const {data,error}=await supabaseClient.storage.from(bucketName).download(who.id+'/avatar.jpg');
      if(!error && data?.size && version===photoVersion && owner===who && account()===who)paintAvatar(data);
    }catch{}
  }
  function toggleMenu(on){
    $('mtProfilePopup').hidden=!on;
    $('mtProfileToggle').setAttribute('aria-expanded',String(on));
  }
  $('mtProfileToggle').onclick=()=>toggleMenu($('mtProfilePopup').hidden);
  document.addEventListener('click',e=>{if(!$('mtProfileMenu').contains(e.target))toggleMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('mtProfilePopup').hidden){toggleMenu(false);$('mtProfileToggle').focus();}});
  document.addEventListener('click',e=>{
    const goal=e.target.closest('[data-mt-go]');if(!goal||!account())return;
    toggleMenu(false);
    if(goal.dataset.mtGo==='logout'){if(mode!=='assessments'||window.MTStudentAssessments?.canLeave?.()!==false)$('exit').click();return;}
    navigate(goal.dataset.mtGo,true);
  });
  function stat(n,title,note){
    const card=el('article',null,'mt-panel mt-stat');
    card.append(el('span',title,'mt-stat-label'),el('strong',n),el('small',note));return card;
  }
  function renderProfile(){
    const who=account();if(!who)return;
    $('mtProfileTitle').textContent=who.name;
    $('mtProfileDetails').textContent=[nameClass(who),who.studyLevel?studyLevelName(who.studyLevel):'',who.studyGroup?'Группа '+who.studyGroup:''].filter(Boolean).join(' · ');
    const courses=Object.entries(studentVisibleCourses()).map(([key,c])=>({key,c,total:c.lessons.filter(l=>!l.practiceOnly).length,done:c.lessons.filter(l=>!l.practiceOnly&&who.progress[key]?.[l.id]?.done).length}));
    const total=courses.reduce((a,x)=>a+x.total,0), done=courses.reduce((a,x)=>a+x.done,0);
    const reviews=[...(who.lessonReviews?.values()||[])].filter(r=>r.kind==='lesson'||!r.kind);
    const reviewKnown=who.lessonReviews instanceof Map && who.reviewEnabled!==false;
    const pending=reviews.filter(r=>r.status==='pending_review').length;
    const revise=reviews.filter(r=>r.status==='incorrect').length;
    $('mtStats').replaceChildren(stat(courses.length,'Мои курсы','Школьные и дополнительные'),stat(done+' / '+total,'Завершено занятий',total?Math.round(done/total*100)+'% учебного плана':'Пока нет занятий'),stat(studentScore(),'Баллы за занятия','За завершённые модули'),stat(reviewKnown?pending:'—','На проверке',reviewKnown?(revise?'На доработке: '+revise:'Нет работ на доработке'):'Статусы пока недоступны'));
    const host=$('mtProfileCourses');
    host.replaceChildren(...courses.map(({key,c,total,done})=>{
      const row=el('article',null,'mt-course-row'), details=el('div'), label=el('b',c.title);
      const group=el('small',key.startsWith('extra_')?'Дополнительный курс':key==='ege'?'Электив':'Школьная программа');
      details.append(label,group);
      const meter=el('progress');meter.value=done;meter.max=total||1;meter.setAttribute('aria-label',c.title+': '+done+' из '+total+' занятий');
      const action=el('button','Открыть','secondary');action.type='button';action.onclick=()=>{navigate('learning',true);switchTrack(key);};
      row.append(details,meter,el('small',done+' / '+total),action);return row;
    }));
    if(!courses.length)host.append(el('p','Курсы пока не назначены. Можно открыть витрину во вкладке «Обучение».','small'));
  }
  function navigate(next,focus=false,force=false){
    if(!account()||!['profile','settings','learning','assessments','trainers'].includes(next))return;
    if(!force&&next===mode){if(next==='profile')renderProfile();return;}
    if(mode==='assessments'){
      if(!force&&window.MTStudentAssessments?.canLeave?.()===false)return;
      window.MTStudentAssessments?.close();
    }
    mode=next;
    app.dataset.mtPage=mode;
    $('mtProfilePane').hidden=mode!=='profile';
    $('mtSettingsPane').hidden=mode!=='settings';
    $('mtAssessPane').hidden=mode!=='assessments';
    $('mtTrainersPane').hidden=mode!=='trainers';

    for(const b of $('mtStudentNav').querySelectorAll('button')){
      if(b.dataset.mtGo===mode)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    }
    if(mode==='profile')renderProfile();
    if(mode==='learning'&&!force)showStudentCourseMode('mine');
    if(mode==='assessments'){
      if(window.MTStudentAssessments)window.MTStudentAssessments.open($('mtAssessPane'));
      else $('mtAssessPane').textContent='Не удалось открыть список работ. Обнови страницу.';
    }
    if(focus){
      const target=mode==='profile'?$('mtProfileTitle'):mode==='settings'?$('mtSettingsTitle'):mode==='assessments'?$('mtAssessPane'):mode==='trainers'?$('mtTrainersPane'):$('studentCourseNavigation').querySelector('h2');
      if(target){target.tabIndex=-1;target.focus({preventScroll:true});}
      window.scrollTo(0,0);
    }
  }
  $('mtOpenPython').onclick=()=>{
    if(!account()||mode!=='trainers')return;
    const host=$('mtTrainersFrame');
    if(!host.querySelector('iframe')){
      const f=document.createElement('iframe');f.src='python-trainer.html?v=20261222';f.title='Тренажёр Python';f.style.cssText='display:block;width:100%;height:900px;border:0;border-radius:12px;margin-top:16px;background:#181c24';host.append(f);
    }
    host.scrollIntoView({block:'start',behavior:'smooth'});
  };
  const practiceResources={
    vector:{href:'vector-trainer.html?v=20261225-v2',label:'Векторная мастерская',note:'Создай векторный рисунок: контуры, заливки и геометрические фигуры. Скачай результат как файл, чтобы использовать в проекте.'},
    sculpt:{href:'sculpt-trainer.html?v=20261225-v2',label:'3D-мастерская',note:'Попробуй базовые приёмы лепки без установки программы: поворот, изменение формы, кисти и сглаживание. Экспортируй модель. Для специальных возможностей Blender или ZBrush используй соответствующую программу.'}
  };
  function practiceResource(kind,note){
    const resource=practiceResources[kind], box=el('aside',null,'mt-lesson-resource');
    box.dataset.mtPracticeResource=kind;
    const text=el('div');text.append(el('strong','Попробуй в тренажёрах'),el('p',note||resource.note,'small'));
    const link=el('a',resource.label+' ↗','mt-trainer-open');
    link.href=resource.href;link.target='_blank';link.rel='noopener';box.append(text,link);return box;
  }
  const sculptPractice={
    extra_zbrush_bridge01:'Начни со сферы. Вращай камеру, приблизь модель, включи сетку и сравни геометрию со сглаженной поверхностью.',
    extra_zbrush_l01:'Попробуй добавить и убрать объём кистями. Отмени изменения и сравни результат с исходной сферой.',
    extra_zbrush_l02:'Слепи голову из крупной формы: сначала силуэт, затем подбородок и щёки. Не переходи к мелким деталям слишком рано.',
    extra_zbrush_bridge02:'Поверни форму в профиль: проработай силуэт с нескольких сторон, проверь пропорции.',
    extra_zbrush_l03:'Включи симметрию. Измени одну сторону, сравни отражённую форму и проверь её в профиль.',
    extra_zbrush_l04:'Выдели локальный участок сетки. Проработай глазницы или нос мелкой кистью, не затрагивая остальную модель.',
    extra_zbrush_bridge03:'Сформируй крупные массы лица, затем выдели участок и сгладь переходы.',
    extra_zbrush_l05:'Проверь выделение полигонов: ограничь действие кисти выделенной областью. Сравни лепку с обычной.',
    extra_zbrush_l06:'Сравни действие лепки и сглаживания на краях формы. Уменьши размер кисти для деталей.',
    extra_zbrush_bridge04:'Сглаживай крупные поверхности, сохраняя нужные детали. Сравни форму до и после.',
    extra_zbrush_l07:'Подбери материал и ракурс. Включи сетку, затем верни сплошное отображение и оцени силуэт.',
    extra_zbrush_l08:'Заверши собственный бюст или персонажа, проверь сетку и экспортируй OBJ. Сохрани также редактируемый проект.'
  };
  function resourceForLesson(course,lesson){
    if(!lesson)return null;
    if(course==='extra_zbrush')return {kind:'sculpt',note:sculptPractice[lesson.id]||practiceResources.sculpt.note};
    if(course==='extra_blender'&&['extra_blender_bridge01','extra_blender_l01','extra_blender_bridge02'].includes(lesson.id))return {kind:'sculpt',note:'Потренируй вращение камеры и восприятие объёмной формы в 3D-мастерской. Это упражнение на пространственное мышление, не замена полигональному моделированию Blender.'};
    if(course==='extra_landing'&&['extra_landing_l03','extra_landing_l06','extra_landing_bridge04'].includes(lesson.id)){
      const notes={
        extra_landing_l03:'Создай набор фигур в цветах будущего сайта. Сравни контраст светлого и тёмного текста, подбери единую палитру.',
        extra_landing_l06:'Нарисуй собственную иконку. Экспортируй SVG и PNG, сравни файлы при увеличении и выбери формат для своего сайта.',
        extra_landing_bridge04:'Собери оригинальную иллюстрацию из фигур, кривых и текстур. Сохрани проект и экспортируй изображение для лендинга.'
      };return {kind:'vector',note:notes[lesson.id]};
    }
    if(/цветов(?:ая|ые)|кодировани[ея] цвета|графическ(?:их|ие|ого) данных|растровая графика|растрового изображения|векторн(?:ая|ой|ые|ых) график/i.test(lesson.title||''))return {kind:'vector',note:'Собери рисунок из фигур и поменяй их цвета. Экспортируй SVG и PNG, чтобы увидеть отличие векторного изображения от растрового. Расчёт объёма растровых данных выполни отдельно по заданию.'};
    return null;
  }
  const originalLessonRender=renderLesson;
  renderLesson=function(...args){
    const result=originalLessonRender.apply(this,args);
    if(!account())return result;
    const lesson=studentVisibleCourses()[track]?.lessons.find(x=>x.id===lessonId);
    const head=$('lessonHeadline'), body=$('lessonContent');
    if(head&&body){
      body.querySelectorAll('[data-mt-practice-resource]').forEach(x=>x.remove());
      const resource=resourceForLesson(track,lesson);
      if(resource)head.after(practiceResource(resource.kind,resource.note));
    }
    return result;
  };
  const originalShowcaseRender=renderShowcaseCards;
  renderShowcaseCards=function(...args){
    const result=originalShowcaseRender.apply(this,args);
    if(!account())return result;
    for(const [key,kind,note] of [
      ['extra_zbrush','sculpt','Основы лепки можно отработать в браузере без установки ZBrush.'],
      ['extra_blender','sculpt','Для знакомства с объёмом и вращением модели доступна 3D-мастерская.'],
      ['extra_landing','vector','Иконки и иллюстрации для лендинга можно сделать в векторной мастерской.']
    ]){
      const card=$('showcaseCards').querySelector('[data-showcase-id="'+key+'"]')?.closest('.showcase-card');
      if(card&&!card.querySelector('[data-mt-practice-resource]'))card.querySelector('.showcase-actions')?.before(practiceResource(kind,note));
    }
    return result;
  };
  function sync(){
    if(syncing)return;syncing=true;
    try{
      const who=account();
      if(who===owner)return;
      if(mode==='assessments')window.MTStudentAssessments?.close();
      $('mtTrainersFrame').replaceChildren();
      owner=who; photoVersion++;photoBusy=false;
      pd.close();toggleMenu(false);paintAvatar(null);
      $('mtPhotoStatus').textContent='';$('mtPhotoInput').value='';$('mtPhotoInput').disabled=false;
      $('mtRemovePhoto').disabled=false;
      $('mtProfileMenu').hidden=$('mtStudentNav').hidden=!who;
      document.body.classList.toggle('mt-student-session',!!who);
      if(!who){
        mode='learning';delete app.dataset.mtPage;
        for(const id of ['mtProfilePane','mtSettingsPane','mtAssessPane','mtTrainersPane'])$(id).hidden=true;
        $('mtHeaderStudent').textContent=$('mtHeaderClass').textContent='';
        for(const id of ['mtProfileTitle','mtProfileDetails','mtStats','mtProfileCourses'])$(id).replaceChildren();
        return;
      }
      const shortName=headerName(who.name);
      $('mtHeaderStudent').textContent=shortName;
      $('mtProfileToggle').setAttribute('aria-label',shortName+' · '+nameClass(who)+' · Меню профиля');
      $('mtHeaderClass').textContent=nameClass(who);
      $('mtPhotoInput').disabled=previewMode;
      $('mtPhotoStatus').textContent=previewMode?'В демо фото не сохраняется.':'Фото видно только тебе.';
      navigate('learning',false,true);
      void loadAvatar();
    } finally {syncing=false;}
  }
  for(const node of [app,$('demoControls'),$('headerName')])
    new MutationObserver(sync).observe(node,{attributes:node!==$('headerName'),attributeFilter:node!==$('headerName')?['class']:undefined,childList:node===$('headerName')});
  new MutationObserver(()=>{const t=$('studentTelegramButton');$('mtTelegramUnavailable').hidden=!!t&&!t.hidden;}).observe(slot,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  $('mtTelegramUnavailable').hidden=!!$('studentTelegramButton')&&!$('studentTelegramButton').hidden;
  const renderCourses=renderStudentTracks;
  renderStudentTracks=function(...args){
    const value=renderCourses.apply(this,args);sync();if(mode==='profile')renderProfile();return value;
  };

  async function preparedPhoto(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Выбери JPG, PNG или WebP до 8 МБ.');
    const bmp=await createImageBitmap(file);
    try{
      if(!bmp.width||!bmp.height)throw Error('Не удалось открыть изображение.');
      const square=Math.min(bmp.width,bmp.height), canvas=document.createElement('canvas');
      canvas.width=canvas.height=256;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#24342f';ctx.fillRect(0,0,256,256);
      ctx.drawImage(bmp,(bmp.width-square)/2,(bmp.height-square)/2,square,square,0,0,256,256);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.84));
      if(!blob || blob.size>131072)throw Error('Не удалось подготовить изображение.');
      return blob;
    }finally{bmp.close();}
  }
  async function updatePhoto(file){
    const who=account();if(!who || previewMode || photoBusy)return;
    photoBusy=true;photoVersion++;
    const status=$('mtPhotoStatus');status.textContent=file?'Сохраняем фото…':'Удаляем фото…';
    $('mtPhotoInput').disabled=$('mtRemovePhoto').disabled=true;
    try{
      const blob=file?await preparedPhoto(file):null;
      if(account()!==who || previewMode)return;
      const bucket=supabaseClient.storage.from(bucketName),path=who.id+'/avatar.jpg';
      const result=blob?await bucket.upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'0'}):await bucket.remove([path]);
      if(result.error)throw result.error;
      if(account()===who){paintAvatar(blob);status.textContent=blob?'Фото обновлено. Оно видно только тебе.':'Фото удалено.';}
    }catch(e){if(account()===who)status.textContent=e instanceof Error&&/^(Выбери|Не удалось подготовить)/.test(e.message)?e.message:'Не удалось сохранить изменение. Попробуй другое изображение или повтори позже.';}
    finally{if(account()===who){
      photoBusy=false;$('mtPhotoInput').disabled=$('mtRemovePhoto').disabled=false;$('mtPhotoInput').value='';
    }}
  }
  $('mtPhotoInput').onchange=e=>{const file=e.target.files?.[0];if(file)void updatePhoto(file);};
  $('mtRemovePhoto').onclick=()=>void updatePhoto(null);
  $('mtPasswordOpen').onclick=()=>{if(!account()||pd.open)return;
    pd.querySelector('form').reset();$('mtPasswordStatus').textContent=previewMode?'В демо пароль не меняется.':'Минимум 8 символов.';
    $('mtPasswordSave').disabled=previewMode||passwordBusy;pd.showModal();};
  $('mtPasswordClose').onclick=()=>pd.close();
  pd.addEventListener('close',()=>pd.querySelector('form').reset());
  pd.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    const who=account();if(!who||previewMode||passwordBusy)return;
    const msg=$('mtPasswordStatus'),button=$('mtPasswordSave');
    const current=$('mtCurrentPassword').value, next=$('mtNewPassword').value;
    if(next.length<8||next.length>128){msg.textContent='Пароль должен содержать 8–128 символов.';return;}
    if(next!==$('mtConfirmPassword').value){msg.textContent='Пароли не совпадают.';return;}
    if(next===current){msg.textContent='Выбери пароль, отличный от текущего.';return;}
    passwordBusy=true;button.disabled=true;msg.textContent='Сохраняем…';
    let passwordWasSaved=false, loginName=who.username||'';
    try {
      const confirmed=await supabaseClient.auth.getSession();
      if(account()!==who)return;
      const previousUser=confirmed.data?.session?.user;
      const email=previousUser?.email;
      if(confirmed.error||previousUser?.id!==who.id||!email)throw Error('Missing active session');
      loginName=email.split('@')[0];
      const {error}=await supabaseClient.auth.updateUser({password:next,current_password:current});
      if(error)throw error;
      passwordWasSaved=true;
      if(account()!==who)return;
      pd.querySelector('form').reset();
      if(pd.open)msg.textContent='Обновляем сеанс…';

      // Do not automatically switch back if another login happened in the meantime.
      const currentSession=await supabaseClient.auth.getSession();
      if(account()!==who)return;
      const sessionUserId=currentSession.data?.session?.user?.id;
      if(sessionUserId && sessionUserId!==who.id)throw Error('Account changed');
      if(currentSession.error||sessionUserId!==who.id)throw Error('Session no longer available');
      const {data:renewed,error:renewError}=await supabaseClient.auth.signInWithPassword({email,password:next});
      if(account()!==who)return;
      if(renewError||renewed?.user?.id!==who.id||renewed?.session?.user?.id!==who.id||!renewed.session.access_token){
        throw Error('Fresh session unavailable');
      }
      const {data:profile,error:profileError}=await fetchAuthProfile(who.id);
      if(account()!==who)return;
      if(profileError||profile?.id!==who.id||profile.must_change_password!==false)throw Error('Fresh profile unavailable');
      activeProfile=profile;
      if(pd.open)msg.textContent='Пароль изменён.';
    }catch(error){
      if(account()!==who)return;
      if(passwordWasSaved){if(pd.open)pd.close();returnToPasswordSignIn(loginName);}
      else if(pd.open)msg.textContent=error.code==='invalid_credentials'?'Проверь текущий пароль.':'Не удалось изменить пароль. Проверь текущий пароль или войди заново.';
    }finally{passwordBusy=false;if(account()===who)button.disabled=false;}
  };
  sync();
  window.MTStudentTour?.mount({account,navigate,toggleMenu,mode:()=>mode,isDemo:()=>previewMode});
})();
