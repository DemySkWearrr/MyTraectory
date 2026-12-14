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
const grade10BlockLimits={count:32,depth:7,field:120,answer:8000};
const grade10Branches={yes:'ДА',no:'НЕТ',body:'ПОВТОРЯТЬ'};
const grade10FieldLabels={variable:'Переменная',prompt:'Вопрос',kind:'Тип ввода',expression:'Выражение',condition:'Условие',start:'От (включительно)',end:'До (включительно)'};
function grade10CanonicalBlocks(tree){
  let count=0;
  function visit(list,depth){
    if(!Array.isArray(list))throw Error('Неверный формат блоков.');
    if(list.length && depth>grade10BlockLimits.depth)throw Error('Допускается не больше 7 уровней вложенности.');
    return list.map(node=>{
      if(++count>grade10BlockLimits.count)throw Error('В одном задании допускается не больше 32 блоков.');
      if(!node||typeof node!=='object'||!Object.hasOwn(ALG_BLOCK_DEFAULTS,node.type))throw Error('Неизвестный блок.');
      const base=ALG_BLOCK_DEFAULTS[node.type];
      if(Object.keys(node).some(key=>key!=='id'&&!Object.hasOwn(base,key)))throw Error('Неизвестное поле блока.');
      return Object.fromEntries(Object.keys(base).map(key=>{
        if(Array.isArray(base[key]))return [key,visit(node[key],depth+1)];
        const value=node[key];
        if(typeof value!=='string'||Array.from(value).length>grade10BlockLimits.field||/[\r\n]/.test(value))throw Error('Поле блока должно занимать одну строку до 120 символов.');
        if(key==='kind'&&!['number','decimal','text'].includes(value))throw Error('Неизвестный тип ввода.');
        return [key,value];
      }));
    });
  }
  return visit(tree,1);
}
function grade10DecodeBlocks(value){
  if(!value||Array.from(value).length>grade10BlockLimits.answer)return null;
  try{const item=JSON.parse(value);return item?.type==='blocks'?grade10CanonicalBlocks(item.blocks):null;}catch{return null;}
}
function grade10SerializeBlocks(blocks){
  if(!blocks.length)return '';
  const value=JSON.stringify({type:'blocks',blocks:grade10CanonicalBlocks(blocks)});
  if(Array.from(value).length>grade10BlockLimits.answer)throw Error('Схема слишком длинная. Сократи выражения или убери лишние блоки.');
  return value;
}
function grade10ReadDiagram(blocks){
  const render=list=>{
    const ol=document.createElement('ol');ol.className='grade10-block-order';
    for(const node of list){
      const item=document.createElement('li');item.className='algo-node';item.dataset.kind=node.type;
      item.append(grade10El('strong',ALG_BLOCK_NAMES[node.type]));
      for(const [key,value] of Object.entries(node)){
        if(key==='type')continue;
        if(Array.isArray(value)){
          const branch=grade10El('div','','algo-branch');
          branch.append(grade10El('b',grade10Branches[key]),value.length?render(value):grade10El('p','Нет блоков','algo-empty'));
          item.append(branch);
        }else{
          item.append(grade10El('p',`${grade10FieldLabels[key]}: ${key==='kind'?({number:'Целое число',decimal:'Дробное число',text:'Текст'})[value]:value}`,'small'));
        }
      }
      ol.append(item);
    }
    return ol;
  };
  const result=document.createElement('div');result.className='algo-flow';
  result.append(grade10El('div','● НАЧАЛО','algo-terminator'),render(blocks),grade10El('div','■ КОНЕЦ','algo-terminator'));
  const python=document.createElement('details');
  python.append(grade10El('summary','Код Python из блоков'),grade10El('pre',algGeneratePython(blocks),'grade10-answer'));
  result.append(python);return result;
}
function grade10BlockEditor(value,label){
  const root=document.createElement('fieldset');root.className='algorithm-builder';
  const legend=grade10El('legend',label);root.append(legend);
  const blocks=grade10DecodeBlocks(value)||[];algGiveIds(blocks);
  if(value&&!blocks.length){
    const previous=document.createElement('details');
    previous.append(grade10El('summary','Предыдущий текстовый черновик (не сдаётся как схема)'),grade10El('pre',value,'grade10-answer'));
    root.append(previous);
  }
  const palette=grade10El('div','','algo-palette');palette.setAttribute('aria-label','Добавить блок');
  for(const [kind,name] of Object.entries(ALG_BLOCK_NAMES)){
    const button=grade10Button(name,()=>{});button.dataset.grade10Add=kind;palette.append(button);
  }
  const status=grade10El('p','','small');status.setAttribute('role','status');
  const flow=grade10El('div','','algo-flow');
  root.append(grade10El('p','Добавляй блоки и располагай их по порядку. Вложенные команды добавляй внутри условия или цикла.','small'),palette,status,flow);
  function refresh(){
    flow.innerHTML='<div class="algo-terminator">● НАЧАЛО</div>'+
      (blocks.length?blocks.map(block=>algNodeMarkup(block)).join(''):'<p class="algo-empty">Пока нет блоков.</p>')+
      '<div class="algo-terminator">■ КОНЕЦ</div>';
    for(const input of flow.querySelectorAll('input[data-algo-field]'))input.maxLength=grade10BlockLimits.field;
  }
  const update=e=>{
    const {algoNode,algoField}=e.target.dataset;
    if(!algoNode)return;
    const found=algFindNode(blocks,algoNode);
    if(found&&typeof ALG_BLOCK_DEFAULTS[found.node.type][algoField]==='string'&&algoField!=='type')found.node[algoField]=e.target.value;
  };
  root.addEventListener('input',update);
  root.addEventListener('change',update);
  root.addEventListener('click',e=>{
    const button=e.target.closest('button[data-grade10-add],button[data-algo-action]');
    if(!button||!root.contains(button)||root.disabled)return;
    const {grade10Add,algoAction,algoParent,algoBranch,algoId}=button.dataset;
    if(grade10Add||algoAction==='add-inner'){
      const parent=algoParent&&algFindNode(blocks,algoParent);
      if(algoParent&&(!parent||!Array.isArray(parent.node[algoBranch])))return;
      const type=grade10Add||flow.querySelector(`[data-algo-branch-select="${algoParent}:${algoBranch}"]`)?.value;
      if(!Object.hasOwn(ALG_BLOCK_DEFAULTS,type))return;
      const target=parent?parent.node[algoBranch]:blocks;
      const node=algClone(ALG_BLOCK_DEFAULTS[type]);algGiveIds([node]);target.push(node);
      try{grade10SerializeBlocks(blocks);}catch(err){target.pop();status.textContent=err.message;return;}
      refresh();status.textContent='Блок добавлен.';
      (flow.querySelector(`[data-algo-node="${node.id}"]`)||button).focus();
      return;
    }
    const found=algFindNode(blocks,algoId);if(!found)return;
    const {list,index}=found;
    if(algoAction==='remove')list.splice(index,1);
    else {
      const other=index+(algoAction==='up'?-1:algoAction==='down'?1:0);
      if(other===index||other<0||other>=list.length)return;
      [list[other],list[index]]=[list[index],list[other]];
    }
    refresh();status.textContent=algoAction==='remove'?'Блок удалён.':'Порядок блоков изменён.';
    (flow.querySelector(`[data-algo-id="${algoId}"][data-algo-action="${algoAction}"]`)||palette.querySelector('button')).focus();
  });
  refresh();return {root,value:()=>grade10SerializeBlocks(blocks)};
}
function grade10DecodeText(value){
  if(!value)return '';
  try{
    const result=JSON.parse(value);
    return result?.type==='text'&&typeof result.text==='string'?result.text:value;
  }catch{return value;}
}
function grade10BlockOrText(i,value){
  const root=document.createElement('fieldset');root.className='grade10-answer-method';
  root.append(grade10El('legend',`Ответ · задание ${i+1}`));
  const savedBlocks=grade10DecodeBlocks(value);
  let method=value&&!savedBlocks?.length?'text':'blocks';
  const editor=grade10BlockEditor(savedBlocks?.length?value:'',`Конструктор блок-схемы · задание ${i+1}`);
  const textPanel=document.createElement('div');
  const field=document.createElement('textarea');field.rows=5;field.maxLength=8000;field.spellcheck=false;
  field.id=`grade10-text-alt-${i}`;field.dataset.grade10TextPaste='true';
  field.value=method==='text'?grade10DecodeText(value):'';
  const label=grade10El('label','Решение текстом');label.htmlFor=field.id;
  textPanel.append(label,field);
  const picker=document.createElement('div');picker.className='row';
  const toBlocks=grade10Button('Конструктор',()=>choose('blocks'));
  const toText=grade10Button('Поле ввода',()=>choose('text'));
  const note=grade10El('p','','small');
  picker.append(toBlocks,toText);root.append(picker,note,editor.root,textPanel);
  function choose(next){
    method=next;
    editor.root.classList.toggle('hidden',method!=='blocks');
    textPanel.classList.toggle('hidden',method!=='text');
    toBlocks.setAttribute('aria-pressed',String(method==='blocks'));
    toText.setAttribute('aria-pressed',String(method==='text'));
    note.textContent=method==='blocks'
      ?'Учитель увидит блоки и отметку «Собрано в конструкторе».'
      :'Учителю отправится текст без отметки конструктора.';
  }
  choose(method);
  return {root,value:()=>{
    if(method==='blocks')return editor.value();
    if(!field.value.trim())return '';
    const payload=JSON.stringify({type:'text',text:field.value});
    if(Array.from(payload).length>grade10BlockLimits.answer)throw Error('Текст слишком длинный. Сократи ответ.');
    return payload;
  }};
}
function grade10RenderTasks(host,data,editable=false,answers=data.answers,preview=false){
  const readers=[];
  for(const [i,task] of data.tasks.entries()){
    const box=document.createElement('section');box.className='grade10-task';
    if(editable)box.append(grade10El('div',`Вариант № ${data.serial}`,'grade10-watermark'));
    box.append(grade10El('h3',task.title),grade10El('pre',task.body,'grade10-statement'));
    if((editable||preview)&&i>0){
      const answer=grade10BlockOrText(i,answers?.[i]);
      box.append(answer.root);readers.push(answer);
    }else if(editable){
      const field=document.createElement('textarea');field.maxLength=8000;field.rows=5;
      const label=grade10El('label','Ответ словами');label.htmlFor=`grade10-answer-${i}`;field.id=label.htmlFor;
      field.value=answers?.[i]||'';field.spellcheck=false;box.append(label,field);
      readers.push({root:field,value:()=>field.value});
    }else if(answers){
      const blocks=i>0&&grade10DecodeBlocks(answers[i]);
      if(blocks?.length)box.append(grade10El('p','Собрано в конструкторе','pill'),grade10ReadDiagram(blocks));
      else if(answers[i])box.append(grade10El('p','Текстовый ответ','pill'),grade10El('pre',i>0?grade10DecodeText(answers[i]):answers[i],'grade10-answer'));
      else box.append(grade10El('p','Нет ответа','small'));
    }else if(preview&&i===0)box.append(grade10El('p','Здесь ученик пишет ответ словами.','small'));
    host.append(box);
  }
  return readers;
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
    const readers=grade10RenderTasks(host,data,true);
    const feedback=grade10El('p','','small');feedback.setAttribute('role','status');
    const send=async submit=>{
      const fields=readers.map(reader=>reader.root);let values;
      try{
        values=readers.map((reader,i)=>{
          try{return reader.value();}catch(err){throw Error(`Задание ${i+1}: ${err.message}`);}
        });
      }catch(err){feedback.textContent=err.message;return;}
      const payload=Object.fromEntries(values.map((value,i)=>[i,value]));
      if(new TextEncoder().encode(JSON.stringify(payload)).length>48000){feedback.textContent='Работа слишком объёмная. Сократи текст или длинные выражения в блоках.';return;}
      if(submit && values.every(value=>!value.trim())){feedback.textContent='Оставь хотя бы один ответ.';return;}
      const hasBlanks=values.some(value=>!value.trim());
      if(submit&&!confirm((hasBlanks?'За пустые ответы будет 0 баллов. ':'')+'Сдать работу окончательно? Изменить ответы после сдачи нельзя.'))return;
      const btns=[...host.querySelectorAll('button')];btns.forEach(b=>b.disabled=true);fields.forEach(f=>f.disabled=true);
      try{
        const result=await grade10Call(submit?'submit':'save',payload);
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
    if(data.tasks)grade10RenderTasks(host,data,false,null,true);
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
  for(const event of ['copy','cut','dragstart','contextmenu'])host.addEventListener(event,e=>e.preventDefault());
  host.addEventListener('paste',e=>{if(!e.target.closest?.('textarea[data-grade10-text-paste]'))e.preventDefault();});
}
