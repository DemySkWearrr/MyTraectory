/* Teacher-only display of verified lesson results; never writes to Supabase. */
let journalClass='', journalData=null, journalDots=new Set(), journalDotOwner=null, journalDotChecked=0;
async function journalRefreshDots(){
  const owner=user;if(!reviewRole()||!supabaseClient)return;
  if(journalDotOwner===owner&&Date.now()-journalDotChecked<45000)return;
  journalDotOwner=owner;journalDotChecked=Date.now();
  const {data,error}=await supabaseClient.rpc('mt_overdue_lesson_dots');
  if(!error&&user===owner&&reviewRole()){journalDots=new Set((data||[]).map(reviewRowKey));journalRender();}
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
    try{await renderTeacher();}catch{}finally{button.disabled=false;}
  };
  $('journalExport').onclick=()=>journalExport();
}
function journalClear(){
  journalClass='';journalData=null;journalDots=new Set();journalDotOwner=null;journalDotChecked=0;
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
function journalModel(subject,chosenWeek,gradeRows,progressRows){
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
      const count=statuses.filter(x=>x==='correct').length;
      const taskMarks=lessons.map(({lesson})=>grades.get(reviewKey(p.id,subject.courseId,lesson.id))?.mark);
      return {statuses,taskMarks,count,mark:count>=2?5:''};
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
  journalData={...model,className:group.name,courseName:subject.title};$('journalExport').disabled=false;
  grid.innerHTML=`<table><caption class="journal-sr">${esc(group.name)} · ${esc(subject.title)}</caption><thead><tr><th scope="col" rowspan="2" class="journal-name">Ученик</th>${model.weeks.map(([n,l])=>`<th scope="colgroup" colspan="${l.length+1}">Неделя ${n}</th>`).join('')}</tr><tr>${model.weeks.map(([,lessons])=>lessons.map(({lesson,number})=>`<th scope="col" title="${esc(lesson.title)}" aria-label="Занятие ${number}: ${esc(lesson.title)}">№ ${number}${lesson.scheduledDate ? `<small style="display:block;white-space:nowrap">${esc(lesson.plannedDate)}</small>` : ""}</th>`).join('')+'<th scope="col" class="journal-mark">Оценка</th>').join('')}</tr></thead><tbody>${model.rows.map((r,i)=>`<tr><th scope="row" class="journal-name">${i+1}. ${esc(r.name)}</th>${r.results.map(res=>res.statuses.map((status,j)=>`<td data-state="${status}" ${status==='overdue'?'title="Просрочено: более 14 дней" aria-label="Не сдано более 14 дней"':''}>${journalLabels[status]}${status==='correct'&&Number.isInteger(res.taskMarks[j])?' · '+res.taskMarks[j]:''}</td>`).join('')+`<td class="journal-mark" title="Зачтено: ${res.count}">${res.mark}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function journalCsv({weeks,rows}){
  const header=['Ученик',...weeks.flatMap(([n,lessons])=>[...lessons.map(({number,lesson})=>`Неделя ${n} · № ${number}${lesson.scheduledDate ? " · "+lesson.plannedDate : ""} · ${lesson.title}`),`Оценка · неделя ${n}`])];
  const values=rows.map(r=>[r.name,...r.results.flatMap(res=>[...res.statuses.map((s,j)=>journalLabels[s]+(s==='correct'&&Number.isInteger(res.taskMarks[j])?' · '+res.taskMarks[j]:'')),res.mark])]);
  // Protect spreadsheets from interpreting names or titles as formulas.
  return '\uFEFF'+[header,...values].map(row=>row.map(v=>'"'+String(v).replace(/^[\t\r\n]|^\s*[=+\-@]/u,m=>"'"+m).replaceAll('"','""')+'"').join(';')).join('\r\n');
}
function journalExport(){
  if(!reviewRole()||!journalData)return;
  const url=URL.createObjectURL(new Blob([journalCsv(journalData)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Ведомость-'+journalData.className+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
