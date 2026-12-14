/* Private student feedback; the server, not the UI, enforces channel access. */
document.addEventListener('DOMContentLoaded',()=>{
  const app=document.getElementById('app');
  if(!app)return;
  const make=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e;};
  const makeButton=(text,fn)=>{const b=make('button',text);b.type='button';b.onclick=fn;return b;};
  const style=make('style',`
#platformFeedbackButton{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:40;box-shadow:0 4px 18px #0004;max-width:calc(100vw - 24px)}
#platformFeedbackDialog{width:min(560px,calc(100% - 24px));max-height:85dvh;overflow:auto;border:1px solid #8794b0;border-radius:16px;padding:20px;color:CanvasText;background:Canvas}
#platformFeedbackDialog::backdrop{background:#101b3899}
#platformFeedbackDialog label,#platformFeedbackDialog textarea,#platformFeedbackDialog select{display:block;width:100%;margin-block:8px}
#platformFeedbackDialog button{margin:4px}
#platformFeedbackDialog article{padding:12px 0;border-top:1px solid #adb4c3}
#platformFeedbackDialog article p{white-space:pre-wrap;overflow-wrap:anywhere}
`);
  document.head.append(style);
  const dialog=make('dialog');dialog.id='platformFeedbackDialog';dialog.setAttribute('aria-labelledby','platformFeedbackHeading');
  const trigger=makeButton('Вопросы и предложения',open);trigger.id='platformFeedbackButton';trigger.hidden=true;
  document.body.append(trigger,dialog);
  let identity=null,mode=null,generation=0;
  function sync(){
    const exam=document.getElementById('studentGrade10View');
    const role=(!app.classList.contains('hidden')&&!previewMode&&user?.id&&['student','teacher'].includes(user.role)&&!(user.role==='student'&&exam&&!exam.classList.contains('hidden')))?user.role:null;
    const actor=role?user.id:null;
    if(role!==mode||actor!==identity){
      if(dialog.open)dialog.close();
      dialog.replaceChildren();generation++;mode=role;identity=actor;
    }
    trigger.hidden=!mode;
    trigger.textContent=mode==='teacher'?'Вопросы и предложения · входящие':'Вопросы и предложения';
  }
  const watch=new MutationObserver(sync);
  for(const elem of [app,document.getElementById('studentGrade10View'),document.getElementById('demoControls')])if(elem)watch.observe(elem,{attributes:true,attributeFilter:['class']});
  sync();
  const rpc=async(action,kind=null,body=null,id=null)=>{
    const {data,error}=await supabaseClient.rpc('platform_feedback',{p_action:action,p_kind:kind,p_body:body,p_id:id});
    if(error)throw error;
    return data;
  };
  function open(){
    sync();if(!mode||dialog.open)return;
    const title=make('h2','Вопросы и предложения');title.id='platformFeedbackHeading';
    const status=make('p');status.setAttribute('role','status');
    dialog.replaceChildren(title,makeButton('Закрыть',()=>dialog.close()),status);
    dialog.showModal();
    const g=++generation;
    if(mode==='student')studentForm(status,g);else teacherPanel(status,g);
  }
  dialog.addEventListener('close',()=>{if(!dialog.open){generation++;dialog.replaceChildren();}});
  function studentForm(status,g){
    const form=make('form');
    const category=make('select');category.id='platformFeedbackKind';
    for(const [id,title] of [['question','Вопрос'],['suggestion','Предложение']]){const o=make('option',title);o.value=id;category.append(o);}
    const entry=make('textarea');entry.id='platformFeedbackBody';entry.required=true;entry.minLength=3;entry.maxLength=1200;entry.rows=5;
    const kindLabel=make('label','Тип сообщения');kindLabel.htmlFor=category.id;
    const bodyLabel=make('label','Сообщение');bodyLabel.htmlFor=entry.id;
    const submit=make('button','Отправить учителю');submit.type='submit';
    form.append(make('p','Сообщение увидит учитель. Не указывай пароль или личные контактные данные.'),kindLabel,category,bodyLabel,entry,submit);
    dialog.append(form);category.focus();
    form.onsubmit=async e=>{
      e.preventDefault();const body=entry.value.trim();if(body.length<3){status.textContent='Напиши хотя бы 3 символа.';return;}
      submit.disabled=true;status.textContent='Отправка…';
      try{
        const result=await rpc('send',category.value,body);
        if(g===generation&&result.sent){form.remove();status.textContent='Сообщение отправлено учителю.';}
      }catch(err){if(g===generation)status.textContent=err.code==='P0001'?'Подожди минуту и попробуй снова.':'Не удалось отправить сообщение. Текст пока остаётся в форме.';}
      finally{submit.disabled=false;}
    };
  }
  function teacherPanel(status,g){
    const host=make('div');let busy=false;
    const load=async(cursor=null)=>{
      if(busy)return;busy=true;status.textContent='Загрузка…';
      try{
        const {items}=await rpc('list',null,null,cursor);
        if(g!==generation)return;
        const shown=items.slice(0,30);
        if(cursor===null)host.replaceChildren();
        status.textContent=items.length?'':'Сообщений пока нет.';
        for(const item of shown){
          const card=make('article');
          const kind=item.category==='question'?'Вопрос':'Предложение';
          const heading=make('h3',[kind,item.full_name,[item.class_number,item.class_letter?.toUpperCase()].filter(Boolean).join('')].filter(Boolean).join(' · '));
          const date=make('time',new Date(item.created_at).toLocaleString('ru-RU'));date.dateTime=item.created_at;
          const state=make('span',item.read_at?' · Прочитано':' · Новое');
          card.append(heading,date,state,make('p',item.body));
          if(!item.read_at){
            const seen=makeButton('Отметить прочитанным',async()=>{
              seen.disabled=true;
              try{const res=await rpc('read',null,null,item.id);if(!res.changed)throw Error();if(g===generation){state.textContent=' · Прочитано';seen.remove();}}
              catch{if(g===generation){status.textContent='Не удалось обновить отметку.';seen.disabled=false;}}
            });
            card.append(seen);
          }
          host.append(card);
        }
        if(items.length>30){const older=makeButton('Показать более ранние',async()=>{older.remove();await load(shown.at(-1).id);});host.append(older);}
      }catch{if(g===generation)status.textContent='Не удалось загрузить сообщения. Нажми «Обновить».';}
      finally{busy=false;}
    };
    dialog.append(makeButton('Обновить',()=>load()),host);
    load();
  }
});
