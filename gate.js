'use strict';
// Проверка перед контактом. Вытащили ник из кода? Тоже считается: вы точно не бездельник.
const gate=(()=>{
  const key='xmteam.code', name=atob('UmVhbGl0eU5leHQ=');
  const letters='абвгдежзийклмнопрстуфхцчшщъыьэюя';
  const digits='0123456789ABCDEFGHJKMNPQRSTVWXYZ', born=Date.UTC(2026,0,1)/6e4;
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const shuffle=list=>{
    for(let i=list.length-1;i>0;i--){const j=between(0,i);[list[i],list[j]]=[list[j],list[i]]}
    return list;
  };
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');

  // Код допуска: когда пройдена проверка, за сколько и с какими ошибками, плюс контрольная часть.
  // Сервера нет, поэтому это фильтр от бездельников, а не настоящая подпись.
  function mark(text){
    let a=0x9e3779b9, b=0x58d4f1;
    for(const ch of 'кот/'+text+'/не спит'){
      a=Math.imul(a^ch.codePointAt(0),2654435761);a^=a>>>15;
      b=Math.imul(b+a,1597334677);b^=b>>>13;
    }
    return ((a^b)>>>0)&0xfffff;
  }
  const veil=tag=>(BigInt(mark('a'+tag))<<20n)|BigInt(mark('b'+tag));
  const write=(n,size)=>{
    let out='';
    for(n=BigInt(n);size--;n>>=5n) out=digits[Number(n&31n)]+out;
    return out;
  };
  const read=text=>[...text].reduce((n,c)=>n*32n+BigInt(digits.indexOf(c)),0n);
  function issue(ctf,seconds,errors){
    const minute=Math.max(0,Math.floor(Date.now()/6e4-born))&0x7fffff;
    let body=BigInt(minute);
    for(const [value,bits] of [[Math.min(63,Math.round(seconds/15)),6],[Math.min(15,errors),4],[ctf?1:0,1],[between(0,63),6]])
      body=(body<<BigInt(bits))|BigInt(value);
    const tag=mark(body);
    const text=write(body^veil(tag),8)+write(tag,4);
    return 'XM-'+text.match(/.{4}/g).join('-');
  }
  function check(raw){
    const text=raw.toUpperCase().replace(/^\s*XM/,'').replace(/[\s-]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
    if(!/^[0-9A-HJKMNP-TV-Z]{12}$/.test(text)) return;
    const tag=Number(read(text.slice(8)));
    let body=read(text.slice(0,8))^veil(tag);
    if(mark(body)!==tag) return;
    const take=bits=>{const v=Number(body&((1n<<BigInt(bits))-1n));body>>=BigInt(bits);return v};
    take(6);
    const ctf=!!take(1), errors=take(4), seconds=take(6)*15, date=new Date((Number(body)+born)*6e4);
    return {ctf,errors,seconds,date};
  }

  let code='', level=0, misses=0, lockedUntil=0, started=0, after, draft='', task;
  try{const saved=localStorage.getItem(key);if(saved&&check(saved))code=saved}catch{}
  const url=text=>'https://t.me/'+name+(text?'?text='+encodeURIComponent(text):'');
  const signed=text=>(text||'Здравствуйте!')+(code?'\n\nКод допуска: '+code:'');

  function paint(){
    if(!code) return;
    const old=document.querySelector('.handle');
    if(old.tagName==='A') return;
    const link=document.createElement('a');
    link.className=old.className;link.href=url(signed());
    link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label','Написать @'+name+' в Telegram');
    link.append(old.querySelector('svg'),'@'+name);
    old.replaceWith(link);
  }
  function unlock(ctf=false,seconds=(Date.now()-started)/1000){
    if(code) return;
    code=issue(ctf,seconds,ctf?0:misses);
    try{localStorage.setItem(key,code)}catch{}
    paint();
  }

  // Задания собираются заново для каждого посетителя.
  function makeVisits(){
    const people=shuffle(['Оля','Иван','Олег','Маша','Денис','Вера']), near=shuffle(['Москва','Казань','Тула','Самара','Воронеж','Пермь']);
    const far=pick(['Владивосток','Хабаровск','Иркутск','Якутск','Магадан']), systems=['Windows','Linux','macOS','Android','iPhone'];
    const [victim,traveller,...rest]=people, own=pick(systems);
    const first=between(495,560), hack=first+between(35,75), rows=[];
    const add=(t,who,city,system)=>rows.push({t,who,city,system});
    add(first,victim,near[0],own);
    add(hack,victim,far,own);
    add(hack+between(20,50),victim,near[0],own);
    // Ложный след: человек правда успел доехать и сменил устройство.
    const left=between(485,520);
    add(left,traveller,near[1],'Windows');
    add(left+between(330,400),traveller,near[2],'Android');
    rest.slice(0,3).forEach((who,i)=>add(between(500,900),who,i?near[3+i]:far,pick(systems)));
    rows.sort((a,b)=>a.t-b.t);
    // Одинаковое время мешало бы запомнить нужную строку.
    if(new Set(rows.map(r=>r.t)).size<rows.length) return makeVisits();
    return {rows,hack,victim,city:near[0],far};
  }
  const score=(guess,secret)=>{
    const exact=[...guess].filter((c,i)=>c===secret[i]).length;
    return [exact,[...guess].filter(c=>secret.includes(c)).length-exact];
  };
  function makeSafe(){
    const all=[];
    for(let n=0;n<1000;n++){const s=String(n).padStart(3,'0');if(new Set(s).size===3)all.push(s)}
    const secret=pick(all);
    let clues=[], left=all;
    while(left.length>1){
      const guess=pick(all), marks=score(guess,secret);
      if(marks[0]===3) continue;
      const next=left.filter(s=>String(score(guess,s))===String(marks));
      if(next.length<left.length){clues.push([guess,marks]);left=next}
    }
    // Лишние подсказки убираем: остаются только нужные.
    for(const clue of [...clues]){
      const fewer=clues.filter(c=>c!==clue);
      if(all.filter(s=>fewer.every(([g,m])=>String(score(g,s))===String(m))).length===1) clues=fewer;
    }
    return clues.length>5?makeSafe():{secret,clues};
  }
  function makeSignal(hack){
    const h=Math.floor(hack/60), m=hack%60;
    const [text,answer]=pick([
      ['сложи часы и минуты времени взлома',h+m],
      ['умножь часы взлома на три и прибавь минуты',h*3+m],
      ['сложи все цифры времени взлома и умножь на семь',[...clock(hack)].reduce((s,c)=>s+(+c||0),0)*7],
      ['удвой минуты взлома и прибавь часы',m*2+h]
    ]);
    const words=text.split(' '), half=Math.ceil(words.length/2);
    return {parts:[words.slice(0,half).join(' '),words.slice(half).join(' ')],shifts:[between(6,26),between(6,26)],answer:String(answer)};
  }
  const turn=(text,n)=>[...text].map(c=>{
    const i=letters.indexOf(c);
    return i<0?c:letters[((i+n)%32+32)%32];
  }).join('');
  function prepare(){
    const visits=makeVisits();
    task={visits,safe:makeSafe(),signal:makeSignal(visits.hack)};
  }

  // За промах замок закрывается, и с каждым разом дольше: перебирать невыгодно.
  function miss(note,text,again){
    misses++;
    lockedUntil=Date.now()+Math.min(30,3+misses*3)*1000;
    chirp(210,.16,.05);
    freeze(note,text,again);
  }
  function freeze(note,text,again){
    const controls=[...view.querySelectorAll('.lock button,.lock input')];
    controls.forEach(c=>c.disabled=true);
    note.className='verdict';
    const said=el('span',text+' Замок закрыт.'), left=el('b');
    left.setAttribute('aria-hidden','true');
    note.replaceChildren(said,' ',left);
    const tick=()=>{
      if(!note.isConnected) return;
      const seconds=Math.ceil((lockedUntil-Date.now())/1000);
      if(seconds>0){left.textContent=seconds+' с';setTimeout(tick,200);return}
      if(again) return again();
      controls.forEach(c=>c.disabled=false);
      note.textContent='Можно пробовать снова.';
    };
    tick();
    note.scrollIntoView({block:'nearest'});
  }
  function pass(note,text,box){
    level++;
    box.querySelectorAll('button,input').forEach(c=>c.disabled=true);
    note.className='verdict right';note.textContent=text;
    chirp(620,.1,.045);chirp(930,.16,.04,.09);
    const actions=el('div','','actions'), go=btn(level<4?'Дальше':'Получить код',level<4?ask:open,'action');
    actions.append(go);note.after(actions);
    go.focus({preventScroll:true});
    actions.scrollIntoView({block:'nearest'});
  }
  function codeForm(box,size,done){
    const form=el('form','','code'), field=el('input'), send=el('button','Открыть','action');
    field.type='text';field.inputMode='numeric';field.maxLength=size;field.autocomplete='off';
    field.placeholder='Код';field.setAttribute('aria-label','Код');
    form.append(field,send);
    form.onsubmit=e=>{
      e.preventDefault();
      const value=field.value.trim();
      if(value) done(value);else field.focus();
    };
    box.append(form);
  }

  function badge(){
    const box=el('div','','badge'), note=el('p','','notice');
    note.setAttribute('role','status');
    box.append(el('small','Ваш код допуска'),el('b',code));
    const copy=btn('Скопировать код',async()=>{
      try{await navigator.clipboard.writeText(code);note.textContent='Скопировано.'}
      catch{getSelection().selectAllChildren(box.querySelector('b'));note.textContent='Выделили код, скопируйте его через меню.'}
    },'back','copy');
    return [box,copy,note];
  }
  function open(){
    unlock();
    if(after){const next=after;after=undefined;return next();}
    render('./contact','Доступ открыт','Контакт');
    const actions=el('div','','actions'), link=el('a','Написать @'+name,'action');
    link.href=url(signed());link.target='_blank';link.rel='noopener noreferrer';link.prepend(icon('plane'));
    actions.append(link);
    view.append(el('p','Код допуска получают только те, кто открыл все четыре замка. Он сам добавится в сообщение: так админ поймёт, что вы свой.'),
      ...badge(),actions);
  }

  const titles=['Найдите чужого','Вскройте сейф','Настройте частоту','Введите код'];
  function ask(){
    if(level>3) return open();
    if(!task) prepare();
    started||=Date.now();
    const {visits,safe,signal}=task;
    render('./contact',titles[level],'Проверка '+(level+1)+' из 4');
    const box=el('div','','lock'), note=el('p','','verdict');
    note.setAttribute('role','status');
    let again;
    if(level===0){
      again=()=>{prepare();ask()};
      view.append(el('p','Четыре замка, и вы получите личный код допуска к нашему Telegram. Держите под рукой заметки: пригодятся.'),
        el('p','Входы за день, время везде московское. Один вход сделал взломщик с чужим паролем. Какой?'));
      const table=el('div','','evidence');
      table.append(...visits.rows.map(row=>btn(clock(row.t)+'  '+row.who.padEnd(7)+row.city.padEnd(12)+row.system,e=>{
        if(row.t!==visits.hack) return miss(note,'Нет, этот вход честный. Сейчас придут новые записи.',again);
        e.currentTarget.classList.add('hit');
        pass(note,'Верно: '+visits.victim+' не успевает из города '+visits.city+' в город '+visits.far+' и обратно. Запишите время взлома, оно понадобится в конце.',box);
      },'row')));
      box.append(table);
    }else if(level===1){
      view.append(el('p','Код из трёх разных цифр. Взломщик уже пробовал, и сейф отвечал ему честно:'));
      const table=el('div','','evidence');
      table.append(...safe.clues.map(([guess,[exact,moved]])=>{
        const said=[];
        if(exact) said.push(exact+' на своём месте');
        if(moved) said.push(moved+' '+'есть, но не там');
        const row=el('div','','row clue');
        row.append(el('b',[...guess].join(' ')),el('span',said.join(', ')||'ни одной верной цифры'));
        return row;
      }));
      view.append(table);
      codeForm(box,3,value=>{
        if(value===safe.secret) pass(note,'Сейф открыт.',box);
        else miss(note,'Не сходится с подсказками.');
      });
    }else if(level===2){
      view.append(el('p','В сейфе лежала запись. Две её части сдвинуты по алфавиту на разное число букв. Крутите обе ручки, пока всё не прочитается.'));
      const text=el('output','','signal'), values=[0,0];
      const draw=()=>{text.textContent=signal.parts.map((p,i)=>turn(p,signal.shifts[i]-values[i])).join(' ')};
      const dials=values.map((_,i)=>{
        const dial=el('input','','dial');
        dial.type='range';dial.min=0;dial.max=31;dial.value=0;
        dial.setAttribute('aria-label',i?'Сдвиг второй части':'Сдвиг первой части');
        dial.oninput=()=>{values[i]=+dial.value;draw();chirp(260+dial.value*22,.03,.02)};
        return dial;
      });
      draw();
      box.append(text,...dials,btn('Сообщение читается',()=>{
        if(values.every((v,i)=>v===signal.shifts[i])) pass(note,'Есть сигнал. Запишите сообщение: дальше его не покажут.',box);
        else miss(note,'Пока это шум.');
      },'action'));
    }else{
      view.append(el('p','Сделайте то, что сказано в записи. Время взлома вы видели в первом замке.'));
      codeForm(box,4,value=>{
        if(value===signal.answer) pass(note,'Последний замок открыт.',box);
        else miss(note,'Код не подходит.');
      });
      box.append(btn('Не записал, начать сначала',()=>{level=0;prepare();ask()},'back','back'));
    }
    const help=btn('Срочно нужна защита',()=>warn(()=>alarm.raise(urgent,true),ask,ask),'panic');
    help.prepend(icon('siren'));
    view.append(box,note,help);
    if(Date.now()<lockedUntil) freeze(note,'Рано.',again);
  }

  // Перед тревогой честно говорим, чем этот путь отличается.
  function warn(go,back,examine=()=>{after=undefined;ask()}){
    if(code) return go();
    render('./sos','Это правда срочно?','Экстренный вызов');
    const actions=el('div','','actions'), yes=btn('Да, поднять тревогу',go,'action');
    yes.prepend(icon('siren'));
    actions.append(yes,btn('Не срочно, пройду проверку',examine,'action alt'));
    view.append(el('p','Мы пропустим вас сразу, без замков.'),
      el('p','Но админ узнает, что вы пришли по экстренному вызову. После обычной проверки выдают личный код допуска, а у вас его не будет.','alarm'),
      el('p','Если сайт лежит, доступ потерян или уже есть ущерб, жмите смело. Если просто лень решать загадки, это тоже будет видно.'),
      actions,btn('Назад',back,'back','back'));
  }
  const emergency=text=>code?signed(text):text+'\n\nЭкстренный вызов, без кода допуска.';
  function urgent(){
    render('./sos','Пишите сразу','Контакт / Срочно');
    const actions=el('div','','actions'), link=el('a','Открыть Telegram','action');
    link.href=url(emergency('Срочно нужна защита! '+(draft.trim()||'Что случилось: ')));
    link.target='_blank';link.rel='noopener noreferrer';link.prepend(icon('plane'));
    actions.append(link);
    view.append(el('p','В сообщении напишите, что сломалось, когда заметили и адрес сайта. Админ увидит пометку «Экстренный вызов».'),
      el('p','Пока ждёте ответа, ничего не удаляйте и сохраните логи.'),
      el('p','Не указывайте пароли, ключи и коды входа.','hint'),actions);
  }
  // next: что открыть после проверки вместо страницы с контактом. text: черновик заявки.
  function request(next,text=''){after=next;draft=text;ask()}

  // Для админа: команда check в терминале или ссылка ?check=XM-...
  function report(raw){
    const found=check(raw);
    if(!found) return line('Код поддельный или с опечаткой.');
    const when=found.date.toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
    line('Код настоящий.',true);
    line('Выдан:   '+when+'\nЗа что:  '+(found.ctf?'пройден CTF':'четыре замка')+
      (found.ctf?'':'\nВремя:   '+(found.seconds>=945?'больше 15 мин':Math.max(1,Math.round(found.seconds/60))+' мин')+'\nОшибок:  '+(found.errors===15?'15 или больше':found.errors)));
  }

  paint();
  if(!code) document.querySelector('.handle').onclick=()=>{if(!code)dive(()=>request())};
  return {request,unlock,url,signed,emergency,warn,report,get passed(){return !!code},get code(){return code},name:()=>code?'@'+name:''};
})();
