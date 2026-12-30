'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const nav = $('#nav'), menu = $('#hamburger'), terminal = $('#terminal');
const screenLog = $('.screen'), input = $('#command');
const telegram = $('.handle');
const topics = new Map([['build',['Разработка']],['guard',['Защита']],['trace',['Антискам']]]);
function contactLink(){
  line('Telegram · '+telegram.textContent.trim(),false,telegram.href);
}

const sound = $('#sound');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
const soundKey = 'xmteam.sound';
let audio, output, rainLevel;
let moving = !reduce.matches;
try {const mode = localStorage.getItem('xmteam.motion'); if(mode) moving = mode==='on'} catch {}
let soundEnabled = true;
try { soundEnabled = localStorage.getItem(soundKey) !== 'off'; } catch {}

function renderSound(){
  sound.setAttribute('aria-pressed',String(soundEnabled));
  sound.title = soundEnabled ? 'Выключить звук' : 'Включить звук';
  if(output) output.gain.value = soundEnabled && !document.hidden ? 1 : 0;
}

// Start in a user gesture, before the pressed control plays its own effect.
function startAudio(){
  if(!soundEnabled || !AudioEngine) return;
  try {
    if(!audio || audio.state==='closed'){
      audio = new AudioEngine();
      output = audio.createGain();
      output.connect(audio.destination);
      createRain();
    }
    if(audio.state!=='running') audio.resume().catch(()=>{});
  } catch {
    soundEnabled=false;
    renderSound();
  }
}

function chirp(freq=560,duration=.05,gain=.032,delay=0){
  if(!soundEnabled || !output || audio.state==='closed') return;
  const time=audio.currentTime+delay, osc=audio.createOscillator(), amp=audio.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(freq,time);
  osc.frequency.exponentialRampToValueAtTime(freq*1.04,time+duration);
  amp.gain.setValueAtTime(0,time);
  amp.gain.linearRampToValueAtTime(gain,time+.005);
  amp.gain.exponentialRampToValueAtTime(.0001,time+duration);
  osc.connect(amp);amp.connect(output);osc.start(time);osc.stop(time+duration+.01);
}

if(!AudioEngine) sound.remove();
else {
  renderSound();
  sound.onclick=()=>{
    soundEnabled=!soundEnabled;
    if(soundEnabled) startAudio();
    renderSound();
    try { localStorage.setItem(soundKey,soundEnabled?'on':'off'); } catch {}
    if(soundEnabled){
      chirp(420,.12,.065);chirp(680,.13,.06,.085);chirp(840,.19,.04,.16);
    }
  };
  document.addEventListener('click',e=>{
    if(!soundEnabled || sound.contains(e.target)) return;
    const first=!audio;
    startAudio();
    if(e.target.closest('button,a')) chirp(470,.085,.045);
    else if(first) chirp(560,.07,.032);
  },true);
  document.addEventListener('keydown',e=>{
    if(e.repeat || e.altKey || e.ctrlKey || e.metaKey || sound.contains(e.target)) return;
    if(e.key.length===1 || e.key==='Enter' || e.key==='Tab') startAudio();
  },true);
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse' || audio?.state!=='running') return;
    const link=e.target.closest('a,button');
    if(link && link!==sound && !link.contains(e.relatedTarget)) chirp(870,.04,.02);
  });
}

function setMenu(active){
  menu.setAttribute('aria-expanded',String(active));nav.classList.toggle('open',active);
  menu.querySelector('use').setAttribute('href',active?'#i-close':'#i-menu');
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
matchMedia('(max-width:760px)').addEventListener('change',()=>setMenu(false));
function show(d){
  if(d.open) return;
  const previous=$('dialog[open]');
  if(previous)previous.close();
  setMenu(false);
  d.showModal();
  if(d===terminal){
    if(matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
    screenLog.scrollTop=screenLog.scrollHeight;
  }
}
$$('[data-dialog]').forEach(b=>b.onclick=()=>show(document.getElementById(b.dataset.dialog)));
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const rect=d.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();
  });
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}
  if((e.key==='/'||e.code==='Slash')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('dialog[open]')){
    e.preventDefault();show(terminal);
  }
});
function line(text,accent=false,link){
  const el=document.createElement('div');
  if(accent)el.classList.add('acid');
  if(link){
    const a=document.createElement('a');
    a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;el.append(a);
  } else el.textContent=text;
  screenLog.append(el);
  while(screenLog.children.length>90)screenLog.firstElementChild.remove();
  screenLog.scrollTop=screenLog.scrollHeight;
}
line('XMTEAM  //  гостевой терминал',true);
line('Введите help для подсказки или выберите команду внизу.');
const historyList=[];
let pos=0, draft='';
function run(value){
  const raw=value.trim(), cmd=raw.toLowerCase();
  if(!raw)return;
  historyList.push(raw); if(historyList.length>64)historyList.shift();
  pos=historyList.length; draft='';input.value='';
  line('$ '+raw,true);
  if(topics.has(cmd)){startTask(cmd);return}
  if(ctf.handle(raw))return;
  switch(cmd){
    case 'help': case '?':
      line('hackme   Взломать нас: пять флагов\nhint     Подсказка\nwhoami   О команде\nls       Файлы\nskills   Что умеем\nbuild    Разработка\nguard    Защита\ntrace    Антискам\ncases    Разборы\nrain     Включить или остановить дождь\ncontact  Наш Telegram\nclear    Очистить экран\nexit     Закрыть терминал');
      break;
    case 'skills':
      for(const [key,[name]] of topics)line(key.padEnd(9)+name);
      break;
    case 'whoami':case 'about':
      if(cmd==='whoami') line('guest',true);
      line((cmd==='whoami'?'А мы':'Мы')+' XMTEAM. Пишем код, защищаем сервисы и портим жизнь скамерам.');
      break;
    case 'contact':case 'contacts':case 'support':case 'telegram':
      contactLink();
      break;
    case 'clear':case 'cls':screenLog.replaceChildren();break;
    case 'exit':case './start':terminal.close();break;
    case 'cases':showCases();break;
    case 'rain':line(toggleRain()?'Дождь включён.':'Дождь остановлен.');break;
    case 'mono':line(document.documentElement.classList.toggle('mono')?'Монохром включён. Повтори mono, чтобы вернуть цвет.':'Цвет возвращён.');break;
    case 'cat':case 'мяу':case 'meow':
      line('  /\\_/\\\n ( •.• )   Мяу. Свои.\n  > ^ <',true);
      line('Попробуй команду mono.');chirp(720,.13,.04,.06);chirp(540,.15,.035,.16);break;
    default:line('Такой команды нет. Введите help для списка команд.');
  }
}

if(new URLSearchParams(location.search).get('show')==='whoami'){
  show(terminal);
  run('whoami');
}
const openHack=()=>{show(terminal);run('hackme')};
$('#hack').onclick=openHack;
if(new URLSearchParams(location.search).get('show')==='hackme')openHack();
$('#cat').addEventListener('click',()=>{show(terminal);run('meow')});
$('.shell').onsubmit=e=>{e.preventDefault();run(input.value);if(terminal.open)input.focus()};
$$('.shortcuts button').forEach(btn=>btn.onclick=()=>{run(btn.textContent);if(terminal.open&&matchMedia('(pointer:fine)').matches)input.focus()});
input.addEventListener('keydown',e=>{
  if(e.key.length===1)chirp(310+Math.random()*180,.03,.021);
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();
    if(pos===historyList.length)draft=input.value;
    pos=Math.max(0,Math.min(historyList.length,pos+(e.key==='ArrowUp'?-1:1)));
    input.value=historyList[pos]??draft;
    input.setSelectionRange(input.value.length,input.value.length);
  }
});


const panel = $('#panel');
const view = $('#view');
const tasks = $$('[data-task]');
function highlight(target) {
  tasks.forEach(b => b.classList.toggle('active', b===target));
}
tasks.forEach(b => {
  b.onpointerenter = b.onfocus = () => highlight(b);
  b.onclick = () => startTask(b.dataset.task);
});
$('.tasks').onpointerleave = () => highlight(tasks.find(b=>b.matches(':focus-visible')) || tasks[0]);
$('.tasks').onfocusout = () => highlight(tasks[0]);

function el(tag, text, cls){
  const node=document.createElement(tag);
  if(text) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#i-'+name);
  svg.setAttribute('class','icon '+name);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function btn(label, onClick, cls='back', glyph){
  const node=el('button',label,cls);
  node.onclick=onClick;
  if(glyph) node.prepend(icon(glyph));
  return node;
}
function render(route,title,label){
  $('#route').textContent=route;
  const h=el('h2',title);
  h.id='panel-title'; h.tabIndex=-1;
  view.replaceChildren(el('p',label,'label'),h);
  show(panel);
  panel.scrollTop=0;
  h.focus({preventScroll:true});
}
function list(labels, choose){
  const box=el('div','','options');
  labels.forEach((text,i)=>{
    const b=btn(text,()=>choose(i),'choice');
    b.prepend(el('span',String(i+1).padStart(2,'0')));
    b.append(icon('go'));
    box.append(b);
  });
  view.append(box);
}
const flows={
  build:[
    'Делаем сайты, ботов и приложения. Поможем выбрать формат и довести первую версию до запуска.',
    ['Что хотите создать?',[
      ['Сайт или веб-сервис','Хочу обсудить разработку сайта или веб-сервиса.'],
      ['Telegram-бота','Нужен Telegram-бот.'],
      ['Мини-приложение в Telegram','Хочу создать мини-приложение в Telegram.'],
      ['Помогите выбрать формат','Хочу запустить сервис и выбрать подходящий формат.']
    ]],
    ['Что уже есть?',[
      ['Пока только идея','Пока есть только идея. Поможете определить, что войдёт в первую версию?'],
      ['Описание задачи','Есть описание задачи. Хочу обсудить сроки и стоимость.'],
      ['Дизайн или прототип','Уже есть макет. Хочу обсудить реализацию.'],
      ['Код, который надо доработать','Часть кода готова. Можете оценить объём доработок?']
    ]]
  ],
  guard:[
    'Проверяем код и настройки ваших сервисов, помогаем разобраться после инцидента и восстановить доступ.',
    ['Что нужно защитить?',[
      ['Сайт или API','Нужна помощь с безопасностью моего веб-сервиса.'],
      ['Сервер','Нужна помощь с защитой моего сервера.'],
      ['Бота или мини-приложение','Нужна помощь с безопасностью моего бота или мини-приложения.'],
      ['Другую систему','Нужна консультация по безопасности моей системы.']
    ]],
    ['Что происходит?',[
      ['Готовлюсь к запуску','Хочу проверить защиту перед запуском. С чего начнём?'],
      ['Нужна плановая проверка','Хочу провести плановую проверку и понять, что стоит исправить.'],
      ['Есть подозрительная активность','Есть признаки посторонней активности. Поможете разобраться, что произошло?'],
      ['Потерян доступ','Доступ потерян. Нужна помощь с восстановлением и проверкой безопасности.']
    ]]
  ],
  trace:[
    'Разберём схему, поможем собрать факты и подготовить жалобу. Личные данные на скриншотах лучше скрыть.',
    ['Где заметили обман?',[
      ['В Telegram','Хочу сообщить о возможном мошенничестве в Telegram.'],
      ['На сайте или в магазине','Хочу сообщить о подозрительном сайте или магазине.'],
      ['В письме или звонке','Со мной связались возможные мошенники.'],
      ['В другом месте','Хочу рассказать о подозрительной ситуации.']
    ]],
    ['Что произошло?',[
      ['Предлагают перейти по ссылке','Мне прислали подозрительную ссылку. Поможете разобраться?'],
      ['Просят деньги','У меня просят перевести деньги. Хочу проверить, нет ли тут обмана.'],
      ['Запрашивают данные или код','У меня запросили личные данные или код. Хочу разобраться в ситуации.'],
      ['Уже есть ущерб','Ущерб уже есть. Подскажите, какие доказательства сохранить для жалобы?'],
      ['Другая ситуация','Нужна помощь с разбором ситуации и подготовкой жалобы.']
    ]]
  ]
};

// Build a local draft. Only the visitor can open and send it.
function startTask(key){
  const flow=flows[key], answers=[], category=topics.get(key)[0];
  let edited;
  function step(n){
    const [question,options]=flow[n];
    render('./'+key,question,category+' / '+n+' из 2');
    view.append(el('p',n===1?flow[0]:answers[0][0]));
    list(options.map(a=>a[0]),i=>{
      if(answers[n-1]!==options[i]) edited=undefined;
      answers[n-1]=options[i];
      if(n===1) step(2);
      else review();
    });
    if(n===2) view.append(btn('Назад',()=>step(1),'back','back'));
  }
  function review(){
    render('./'+key,'Проверьте сообщение',category+' / Черновик');
    const field=el('textarea');
    field.id='draft';field.maxLength=500;field.rows=5;
    field.setAttribute('aria-label','Текст обращения');
    field.value=edited??'Здравствуйте! '+answers.map(a=>a[1]).join(' ');
    const info=el('p','','notice');
    info.setAttribute('role','status');
    const actions=el('div','','actions');
    const open=el('a','Открыть Telegram','action');
    open.target='_blank';open.rel='noopener noreferrer';
    open.prepend(icon('plane'));
    const copy=btn('Скопировать',async()=>{
      try{
        await navigator.clipboard.writeText(field.value.trim());
        info.textContent='Скопировано. Теперь можно вставить текст в чат.';
      }catch{
        field.focus();field.select();
        info.textContent='Выделили текст. Скопируйте его с помощью меню устройства.';
      }
    },'action alt','copy');
    field.oninput=()=>{
      edited=field.value;
      const text=edited.trim();
      info.textContent='';
      copy.disabled=!text;
      if(text){
        open.href=telegram.href+'?'+new URLSearchParams({text}).toString().replaceAll('+','%20');
        open.removeAttribute('aria-disabled');
      }else{
        open.removeAttribute('href');
        open.setAttribute('aria-disabled','true');
      }
    };
    field.oninput();
    actions.append(open,copy);
    view.append(el('p','Можно добавить детали. Отправку вы подтвердите в чате с @RealityNext.'),field,
      el('p','Не указывайте пароли, ключи, коды входа или данные карт.','hint'),actions,info,
      btn('Изменить ответы',()=>step(2),'back','back'));
  }
  step(1);
}
panel.onclose=()=>{if(!panel.open)view.replaceChildren()};

// Fictional examples, with no external links.
const examples=[
  ['Вам пишет «поддержка»',
   '«Добрый вечер! Мы получили заявку № 218. Чтобы подтвердить, что аккаунт ваш, пришлите код входа из Telegram».',
   'Что выдаёт мошенника?',
   ['Вечернее сообщение','Просьба прислать код входа','Номер заявки'],1,
   'Код входа нужен, чтобы войти в ваш аккаунт. Даже человеку, который представился сотрудником поддержки, его сообщать нельзя.',
   'Закройте диалог. Если хотите проверить заявку, откройте поддержку в самом приложении.'],
  ['Посылка задерживается',
   '«Не удалось доставить посылку. Доплатите 49 ₽ по ссылке до конца дня, иначе отправление вернётся на склад».',
   'Как проверить, что с посылкой?',
   ['Открыть заказ в приложении магазина','Проверить ссылку по логотипу','Запросить у отправителя другую ссылку'],0,
   'Логотип и оформление легко скопировать. Небольшая сумма и короткий срок торопят вас ввести данные карты на чужой странице.',
   'Откройте магазин самостоятельно и проверьте статус доставки в истории заказов.'],
  ['Друг просит в долг',
   '«Срочно нужны деньги, переведи на эту карту. Сейчас говорить не могу, вечером всё объясню». Аватар и имя вам знакомы.',
   'Как убедиться, что это ваш друг?',
   ['Сравнить аватар со старым фото','Спросить в этом же чате, точно ли это он','Позвонить по давно знакомому номеру'],2,
   'За знакомым профилем может скрываться другой человек. Ответ в том же чате не подтвердит, кто вам пишет.',
   'Свяжитесь с другом по сохранённому номеру. Отложите перевод до личного подтверждения.']
];
const seen=new Set();
function showCases(){
  render('./cases','Разборы','Антискам');
  view.append(el('p','Три вымышленные ситуации. Выберите одну и попробуйте найти подвох.'));
  list(examples.map(([title],i)=>title+(seen.has(i)?' ✓':'')),quiz);
}
function quiz(n){
  const [title,sample,question,options,right,why,advice]=examples[n];
  const label='Учебный пример / '+(n+1)+' из '+examples.length;
  render('./cases',title,label);
  view.append(el('blockquote',sample),el('h3',question));
  list(options,i=>{
    seen.add(n);
    render('./cases',i===right?'Верно!':'Не совсем',label);
    const actions=el('div','','actions');
    const next=examples.map((_,j)=>(n+j+1)%examples.length).find(j=>!seen.has(j));
    actions.append(next===undefined?btn('Все разборы',showCases,'action'):btn('Следующий разбор',()=>quiz(next),'action'),
      btn('Сообщить о скаме',()=>startTask('trace'),'action alt'));
    view.append(el('p',i===right?'Ваш ответ':'Верный ответ'),el('strong',options[right]),
      el('p',why,'explain'),el('p',advice),actions,btn('К вопросу',()=>quiz(n),'back','back'));
  });
  view.append(btn('Все разборы',showCases,'back','back'));
}
$$('[data-cases]').forEach(b=>b.onclick=showCases);
$('.solve').onclick=()=>quiz(0);
if(new URLSearchParams(location.search).get('show')==='cases') showCases();

// A quiet procedural rain loop, including single drops.
function createRain(){
  const buffer=audio.createBuffer(1,22050*7,22050),samples=buffer.getChannelData(0);
  let low=0,high=0;
  for(let n=0;n<samples.length;n++){
    const noise=Math.random()*2-1;
    low+=.07*(noise-low);
    high+=.6*(noise-high);
    samples[n]=.63*low+.16*high;
  }
  for(let d=0;d<460;d++){
    const start=Math.floor(Math.random()*(samples.length-1030));
    const pitch=.17+Math.random()*.95,weight=.07+Math.random()**3*.54;
    for(let i=0;i<1024;i++){
      const impact=Math.random()-.5+.43*Math.sin(i*(pitch+.000041*i));
      samples[start+i]+=weight*impact*Math.exp(-i/133);
    }
  }
  const source=audio.createBufferSource();
  source.buffer=buffer;source.loop=true;
  rainLevel=audio.createGain();rainLevel.gain.value=0;
  source.connect(rainLevel).connect(output);
  source.start();
  rainLevel.gain.setTargetAtTime(moving ? .031 : 0,audio.currentTime,.35);
}

const sky=$('.city'),canvas=$('#weather'),ctx=canvas.getContext('2d');
const narrow=matchMedia('(max-width:760px)');
let width,height,scale,left,topEdge,frame,last,time=0,visible=true,drops=[];
let targetX=0,targetY=0,dx=0,dy=0,light=0,focusLight=0;
const panes=[[827,537],[839,543],[852,549],[888,459],[899,465],[910,470],[848,775],[861,780],[879,728],[1648,102],[1659,98],[1704,84],[1739,373],[1706,402]];
const eyes=[[1117,390,.43],[1237,339,-.78]];
const lids=new Image();lids.src='lids.webp';
let blinkAt=2.5;
// 0 is open, 1 is closed. Some blinks come in pairs.
function lidAt(){
  const t=time-blinkAt;
  if(t<0)return 0;
  if(t<.09)return t/.09;
  if(t<.15)return 1;
  if(t<.31)return 1-(t-.15)/.16;
  blinkAt=time+(Math.random()<.2?.12:2.8+Math.random()*4.5);
  return 0;
}
// After a quiet minute the cat nods, catches itself, then falls asleep.
const nap=60;
let stirred=0,doze=0;
function stir(){stirred=time}
function dozeAt(dt){
  const t=time-stirred-nap;
  if(t<0) return doze=Math.max(0,doze-dt/.22);
  const ease=(from,to,at,span)=>{
    const k=Math.max(0,Math.min(1,(t-at)/span));
    return from+(to-from)*k*k*(3-2*k);
  };
  return doze=t<2.4?ease(0,.6,0,1.8):t<3.2?ease(.6,.2,2.4,.35):ease(.2,1,3.2,2.2);
}
for(const type of ['pointermove','pointerdown','keydown','wheel','touchmove','scroll'])
  document.addEventListener(type,stir,{passive:true,capture:true});
function drawLids(lid){
  for(const [x,y,tilt] of eyes){
    ctx.save();
    ctx.translate(x,y);ctx.rotate(tilt);
    ctx.beginPath();ctx.rect(-75,-60,150,lid<1?38+lid*42:120);ctx.clip();
    ctx.rotate(-tilt);ctx.translate(-x,-y);
    // Keep each lid on its own side of the nose.
    const left=x<1180?0:120;
    ctx.drawImage(lids,left,0,left?110:120,120,1060+left,296,left?110:120,120);
    ctx.restore();
  }
}
function fit(){
  if(!ctx)return;
  width=sky.clientWidth;height=sky.clientHeight;
  const ratio=Math.min(devicePixelRatio||1,narrow.matches?1.35:1.5,2450/width);
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  scale=Math.max(width/1774,height/887);
  left=(width-1774*scale)*(narrow.matches ? .84 : .57);
  topEdge=(height-887*scale)*(narrow.matches ? .1 : .12);
  const count=Math.min(narrow.matches?62:235,Math.round(width*height/5100+29));
  drops=Array.from({length:count},(_,i)=>{
    const depth=.34+Math.random()*.67;
    return {x:Math.random()*(width+height*.32),y:Math.random()*height,depth,speed:(490+Math.random()*330)*depth,group:i%4};
  });
}
function lights(dt){
  ctx.save();
  ctx.translate(left,topEdge);ctx.scale(scale,scale);
  const lid=lids.complete&&lids.naturalWidth?Math.max(lidAt(),dozeAt(dt)):0;
  if(lid)drawLids(lid);
  ctx.globalCompositeOperation='screen';
  const flash=(time+10)%24;
  if(flash<1.5){
    const haze=ctx.createRadialGradient(885,152,8,885,152,585);
    haze.addColorStop(0,'rgba(242,255,194,'+(.29*Math.sin(flash*Math.PI/1.5)**4)+')');
    haze.addColorStop(1,'rgba(210,250,10,0)');
    ctx.fillStyle=haze;
    ctx.fillRect(262,0,1260,815);
  }
  ctx.fillStyle='#d1ff38';
  panes.forEach(([x,y],i)=>{
    ctx.globalAlpha=.52*Math.max(0,Math.sin(time*(1+i*.035)+i*1.82))**5;
    ctx.fillRect(x,y,4,7);
  });
  const relax=1-Math.exp(-dt*9);
  dx+=(targetX-dx)*relax;dy+=(targetY-dy)*relax;light+=(focusLight-light)*relax;
  for(const [x,y,tilt] of eyes){
    ctx.save();ctx.translate(x+dx*6,y+dy*4);ctx.rotate(tilt);
    ctx.globalAlpha=(.13+.07*Math.cos(time*1.61)+light*.33)*(1-lid);
    const glow=ctx.createRadialGradient(0,0,1,0,0,39);
    glow.addColorStop(0,'#d7fd00');glow.addColorStop(1,'rgba(175,255,0,0)');
    ctx.scale(1.13,.66);ctx.fillStyle=glow;ctx.fillRect(-40,-40,80,80);
    ctx.fillStyle='#ffffcb';ctx.globalAlpha=light*.9*(lid<.5?1:0);
    ctx.beginPath();ctx.arc(-6+dx*3,-6+dy*3,3.2,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function draw(now){
  frame=requestAnimationFrame(draw);
  if(now-last<(narrow.matches?39:31))return;
  const dt=Math.min(.075,(now-last)/1000);
  time+=dt;last=now;
  ctx.clearRect(0,0,width,height);
  lights(dt);
  const wind=.31+.037*Math.sin(time*.62);
  for(let group=0;group<4;group++){
    ctx.beginPath();
    ctx.strokeStyle='rgba(225,234,201,'+(.086+group*.036)+')';
    ctx.lineWidth=.55+group*.175;
    for(const d of drops){
      if(d.group!==group)continue;
      d.x-=d.speed*wind*dt;d.y+=d.speed*dt;
      if(d.y>height+28||d.x<0){d.x=Math.random()*(width+height*wind);d.y=-30}
      const len=d.depth*(narrow.matches?22:36);
      ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-wind*len,d.y+len);
    }
    ctx.stroke();
  }
}
function plan(){
  cancelAnimationFrame(frame);
  if(!ctx)return;
  if(moving&&visible&&!document.hidden){
    last=performance.now();
    frame=requestAnimationFrame(draw);
  }else ctx.clearRect(0,0,width,height);
}
function renderMotion(){
  document.documentElement.classList.toggle('still',!moving);
  const motion=$('#motion');
  motion.setAttribute('aria-pressed',String(moving));
  motion.title=moving?'Остановить дождь и анимацию':'Включить дождь и анимацию';
  motion.querySelector('use').setAttribute('href',moving?'#i-pause':'#i-play');
  if(rainLevel)rainLevel.gain.setTargetAtTime(moving ? .031 : 0,audio.currentTime,.25);
  plan();
}
function toggleRain(){
  moving=!moving;
  try {localStorage.setItem('xmteam.motion',moving?'on':'off')} catch {}
  renderMotion();
  return moving;
}
$('#motion').onclick=toggleRain;
reduce.addEventListener('change',()=>{moving=!reduce.matches;renderMotion()});
if(window.ResizeObserver)new ResizeObserver(fit).observe(sky);
else addEventListener('resize',fit);
narrow.addEventListener('change',fit);
document.addEventListener('pointermove',e=>{
  if(!moving||e.pointerType!=='mouse')return;
  const b=sky.getBoundingClientRect();
  const x=e.clientX-b.left-(left+1176*scale),y=e.clientY-b.top-(topEdge+364*scale);
  targetX=Math.tanh(x/190);targetY=Math.tanh(y/170);
  focusLight=Math.max(0,1-Math.hypot(x,y)/(scale*450));
},{passive:true});
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;plan()}).observe(sky);
document.addEventListener('visibilitychange',()=>{renderSound();plan()});
fit();renderMotion();
