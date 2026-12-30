'use strict';
// XMTEAM CTF. Да, ответы можно вытащить отсюда. Но через терминал веселее.
const ctf = (() => {
  const total = 5, key = 'xmteam.ctf';
  const hashes = ['1byss2qefy0','jl513a8qd8','1kll5ubtlqc','mpscknz69o','17pmztlhzx3'];
  const token = 'eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiZ3Vlc3QiLCJyb2xlIjoiZ3Vlc3QifQ.q7Vw2nXbK0sYt5cRz9LhEo3GmJd8uPaFi1TkWvN4xCQ';
  const tricks = [
    ['Первый флаг лежит на виду: его отдаёт сам сайт. Читали исходник страницы?',
     'Введите: curl xmteam.ru | grep xm{'],
    ['Кот иногда бормочет в консоль браузера (F12). С телефона её покажет команда console.',
     'Кота можно разбудить. Введите: cat.wake()'],
    ['Обычный ls показывает не всё.',
     'Введите ls -la, прочитайте .whisker и сдвиньте буквы назад: cat .whisker | rot -9'],
    ['Папка vault открыта только для admin. Роль записана в token.jwt. Разберите его: cat token.jwt | base64 -d',
     'Сервер верит полю alg. Соберите токен с {"alg":"none"} и {"user":"guest","role":"admin"}: каждую часть закодируйте через base64, соедините точкой, в конце поставьте ещё одну точку. Затем: login <токен>'],
    ['На картинке с котом видно не всё, что в ней лежит. Какие строки есть в файле?',
     'Введите: strings night.webp | rev']
  ];
  const names = ['Исходник','Консоль','Шифр','Токен','Картинка'];
  const files = {
    'readme.txt': 'Кот спрятал на сайте пять флагов вида xm{...}\nНашли флаг? Введите его прямо сюда.\nЗастряли? hint. Счёт: hackme.\n\nИнструменты: ls, cd, cat, curl, grep, strings, rot, base64, rev, login, console\nКоманды можно соединять: cat readme.txt | grep hint',
    'token.jwt': token,
    '.whisker': 'gv{wrwn_urenb_bqroc}\n# у кота девять жизней, и каждая сдвигает буквы на одну вперёд',
    'vault/flag.txt': atob('eG17YWxnX25vbmVfaXNfZXZpbH0=')
  };
  const isFile = path => Object.hasOwn(files,path);
  const hinted = [0,0,0,0,0];
  let state = {found:[],start:0,time:0}, dir = '', admin = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved?.found)) state = {
      found:[...new Set(saved.found)].filter(n=>Number.isInteger(n)&&n>=0&&n<total),
      start:Number(saved.start)||0, time:Number(saved.time)||0
    };
  } catch {}
  const save = () => { try { localStorage.setItem(key,JSON.stringify(state)); } catch {} };
  const won = () => state.found.length===total;

  function hash(text){
    let a=0xdeadbeef, b=0x41c6ce57;
    for(const ch of text){
      const c=ch.codePointAt(0);
      a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);
    }
    a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
    b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
    return (4294967296*(2097151&b)+(a>>>0)).toString(36);
  }
  const encode = text => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/=+$/,'');
  const decode = text => new TextDecoder('utf-8',{fatal:true}).decode(
    Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/').replace(/=+$/,'')),c=>c.charCodeAt(0)));
  const shift = (text,n) => text.replace(/[a-z]/gi,c=>{
    const base=c<'a'?65:97;
    return String.fromCharCode(((c.charCodeAt(0)-base+n)%26+26)%26+base);
  });

  function paint(){
    const n=state.found.length;
    document.querySelector('#hack-score').textContent=n+'/'+total;
    document.querySelector('#hack-text').textContent=won()?'Вы взломали кота':'Взломайте нас';
    document.querySelector('.shell label').textContent=(admin?'admin':'guest')+'@xmteam:~'+(dir?'/'+dir:'')+'$';
  }
  // Кот без капюшона загружается только для тех, кто дошёл до конца.
  let bare;
  function preload(){
    if(bare) return;
    bare=new Image();bare.alt='';bare.className='bare';bare.draggable=false;bare.src='unhooded.webp';
    document.querySelector('.city img').after(bare);
  }
  function theme(on=!document.documentElement.classList.contains('pwned'),flash=false){
    const root=document.documentElement;
    if(on) preload();
    root.classList.remove('strike');
    if(flash) requestAnimationFrame(()=>root.classList.add('strike'));
    return root.classList.toggle('pwned',on);
  }

  function status(){
    return names.map((name,i)=>(state.found.includes(i)?'[x] ':'[ ] ')+name).join('\n')+
      '\n\nНайдено: '+state.found.length+' из '+total;
  }
  function begin(){
    if(!state.start){state.start=Date.now();save();}
  }
  function intro(){
    begin();
    line('XMTEAM CTF',true);
    line(won()?'Все флаги найдены. neon надевает и снимает капюшон, hackme reset начинает заново.'
      :'Кот спрятал на сайте пять флагов вида xm{...}. Найдите их и введите сюда.\nНачните с ls и cat readme.txt. Застряли? hint');
    line(status());
  }
  function finish(){
    gate.unlock(true,state.time/1000);
    const minutes=Math.max(1,Math.round(state.time/60000));
    const spent=minutes<60?minutes+' мин':minutes<1440?Math.round(minutes/60)+' ч':Math.round(minutes/1440)+' дн';
    render('./hackme','Кот взломан!','CTF / 5 из 5');
    const actions=el('div','','actions');
    const write=el('a','Написать в Telegram','action');
    write.target='_blank';write.rel='noopener noreferrer';
    write.href=gate.url(gate.signed('Привет! XMTEAM CTF пройден: 5 флагов из 5, время: '+spent+'.'));
    write.prepend(icon('plane'));
    actions.append(write,btn('Увидеть кота',()=>panel.close(),'action alt'));
    view.append(el('p','Все пять флагов ваши. Время: '+spent+'. Кот готов снять капюшон.'),
      el('p','Наш контакт открыт, а в сообщении будет ваш код допуска '+gate.code+'. Вернуть капюшон или снова снять: команда neon в терминале.'),actions);
    preload();
    panel.addEventListener('close',()=>{
      diver.leave();
      if(!won()) return;
      scrollTo(0,0);theme(true,true);
    },{once:true});
    [523,659,784,1047].forEach((f,i)=>chirp(f,.22,.05,i*.11));
  }
  function submit(text){
    const n=hashes.indexOf(hash(text));
    if(n<0) return 'Флаг не подходит.';
    if(state.found.includes(n)) return 'Этот флаг уже засчитан.';
    begin();
    state.found.push(n);
    if(won()) state.time=Date.now()-state.start;
    save();paint();
    line('Флаг принят: '+names[n]+'. '+state.found.length+' из '+total,true);
    chirp(660,.12,.05);chirp(990,.18,.045,.1);
    if(won()) finish();
    else line('Дальше: hint подскажет, где искать.');
  }

  function resolve(path=''){
    const parts=path.startsWith('~')||path.startsWith('/')||!dir?[]:[dir];
    for(const part of path.replace(/^~/,'').split('/')){
      if(part==='..') parts.pop();
      else if(part&&part!=='.') parts.push(part);
    }
    return parts.join('/');
  }
  const locked = path => !admin&&/^vault(\/|$)/.test(path);
  const denied = 'Доступ закрыт. Нужна роль admin, а у вас guest.';
  const page = () => fetch(location.pathname,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()});

  async function read(path){
    if(locked(path)) throw denied;
    if(isFile(path)) return files[path];
    if(path==='index.html') return page();
    if(path==='night.webp') throw 'Это картинка, а не текст. Попробуйте strings night.webp';
    if(path===''||path==='vault') throw 'Это папка.';
    throw 'Нет такого файла. Список: ls';
  }
  function login(raw){
    if(!raw) throw 'Использование: login <токен>';
    if(raw===token){admin=false;dir='';paint();return 'Вы вошли как guest.';}
    const parts=raw.split('.').map(p=>p.replace(/=+$/,''));
    let head,body;
    try {
      if(parts.length!==3) throw 0;
      head=JSON.parse(decode(parts[0]));body=JSON.parse(decode(parts[1]));
      if(!head||!body) throw 0;
    } catch { throw 'Токен не читается. Нужны две части JSON в base64 и подпись: header.payload.signature (подпись может быть пустой)'; }
    if(String(head.alg).toLowerCase()!=='none') throw 'Подпись не сходится. alg: '+head.alg;
    if(parts[2]) throw 'alg: none, но подпись есть. Странно.';
    if(body.role!=='admin'){admin=false;dir='';paint();return 'Вы вошли как guest.';}
    admin=true;paint();
    return 'Подпись не требуется. Добро пожаловать, admin.\nПапка vault открыта.';
  }

  const mumble='Кот спит. Не вздумайте вызывать cat.wake()';
  const wake = () => (stir(),atob('eG17Y2F0c19uZXZlcl9zbGVlcH0='));
  // Каждая команда получает аргументы и вывод предыдущей.
  const commands = {
    ls(args){
      const flags=args.filter(a=>a.startsWith('-')).join('');
      const path=resolve(args.find(a=>!a.startsWith('-')));
      if(locked(path)) throw denied;
      if(path==='vault') return 'flag.txt';
      if(path) throw 'Нет такой папки.';
      const list=['index.html','night.webp','readme.txt','token.jwt','vault/'];
      if(flags.includes('a')) list.unshift('.','..','.whisker');
      return list.join(flags.includes('l')?'\n':'   ')+(flags?'':'\n\nУслуги: build, guard, trace');
    },
    cd([path='~']){
      const to=resolve(path);
      if(locked(to)) throw denied;
      if(to&&to!=='vault') throw 'Нет такой папки.';
      dir=to;paint();
    },
    pwd:()=>'/home/'+(admin?'admin':'guest')+(dir?'/'+dir:''),
    async cat(args,stdin){
      if(!args.length) return stdin;
      return (await Promise.all(args.map(a=>read(resolve(a))))).join('\n');
    },
    async curl(args){
      const url=args.find(a=>!a.startsWith('-'));
      if(!url) throw 'Использование: curl xmteam.ru';
      if(!/^(https?:\/\/)?(www\.)?xmteam\.ru\/?$/i.test(url)) throw 'Отсюда виден только xmteam.ru';
      return page();
    },
    grep(args,stdin){
      const word=args.filter(a=>a!=='-i').join(' ').toLowerCase();
      if(!word||stdin===undefined) throw 'Использование: cat файл | grep слово';
      return stdin.split('\n').filter(l=>l.toLowerCase().includes(word)).map(l=>l.trim()).join('\n')||'Ничего не найдено.';
    },
    async strings([name]){
      if(!name) throw 'Использование: strings файл';
      const path=resolve(name);
      if(path!=='night.webp') return read(path);
      const r=await fetch('night.webp',{cache:'no-cache'});
      if(!r.ok) throw 0;
      const text=new TextDecoder('latin1').decode(await r.arrayBuffer());
      return (text.match(/[\x20-\x7e]{8,}/g)||[]).slice(-10).join('\n');
    },
    rot([n,...rest],stdin){
      const text=rest.join(' ')||stdin;
      if(!/^[+-]?\d{1,3}$/.test(n||'')||!text) throw 'Использование: rot 3 текст или cat файл | rot -3';
      return shift(text,Number(n));
    },
    base64(args,stdin){
      const back=args[0]==='-d', text=(back?args.slice(1):args).join(' ')||stdin;
      if(!text) throw 'Использование: base64 текст или base64 -d текст';
      if(!back) return encode(text);
      return text.trim().split('.').filter(Boolean).map(p=>{
        try{return decode(p)}catch{return '(двоичные данные)'}
      }).join('\n');
    },
    rev(args,stdin){
      const text=args.join(' ')||stdin;
      if(!text) throw 'Использование: rev текст или cat файл | rev';
      return text.split('\n').map(l=>[...l].reverse().join('')).join('\n');
    },
    echo:args=>args.join(' '),
    login:(args,stdin)=>login((args.join('')||stdin||'').trim()),
    console:()=>'> '+mumble,
    'cat.wake()':wake,
    sudo:()=>{throw 'Кот не выдаёт sudo незнакомцам.'},
    rm:()=>{throw 'Кот наступил на клавиатуру. Ничего не удалено.'},
    flag:args=>submit(args.join('')),
    hint(){
      begin();
      const n=tricks.findIndex((_,i)=>!state.found.includes(i));
      if(n<0) return 'Все флаги уже ваши.';
      const text=tricks[n][hinted[n]];
      const more=hinted[n]===0;
      hinted[n]=1;
      return names[n]+'. '+text+(more?'\nЕщё подробнее: hint':'');
    },
    hackme([mode]){
      if(mode==='reset'){
        state={found:[],start:0,time:0};hinted.fill(0);admin=false;dir='';
        save();theme(false);paint();
      }
      intro();
    },
    neon(){
      if(!won()) throw 'Кот снимает капюшон только за пять флагов. Начать: hackme';
      return theme()?'Капюшон снят, город в неоне.':'Капюшон на месте.';
    }
  };
  commands['./hackme']=commands.ctf=commands.hackme;

  async function pipe(steps){
    let out;
    try {
      for(const [name,...args] of steps) out=await commands[name](args,out);
      if(out) line(out);
    } catch(e) {
      line(typeof e==='string'?e:'Не получилось загрузить файл. Проверьте сеть.');
    }
  }
  function handle(raw){
    // Телефоны подставляют «умные» кавычки, а JSON их не понимает.
    const text=raw.replace(/[“”„«»]/g,'"').replace(/[‘’]/g,"'");
    if(/^xm\{.*\}$/i.test(text)){const out=submit(text);if(out)line(out);return true;}
    const steps=text.split('|').map(s=>s.trim().replace(/'([^']*)'/g,'$1').split(/\s+/));
    steps.forEach(s=>s[0]=s[0].toLowerCase());
    if(steps.length===1){
      if(steps[0][0]==='cat'&&steps[0].length===1) return false;
      if(steps[0][0]==='whoami'&&admin){line('admin',true);line('А мы XMTEAM. Токен у вас поддельный, но красивый.');return true;}
      if(!Object.hasOwn(commands,steps[0][0])) return false;
    }
    const wrong=steps.find(s=>!Object.hasOwn(commands,s[0]));
    if(wrong) line('Такой команды нет: '+(wrong[0]||'пусто после |'));
    else pipe(steps);
    return true;
  }

  window.cat={wake};
  console.log('%c /\\_/\\\n( -.- ) zZ\n > ^ <\n\n'+mumble,'color:#b4d600;font:14px monospace');
  if(won()){theme(true);gate.unlock(true,state.time/1000)}
  paint();
  return {handle};
})();
