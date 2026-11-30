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
