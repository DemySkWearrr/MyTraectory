/* Student-only opt-in. The server never accepts a chat ID from the browser. */
document.addEventListener('DOMContentLoaded',()=>{
  const nav=document.getElementById('studentCourseNavigation');
  const app=document.getElementById('app');
  if(!nav||!app)return;
  const make=(tag,label)=>{const e=document.createElement(tag);if(label)e.textContent=label;return e;};
  const btn=(label,action)=>{const e=make('button',label);e.type='button';e.className='secondary';e.onclick=action;return e;};
  const trigger=btn('Подключить Telegram',open);
  trigger.hidden=true;trigger.id='studentTelegramButton';
  (document.getElementById('mtTelegramSlot') || nav.querySelector('.row .row'))?.append(trigger);
  const dialog=make('dialog');dialog.id='studentTelegramDialog';
  dialog.setAttribute('aria-label','Уведомления в Telegram');
  const style=make('style',`
#studentTelegramButton[hidden]{display:none}
#studentTelegramDialog{width:min(440px,calc(100% - 24px));box-sizing:border-box;padding:20px;border:1px solid var(--border);border-radius:16px;background:var(--panel2);color:var(--text);max-height:85dvh;overflow:auto}
#studentTelegramDialog::backdrop{background:#101b3899}
#studentTelegramDialog button,#studentTelegramDialog label,#studentTelegramDialog a{margin:8px 8px 8px 0}
#studentTelegramDialog input[type=checkbox]{width:auto;margin-inline-end:8px}
#studentTelegramDialog form>*{margin-bottom:8px}
`);
  document.head.append(style);document.body.append(dialog);
  let owner=null, epoch=0, busy=false;
  const actor=()=>!app.classList.contains('hidden')&&!previewMode&&user?.role==='student'?user.id:null;
  async function rpc(action,proof=null,marks=false){
    const {data,error}=await supabaseClient.rpc('telegram_student',{p_action:action,p_proof:proof,p_share_mark:marks});
    if(error)throw error;return data;
  }
  async function sync(){
    const now=actor();if(now===owner)return;
    owner=now;const v=++epoch;
    trigger.hidden=true;if(dialog.open)dialog.close();dialog.replaceChildren();
    if(!now)return;
    try{const data=await rpc('status');if(v===epoch&&actor()===now)showTrigger(data);}catch{}
  }
  function showTrigger(data){trigger.hidden=!(data.enabled||data.linked);trigger.textContent=data.linked?'Telegram · уведомления':'Подключить Telegram';}
  const watch=new MutationObserver(sync);
  for(const node of [app,nav,document.getElementById('demoControls')])if(node)watch.observe(node,{attributes:true,attributeFilter:['class']});
  if(supabaseClient?.auth?.onAuthStateChange)supabaseClient.auth.onAuthStateChange(()=>setTimeout(sync,0));
  void sync();
  function open(){
    if(!actor()||dialog.open)return;
    dialog.showModal();void read();
  }
  dialog.addEventListener('close',()=>{epoch++;busy=false;dialog.replaceChildren();});
  const valid=(v,u)=>v===epoch&&dialog.open&&actor()===u;
  async function read(){
    const u=actor(),v=++epoch;if(!u)return;
    const message=make('p','Загрузка…');message.setAttribute('role','status');
    dialog.replaceChildren(make('h2','Уведомления в Telegram'),message,btn('Закрыть',()=>dialog.close()));
    try{const data=await rpc('status');if(valid(v,u)){showTrigger(data);draw(data,v,u);}}
    catch{if(valid(v,u))message.textContent='Не удалось загрузить настройки. Попробуй позже.';}
  }
  function draw(data,v,u){
    const message=make('p');message.setAttribute('role','status');
    const marks=make('input');marks.type='checkbox';marks.checked=Boolean(data.share_mark);
    const label=make('label','Показывать мои оценки в Telegram');label.prepend(marks);
    const run=async (action,proof,share,finish)=>{
      if(busy||!valid(v,u))return;busy=true;
      try{const result=await rpc(action,proof,share);if(valid(v,u))finish(result);}
      catch{if(valid(v,u))message.textContent='Не удалось выполнить действие. Попробуй снова.';}
      finally{if(v===epoch)busy=false;}
    };
    dialog.replaceChildren(make('h2','Уведомления в Telegram'),btn('Закрыть',()=>dialog.close()),message);
    if(data.linked){
      message.textContent='Telegram подключён.';
      marks.onchange=()=>run('marks',null,marks.checked,r=>{message.textContent=r.linked?'Настройки сохранены.':'Telegram не подключён.';});
      dialog.append(label,btn('Отключить Telegram',()=>run('disconnect',null,false,()=>{busy=false;void read();})));
      return;
    }
    if(!data.enabled){message.textContent='Подключение пока недоступно.';return;}
    dialog.append(make('p','Подключение по желанию. Бот сообщает о зачёте и доработке. Имя, текст работы и комментарий в Telegram не отправляются.'),label);
    const linkBox=make('p');
    const form=make('form');form.hidden=!data.pending;
    const input=make('input');input.id='mytTelegramProof';input.maxLength=8;input.minLength=8;input.pattern='[A-Fa-f0-9]{8}';input.autocomplete='off';input.required=true;
    const prompt=make('label','Код из бота');prompt.htmlFor=input.id;
    const submit=make('button','Подтвердить привязку');submit.type='submit';
    form.append(prompt,input,submit);
    form.onsubmit=e=>{e.preventDefault();run('confirm',input.value,marks.checked,r=>{
      if(r.linked){busy=false;void read();}else message.textContent=r.used?'Этот Telegram уже привязан. Отключи его в прежнем профиле или командой /stop.':'Код не подошёл или истёк. Проверь код или получи новую ссылку.';
    });};
    dialog.append(btn('Получить ссылку',()=>run('begin',null,false,r=>{
      if(r.linked){busy=false;void read();return;}
      if(r.wait){message.textContent='Подожди 10 секунд перед повтором.';return;}
      if(!/^https:\/\/t\.me\/[A-Za-z0-9_]+\?start=[a-f0-9]{32}$/.test(r.url||''))return;
      const link=make('a','Открыть бота в Telegram');link.href=r.url;link.target='_blank';link.rel='noopener noreferrer';
      linkBox.replaceChildren(link);form.hidden=false;message.textContent='Нажми «Запустить» в боте и введи код здесь.';
    })),linkBox,form);
  }
});
