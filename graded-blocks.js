/* The server chooses each problem and evaluates a fixed set of block IDs. No student code is run. */
const mtBlockLesson='8b_08';
function mtBlockMarkup(lesson){
  if(track!=='game'||lesson.id!==mtBlockLesson)return '';
  return `<section class="mt-blocks" id="mtBlocks" aria-labelledby="mtBlocksTitle">
    <span class="pill">Задание на оценку · 8Б</span>
    <h3 id="mtBlocksTitle">Собери алгоритм из блоков</h3>
    <p id="mtBlocksStatus" role="status" tabindex="-1">${previewMode?'У ученика здесь будет свой вариант. В демо отправка отключена.':'Загружаем твой вариант…'}</p>
    <div id="mtBlocksBody"></div>
  </section>`;
}
async function mtBlockInit(lesson){
  const panel=$('mtBlocks');if(!panel||previewMode||user?.role!=='student'||!supabaseClient)return;
  const owner=user, course=track, body=$('mtBlocksBody'), status=$('mtBlocksStatus');
  const current=()=>owner===user&&panel.isConnected&&!previewMode;
  const args={p_course_id:course,p_lesson_id:lesson.id};
  let variant, palette=new Map(), blocks=[], result=null, busy=false;
  const title=id=>palette.get(id)||id;
  const max=9;
  const load=async()=>{
    status.textContent='Загружаем твой вариант…';body.replaceChildren();
    try{
      const {data,error}=await supabaseClient.rpc('get_algorithm_block_exercise',args);
      if(error)throw error;if(!current())return;
      if(data?.exempt){panel.hidden=true;return;}
      if(!Array.isArray(data?.tokens)||!Array.isArray(data?.initial_order))throw Error('Нет варианта');
      variant=data;palette=new Map(data.tokens.map(x=>[x.id,x.label]));
      result=data.submission;blocks=Array.isArray(result?.blocks)?[...result.blocks]:[];
      render();status.textContent='';
    }catch(e){
      if(!current())return;
      status.textContent=reviewMissing(e)?'Оценочное задание пока недоступно. Основную практику можно сдать ниже.':'Не получилось загрузить вариант.';
      if(!reviewMissing(e)){const retry=document.createElement('button');retry.type='button';retry.textContent='Загрузить снова';retry.onclick=load;body.append(retry);}
    }
  };
  const btn=(text,action,value,label,disabled=false,secondary=true)=>`<button type="button" class="${secondary?'secondary':''}" data-mtb="${esc(action)}" data-value="${esc(value)}" ${label?`aria-label="${esc(label)}"`:''} ${disabled?'disabled':''}>${esc(text)}</button>`;
  function render(focus=null){
    const locked=busy||Boolean(result?.locked);
    const used=result?.attempts_used??0, limit=variant.max_attempts??3;
    const lower=esc(variant.lower), upper=esc(variant.upper), lo=variant.include_lower!==false, hi=variant.include_upper!==false;
    body.innerHTML=`
      <p>На вход подаётся целое число <b>x</b>. Выведи:</p>
      <ul><li><b>«низкий»</b>, если x ${lo?'меньше':'меньше или равно'} ${lower};</li>
      <li><b>«высокий»</b>, если x ${hi?'больше':'больше или равно'} ${upper};</li>
      <li><b>«средний»</b> во всех остальных случаях.</li></ul>
      <p>Нажимай на блоки, чтобы добавить их. Стрелки меняют порядок. Собери ввод и три ветки с одним выводом в каждой. Границы тоже проверяются.</p>
      <p class="small">Попыток использовано: ${esc(used)} из ${esc(limit)}. Шкала: 12 из 12 → 5; 9–11 → 4; 6–8 → 3; 0–5 → 2.</p>
      ${result?`<p class="notice"><b>Оценка за последнюю попытку: ${esc(result.mark)}</b> · Пройдено ${esc(result.passed)} из ${esc(result.total)} тестов.${result.locked?' Приём попыток завершён.':''}</p>`:''}
      <h4>Доступные блоки</h4><div class="mt-block-palette">${variant.initial_order.map(id=>btn(title(id),'add',id,null,locked||blocks.length>=max)).join('')}</div>
      <h4>Твой алгоритм · ${blocks.length}/${max}</h4>
      ${blocks.length?`<ol class="mt-block-program">${blocks.map((id,i)=>`<li><code>${esc(title(id))}</code><span>${btn('↑','up',i,'Поднять блок '+(i+1),locked||i===0)}${btn('↓','down',i,'Опустить блок '+(i+1),locked||i===blocks.length-1)}${btn('×','remove',i,'Убрать блок '+(i+1),locked)}</span></li>`).join('')}</ol>`:'<p class="small">Алгоритм пока пуст.</p>'}
      <div class="row">${btn('Сдать алгоритм','submit','',null,locked||blocks.length!==max,false)}${btn('Очистить','clear','',null,locked||!blocks.length)}</div>`;
    if(focus){const target=[...body.querySelectorAll('button[data-mtb]')].find(el=>el.dataset.mtb===focus[0]&&el.dataset.value===String(focus[1])&&!el.disabled);(target||status).focus();}
  }
  body.onclick=async e=>{
    const button=e.target.closest('button[data-mtb]');
    if(!button||button.disabled||busy||result?.locked||!current())return;
    const action=button.dataset.mtb,v=button.dataset.value,i=Number(v);
    if(action==='add'&&blocks.length<max&&palette.has(v))blocks.push(v);
    else if(action==='remove')blocks.splice(i,1);
    else if(action==='up'&&i>0)[blocks[i-1],blocks[i]]=[blocks[i],blocks[i-1]];
    else if(action==='down'&&i<blocks.length-1)[blocks[i+1],blocks[i]]=[blocks[i],blocks[i+1]];
    else if(action==='clear')blocks=[];
    else if(action==='submit'&&blocks.length===max){
      busy=true;render();status.textContent='Проверяем алгоритм…';
      try{
        const {data,error}=await supabaseClient.rpc('submit_algorithm_block_exercise',{...args,p_version:variant.version,p_blocks:blocks});
        if(error)throw error;if(!current())return;
        if(!data?.grade)throw Error('Оценка не сохранена');
        result=data;owner.lessonReviews??=new Map();owner.lessonReviews.set(reviewRowKey(data.grade),data.grade);
        status.textContent='Попытка сохранена. '+(data.grade.feedback||'');
      }catch{if(current())status.textContent='Не получилось сдать. Попытка могла сохраниться: повторно сданный без изменений алгоритм не отнимет ещё одну попытку.';}
      finally{busy=false;if(current()){render();status.focus();}}
      return;
    }else return;
    status.textContent='Блоков в алгоритме: '+blocks.length;
    render([action,action==='up'?i-1:action==='down'?i+1:v]);
  };
  await load();
}
/* Separate assessment for 8Б. No variants or permissions are defined on the client. */
let grade8bEpoch=0;
function grade8bEligible(){
  return user?.role==='student' && user.classNumber===8 && user.classLetter==='b' && !previewMode;
}
function grade8bReset(){
  grade8bEpoch++;
  $('studentGrade8bView').classList.add('hidden');
  $('studentGrade8bTab').classList.toggle('hidden',!grade8bEligible());
  $('studentGrade8bTab').classList.add('secondary');
  $('studentGrade8bView').replaceChildren();
}
async function grade8bCall(action,answers=null){
  const {data,error}=await supabaseClient.rpc('grade8b_assessment',{p_action:action,p_answers:answers});
  if(error)throw error;
  return data;
}
function grade8bRenderTasks(host,data,editable=false,answers=data.answers,preview=false){
  const readers=[];
  for(const [i,task] of data.tasks.entries()){
    const box=grade10El('section','','grade10-task');
    if(editable)box.append(grade10El('div',`Вариант № ${data.serial}`,'grade10-watermark'));
    box.append(grade10El('h3',task.title));
    if(i===0){
      const [question,lines]=task.body.split('\n\n');
      box.append(grade10El('p',question));
      const chart=grade10El('div','','grade8b-chart');chart.setAttribute('aria-label','Линейная блок-схема');
      for(const line of (lines||'').split('\n')){
        const m=line.match(/^(Овал|Прямоугольник|Параллелограмм) «(.+)»$/);
        const type=m?.[1];
        chart.append(grade10El('div',m?.[2]||line.trim(),type==='Овал'?'grade8b-terminal':type==='Прямоугольник'?'grade8b-action':type==='Параллелограмм'?'grade8b-io':'grade8b-arrow'));
      }
      box.append(chart);
    }else box.append(grade10El('pre',task.body,'grade10-statement'));
    if((editable||preview)&&i>0){
      const answer=grade10BlockEditor(answers?.[i],`Конструктор блок-схемы · задание ${i+1}`);
      box.append(answer.root);readers.push(answer);
    }else if(editable){
      const field=document.createElement('textarea');
      field.id='grade8b-answer-0';field.maxLength=8000;field.rows=3;
      field.value=answers?.[0]||'';
      const label=grade10El('label','Значения x и результат вывода');label.htmlFor=field.id;
      box.append(label,field);
      readers.push({root:field,value:()=>field.value});
    }else if(answers){
      const blocks=i>0&&grade10DecodeBlocks(answers[i]);
      if(blocks?.length)box.append(grade10El('p','Собрано в конструкторе','pill'),grade10ReadDiagram(blocks));
      else if(i===0&&answers[i])box.append(grade10El('pre',answers[i],'grade10-answer'));
      else box.append(grade10El('p','Нет ответа','small'));
    }else if(preview&&i===0)box.append(grade10El('p','Здесь ученик вводит значения x и результат.','small'));
    host.append(box);
  }
  return readers;
}
async function grade8bStudent(action='status'){
  if(!grade8bEligible())return;
  const before=++grade8bEpoch;const host=$('studentGrade8bView');
  host.classList.remove('hidden');
  for(const id of ['studentWelcomeCard','studentResultsCard','studentLessonsCard','studentLessonCard','studentShowcaseView'])$(id).classList.add('hidden');
  for(const id of ['studentMyCoursesButton','studentShowcaseButton'])$(id).classList.add('secondary');
  $('studentGrade8bTab').classList.remove('secondary');$('showcaseStatus').textContent='';
  const notice=grade10Title(host,'Проверочная · 8Б · Блок-схемы');notice.textContent='Загрузка…';
  try{
    const data=await grade8bCall(action);
    if(before!==grade8bEpoch)return;
    if(data.submitted){notice.textContent='Работа сдана. Ответы приняты.';return;}
    if(data.state!=='open'){
      notice.textContent=data.state==='closed'?'Приём ответов завершён.':'Работа откроется 18 декабря в 09:00 (МСК).';
      host.append(grade10Button('Проверить доступ',()=>grade8bStudent()));
      const at=Date.parse(data.opens_at);
      if(data.state==='locked'&&Number.isFinite(at))setTimeout(()=>{if(before===grade8bEpoch)grade8bStudent();},Math.max(1000,at-Date.now()+350));
      return;
    }
    if(!data.tasks){
      notice.textContent='Вариант закрепится за твоим аккаунтом. Можно сохранить черновик и вернуться позже.';
      host.append(grade10Button('Открыть мой вариант',()=>grade8bStudent('start')));return;
    }
    notice.textContent=`Вариант № ${data.serial} · 4 задания · максимум 12 баллов. В первом задании запиши ответ, в остальных собери блок-схемы.`;
    const readers=grade8bRenderTasks(host,data,true);
    const feedback=grade10El('p','','small');feedback.setAttribute('role','status');
    const send=async submit=>{
      let values;
      try{values=readers.map((rd,i)=>{try{return rd.value();}catch(err){throw Error(`Задание ${i+1}: ${err.message}`);}});}
      catch(err){feedback.textContent=err.message;return;}
      const payload=Object.fromEntries(values.map((value,i)=>[i,value]));
      if(new TextEncoder().encode(JSON.stringify(payload)).length>48000){feedback.textContent='Ответы слишком объёмные. Сократи выражения.';return;}
      if(submit&&values.every(v=>!v.trim())){feedback.textContent='Оставь хотя бы один ответ.';return;}
      if(submit&&!confirm((values.some(v=>!v.trim())?'За пустые ответы будет 0 баллов. ':'')+'Сдать работу окончательно? После сдачи ответы изменить нельзя.'))return;
      const controls=[...host.querySelectorAll('button,textarea,input,select,fieldset')];controls.forEach(el=>el.disabled=true);
      try{
        const result=await grade8bCall(submit?'submit':'save',payload);
        if(before!==grade8bEpoch)return;
        if(result.submitted){grade10Title(host,'Работа принята').textContent='Ответы сохранены. Повторная сдача не нужна.';return;}
        feedback.textContent=result.state==='open'?'Черновик сохранён.':'Приём ответов закрыт. Эти изменения не сохранены.';
      }catch{feedback.textContent='Сохранить не удалось. Ответы остаются на экране; попробуй ещё раз.';}
      finally{controls.forEach(el=>el.disabled=false);}
    };
    host.append(grade10Button('Сохранить черновик',()=>send(false)),grade10Button('Сдать работу',()=>send(true)),feedback);
  }catch{if(before===grade8bEpoch)notice.textContent='Не удалось открыть работу. Проверь соединение или обратись к учителю.';}
}
async function grade8bTeacher(action='status'){
  if(user?.role!=='teacher'||previewMode)return;
  const host=$('teacherGrade8bView'),before=++grade8bEpoch;
  const notice=grade10Title(host,'Проверочная · 8Б · Блок-схемы');notice.textContent='Загрузка…';
  try{
    const data=await grade8bCall(action);
    if(before!==grade8bEpoch||host.classList.contains('hidden'))return;
    notice.textContent=({locked:'Автоматическое открытие: 18 декабря, 09:00 (МСК).',open:'Открыта только для 8Б.',closed:'Приём ответов завершён.'})[data.state];
    if(data.state!=='locked'){
      const key=data.state==='open'?'closed':'open';
      const text=key==='closed'?'Завершить приём':'Открыть приём снова';
      host.append(grade10Button(text,()=>{if(confirm(text+'?'))grade8bTeacher(key);}));
    }
    host.append(grade10Button('Посмотреть пример',()=>grade8bTeacher('preview')),grade10Button('Сданные работы',()=>grade8bTeacher('results')));
    if(data.tasks)grade8bRenderTasks(host,data,false,null,true);
    if(data.results){
      host.append(grade10El('p',`Сдано работ: ${data.results.length}.`),
        grade10El('p','1 балл за каждый ожидаемый результат/промежуточное значение по критериям: №1 — верное начальное x, x после сложения, итог после умножения и вывод (последние вместе); №2/3 — ввод, верное условие с границами, правильные выводы в обеих ветках; №4 — начальное значение и условие, перемещение внутри цикла, один вывод после цикла.','small'));
      for(const result of data.results){
        const details=document.createElement('details');
        details.append(grade10El('summary',`${result.name} · № ${result.serial}`));
        grade8bRenderTasks(details,result);host.append(details);
      }
    }
  }catch{if(before===grade8bEpoch)notice.textContent='Работа недоступна. Проверь соединение и настройку базы данных.';}
}
function grade8bMount(){
  $('studentGrade8bTab').onclick=()=>grade8bStudent();
  $('teacherGrade8bTab').onclick=()=>selectTeacherTab('grade8b');
  const host=$('studentGrade8bView');
  for(const event of ['copy','cut','dragstart','contextmenu','paste'])host.addEventListener(event,e=>e.preventDefault());
}

/* Install the dedicated 8Б surface after the platform has mounted its usual tabs. */
document.addEventListener('DOMContentLoaded',()=>{
  const baseStudentButton=$('studentGrade10Tab'),baseStudentView=$('studentGrade10View');
  const baseTeacherButton=$('teacherGrade10Tab'),baseTeacherView=$('teacherGrade10View');
  if(!baseStudentButton||!baseStudentView||!baseTeacherButton||!baseTeacherView||$('studentGrade8bTab'))return;
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='grade8b-assessment.css?v=20261218';document.head.append(css);
  function mountAfter(base,id){
    const next=base.cloneNode(false);next.id=id;base.after(next);return next;
  }
  const stButton=mountAfter(baseStudentButton,'studentGrade8bTab');
  stButton.textContent='Проверочная';stButton.classList.add('hidden');
  const stView=mountAfter(baseStudentView,'studentGrade8bView');
  stView.setAttribute('aria-label','Проверочная 8Б');stView.classList.add('hidden');
  baseTeacherButton.textContent='Проверочная · 10';
  const teButton=mountAfter(baseTeacherButton,'teacherGrade8bTab');
  teButton.textContent='Проверочная · 8Б';teButton.setAttribute('aria-controls','teacherGrade8bView');
  teButton.setAttribute('aria-selected','false');
  const teView=mountAfter(baseTeacherView,'teacherGrade8bView');
  teView.setAttribute('aria-labelledby','teacherGrade8bTab');teView.classList.add('hidden');
  const originalTeacherSelect=selectTeacherTab;
  selectTeacherTab=function(tab){
    if(!user||user.role!=='teacher'||previewMode)return;
    originalTeacherSelect(tab);
    teView.classList.toggle('hidden',tab!=='grade8b');
    teButton.setAttribute('aria-selected',String(tab==='grade8b'));
    if(tab==='grade8b')grade8bTeacher();
    else {grade8bEpoch++;teView.replaceChildren();}
  };
  const originalStudentReset=grade10Reset;
  grade10Reset=function(){
    originalStudentReset();
    grade8bReset();
    teView.classList.add('hidden');teView.replaceChildren();teButton.setAttribute('aria-selected','false');
  };
  grade8bMount();grade8bReset();
});
