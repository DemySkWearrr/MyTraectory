/* Dedicated Grade 10 assessment. Prompts, release, and submissions are served by an authenticated RPC. */
let grade10Epoch=0;
function grade10Reset() {
  grade10Epoch++;
  $('studentGrade10View').classList.add('hidden');
  $('studentGrade10Tab').classList.toggle('hidden',!(user?.role==='student' && user.classNumber===10 && user.studyLevel==='advanced' && !previewMode));
  $('studentGrade10Tab').classList.add('secondary');
  $('studentGrade10View').replaceChildren();
}
async function grade10Call(action, answers=null){
  const {data,error}=await supabaseClient.rpc('grade10_assessment',{p_action:action,p_answers:answers});
  if(error) throw error;
  return data;
}
function grade10El(tag, text, klass=''){
  const el=document.createElement(tag);el.className=klass;el.textContent=text;return el;
}
function grade10Button(label,action){
  const button=grade10El('button',label,'secondary');
  button.type='button';button.onclick=action;return button;
}
function grade10Title(host,title){
  host.replaceChildren(grade10El('h2',title));
  const notice=grade10El('p','','small');notice.setAttribute('role','status');host.append(notice);
  return notice;
}
function grade10RenderTasks(host,data,editable=false,answers=data.answers){
  for (const [i,task] of data.tasks.entries()) {
    const box=document.createElement('section');box.className='grade10-task';
    const mark=editable?`Вариант № ${data.serial}`:'';
    if(mark)box.append(grade10El('div',mark,'grade10-watermark'));
    box.append(grade10El('h3',task.title),grade10El('pre',task.body,'grade10-statement'));
    if(editable){
      const field=document.createElement('textarea');field.maxLength=8000;field.rows=5;field.dataset.grade10Answer=i;
      const label=grade10El('label','Ответ');label.htmlFor=`grade10-answer-${i}`;field.id=label.htmlFor;
      field.value=answers?.[i]||'';field.spellcheck=false;box.append(label,field);
    }else if(answers)box.append(grade10El('pre',answers[i]||'—','grade10-answer'));
    host.append(box);
  }
}
async function grade10Student(action='status'){
  if(user?.role!=='student'||user.classNumber!==10||user.studyLevel!=='advanced'||previewMode)return;
  const before=++grade10Epoch;const host=$('studentGrade10View');
  host.classList.remove('hidden');
  for(const id of ['studentWelcomeCard','studentResultsCard','studentLessonsCard','studentLessonCard','studentShowcaseView']) $(id).classList.add('hidden');
  for(const id of ['studentMyCoursesButton','studentShowcaseButton']) $(id).classList.add('secondary');
  $('studentGrade10Tab').classList.remove('secondary');
  $('showcaseStatus').textContent='';
  const notice=grade10Title(host,'Проверочная · 10 класс · углублённый уровень');notice.textContent='Загрузка…';
  try {
    const data=await grade10Call(action);
    if(before!==grade10Epoch)return;
    if(data.submitted){notice.textContent='Работа сдана. Ответы приняты.';return;}
    if(data.state!=='open'){notice.textContent=data.state==='closed'?'Приём ответов завершён.':'Работа откроется 15 декабря в 08:00 (МСК).';
      host.append(grade10Button('Проверить доступ',()=>grade10Student()));
      const at=Date.parse(data.opens_at);
      if(data.state==='locked' && Number.isFinite(at)) setTimeout(()=>{if(before===grade10Epoch)grade10Student();},Math.max(5000,at-Date.now()+250));
      return;}
    if(!data.tasks){notice.textContent='Вариант закрепится за твоим аккаунтом. Можно сохранить черновик и вернуться позже, пока работа открыта.';
      host.append(grade10Button('Открыть мой вариант',()=>grade10Student('start')));return;}
    notice.textContent=`Вариант № ${data.serial} · ${data.level==='advanced'?'углублённый':'базовый'} уровень · максимум 12 баллов.`;
    grade10RenderTasks(host,data,true);
    const feedback=grade10El('p','','small');feedback.setAttribute('role','status');
    const send=async submit=>{
      const fields=[...host.querySelectorAll('[data-grade10-answer]')];
      if(submit && fields.every(field=>!field.value.trim())){feedback.textContent='Оставь хотя бы один ответ.';return;}
      const hasBlanks=fields.some(field=>!field.value.trim());
      if(submit&&!confirm((hasBlanks?'За пустые ответы будет 0 баллов. ':'')+'Сдать работу окончательно? Изменить ответы после сдачи нельзя.'))return;
      const btns=[...host.querySelectorAll('button')];btns.forEach(b=>b.disabled=true);fields.forEach(f=>f.disabled=true);
      try{
        const result=await grade10Call(submit?'submit':'save',Object.fromEntries(fields.map(f=>[f.dataset.grade10Answer,f.value])));
        if(before!==grade10Epoch)return;
        if(result.submitted){grade10Title(host,'Работа принята').textContent='Ответы сохранены. Повторная сдача не нужна.';return;}
        feedback.textContent=result.state==='open'?'Черновик сохранён.':'Приём ответов закрыт. Эти изменения не сохранены.';
      }catch{feedback.textContent='Сохранить не удалось. Ответы остаются на экране; попробуй ещё раз.';}
      finally{btns.forEach(b=>b.disabled=false);fields.forEach(f=>f.disabled=false);}
    };
    host.append(grade10Button('Сохранить черновик',()=>send(false)),grade10Button('Сдать работу',()=>send(true)),feedback);
  }catch{if(before===grade10Epoch)notice.textContent='Не удалось открыть работу. Проверь соединение или обратись к учителю.';}
}
async function grade10Teacher(action='status'){
  if(user?.role!=='teacher'||previewMode)return;
  const host=$('teacherGrade10View'), before=++grade10Epoch;
  const notice=grade10Title(host,'Проверочная · 10 класс · углублённый уровень');notice.textContent='Загрузка…';
  try {
    const data=await grade10Call(action);
    if(before!==grade10Epoch||host.classList.contains('hidden'))return;
    notice.textContent=({locked:'Откроется автоматически 15 декабря в 08:00 (МСК).',open:'Открыта для 10 класса.',closed:'Приём ответов завершён.'})[data.state];
    for(const [label,key] of [[data.state==='open'?'Завершить приём':'Открыть для 10 класса',data.state==='open'?'closed':'open'],['Пример: углублённый','preview-advanced'],['Сданные работы','results']]){
      if(data.state==='locked'&&key==='open')continue;
      host.append(grade10Button(label,()=>{if(['open','closed'].includes(key)&&!confirm(label+'?'))return;grade10Teacher(key);}));
    }
    if(data.tasks)grade10RenderTasks(host,data);
    if(data.results) {
      host.append(grade10El('p',`Сдано работ: ${data.results.length}.`));
      for(const result of data.results){
        const details=document.createElement('details');details.append(grade10El('summary',`${result.name} · № ${result.serial} · ${result.level==='advanced'?'углублённый':'базовый'}`));
        grade10RenderTasks(details,result);host.append(details);
      }
    }
  }catch{if(before===grade10Epoch)notice.textContent='Работа недоступна. Проверь соединение и настройку базы данных.';}
}
function grade10Mount(){
  $('studentGrade10Tab').onclick=()=>grade10Student();
  $('teacherGrade10Tab').onclick=()=>selectTeacherTab('grade10');
  const host=$('studentGrade10View');
  for(const event of ['copy','cut','paste','dragstart','contextmenu'])host.addEventListener(event,e=>e.preventDefault());
}
