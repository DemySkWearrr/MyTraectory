/* Teacher roster: view accepted work, using the grading queue's cloud rows only. */
(() => {
  'use strict';
  const roster = document.getElementById('teacherStudents');
  if (!roster || typeof reviewCloudRows !== 'function' || typeof renderTeacherView !== 'function') return;
  let owner = null, accepted = new Map();
  const openTabs = new Set();
  const mounted = new WeakMap();

  function teacher() {
    return reviewRole() ? user : null;
  }

  function resetForOwner() {
    const account=teacher();
    if (owner!==account) { owner=account; openTabs.clear(); accepted=new Map(); }
    return account;
  }

  function element(tag, text, className) {
    const el=document.createElement(tag);
    if (text) el.textContent=text;
    if (className) el.className=className;
    return el;
  }

  function tab(text, section, key) {
    const el=element('button',text,'secondary');
    el.type='button';el.id=key;
    el.setAttribute('role','tab');
    el.setAttribute('aria-controls',section.id);
    section.setAttribute('role','tabpanel');
    section.setAttribute('aria-labelledby',el.id);
    return el;
  }

  function acceptedByStudent() {
    const groups=new Map();
    if (!reviewServerAvailable) return groups;
    for (const row of reviewCloudRows()) {
      if (row.archive || !String(row.answer??'').trim() || (row.kind!=='algorithm_blocks'&&(row.kind!=='lesson'||row.status!=='correct'))) continue;
      if(!groups.has(row.user_id))groups.set(row.user_id,[]);
      groups.get(row.user_id).push(row);
    }
    return groups;
  }

  const completedCount=rows=>rows.filter(r=>r.kind==='lesson').length;

  function renderWork(state, rows) {
    // Rebuilding the unrelated review queue must not collapse work already opened by the teacher.
    const signature=JSON.stringify([reviewServerAvailable,rows.map(row=>[
      row.key,row.revision,row.title,row.courseLabel,row.answer,row.feedback,row.method,row.submitted_at,row.reviewed_at,row.mark
    ])]);
    if (signature===state.signature) return;
    state.signature=signature;
    const opened=new Set([...state.work.querySelectorAll('details[open]')].map(d=>d.dataset.workKey));
    const fragment=document.createDocumentFragment();
    if (!reviewServerAvailable || !rows.length) {
      fragment.append(element('p',reviewServerAvailable?'У этого ученика пока нет зачтённых заданий.':'Статусы проверки сейчас недоступны.','small'));
    } else {
      fragment.append(element('p','Зачтённых основных заданий: '+completedCount(rows)+'. Оценки за алгоритмы показаны отдельно и не прибавляются к этому счётчику.','small'));
      for (const r of [...rows].sort((a,b)=>Number(a.kind==='algorithm_blocks')-Number(b.kind==='algorithm_blocks'))) {
        const details=element('details',null,'student-completion-work');
        details.dataset.workKey=r.key; details.open=opened.has(r.key);
        const summary=element('summary',r.title);
        const body=element('div',null,'student-completion-body');
        const date=r.reviewed_at?'Зачтено: '+reviewDate(r.reviewed_at):'Сдано: '+reviewDate(r.submitted_at);
        body.append(element('p',[r.courseLabel,date,reviewStatusText(r)].filter(Boolean).join(' · '),'small'));
        body.append(element('pre',r.answer));
        if ((r.method==='teacher'||r.kind==='algorithm_blocks') && r.feedback) body.append(element('p','Комментарий: '+r.feedback,'small student-completion-feedback'));
        details.append(summary,body);fragment.append(details);
      }
    }
    state.work.replaceChildren(fragment);
  }

  function choose(state, showWork, focus=false) {
    state.info.hidden=showWork; state.work.hidden=!showWork;
    for (const [button,selected] of [[state.infoTab,!showWork],[state.workTab,showWork]]) {
      button.tabIndex=selected?0:-1;
      button.setAttribute('aria-selected',String(selected));
      button.classList.toggle('secondary',!selected);
      if(selected&&focus)button.focus();
    }
    if (showWork) {openTabs.add(state.id);renderWork(state,accepted.get(state.id)||[]);}
    else openTabs.delete(state.id);
  }

  function attach(card, id) {
    const children=[...card.children];
    if (!children.length) return null;
    const info=element('div',null,'student-completion-panel');
    info.id='student-info-'+id;
    // Preserve the existing card name/progress header while changing tabs.
    info.append(...children.slice(1));
    const work=element('div',null,'student-completion-panel');
    work.id='student-accepted-'+id;
    const infoTab=tab('Ученик',info,'student-info-tab-'+id);
    const workTab=tab('Выполненные задания',work,'student-accepted-tab-'+id);
    const tabs=element('div',null,'student-completion-tabs');
    tabs.setAttribute('role','tablist');
    tabs.setAttribute('aria-label','Карточка: '+(children[0].querySelector('b')?.textContent||'ученик'));
    tabs.append(infoTab,workTab);
    card.append(tabs,info,work);
    const state={id,info,work,infoTab,workTab,signature:null};
    mounted.set(card,state);
    infoTab.onclick=()=>choose(state,false);
    workTab.onclick=()=>choose(state,true);
    tabs.addEventListener('keydown',e=>{
      let next;
      if (e.key==='Home') next=false;
      else if (e.key==='End') next=true;
      else if (e.key==='ArrowLeft'||e.key==='ArrowRight') next=e.target===infoTab;
      else return;
      e.preventDefault();choose(state,next,true);
    });
    choose(state,openTabs.has(id));
    return state;
  }

  function sync() {
    if (!resetForOwner()) return;
    accepted=acceptedByStudent();
    for (const card of roster.querySelectorAll('.student-row')) {
      const id=card.querySelector('[data-teacher-action="save-placement"][data-student-id]')?.dataset.studentId;
      if (!id) continue;
      const state=mounted.get(card)||attach(card,id);
      if (!state) continue;
      const rows=accepted.get(id)||[];
      state.workTab.textContent='Выполненные задания'+(reviewServerAvailable?' ('+completedCount(rows)+')':'');
      if (!state.work.hidden) renderWork(state,rows);
    }
  }

  const renderRoster=renderTeacherView;
  renderTeacherView=function(...args) {
    const result=renderRoster.apply(this,args);
    sync();return result;
  };
  const repaintQueue=reviewRender;
  reviewRender=function(...args) {
    const result=repaintQueue.apply(this,args);
    sync();return result;
  };
  const clearQueue=reviewClear;
  reviewClear=function(...args) {
    const result=clearQueue.apply(this,args);
    owner=null;openTabs.clear();accepted=new Map();roster.replaceChildren();
    return result;
  };
  sync();
})();

/* Student inbox. Reuse the authenticated own-grades RPC; never fetch the teacher queue. */
(() => {
  'use strict';
  const host=$('studentMyCoursesButton');
  if (!host) return;
  host.insertAdjacentHTML('beforebegin',`<button id="studentNotificationsButton" class="secondary hidden" type="button" aria-haspopup="dialog" aria-label="Уведомления"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></svg><span id="studentNotificationsCount" class="hidden"><span aria-hidden="true"></span></span></button>`);
  $('studentCourseNavigation').after(document.createRange().createContextualFragment(`<dialog id="studentNotificationsDialog" aria-labelledby="studentNotificationsHeading">
      <div class="row between"><h2 id="studentNotificationsHeading">Уведомления</h2><button id="studentNotificationsClose" class="secondary" type="button">Закрыть</button></div>
      <section id="mtUpdateNotice" class="mt-update-notice" hidden>
        <div><p class="mt-tour-eyebrow">НОВОЕ НА ПЛАТФОРМЕ</p><h3>Личный кабинет и новая навигация</h3><p>Курсы, проверочные и настройки теперь в своих разделах.</p></div>
        <button id="mtUpdateLaunch" type="button" class="secondary">Посмотреть обновление</button>
      </section>
      <p class="small" id="studentNotificationsStatus" role="status"></p>
      <div class="row notification-actions">
        <button id="studentNotificationsRefresh" class="secondary" type="button">Обновить</button>
        <button id="studentNotificationsRead" class="secondary" type="button">Отметить все прочитанными</button>
      </div>
      <ul id="studentNotificationsList"></ul>
    </dialog>`));
  const trigger=$('studentNotificationsButton'), badge=$('studentNotificationsCount');
  $('mtHeaderActions').insertBefore(trigger,$('exit'));
  const countText=badge.firstElementChild;
  const dialog=$('studentNotificationsDialog'), list=$('studentNotificationsList');
  document.body.append(dialog); // The inbox stays available when the course grid is hidden.
  const status=$('studentNotificationsStatus'), refresh=$('studentNotificationsRefresh');
  const mark=$('studentNotificationsRead');
  const maxItems=40, recentMs=14*86400000;
  let owner=null, seen=Object.create(null), request=null, items=[], signature='';
  let sourceRows=null, failed=false;
  const account=()=>user?.role==='student'&&!previewMode ? user : null;
  const storageKey=id=>'mt-reviewed-seen:v1:'+id;
  const rowKey=r=>JSON.stringify([r.course_id,r.lesson_id]);
  const token=r=>JSON.stringify([r.reviewed_at,r.revision,r.status]);

  function adopt(next) {
    if (owner===next) return;
    if (dialog.open) dialog.close();
    owner=next;
    request=null; sourceRows=null; failed=false; items=[]; signature='';
    seen=Object.create(null);
    if (!next) return;
    try {
      const stored=JSON.parse(localStorage.getItem(storageKey(next.id))||'{}');
      if (stored && typeof stored==='object' && !Array.isArray(stored)) Object.assign(seen,stored);
    } catch {}
  }

  function records(rows,id) {
    return [...(rows||[])].filter(r=>r?.user_id===id && r.kind==='lesson' && r.method==='teacher' &&
      (r.status==='correct'||r.status==='incorrect') && Number.isFinite(Date.parse(r.reviewed_at)))
      .sort((a,b)=>Date.parse(b.reviewed_at)-Date.parse(a.reviewed_at) || rowKey(a).localeCompare(rowKey(b)))
      .slice(0,maxItems);
  }

  function node(tag,value,cls) {
    const el=document.createElement(tag);
    if (value) el.textContent=value;
    if (cls) el.className=cls;
    return el;
  }

  function render() {
    adopt(account());
    trigger.classList.toggle('hidden',!owner);
    if (!owner) { list.replaceChildren(); countText.textContent=''; trigger.removeAttribute('aria-label'); badge.classList.add('hidden'); return; }
    const rows=sourceRows || (owner.lessonReviews ? [...owner.lessonReviews.values()] : []);
    items=records(rows,owner.id);
    const fresh=r=>Date.now()-Date.parse(r.reviewed_at)<=recentMs && seen[rowKey(r)]!==token(r);
    const unread=items.filter(fresh).length;
    countText.textContent=String(unread);
    badge.classList.toggle('hidden',!unread);
    trigger.setAttribute('aria-label',unread?'Уведомления: непрочитанных '+unread:'Уведомления');
    mark.hidden=!unread;
    refresh.disabled=!!request;
    status.textContent=request?'Проверяем новые уведомления…':
      failed?'Не удалось обновить. Показаны последние загруженные уведомления.':
      items.length?'Здесь результаты проверки заданий учителем.':'Пока нет уведомлений о проверке работ.';
    if (!dialog.open) return;
    const nextSignature=JSON.stringify(items.map(r=>[rowKey(r),token(r),r.feedback,fresh(r)]));
    if (nextSignature===signature) return;
    signature=nextSignature;
    const catalog=reviewCatalog();
    list.replaceChildren(...items.map(r=>{
      const course=studentVisibleCourses()[r.course_id];
      const details=catalog.get(r.lesson_id);
      const lesson=course?.lessons.find(l=>l.id===r.lesson_id);
      const li=node('li',null,'student-notification');
      const heading=node('h3',lesson?.title||details?.title||'Задание');
      const label=node('p',r.status==='correct'?'Работа зачтена':'Работа на доработку','notification-state');
      label.dataset.state=r.status;
      if (Number.isInteger(r.mark)) label.append(document.createTextNode(' · '+r.mark));
      if (fresh(r)) label.append(node('span','Новое','notification-new'));
      const context=node('p',[course?.title||details?.course,reviewDate(r.reviewed_at)].filter(Boolean).join(' · '),'small');
      li.append(heading,label,context);
      if (r.feedback) li.append(node('p',r.feedback,'notification-feedback'));
      return li;
    }));
  }

  async function load() {
    adopt(account());
    if (!owner || request || document.hidden) return;
    const who=owner, pending={};
    request=pending; render();
    try {
      const result=await reviewLoadGrades();
      if (account()!==who || request!==pending) return;
      if (!result.available) throw Error('Grades unavailable');
      sourceRows=result.rows;
      failed=false;
    } catch {
      if (account()===who && request===pending) failed=true;
    } finally {
      if (request===pending) {request=null;render();}
    }
  }

  trigger.addEventListener('click',()=>{
    if (!account() || dialog.open) return;
    dialog.showModal();
    signature=''; render(); void load();
  });
  $('studentNotificationsClose').addEventListener('click',()=>dialog.close());
  refresh.addEventListener('click',()=>void load());
  mark.addEventListener('click',()=>{
    if (!owner || account()!==owner) return;
    const read=Object.fromEntries(items.map(r=>[rowKey(r),token(r)]));
    seen=read;
    try { localStorage.setItem(storageKey(owner.id),JSON.stringify(read)); } catch {}
    refresh.focus();
    render();
  });
  // Update on return to a visible tab and once per minute while studying.
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) void load();});
  addEventListener('storage',e=>{
    if (!owner || e.key!==storageKey(owner.id)) return;
    try {
      const updated=JSON.parse(e.newValue||'{}');
      seen=updated && typeof updated==='object' && !Array.isArray(updated) ? updated : {};
      render();
    } catch {}
  });
  setInterval(()=>void load(),60000);
  const renderCourses=renderStudentTracks;
  renderStudentTracks=function(...args) {
    const result=renderCourses.apply(this,args);
    render();
    return result;
  };
  const logoutAccount=logout;
  logout=async function(...args) {
    try { return await logoutAccount.apply(this,args); } finally { render(); }
  };
  const loadOwn=reviewLoadOwn;
  reviewLoadOwn=async function(...args) {
    const who=account();
    const result=await loadOwn.apply(this,args);
    if (who && account()===who && !who.reviewLoadError) {
      sourceRows=null;
      render();
    }
    return result;
  };
  render();
})();
