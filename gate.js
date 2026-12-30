'use strict';
// Проверка перед контактом. Вытащили ник из кода? Тоже считается: вы точно не бездельник.
const gate=(()=>{
  const key='xmteam.pass', name=atob('UmVhbGl0eU5leHQ=');
  const letters='абвгдежзийклмнопрстуфхцчшщъыьэюя', secret='ьцщсу вльж у чушюэж вюсщощ нащпл';
  const visits=[
    '08:55  Оля   Казань     Windows',
    '09:12  Иван  Москва     Linux',
    '09:30  Олег  Томск      iPhone',
    '09:47  Иван  Сан-Паулу  Linux',
    '10:05  Оля   Казань     Android',
    '10:20  Иван  Москва     Linux'
  ];
  let passed=false, level=0, misses=0, lockedUntil=0, after, draft='';
  try{passed=localStorage.getItem(key)==='1'}catch{}

  const url=text=>'https://t.me/'+name+(text?'?text='+encodeURIComponent(text):'');
  const turn=n=>[...secret].map(c=>{
    const i=letters.indexOf(c);
    return i<0?c:letters[(i-n+letters.length)%letters.length];
  }).join('');

  function paint(){
    if(!passed) return;
    const old=document.querySelector('.handle');
    const link=document.createElement('a');
    link.className=old.className;link.href=url();
    link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label','Написать @'+name+' в Telegram');
    link.append(old.querySelector('svg'),'@'+name);
    old.replaceWith(link);
  }
  function unlock(){
    if(passed) return;
    passed=true;
    try{localStorage.setItem(key,'1')}catch{}
    paint();
  }

  // За промах замок закрывается, и с каждым разом дольше: перебирать невыгодно.
  function miss(note,text){
    misses++;
    lockedUntil=Date.now()+Math.min(20,3+misses*2)*1000;
    chirp(210,.16,.05);
    freeze(note,text);
  }
  function freeze(note,text){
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
    const actions=el('div','','actions'), go=btn(level<3?'Дальше':'Открыть контакт',level<3?ask:open,'action');
    actions.append(go);note.after(actions);
    go.focus({preventScroll:true});
    actions.scrollIntoView({block:'nearest'});
  }
  function open(){
    unlock();
    if(after){const next=after;after=undefined;return next();}
    render('./contact','Доступ открыт','Контакт');
    const actions=el('div','','actions'), link=el('a','Написать @'+name,'action');
    link.href=url();link.target='_blank';link.rel='noopener noreferrer';link.prepend(icon('plane'));
    actions.append(link);
    view.append(el('p','Вы внимательны и доводите дело до конца. С такими людьми мы и работаем.'),
      el('p','Ник теперь виден в шапке сайта, проходить проверку снова не придётся.'),actions);
  }

  const titles=['Найдите чужого','Настройте частоту','Введите код'];
  function ask(){
    render('./contact',titles[level]||'Доступ открыт','Проверка '+(level+1)+' из 3');
    const box=el('div','','lock'), note=el('p','','verdict');
    note.setAttribute('role','status');
    if(level===0){
      view.append(el('p','Мы отвечаем тем, кто готов подумать минуту. Пройдёте три замка, и откроется наш Telegram.'),
        el('p','Перед вами входы в рабочую систему. Один из них сделал взломщик. Какой?'));
      const table=el('div','','evidence');
      table.append(...visits.map((text,i)=>btn(text,e=>{
        if(i===3){
          e.currentTarget.classList.add('hit');
          pass(note,'Верно. За 35 минут из Москвы в Сан-Паулу не долететь. Запомните эту строку.',box);
        }else miss(note,'Нет, это свои.');
      },'row')));
      box.append(table);
    }else if(level===1){
      view.append(el('p','Перехвачено сообщение, буквы сдвинуты по алфавиту. Крутите ручку, пока не сможете его прочитать.'));
      const text=el('output',turn(0),'signal'), dial=el('input','','dial');
      dial.type='range';dial.min=0;dial.max=letters.length-1;dial.value=0;
      dial.setAttribute('aria-label','Сдвиг букв');
      dial.oninput=()=>{text.textContent=turn(+dial.value);chirp(260+dial.value*22,.03,.02)};
      box.append(text,dial,btn('Сообщение читается',()=>{
        if(+dial.value===11) pass(note,'Есть сигнал. Это подсказка к последнему замку.',box);
        else miss(note,'Пока это шум.');
      },'action'));
    }else if(level===2){
      view.append(el('p','Взломщик вошёл так:'));
      const seen=el('div','','evidence');seen.append(el('div',visits[3],'row'));
      const form=el('form','','code'), field=el('input');
      field.type='text';field.inputMode='numeric';field.maxLength=6;field.autocomplete='off';
      field.setAttribute('aria-label','Код');field.placeholder='Код';
      const send=el('button','Открыть','action');
      form.append(field,send);
      form.onsubmit=e=>{
        e.preventDefault();
        const code=field.value.trim();
        if(!code){field.focus();return}
        if(code==='56') pass(note,'Замок открыт.',box);
        else miss(note,'Код не подходит.');
      };
      view.append(seen,el('p','Сообщение: «'+turn(11)+'».'));
      box.append(form);
    }else return open();
    const help=btn('Срочно нужна защита',()=>alarm.raise(urgent,true),'panic');
    help.prepend(icon('siren'));
    view.append(box,note,help);
    if(Date.now()<lockedUntil) freeze(note,'Рано.');
  }
  // Для тех, у кого горит: проверка пропускается, ник в шапке не открывается.
  function urgent(){
    const text='Срочно нужна защита! '+(draft.trim()||'Здравствуйте! Что случилось: ');
    render('./sos','Пишите сразу','Контакт / Срочно');
    const actions=el('div','','actions'), link=el('a','Открыть Telegram','action');
    link.href=url(text);link.target='_blank';link.rel='noopener noreferrer';link.prepend(icon('plane'));
    actions.append(link);
    view.append(el('p','Проверка не нужна. В сообщении напишите, что сломалось, когда заметили и адрес сайта.'),
      el('p','Пока ждёте ответа, ничего не удаляйте и сохраните логи.'),
      el('p','Не указывайте пароли, ключи и коды входа.','hint'),actions);
  }
  // next: что открыть после проверки вместо страницы с контактом. text: черновик заявки.
  function request(next,text=''){after=next;draft=text;ask()}

  paint();
  if(!passed) document.querySelector('.handle').onclick=()=>{if(!passed)dive(()=>request())};
  return {request,unlock,url,get passed(){return passed},name:()=>passed?'@'+name:''};
})();
