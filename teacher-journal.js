/* Teacher-only display of verified lesson results; never writes to Supabase. */
let journalClass='', journalData=null, journalDots=new Set(), journalDotOwner=null, journalDotChecked=0;
let journalDeadlines=[], journalDeadlinesReady=false;
const journalDayMs=86400000;
function journalPenalty(dueAt, submittedAt) {
  if(!Number.isFinite(dueAt)||!Number.isFinite(submittedAt))return null;
  const late=submittedAt-dueAt;
  return late>=14*journalDayMs?2:late>=7*journalDayMs?1:0;
}
function journalLessonDay(lesson) {
  if(/^\d{4}-\d{2}-\d{2}$/.test(lesson.scheduledDate||''))return Date.parse(lesson.scheduledDate+'T00:00:00Z');
  const match=/^(\d{2})\.(\d{2})$/.exec(lesson.plannedDate||'');
  if(!match)return NaN;
  const [,day,month]=match;
  // The date-only lesson labels belong to the published winter 2026/27 plan.
  const year=['11','12'].includes(month)?2026:['01','02'].includes(month)?2027:null;
  if(!year)return NaN;
  const iso=year+'-'+month+'-'+day;
  const ts=Date.parse(iso+'T00:00:00Z');
  return Number.isFinite(ts)&&new Date(ts).toISOString().slice(0,10)===iso?ts:NaN;
}
function journalWeekCutoff(lessons) {
  const values=lessons.filter(({lesson})=>!lesson.practiceOnly).map(({lesson})=>journalLessonDay(lesson));
  if(!values.length||values.some(x=>!Number.isFinite(x)))return NaN;
  const last=Math.max(...values);
  const daysUntilMonday=7-((new Date(last).getUTCDay()+6)%7);
  return last+daysUntilMonday*journalDayMs-3*3600000;
}
function journalDueFor(p,subject,lesson,fallback,deadlines) {
  const key=classKey(p.classNumber,p.classLetter);
  const assigned=deadlines.filter(d=>d.class_key===key&&d.course_id===subject.courseId&&d.lesson_id===lesson.id&&
    (Number(d.group_id)===0||Number(d.group_id)===Number(p.studyGroup))&&
    (!d.study_level||d.study_level===p.studyLevel)).map(d=>Date.parse(d.due_at)).filter(Number.isFinite);
  return assigned.length?Math.min(...assigned):fallback;
}
function journalWeeklyMark(penalties) {
  if(penalties.length<2)return {mark:'',missing:false,penalty:0};
  const known=penalties.filter(Number.isInteger).sort((a,b)=>a-b);
  const unknown=penalties.length-known.length;
  // No grade until unverified deadlines/timestamps can no longer change it.
  if(known.length<2 || (unknown&&known[1]>(known[0]??0)))return {mark:'',missing:true,penalty:0};
  if(unknown>=2&&known[1]>0)return {mark:'',missing:true,penalty:0};
  return {mark:5-known[1],missing:false,penalty:known[1]};
}
async function journalRefreshDots(){
  const owner=user;if(!reviewRole()||!supabaseClient)return;
  if(journalDotOwner===owner&&Date.now()-journalDotChecked<45000)return;
  journalDotOwner=owner;journalDotChecked=Date.now();
  const [dots,terms]=await Promise.allSettled([supabaseClient.rpc('mt_overdue_lesson_dots'),supabaseClient.rpc('mt_teacher_deadlines')]);
  if(user!==owner||!reviewRole())return;
  if(dots.status==='fulfilled'&&!dots.value.error)journalDots=new Set((dots.value.data||[]).map(reviewRowKey));
  journalDeadlinesReady=terms.status==='fulfilled'&&!terms.value.error&&Array.isArray(terms.value.data);
  journalDeadlines=journalDeadlinesReady?terms.value.data:[];
  journalRender();
}
function journalMount(){
  $('teacherJournalTab').onclick=()=>selectTeacherTab('journal');
  $('journalClasses').onclick=e=>{
    const button=e.target.closest('[data-journal-class]');
    if(!reviewRole()||!button)return;
    journalClass=button.dataset.journalClass;
    $('journalCourse').value='';$('journalWeek').value='';
    journalRender();$('journalClasses').querySelector('[aria-pressed="true"]')?.focus();
  };
  $('journalCourse').onchange=()=>{$('journalWeek').value='';journalRender();};
  $('journalWeek').onchange=()=>journalRender();
  $('journalRefresh').onclick=async()=>{
    const button=$('journalRefresh');button.disabled=true;
    try{journalDotChecked=0;await renderTeacher();}catch{}finally{button.disabled=false;}
  };
  $('journalExport').onclick=()=>journalExport();
}
function journalClear(){
  journalClass='';journalData=null;journalDots=new Set();journalDotOwner=null;journalDotChecked=0;journalDeadlines=[];journalDeadlinesReady=false;
  for(const id of ['journalClasses','journalCourse','journalWeek','journalGrid','journalNotice'])$(id).replaceChildren();
}
function journalSubjects(students){
  const tracks=new Map();
  students.forEach(p=>{
    for(const [courseId,course] of Object.entries(getCoursesForClass(p.classNumber,p.studyLevel,p.studyGroup,null,p.classLetter))){
      const key=JSON.stringify([courseId,course.title,...course.lessons.map(l=>l.id)]);
      if(!tracks.has(key))tracks.set(key,{key,courseId,title:course.title,course,pupils:[]});
      tracks.get(key).pupils.push(p);
    }
  });
  return [...tracks.values()];
}
function journalLessonStatus(p,courseId,lessonId,grades,submitted){
  const key=reviewKey(p.id,courseId,lessonId);
  const main=grades.get(key);
  const pilot=grades.get(reviewKey(p.id,courseId,lessonId,'algorithm_blocks'));
  const current=pilot||main;
  if(current?.status==='correct')return 'correct';
  if(current?.status==='incorrect')return 'incorrect';
  if(current?.status==='pending_review'||submitted.has(key))return 'pending';
  return journalDots.has(key)?'overdue':'';
}
const journalLabels={correct:'✓ Зачтено',incorrect:'↺ На доработке',pending:'… На проверке',overdue:'●','':''};
function journalModel(subject,chosenWeek,gradeRows,progressRows,deadlines=journalDeadlines,deadlinesReady=journalDeadlinesReady,now=Date.now()){
  const groups=new Map(),grades=new Map(gradeRows.map(g=>[reviewRowKey(g),g]));
  const submitted=new Set(progressRows.filter(r=>String(r.answer??'').trim()).map(reviewRowKey));
  subject.course.lessons.forEach((lesson,index)=>{
    if(!Number.isInteger(lesson.week)||lesson.week<1)return;
    if(!groups.has(lesson.week))groups.set(lesson.week,[]);
    groups.get(lesson.week).push({lesson,number:index+1});
  });
  const weeks=[...groups].sort(([a],[b])=>a-b).filter(([n])=>chosenWeek==='all'||Number(chosenWeek)===n);
  const rows=subject.pupils.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')).map(p=>{
    const results=weeks.map(([,lessons])=>{
      const statuses=lessons.map(({lesson})=>journalLessonStatus(p,subject.courseId,lesson.id,grades,submitted));
      const fallback=journalWeekCutoff(lessons);
      const taskPenalties=lessons.map(({lesson},i)=>{
        if(lesson.practiceOnly||!deadlinesReady)return null;
        const key=reviewKey(p.id,subject.courseId,lesson.id);
        const row=grades.get(reviewKey(p.id,subject.courseId,lesson.id,'algorithm_blocks'))||grades.get(key);
        const submittedAt=row?.submitted_at?Date.parse(row.submitted_at):
          !row&&!submitted.has(key)?now:NaN;
        return journalPenalty(journalDueFor(p,subject,lesson,fallback,deadlines),submittedAt);
      });
      const accepted=statuses.map((status,i)=>status==='correct'&&!lessons[i].lesson.practiceOnly?i:-1).filter(i=>i>=0);
      const taskMarks=lessons.map(({lesson})=>grades.get(reviewKey(p.id,subject.courseId,lesson.id))?.mark);
      return {statuses,taskMarks,taskPenalties,count:accepted.length,...journalWeeklyMark(accepted.map(i=>taskPenalties[i]))};
    });
    return {name:p.name,results};
  });
  return {weeks,rows};
}
function journalRender(){
  if(!reviewRole()||$('teacherJournalView').classList.contains('hidden'))return;
  void journalRefreshDots().catch(()=>{});
  const grid=$('journalGrid'), notice=$('journalNotice'), classes=$('journalClasses');
  journalData=null;$('journalExport').disabled=true;grid.replaceChildren();
  const roster=new Map(CLASS_SELECT_OPTIONS.filter(([key])=>key).map(([key,name])=>[key,{name,students:[]}]));
  for(const p of cloudClassData)roster.get(classKey(p.classNumber,p.classLetter))?.students.push(p);
  if(!roster.has(journalClass))journalClass=[...roster].find(([,g])=>g.students.length)?.[0]||roster.keys().next().value;
  classes.innerHTML=[...roster].map(([key,{name}])=>`<button class="secondary" type="button" data-journal-class="${esc(key)}" aria-pressed="${key===journalClass}">${esc(name)}</button>`).join('');
  const group=roster.get(journalClass),course=$('journalCourse'), week=$('journalWeek');
  const subjects=journalSubjects(group?.students||[]),previous=course.value;
  course.replaceChildren(...subjects.map(s=>new Option(s.title,s.key)));
  if(subjects.some(s=>s.key===previous))course.value=previous;
  const subject=subjects.find(s=>s.key===course.value);
  course.disabled=!subject;week.disabled=!subject||!reviewServerAvailable;
  if(!subject){
    week.replaceChildren();notice.textContent=group?.students.length?'У учеников этого класса пока нет назначенного учебного плана.':'Нет учеников в этом классе.';
    return;
  }
  if(!reviewServerAvailable){
    week.replaceChildren();notice.textContent='Зачёты не загружены. Нажми «Обновить», прежде чем переносить оценки.';
    return;
  }
  const all=journalModel(subject,'all',reviewGradeRows,reviewProgressRows),oldWeek=week.value;
  week.replaceChildren(new Option('Все недели','all'),...all.weeks.map(([n])=>new Option('Неделя '+n,String(n))));
  if([...week.options].some(o=>o.value===oldWeek))week.value=oldWeek;
  if(!all.weeks.length){notice.textContent='В учебном плане этого курса занятия не разбиты по неделям.';return;}
  const model=week.value==='all'?all:journalModel(subject,week.value,reviewGradeRows,reviewProgressRows);
  notice.textContent=`Ученики: ${model.rows.length} из ${group.students.length} в классе.`+
    (model.weeks.some(([,l])=>l.length===1)?' Если в плане недели только одно занятие, оценки по правилу двух зачётов нет.':'');
  notice.textContent+=' Просрочка: с 7 дней −1, с 14 дней −2. Считаем по дате сдачи, а не проверки.';
  if(!journalDeadlinesReady)notice.textContent+=' Сроки не загружены: итоговые оценки пока не показываются.';
  else if(model.rows.some(r=>r.results.some(res=>res.missing)))notice.textContent+=' «Сверить срок» означает, что для итоговой оценки не хватает даты срока или сдачи.';
  journalData={...model,className:group.name,courseName:subject.title};$('journalExport').disabled=false;
  grid.innerHTML=`<table><caption class="journal-sr">${esc(group.name)} · ${esc(subject.title)}</caption><thead><tr><th scope="col" rowspan="2" class="journal-name">Ученик</th>${model.weeks.map(([n,l])=>`<th scope="colgroup" colspan="${l.length+1}">Неделя ${n}</th>`).join('')}</tr><tr>${model.weeks.map(([,lessons])=>lessons.map(({lesson,number})=>`<th scope="col" title="${esc(lesson.title)}" aria-label="Занятие ${number}: ${esc(lesson.title)}">№ ${number}${lesson.scheduledDate ? `<small style="display:block;white-space:nowrap">${esc(lesson.plannedDate)}</small>` : ""}</th>`).join('')+'<th scope="col" class="journal-mark">Оценка</th>').join('')}</tr></thead><tbody>${model.rows.map((r,i)=>`<tr><th scope="row" class="journal-name">${i+1}. ${esc(r.name)}</th>${r.results.map(res=>res.statuses.map((status,j)=>`<td data-state="${status}" ${status==='overdue'?'title="Просрочено: более 14 дней" aria-label="Не сдано более 14 дней"':''}>${journalLabels[status]}${status==='correct'&&Number.isInteger(res.taskMarks[j])?' · '+res.taskMarks[j]:''}${res.taskPenalties[j]>0?'<small style="display:block;white-space:nowrap">Просрочка: −'+res.taskPenalties[j]+'</small>':''}</td>`).join('')+`<td class="journal-mark" title="Зачтено: ${res.count}">${res.missing?'Сверить срок':res.mark}${res.penalty?'<small style="display:block;white-space:nowrap">−'+res.penalty+'</small>':''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function journalCsv({weeks,rows}){
  const header=['Ученик',...weeks.flatMap(([n,lessons])=>[...lessons.map(({number,lesson})=>`Неделя ${n} · № ${number}${lesson.scheduledDate ? " · "+lesson.plannedDate : ""} · ${lesson.title}`),`Оценка · неделя ${n}`])];
  const values=rows.map(r=>[r.name,...r.results.flatMap(res=>[...res.statuses.map((s,j)=>journalLabels[s]+(s==='correct'&&Number.isInteger(res.taskMarks[j])?' · '+res.taskMarks[j]:'')+(res.taskPenalties[j]>0?' · Просрочка: −'+res.taskPenalties[j]:'')),res.missing?'Сверить срок':res.mark])]);
  // Protect spreadsheets from interpreting names or titles as formulas.
  return '\uFEFF'+[header,...values].map(row=>row.map(v=>'"'+String(v).replace(/^[\t\r\n]|^\s*[=+\-@]/u,m=>"'"+m).replaceAll('"','""')+'"').join(';')).join('\r\n');
}
function journalExport(){
  if(!reviewRole()||!journalData)return;
  const url=URL.createObjectURL(new Blob([journalCsv(journalData)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Ведомость-'+journalData.className+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
