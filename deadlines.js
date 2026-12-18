// Load after the main MyTraectory script (classic-script scope, not a module).
(() => {
  'use strict';
  const $d = id => document.getElementById(id);
  const roster = $d('teacherRosterView');
  const welcome = $d('studentWelcomeCard');
  if (!roster || !welcome || $d('mtDeadlineTeacher')) return;

  const section = document.createElement('details');
  section.className = 'course-overview mt-deadline-teacher';
  section.id = 'mtDeadlineTeacher';
  section.innerHTML = `
    <summary>Сроки сдачи</summary>
    <p class="small">Назначь срок для школьного занятия или электива. Ученики, которые ещё не сдали работу, увидят её в своём кабинете.</p>
    <p id="mtDeadlineState" class="small" role="status"></p>
    <button id="mtDeadlineRetry" class="secondary hidden" type="button">Проверить подключение</button>
    <form id="mtDeadlineForm" class="mt-deadline-form hidden">
      <div><label for="mtDeadlineClass">Класс</label><select id="mtDeadlineClass" required></select></div>
      <div id="mtDeadlineGroupField"><label for="mtDeadlineGroup">Группа</label><select id="mtDeadlineGroup"></select></div>
      <div id="mtDeadlineLevelField"><label for="mtDeadlineLevel">Уровень</label><select id="mtDeadlineLevel"><option value="">Оба уровня</option><option value="basic">Базовый</option><option value="advanced">Углублённый</option></select></div>
      <div class="mt-deadline-lesson"><label for="mtDeadlineLesson">Занятие</label><select id="mtDeadlineLesson" required></select></div>
      <div><label for="mtDeadlineDue">Сдать до (мск)</label><input id="mtDeadlineDue" type="datetime-local" required></div>
      <div class="mt-deadline-submit"><button id="mtDeadlineSave" type="submit">Сохранить срок</button></div>
      <p id="mtDeadlineNote" class="small mt-deadline-lesson"></p>
    </form>
    <div id="mtDeadlineAssigned"></div>`;
  roster.insertBefore(section, $d('teacherStats'));
  const pupil = document.createElement('section');
  pupil.id = 'mtDeadlinePupil';
  pupil.className = 'mt-deadline-student hidden';
  pupil.setAttribute('aria-labelledby','mtDeadlineTitle');
  pupil.innerHTML = '<h2 id="mtDeadlineTitle">Сроки сдачи</h2><div id="mtDeadlinePending" aria-live="polite"></div>';
  const info=$d('classPlanInfo');
  if (info) info.after(pupil); else welcome.append(pupil);

  const classSelect=$d('mtDeadlineClass');
  const groupSelect=$d('mtDeadlineGroup');
  const levelSelect=$d('mtDeadlineLevel');
  const lessonSelect=$d('mtDeadlineLesson');
  const dueInput=$d('mtDeadlineDue');
  const form=$d('mtDeadlineForm');
  const status=$d('mtDeadlineState');
  const assigned=$d('mtDeadlineAssigned');
  const saveButton=$d('mtDeadlineSave');
  const retryButton=$d('mtDeadlineRetry');
  const fmt=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const fmtValue=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  let teacherBusy=false, teacherSeq=0, pupilSeq=0, pupilRows=[], pupilId=null, pupilMissing=false, pupilLoading=false;
  const realRole = role => user?.role === role && !previewMode ? user.id : null;
  const missing = err => ['PGRST202','42883'].includes(err?.code);
  const displayDate = value => fmt.format(new Date(value)) + ' мск';
  const localDate = value => fmtValue.format(new Date(value)).replace(' ','T');
  const opt = (label,value) => new Option(label,String(value));
  classSelect.replaceChildren(opt('Выбери класс',''),...CLASS_SELECT_OPTIONS.map(([id,label])=>opt(label,id)));

  function courseCandidates() {
    const {classNumber, classLetter}=parseClassKey(classSelect.value);
    if (!classNumber) return [];
    const group=Number(groupSelect.value)||null, level=levelSelect.value;
    const forLevel = studyLevel => {
      const courses=getCoursesForClass(classNumber,studyLevel,group,null,classLetter);
      return Object.entries(courses).flatMap(([course,c])=>c.lessons.map(l=>({
        key:course+'|'+l.id,course,id:l.id,title:l.title
      })));
    };
    if (classNumber<8 || (classNumber===8 && classLetter==='a') || classNumber===9) return forLevel(null);
    if (level) return forLevel(level);
    const advanced=new Map(forLevel('advanced').map(l=>[l.key,l.title]));
    return forLevel('basic').filter(l=>advanced.get(l.key)===l.title);
  }

  function populateLessons() {
    const choices=courseCandidates();
    const old=lessonSelect.value;
    lessonSelect.replaceChildren(opt('Выбери занятие',''),...choices.map(l=>opt((l.course==='ege'?'Электив · ':'')+l.title,l.key)));
    if (choices.some(l=>l.key===old)) lessonSelect.value=old;
    lessonSelect.disabled=!choices.length;
    saveButton.disabled=teacherBusy||!choices.length;
    const {classNumber,classLetter}=parseClassKey(classSelect.value);
    $d('mtDeadlineNote').textContent = !classSelect.value ? '' : choices.length
      ? ((classNumber===10 && !Number(groupSelect.value))?'Для занятия электива выбери конкретную группу.':'')
      : ((classNumber===10 || classNumber===11 || (classNumber===8 && classLetter==='b')) && !levelSelect.value)
        ? 'Для этого плана выбери уровень, чтобы увидеть его занятия.'
        : 'У выбранного класса или уровня пока нет подходящих занятий.';
  }

  function populateAudience() {
    const {classNumber,classLetter}=parseClassKey(classSelect.value);
    const groups=groupNumbers(classNumber);
    const advanced=classNumber>=10 || (classNumber===8 && classLetter==='b');
    groupSelect.replaceChildren(opt('Весь класс',0),...groups.map(g=>opt(teacherGroupName(g,classNumber),g)));
    groupSelect.value='0';
    $d('mtDeadlineGroupField').classList.toggle('hidden',!groups.length);
    $d('mtDeadlineLevelField').classList.toggle('hidden',!advanced);
    levelSelect.value='';
    lessonSelect.value='';
    populateLessons();
  }

  const accessMessage='Сроки пока не подключены. Остальные возможности кабинета работают как обычно.';
  async function loadTeacher() {
    const id=realRole('teacher');
    if(!id || !supabaseClient || !section.open) return;
    const token=++teacherSeq;
    form.classList.add('hidden'); retryButton.classList.add('hidden');
    assigned.replaceChildren(); status.textContent='Загружаем сроки…';
    try {
      const {data,error}=await supabaseClient.rpc('mt_teacher_deadlines');
      if(token!==teacherSeq||id!==realRole('teacher')) return;
      if(error) throw error;
      status.textContent=''; form.classList.remove('hidden');
      dueInput.min=localDate(Date.now()+60000);
      populateLessons();
      renderAssigned(data||[]);
    } catch(err) {
      if(token!==teacherSeq||id!==realRole('teacher')) return;
      status.textContent=missing(err)?accessMessage:'Не удалось загрузить сроки. Попробуй ещё раз.';
      retryButton.classList.toggle('hidden',missing(err));
    }
  }

  function renderAssigned(rows) {
    if(!rows.length) {
      const empty=document.createElement('p'); empty.className='small'; empty.textContent='Сроки ещё не назначены.'; assigned.replaceChildren(empty); return;
    }
    const ul=document.createElement('ul');
    ul.className='mt-deadline-list';
    for(const row of rows){
      const li=document.createElement('li');
      const msg=document.createElement('span');
      const cls=CLASS_SELECT_OPTIONS.find(c=>c[0]===row.class_key)?.[1]||row.class_key;
      msg.textContent=`${row.title} · ${cls}${row.group_id?' / группа '+row.group_id:''}${row.study_level?' / '+studyLevelName(row.study_level).toLocaleLowerCase('ru'):''} · ${displayDate(row.due_at)}`;
      const edit=document.createElement('button'); edit.className='secondary'; edit.type='button'; edit.textContent='Изменить';
      edit.onclick=()=> {
        if(!realRole('teacher')) return;
        classSelect.value=row.class_key; populateAudience();
        groupSelect.value=String(row.group_id); levelSelect.value=row.study_level; populateLessons();
        lessonSelect.value=row.course_id+'|'+row.lesson_id; dueInput.value=localDate(row.due_at);
        if(!lessonSelect.value) {
          status.textContent='Занятие больше не входит в выбранный план. Этот срок можно снять.';
          return;
        }
        status.textContent='Измени дату и сохрани срок.';
        dueInput.focus();
      };
      const cancel=document.createElement('button'); cancel.className='secondary';cancel.type='button';cancel.textContent='Снять срок';
      cancel.onclick=async()=> {
        const id=realRole('teacher');
        if(!id || teacherBusy || !confirm('Снять срок сдачи для этого задания?')) return;
        teacherBusy=true; cancel.disabled=true; saveButton.disabled=true;
        try {
          const {data,error}=await supabaseClient.rpc('mt_deadline_cancel',{p_id:row.id});
          if(id!==realRole('teacher')) return;
          if(error||!data) throw error||new Error('Not found');
          await loadTeacher();
          if(id===realRole('teacher')&&!form.classList.contains('hidden'))status.textContent='Срок снят.';
        } catch { if(id===realRole('teacher'))status.textContent='Не удалось снять срок. Обнови список и попробуй ещё раз.'; }
        finally {teacherBusy=false;cancel.disabled=false;saveButton.disabled=lessonSelect.disabled;}
      };
      const buttons=document.createElement('div');buttons.className='mt-deadline-actions';buttons.append(edit,cancel);
      li.append(msg,buttons);ul.append(li);
    }
    assigned.replaceChildren(ul);
  }

  classSelect.onchange=populateAudience;
  groupSelect.onchange=levelSelect.onchange=populateLessons;
  section.addEventListener('toggle',()=> {if(section.open) void loadTeacher();});
  retryButton.onclick=()=>void loadTeacher();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const id=realRole('teacher');
    const lesson=courseCandidates().find(l=>l.key===lessonSelect.value);
    if(!id || teacherBusy || !lesson || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(dueInput.value)) return;
    const due=new Date(dueInput.value+':00+03:00');
    if(!Number.isFinite(+due)||due<=Date.now()||due>Date.now()+730*864e5) {status.textContent='Выбери будущий срок в пределах двух лет.';return;}
    teacherBusy=true;saveButton.disabled=true;status.textContent='Сохраняем…';
    try {
      const {error}=await supabaseClient.rpc('mt_deadline_set',{
        p_class:classSelect.value,p_group:Number(groupSelect.value)||0,p_level:levelSelect.value,
        p_course:lesson.course,p_lesson:lesson.id,p_due:due.toISOString()
      });
      if(id!==realRole('teacher')) return;
      if(error) throw error;
      await loadTeacher();
      if(id===realRole('teacher')&&!form.classList.contains('hidden'))status.textContent='Срок сохранён. Ученики увидят его в кабинете.';
    } catch(err) {
      if(id===realRole('teacher'))status.textContent=missing(err)?accessMessage:err?.code==='22023'
        ? 'Проверь срок и занятие. Возможно, учебный план изменился.'
        : 'Не удалось сохранить срок. Попробуй ещё раз.';
    } finally { teacherBusy=false; saveButton.disabled=lessonSelect.disabled; }
  });

  function renderPupil() {
    const allowed=studentVisibleCourses();
    const visible=pupilRows.filter(r=>allowed[r.course_id]?.lessons.some(l=>l.id===r.lesson_id));
    pupil.classList.toggle('hidden',!visible.length);
    const pending=$d('mtDeadlinePending'); pending.replaceChildren();
    if(!visible.length) return;
    for (const [overdue,label] of [[true,'Просрочены'],[false,'Предстоят']]) {
      const now=Date.now();
      const rows=visible.filter(r=>(Date.parse(r.due_at)<=now)===overdue);
      if(!rows.length) continue;
      const h=document.createElement('h3');h.textContent=label;
      const ul=document.createElement('ul');ul.className='mt-deadline-list';
      for(const row of rows){
        const li=document.createElement('li');
        const detail=document.createElement('span');detail.className='mt-deadline-item';
        const title=document.createElement('strong');title.textContent=allowed[row.course_id].lessons.find(l=>l.id===row.lesson_id).title;
        const time=document.createElement('time');time.dateTime=row.due_at;time.textContent=displayDate(row.due_at);
        if(overdue)time.className='mt-deadline-overdue';
        if(row.overdue_dot){title.prepend('● ');title.title='Работа не сдана более 14 дней';}
        detail.append(title,time);
        const open=document.createElement('button');open.className='secondary';open.type='button';open.textContent='Открыть занятие';
        open.onclick=()=>{
          if(!realRole('student')||!studentVisibleCourses()[row.course_id]?.lessons.some(l=>l.id===row.lesson_id)) return;
          showStudentCourseMode('mine');if(track!==row.course_id)switchTrack(row.course_id);
          openLessonFromNavigation(row.lesson_id);
        };
        li.append(detail,open);ul.append(li);
      }
      pending.append(h,ul);
    }
  }

  async function loadPupil(force=false) {
    const id=realRole('student');
    if(id!==pupilId) { pupilRows=[]; pupilId=id; pupilMissing=false; pupilLoading=false; ++pupilSeq; }
    if(!id || !supabaseClient) {pupil.classList.add('hidden');$d('mtDeadlinePending').replaceChildren();return;}
    renderPupil();
    if(pupilMissing || (pupilLoading&&!force) || document.hidden) return;
    pupilLoading=true;
    const token=++pupilSeq;
    try {
      const [{data,error},dots]=await Promise.all([supabaseClient.rpc('mt_student_deadlines'),supabaseClient.rpc('mt_overdue_lesson_dots')]);
      if(id!==realRole('student') || token!==pupilSeq) return;
      if(error) {if(missing(error))pupilMissing=true;return;}
      const overdue=new Set((dots.data||[]).map(row=>JSON.stringify([row.course_id,row.lesson_id])));
      pupilRows=(data||[]).map(row=>({...row,overdue_dot:overdue.has(JSON.stringify([row.course_id,row.lesson_id]))}));renderPupil();
    } catch { /* Stay quiet on a temporary network failure; retry when visible. */ }
    finally {if(token===pupilSeq)pupilLoading=false;}
  }

  // Wrap the existing lifecycle/commit functions; no changes to the main page or demo writes.
  const originalEnter=enterApp;
  enterApp=async function(...args) {
    section.open=false; ++teacherSeq; assigned.replaceChildren(); status.textContent=''; form.classList.add('hidden');
    classSelect.value='';dueInput.value='';populateAudience();
    await originalEnter.apply(this,args);
    void loadPupil();
  };
  const originalShowTracks=renderStudentTracks;
  renderStudentTracks=function(...args) {
    originalShowTracks.apply(this,args);
    if(!realRole('student')) void loadPupil();
  };
  window.mtRefreshDeadlines = (courseId, lessonId, submitted) => {
    if (!realRole('student')) return;
    if (submitted) {
      pupilRows=pupilRows.filter(r=>r.course_id!==courseId||r.lesson_id!==lessonId);renderPupil();
    }
    void loadPupil(true);
  };
  const originalLogout=logout;
  logout=async function(...args) {
    await originalLogout.apply(this,args);
    if(!realRole('student')) void loadPupil();
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) void loadPupil();});
  setInterval(()=> {if(realRole('student')) void loadPupil();},60_000);
  // Covers an existing session that was already restored by the time this file was loaded.
  void loadPupil();
})();
