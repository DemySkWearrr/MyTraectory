/* Student assessment hub; classification is explicit; existing server policies remain authoritative. */
(() => {
  'use strict';
  const definitions = [
    {key:'8b', kind:'Проверочная', title:'Блок-схемы', scope:'8Б класс', button:'studentGrade8bTab', view:'studentGrade8bView',
      audience:p=>p.classNumber===8&&p.classLetter==='b', status:()=>grade8bCall('status'), run:()=>grade8bStudent()},
    {key:'10', kind:'Проверочная', title:'Алгоритмы и программирование', scope:'10 класс · углублённый уровень', button:'studentGrade10Tab', view:'studentGrade10View',
      audience:p=>p.classNumber===10&&p.studyLevel==='advanced', status:()=>grade10Call('status'), run:()=>grade10Student()},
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
    return !old?.isDirty()||window.confirm('В работе есть несохранённые ответы. Уйти, не сохраняя их?');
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
      if(preview){state.textContent='Демо · доступна';continue;}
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
          action.append(button(data?.state==='open'&&!data.submitted?'Открыть работу':'Посмотреть статус',()=>showWork(def),data?.state==='open'&&!data.submitted?'':'secondary'));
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
    if(!target||!canShow()||hasPreview()||!def.audience(user))return;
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
  window.MTStudentAssessments={open,close,canLeave};
})();
