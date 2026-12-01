/* MyTraectory: assignment queue. Supabase decides and stores grades; browser never grants grades. */
const reviewStatuses={pending_review:'На проверке',correct:'Зачтено',incorrect:'На доработку',legacy:'Без оценки'};
const reviewClassFormatter=new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Moscow'});
const reviewPageSize=20;
let reviewProgressRows=[],reviewGradeRows=[],reviewArchiveRows=[],reviewPage=0,reviewMode='cloud',reviewRequest=0,reviewServerAvailable=false;
const reviewKey=(u,c,l,k='lesson')=>JSON.stringify([u,c,l,k]);
const reviewRowKey=r=>reviewKey(r.user_id,r.course_id,r.lesson_id,r.kind||'lesson');
const reviewRole=()=>Boolean(user?.role==='teacher'&&!previewMode);
const reviewMissing=e=>['PGRST202','42883'].includes(e?.code);
const reviewDate=x=>Number.isFinite(Date.parse(x))?reviewClassFormatter.format(new Date(x)):String(x||'—');
const reviewNorm=x=>String(x??'').trim().toLocaleLowerCase('ru-RU').replaceAll('ё','е').replace(/\s+/g,' ');
function reviewStatusText(r){
  if(r?.kind==='algorithm_blocks'&&Number.isInteger(r.mark))return 'Оценка '+r.mark+' · '+r.passed+'/'+r.total+' тестов';
  return (reviewStatuses[r?.status]||'Без оценки')+(Number.isInteger(r?.mark)?' · оценка '+r.mark:'')+(r?.method==='automatic'?' · автоматически':r?.method==='teacher'?' · учителем':'');
}
function reviewMount(){
  $('teacherReviewTab').addEventListener('click',()=>selectTeacherTab('review'));
  for(const id of ['reviewClass','reviewTask','reviewFilter','reviewName']) $(id).addEventListener(id==='reviewName'?'input':'change',()=>{reviewPage=0;reviewRender();});
  $('reviewPrev').onclick=()=>{reviewPage--;reviewRender();};
  $('reviewNext').onclick=()=>{reviewPage++;reviewRender();};
  $('reviewCloud').onclick=()=>{reviewMode='cloud';reviewPage=0;reviewRender();};
  $('reviewArchive').onclick=()=>{reviewMode='archive';reviewPage=0;reviewRender();};
  $('reviewRefresh').onclick=()=>void reviewRefreshQueue();
  $('reviewClearArchive').onclick=()=>{reviewArchiveRows=[];$('reviewCsv').value='';reviewPage=0;reviewRender();};
  $('reviewCsv').addEventListener('change',async e=>{
    const owner=user,file=e.target.files?.[0];if(!reviewRole()||!file)return;
    try{
      if(file.size>10*1024*1024)throw Error('Файл больше 10 МБ.');
      const archive=reviewParseArchive(await file.text());if(owner!==user||!reviewRole())return;
      reviewArchiveRows=archive;reviewMode='archive';reviewPage=0;reviewRender();
    }catch(error){if(owner===user&&reviewRole())$('reviewNotice').textContent='Архив не открыт. '+error.message;}
    finally{e.target.value='';}
  });
  $('reviewList').addEventListener('click',e=>{
    const button=e.target.closest('button[data-review-choice]');if(button)void reviewSetGrade(button);
  });
}
function reviewClear(){
  reviewRequest++;reviewProgressRows=[];reviewGradeRows=[];reviewArchiveRows=[];reviewPage=0;reviewMode='cloud';reviewServerAvailable=false;
  journalClear();
  $('reviewList').replaceChildren();$('reviewCsv').value='';$('reviewName').value='';$('reviewFilter').value='todo';
  $('reviewTask').replaceChildren(new Option('Все задания','all'));$('reviewClass').value='all';$('reviewNotice').textContent='';$('reviewResultCount').textContent='';
}
async function reviewTable(table,select,keys){
  const result=[];
  for(let from=0;;from+=500){
    let q=supabaseClient.from(table).select(select);
    if(typeof q.range!=='function'){const res=await q;if(res.error)throw res.error;return res.data||[];}
    for(const key of keys)q=q.order(key,{ascending:true});
    const {data,error}=await q.range(from,from+499);if(error)throw error;
    result.push(...(data||[]));if(!data||data.length<500)return result;
  }
}
async function reviewRefreshQueue(){
  if(!reviewRole())return;
  const request=++reviewRequest, owner=user;
  const notice=$('reviewNotice');let failed=false;notice.textContent='Обновляем очередь…';$('reviewRefresh').disabled=true;
  try{await renderTeacher();}catch{failed=true;if(request===reviewRequest)notice.textContent='Не удалось обновить список. Показаны последние загруженные данные.';}
  finally{if(owner===user&&request===reviewRequest){$('reviewRefresh').disabled=false;if(!failed)reviewRender();}}
}
async function reviewLoadGrades(){
  if(!user||previewMode||!supabaseClient)return {available:false,rows:[]};
  const {data,error}=await supabaseClient.rpc('list_lesson_grades');
  if(error){if(reviewMissing(error))return {available:false,rows:[]};throw error;}
  if(!Array.isArray(data))throw Error('Неожиданный ответ сервера.');
  return {available:true,rows:data};
}
function reviewAcceptTeacherRows(progress,extra,grades,available){
  if(!reviewRole())return;
  reviewProgressRows=[...progress,...extra];reviewGradeRows=grades;reviewServerAvailable=available;reviewRender();journalRender();
}
function reviewCatalog(){
  const labels=new Map();
  for(const c of [...Object.values(SCHOOL_COURSES_6_9),EIGHT_B_COURSE,...Object.values(COURSE_PLANS).flatMap(Object.values),...Object.values(ELECTIVE_COURSES),...Object.values(SHOWCASE_COURSES)]){
    for(const l of c?.lessons||[])if(!labels.has(l.id))labels.set(l.id,{title:l.title,course:c.title});
  }
  return labels;
}
function reviewCloudRows(){
  const profiles=new Map(cloudClassData.map(s=>[s.id,s]));
  const catalog=reviewCatalog(), byKey=new Map();
  for(const r of reviewProgressRows)if(String(r.answer??'').trim())byKey.set(reviewRowKey(r),{...r,status:'legacy',revision:0,kind:'lesson',submitted_at:r.updated_at});
  for(const r of reviewGradeRows)byKey.set(reviewRowKey(r),r);
  return [...byKey.entries()].flatMap(([key,r])=>{
    const pupil=profiles.get(r.user_id);
    if(!pupil||!String(r.answer??'').trim())return [];
    // Retired prototype IDs have no current lesson. Keep stored data intact.
    if(/^g[0-9]+$/.test(r.lesson_id)&&!catalog.has(r.lesson_id))return [];
    const item= getCoursesForClass(pupil.classNumber,pupil.studyLevel,pupil.studyGroup,null,pupil.classLetter)[r.course_id]?.lessons.find(l=>l.id===r.lesson_id) || catalog.get(r.lesson_id);
    const title=(item?.title||r.lesson_id)+(r.kind==='ege_practice'?' · Короткий ответ ЕГЭ':r.kind==='algorithm_blocks'?' · Алгоритм из блоков':'');
    return [{...r,key,title,name:pupil.name,group:pupil.studyGroup,classKey:classKey(pupil.classNumber,pupil.classLetter)||'unassigned',className:teacherClassName(pupil.classNumber,pupil.classLetter),courseLabel:item?.course||catalog.get(r.lesson_id)?.course||r.course_id,taskKey:JSON.stringify([r.course_id,r.lesson_id,r.kind||'lesson'])}];
  }).sort((a,b)=>(Date.parse(b.submitted_at)||0)-(Date.parse(a.submitted_at)||0));
}
function reviewReadCsv(text){
  const s=text.replace(/^\uFEFF/,'');const header=s.split(/\r?\n/,1)[0];const sep=header.includes(';')?';':',';
  let rows=[],row=[],field='',quoted=false,afterQuote=false;
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(quoted){if(ch==='"'){if(s[i+1]==='"'){field+='"';i++;}else{quoted=false;afterQuote=true;}}else field+=ch;continue;}
    if(ch===sep){row.push(field);field='';afterQuote=false;continue;}
    if(ch==='\n'||ch==='\r'){if(ch==='\r'&&s[i+1]==='\n')i++;rows.push([...row,field]);row=[];field='';afterQuote=false;continue;}
    if(afterQuote)throw Error('Некорректные кавычки в CSV.');
    if(ch==='"'&&field===''){quoted=true;continue;}
    field+=ch;
  }
  if(quoted)throw Error('В CSV не закрыта кавычка.');
  if(row.length||field!==''||afterQuote)rows.push([...row,field]);
  return rows;
}
function reviewArchiveTime(s){
  const m=String(s).trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})(?:[ ,]+(\d{1,2}):(\d\d)(?::(\d\d))?)?$/);
  if(m){const [,d,mo,y,h='00',mi='00',sec='00']=m;return Date.parse(`${y}-${mo.padStart(2,'0')}-${d.padStart(2,'0')}T${h.padStart(2,'0')}:${mi}:${sec}+03:00`);}
  return /^\d{4}-\d{2}-\d{2}/.test(s)?Date.parse(s):NaN;
}
function reviewParseArchive(text){
  const rows=reviewReadCsv(text);const headers=(rows.shift()||[]).map(reviewNorm);
  const expected=['Дата и время','Ученик','Траектория','ID задания','Название задания','Ответ','Выполнено'];
  const ix=expected.map(x=>headers.indexOf(reviewNorm(x)));if(ix.includes(-1))throw Error('Нужен CSV вкладки «Ответы» из Google Таблиц.');
  const groups=new Map();
  rows.forEach((cells,i)=>{
    const [date,name,course,id,title,answer,done]=ix.map(j=>cells[j]??'');
    if(!name.trim()||!id.trim())return;
    // Exact student, track and task only. Names are not mapped to platform accounts.
    const key=JSON.stringify([name.trim(),course.trim(),id.trim()]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({date,name,course,id,title,answer,done,index:i+2,time:reviewArchiveTime(date)});
  });
  return [...groups.entries()].flatMap(([key,list])=>{
    list.sort((a,b)=>Number.isFinite(b.time)&&Number.isFinite(a.time)?b.time-a.time||b.index-a.index:b.index-a.index);
    const last=list.find(r=>r.answer.trim());if(!last)return [];
    return [{key,title:last.title||last.id,name:last.name,classKey:'archive',className:last.course,courseLabel:last.course,taskKey:JSON.stringify([last.course,last.id]),answer:last.answer,status:'legacy',submitted_at:last.date,archive:true,time:last.time,index:last.index,history:list}];
  }).sort((a,b)=>Number.isFinite(b.time)&&Number.isFinite(a.time)?b.time-a.time||b.index-a.index:b.index-a.index);
}
function reviewOptions(el,first,values){
  const before=el.value;el.replaceChildren(new Option(first,'all'),...[...values].sort((a,b)=>a[1].localeCompare(b[1],'ru',{numeric:true})).map(([k,t])=>new Option(t,k)));
  if([...el.options].some(o=>o.value===before))el.value=before;
}
const reviewNeedsTeacher=r=>r.kind!=='algorithm_blocks'&&['legacy','pending_review'].includes(r.status);
function reviewCurrentRows(){return reviewMode==='archive'?reviewArchiveRows:reviewCloudRows();}
function reviewRender(){
  if(!reviewRole())return;
  const archive=reviewMode==='archive', rows=reviewCurrentRows(), classFilter=$('reviewClass'),taskFilter=$('reviewTask'),statusFilter=$('reviewFilter');
  const visible=archive||statusFilter.value!=='todo'?rows:rows.filter(reviewNeedsTeacher);
  $('reviewCloud').setAttribute('aria-pressed',String(!archive));$('reviewArchive').setAttribute('aria-pressed',String(archive));
  $('reviewArchiveTools').hidden=!archive;classFilter.disabled=archive;statusFilter.disabled=archive;$('reviewRefresh').hidden=archive;
  $('reviewClearArchive').disabled=!reviewArchiveRows.length;
  reviewOptions(classFilter,'Все классы',new Map(visible.filter(r=>!r.archive).map(r=>[r.classKey,r.className])));
  const inClass=visible.filter(r=>archive||classFilter.value==='all'||classFilter.value===r.classKey);
  reviewOptions(taskFilter,'Все задания',new Map(inClass.map(r=>[r.taskKey,r.title])));
  const q=reviewNorm($('reviewName').value);
  const filtered=inClass.filter(r=>(taskFilter.value==='all'||taskFilter.value===r.taskKey)&&(!q||q.split(' ').every(w=>reviewNorm(r.name).includes(w)))&&(archive||statusFilter.value==='all'||(statusFilter.value==='todo'?reviewNeedsTeacher(r):r.status===statusFilter.value)));
  const pages=Math.max(1,Math.ceil(filtered.length/reviewPageSize));reviewPage=Math.max(0,Math.min(reviewPage,pages-1));
  $('reviewPrev').disabled=reviewPage===0;$('reviewNext').disabled=reviewPage+1>=pages;
  $('reviewResultCount').textContent=archive ? `Работ: ${filtered.length} из ${rows.length}. В архиве строк с содержательным ответом: ${rows.reduce((n,r)=>n+r.history.filter(h=>h.answer.trim()).length,0)}.` : `Работ: ${filtered.length} из ${rows.length} · ждут проверки: ${rows.filter(r=>reviewNeedsTeacher(r)).length}.`;
  $('reviewPage').textContent=`Страница ${reviewPage+1} из ${pages}`;
  $('reviewNotice').textContent=archive?'Архив открывается только в этом браузере до выхода. Он не меняет оценки и не связывает ФИО с аккаунтами.':reviewServerAvailable?'Отметка «выполнено» в уроке не считается оценкой.':'Ответы видны. Чтобы сохранять проверки, нужно подключить обновление Supabase.';
  $('reviewList').innerHTML=filtered.slice(reviewPage*reviewPageSize,(reviewPage+1)*reviewPageSize).map(reviewCard).join('')||'<p class="empty">Нет работ по выбранным условиям.</p>';
}
function reviewCard(r){
  const main=`<summary><span><strong>${esc(r.title)}</strong><small>${esc(r.name)} · ${esc(r.className)}${r.group?' · группа '+esc(r.group):''}</small></span><span class="review-status" data-state="${esc(r.status)}">${esc(r.archive?'Архив · '+r.history.length+' записей':reviewStatusText(r))}</span></summary>`;
  const history=r.archive ? `<details><summary>Все записи из таблицы (${r.history.length})</summary><ol>${r.history.map(h=>`<li>Строка ${h.index} · ${esc(h.date)} · Выполнено: ${esc(h.done||'—')}<pre>${esc(h.answer||'(пусто)')}</pre></li>`).join('')}</ol></details>`:'';
  const edit=!r.archive&&reviewServerAvailable&&reviewNeedsTeacher(r) ? `<label>Комментарий ученику<textarea class="review-feedback" maxlength="1000" rows="2">${esc(r.method==='teacher'?r.feedback:'')}</textarea></label><div class="row"><button type="button" data-review-choice="correct">Зачесть</button><button type="button" class="secondary" data-review-choice="incorrect">На доработку</button></div><p class="small review-action-result" role="status"></p>`:'';
  return `<details class="review-card" data-review-key="${esc(r.key)}">${main}<div class="review-body"><p class="small">${esc(r.courseLabel)} · ${esc(r.archive?r.submitted_at:reviewDate(r.submitted_at))}</p><pre>${esc(r.answer)}</pre>${(r.method==='teacher'||r.kind==='algorithm_blocks')&&r.feedback?'<p>Комментарий: '+esc(r.feedback)+'</p>':''}${history}${edit}</div></details>`;
}
async function reviewSetGrade(button){
  if(!reviewRole()||reviewMode!=='cloud'||!reviewServerAvailable)return;
  const owner=user,card=button.closest('.review-card'),r=reviewCloudRows().find(x=>x.key===card.dataset.reviewKey);
  if(!r||!reviewNeedsTeacher(r))return;
  const status=button.dataset.reviewChoice, feedback=card.querySelector('.review-feedback').value.trim(), result=card.querySelector('.review-action-result');
  if(status==='incorrect'&&!feedback){result.textContent='Напиши, что нужно исправить.';card.querySelector('.review-feedback').focus();return;}
  const buttons=[...card.querySelectorAll('[data-review-choice]')];buttons.forEach(b=>b.disabled=true);result.textContent='Сохраняем…';
  try{
    const {data,error}=await supabaseClient.rpc('review_lesson_grade',{p_user_id:r.user_id,p_course_id:r.course_id,p_lesson_id:r.lesson_id,p_kind:r.kind||'lesson',p_revision:r.revision||0,p_status:status,p_feedback:feedback,p_expected_answer:r.revision?null:r.answer});
    if(error)throw error;if(!data||!data.status)throw Error('Не получено подтверждение.');
    if(user!==owner||!reviewRole())return;
    reviewGradeRows=reviewGradeRows.filter(g=>reviewRowKey(g)!==r.key).concat(data);
    const pupil=cloudClassData.find(x=>x.id===r.user_id);
    if(pupil&&data.kind==='lesson'&&!data.legacy_completion){
      reviewApplyProgress(pupil,data);
      const extra=pupil.extraProgress?.find(x=>x.course_id===data.course_id&&x.lesson_id===data.lesson_id);
      if(extra)extra.completed=data.status==='correct';
    }
    if(pupil&&data.kind==='lesson'&&!data.legacy_completion)renderTeacherView();
    reviewRender();journalRender();
    const next=[...$('reviewList').querySelectorAll('.review-card')].find(d=>d.dataset.reviewKey===r.key);
    if(next){next.open=true;next.querySelector('summary')?.focus();}
    if(!next)$('reviewNotice').focus();
    $('reviewNotice').textContent=status==='correct'?'Работа зачтена и убрана из очереди.':'Работа возвращена ученику и убрана из очереди.';
  }catch(error){
    if(user===owner&&reviewRole())result.textContent=['40001','P0001','P0002'].includes(error?.code)?'Ответ или проверка изменились. Нажми «Обновить».':'Не удалось сохранить проверку. Обнови список и попробуй ещё раз.';
  }finally{buttons.forEach(b=>b.disabled=false);}
}
function reviewApplyProgress(owner,grade){
  if(grade.kind!=='lesson'||grade.legacy_completion||!owner.progress)return;
  owner.progress[grade.course_id]??={};
  owner.progress[grade.course_id][grade.lesson_id]={
    done:grade.status==='correct',date:grade.reviewed_at||grade.submitted_at||null
  };
}
async function reviewLoadOwn(){
  const owner=user;
  try{
    const r=await reviewLoadGrades();if(user!==owner||previewMode)return;
    owner.reviewLoadError=false;owner.reviewEnabled=r.available;owner.lessonReviews=new Map(r.rows.map(g=>[reviewRowKey(g),g]));r.rows.forEach(g=>reviewApplyProgress(owner,g));
  }catch{if(user===owner&&!previewMode)owner.reviewLoadError=true;}
}
function reviewOwn(course,lesson,kind='lesson'){
  return user?.lessonReviews?.get(reviewKey(user.id,course,lesson,kind));
}
function reviewOwnLabel(id,course,lesson,kind='lesson'){
  if(previewMode)return;
  const box=$(id);if(!box)return;
  const r=reviewOwn(course,lesson,kind);
  box.textContent=r?(kind==='lesson'&&r.status==='incorrect'?'Работа сдана · на доработке':reviewStatusText(r))+(r.feedback?' · '+r.feedback:''):
    user?.reviewLoadError?'Не удалось загрузить статус проверки.':
    kind==='lesson'&&String(user?.answers?.[lesson]||'').trim()?'Решение сохранено. Оценки пока нет.':'';
  box.dataset.state=r?.status||'';
}
async function reviewSubmit(course,lesson,answer,kind='lesson'){
  const owner=user;
  if(previewMode||owner?.role!=='student')throw Error('Сдача доступна только ученику.');
  if(!String(answer).trim())throw Error('Сначала запиши ответ.');
  if(String(answer).length>(kind==='ege_practice'?250:20000))throw Error('Ответ слишком длинный.');
  const {data,error}=await supabaseClient.rpc('submit_lesson_for_grading',{p_course_id:course,p_lesson_id:lesson.id,p_answer:answer,p_kind:kind});
  if(error){if(reviewMissing(error)&&kind==='lesson')return null;throw error;}
  if(!data||!data.status)throw Error('Сервер не подтвердил сдачу.');
  if(user===owner&&!previewMode){owner.lessonReviews??=new Map();owner.lessonReviews.set(reviewRowKey(data),data);owner.reviewEnabled=true;reviewApplyProgress(owner,data);}
  return data;
}
function reviewWireEge(lesson){
  const btn=$('egeSubmitGrade'),input=$('egeStudentAnswer'),box=$('egeReviewStatus');
  if(!btn||!input||!box||previewMode||!user.reviewEnabled)return;
  btn.hidden=false;
  const owner=user,course=track,r=reviewOwn(course,lesson.id,'ege_practice');
  if(r)input.value=r.answer??'';
  reviewOwnLabel('egeReviewStatus',course,lesson.id,'ege_practice');
  btn.onclick=async()=>{
    if(!input.value.trim()){box.textContent='Введи короткий ответ.';input.focus();return;}
    btn.disabled=true;box.textContent='Проверяем и сохраняем…';
    try{await reviewSubmit(course,lesson,input.value,'ege_practice');if(owner===user&&btn.isConnected)reviewOwnLabel('egeReviewStatus',course,lesson.id,'ege_practice');}
    catch{if(owner===user)box.textContent='Не получилось сдать ответ. Попробуй ещё раз.';}
    finally{btn.disabled=false;}
  };
}
