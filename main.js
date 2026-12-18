'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const nav = $('#nav'), menu = $('#hamburger'), terminal = $('#terminal');
const screenLog = $('.screen'), input = $('#command');
const telegram = $('.handle');
const topics = new Map([
  ['build', ['Разработка', 'Что должно получиться и кто будет этим пользоваться? Опиши один сценарий от начала до конца. Мы разберём, что нужно для первой версии, и предложим план запуска.']],
  ['guard', ['Защита', 'Можем проверить твой сервис перед запуском или помочь после инцидента. Расскажи, что работает не так и когда ты это заметил. Пароли, ключи и коды входа оставь у себя.']],
  ['trace', ['Антискам', 'Встретил сайт-клон, фальшивого бота или липовую поддержку? Пришли ссылку и опиши, что тебе обещали и что произошло. На скриншотах скрой личные и платёжные данные. Поможем собрать факты и передать жалобу площадке.']]
]);
function contactLink(){
  line('Telegram · '+telegram.textContent.trim(),false,telegram.href);
}

const sound = $('#sound');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
const soundKey = 'xmteam.sound';
let audio, output;
let soundEnabled = true;
try { soundEnabled = localStorage.getItem(soundKey) !== 'off'; } catch {}

function renderSound(){
  sound.setAttribute('aria-pressed',String(soundEnabled));
  sound.title = soundEnabled ? 'Выключить звук' : 'Включить звук';
  if(output) output.gain.value = soundEnabled ? 1 : 0;
}

// Start in a user gesture, before the pressed control plays its own effect.
function startAudio(){
  if(!soundEnabled || !AudioEngine) return;
  try {
    if(!audio || audio.state==='closed'){
      audio = new AudioEngine();
      output = audio.createGain();
      output.connect(audio.destination);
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
    if(link && !link.contains(e.relatedTarget)) chirp(870,.04,.02);
  });
}

function setMenu(active){
  menu.setAttribute('aria-expanded',String(active));nav.classList.toggle('open',active);
  menu.querySelector('use').setAttribute('href',active?'#i-close':'#i-menu');
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
matchMedia('(max-width:760px)').addEventListener('change',()=>setMenu(false));
function updateNav(){
  const skills=window.scrollY>55&&$('#skills').getBoundingClientRect().top<innerHeight*.72;
  nav.querySelectorAll('a[href^="#"]').forEach((a,i)=>{
    const current=(i===1)===skills;
    a.classList.toggle('active',current);
    if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNav,{passive:true});updateNav();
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
  if(topics.has(cmd)){
    const [name,detail]=topics.get(cmd);
    line('// '+name,true);
    line(detail);
    contactLink();
    return;
  }
  switch(cmd){
    case 'help': case '?':
      line('whoami   О команде\nls       Что умеем\nbuild    Разработка\nguard    Защита\ntrace    Антискам\ncontact  Наш Telegram\nclear    Очистить экран\nexit     Закрыть терминал');
      break;
    case 'ls':case 'skills':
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
    case 'exit':terminal.close();break;
    case 'cat':case 'мяу':case 'meow':
      line('  /\\_/\\\n ( •.• )   Мяу. Свои.\n  > ^ <',true);
      chirp(720,.13,.04,.06);chirp(540,.15,.035,.16);break;
    default:line('Такой команды нет. Введите help для списка команд.');
  }
}
$$('[data-command]').forEach(button=>button.addEventListener('click',()=>{
  show(terminal);
  run(button.dataset.command);
}));
if(new URLSearchParams(location.search).get('show')==='whoami'){
  show(terminal);
  run('whoami');
}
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

const TAU=Math.PI*2;
const units=$$('canvas').map(canvas=>({canvas,ctx:canvas.getContext('2d'),on:true}));
const watch=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{units.find(v=>v.canvas===entry.target).on=entry.isIntersecting});
  plan();
});
function fit(unit){
  const {canvas,ctx}=unit;
  unit.w=canvas.offsetWidth;unit.h=canvas.offsetHeight;
  const res=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(unit.w*res);canvas.height=Math.round(unit.h*res);
  ctx.setTransform(res,0,0,res,0,0);
}
function randomSeries(seed){
  return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
}
function rain({ctx,w,h},time){
  const random=randomSeries(645),alphabet='01ABCDEF010101{}:;<>/~$#%_';
  const mobile=w<=760;
  ctx.clearRect(0,0,w,h);
  ctx.font='12px Jet,monospace';ctx.fillStyle='#b9ff00';
  for(let i=0;i<Math.floor(w/14);i++){
    const x=i*14+4, side=x/w;
    if(mobile?(side>.13&&side<.87):(side>.064&&side<.44))continue;
    const len=4+Math.floor(random()*22), drift=random(),chance=random();
    const top=(random()*(h+len*17)+time*(6+drift*14))%(h+len*17)-len*17;
    for(let n=0;n<len;n++){
      const v=random(),y=top+n*17;
      if(y<0||y>h||v<.09||chance<.40)continue;
      const weight=mobile ? .62 : (side<.43 ? .79 : side<.55 ? .49 : 1);
      const alpha=(n+1)/len;
      ctx.globalAlpha=weight*(.05+(.19*alpha*alpha)+(n===len-1?.17:0));
      ctx.fillText(alphabet.charAt((Math.floor(v*56)+Math.floor(time*.7+v))%alphabet.length),x,y);
    }
  }
  ctx.globalAlpha=1;
}
function geometry({ctx,w,h,canvas},time){
  const sphere=canvas.dataset.art==='sphere', random=randomSeries(173), size=Math.min(w,h);
  ctx.clearRect(0,0,w,h);ctx.save();
  ctx.translate(w*.5,h*.51);
  const scale=size/230;
  ctx.scale(scale,scale);ctx.lineJoin='round';
  function line(points,a=.7,weight=.82,fill){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle='rgba(190,251,26,'+a+')';ctx.lineWidth=weight;ctx.stroke();
  }
  function dot(x,y,r,alpha=1){
    ctx.fillStyle='rgba(207,255,86,'+alpha+')';ctx.fillRect(x-r/2,y-r/2,r,r);
  }
  for(let i=0;i<102;i++){
    const x=random()*254-127,y=random()*208-104;
    dot(x,y,random()*1.8+.6,(.1+.62*random())*(.78+.22*Math.sin(time*1.9+i)));
  }
  const tilt=(u,v,a)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)];
  const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const cross=(x,y)=>{line([[x-4,y],[x+4,y]],.6);line([[x,y-4],[x,y+4]],.6)};
  if(sphere){
    const R=73;
    const project=(u,v)=>{
      const x=R*Math.cos(v)*Math.sin(u),z=R*Math.cos(v)*Math.cos(u);
      const [y,depth]=tilt(R*Math.sin(v),z,-.28);
      return [...tilt(x,y,.37),depth];
    };
    function wire(pts){
      let last=pts[0][2]>0, chunk=[pts[0]];
      for(let j=1;j<pts.length;j++){
        chunk.push(pts[j]);
        const front=pts[j][2]>0;
        if(last!==front||j===pts.length-1){
          line(chunk,last?.77:.125,last?.89:.75);
          last=front;chunk=[pts[j]];
        }
      }
    }
    const orbit=t=>tilt(115*Math.cos(t*TAU),27*Math.sin(t*TAU),-.48);
    line(seq(100,t=>orbit(.5+t/2)),.36,1.3);
    line(seq(128,t=>[Math.cos(t*TAU)*R, Math.sin(t*TAU)*R]),.95,1.25,'rgba(8,15,2,.75)');
    for(let j=0;j<30;j++)wire(seq(42,t=>project(time*.2+j*TAU/30,(t-.5)*Math.PI)));
    for(let j=-8;j<=8;j++)wire(seq(85,t=>project(t*TAU,j*Math.PI/18)));
    line(seq(80,t=>orbit(t/2)),1,1.9);
    for(let k=0;k<4;k++){
      const [x,y]=orbit(time*.028+k*.25);dot(x,y,4.2);
    }
    cross(-81,-57);cross(89,59);
  }else if(canvas.dataset.art==='shield'){
    const turn=.32*Math.sin(time*.59+.8);
    const point=(u,v,depth=0)=>{
      const a=Math.abs(u), top=-87+31*Math.sin(a*Math.PI*.5);
      const bottom=89-45*a-51*(1-Math.sqrt(Math.max(0,1-a*a)));
      const z=29*(1-a)+depth;
      const [x,width]=tilt(u*72,z,turn);
      return [x,top+(bottom-top)*v-width*.12+Math.sin(time*.9)*3];
    };
    const contour=d=>[...seq(48,t=>point(2*t-1,0,d)),...seq(48,t=>point(1-2*t,1,d)),point(-1,0,d)];
    line(contour(-18),.56,1.35);
    line(contour(0),.99,2.2,'rgba(24,36,6,.83)');
    for(let i=1;i<13;i++)line(seq(40,t=>point(2*t-1,i/13)),.56,1.1);
    for(let i=-9;i<=9;i++)line([point(i/10,0),point(i/10,1)],i===0?1:.56,i===0?1.9:1);
    for(let u of [-1,0,1]) for(let v of [0,1]){
      const [x,y]=point(u,v);dot(x,y,5);line([[x,y],point(u,v,-18)],.72);
    }
    cross(-94,26);cross(91,-55);
  }else{
    const R=48,angle=.72+Math.sin(time*.23)*.23;
    const P=(x,y,z,s=1)=>{
      const [u,v]=tilt(x,z,angle);
      return [u*R*s,(y*.87+v*.49)*R*s+Math.sin(time*.86)*3];
    };
    const loops=(r,al,wt)=>{
      for(let i=0;i<3;i++){
        const face=(u,v)=>i===0?P(u,-1,v,r):i===1?P(1,v,u,r):P(u,v,1,r);
        line([face(-1,-1),face(-1,1),face(1,1),face(1,-1),face(-1,-1)],al,wt);
      }
    };
    loops(1.16,.19,1);loops(1,.96,1.45);
    for(let j=-5;j<=5;j++){
      const a=j/6;
      line([P(-1,-1,a),P(1,-1,a),P(1,1,a)],.57);
      line([P(a,-1,-1),P(a,-1,1),P(a,1,1)],.65);
      line([P(1,a,-1),P(1,a,1),P(-1,a,1)],.6);
    }
    loops(.59,.65,1.05);loops(.49,.24,1);
    for(let i=0;i<8;i++){
      const v=[i&1?1:-1,i&2?1:-1,i&4?1:-1];
      if(v.join()==='-1,1,-1')continue;
      const [x,y]=P(...v);dot(x,y,4.8);
      line([P(...v,.59),P(...v,1.25)],.46,.9);
    }
    cross(-91,30);cross(89,-58);
  }
  ctx.restore();
}
let timer,tick=0;
function paint(unit){
  if(unit.canvas.id==='rain')rain(unit,tick);else geometry(unit,tick);
}
function plan(){
  clearTimeout(timer);
  if(reduce.matches||document.hidden||!units.some(u=>u.on))return;
  timer=setTimeout(()=>requestAnimationFrame(()=>{
    tick+=.065;
    for(const u of units)if(u.on && (u.canvas.id!=='rain'||Math.floor(tick/.065)%3===0))paint(u);
    plan();
  }),50);
}
units.forEach(u=>{
  fit(u);paint(u);watch.observe(u.canvas);
  new ResizeObserver(()=>{fit(u);paint(u)}).observe(u.canvas);
});
document.addEventListener('visibilitychange',plan);
reduce.addEventListener('change',plan);
document.fonts.ready.then(()=>paint(units[0]));
plan();
