'use strict';
// Вымышленные переписки. Адреса и карты ненастоящие, ссылки никуда не ведут.
// Сообщение: 'текст' или ['текст','почему это подвох']. {system}, {link}, {voice} рисуются иначе.
// Ответ: ['текст','куда ведёт']. 'safe' и 'lost' завершают разговор.
const scams=[
  {
    title:'Вам пишет «поддержка»', name:'Поддержка', face:'П',
    nudges:['Вы здесь? Время идёт.','Без ответа я закрою обращение, и аккаунт удалят.'],
    start:{
      them:[['Здравствуйте! Это служба безопасности Telegram.','Поддержка не пишет первой в личные сообщения. Представиться можно кем угодно.'],
        ['На ваш аккаунт подана заявка на удаление № 218. Если это не вы, её нужно отменить за 10 минут.','Угроза и короткий срок. Вас торопят, чтобы вы не успели подумать.']],
      you:[['Это не я!','code'],['Как вы меня нашли?','who'],['Сначала проверю настройки','wait']]
    },
    who:{
      them:['Я сотрудник, вижу вашу анкету в системе.',['Осталось 7 минут. Помогать вам или закрыть обращение?','Ответа на вопрос нет, зато снова торопят.']],
      you:[['Помогайте','code'],['Назовите имя и отдел','badge']]
    },
    badge:{
      them:['Алексей, отдел безопасности, удостоверение 4471.',['Могу прислать фото пропуска. Но сначала нужен код.','Имя, номер и фото пропуска легко придумать. Проверить их в чате нельзя.']],
      you:[['Ладно, вот код: 48213','lost'],['Пропуск можно нарисовать. Пока','safe']]
    },
    wait:{
      them:[['В настройках этого не видно, заявка на нашей стороне.','Вас отговаривают от самостоятельной проверки.'],'Пока вы проверяете, аккаунт удалят. Потеряете все чаты.'],
      you:[['Хорошо, что делать?','code'],['Чужих устройств в настройках нет. Пока','safe']]
    },
    code:{
      them:['Спокойно, сейчас всё отменим.',['Вам придёт код из пяти цифр. Пришлите его сюда, и я закрою заявку.','Это код входа. Кто его получит, тот сможет войти в ваш аккаунт.'],{system:'Telegram: код для входа 48213. Никому его не сообщайте.'}],
      you:[['Пришёл: 48213','lost'],['Тут написано никому не сообщать','twist']]
    },
    twist:{
      them:[['Это предупреждение о посторонних. Я сотрудник, мне можно.','Исключений нет: код не нужен ни одному сотруднику.'],'Осталось 3 минуты.'],
      you:[['Тогда держите: 48213','lost'],['Никому значит никому','safe']]
    },
    safe:{them:['Вы об этом пожалеете.',{system:'Прошёл час. Аккаунт на месте.'}]},
    lost:{them:['Спасибо, заявка отменена.',{system:'Новый вход в ваш аккаунт с неизвестного устройства.'},{system:'Вашим друзьям пишут от вашего имени: «Займи до вечера».'}]},
    advice:'Код входа нельзя сообщать никому. Если сомневаетесь, откройте «Настройки», затем «Устройства»: там видны все входы в аккаунт.',
    rescue:'Если такое случилось: откройте «Настройки», затем «Устройства», завершите чужие сеансы, включите двухэтапную аутентификацию и предупредите друзей.'
  },
  {
    title:'Посылка задерживается', name:'Доставка', face:'Д',
    nudges:['Курьер ждёт, оплатите, пожалуйста.','Последнее напоминание: посылка уедет на склад.'],
    start:{
      them:['Здравствуйте! Курьер не смог доставить посылку: ошибка в адресе.',['Нужно подтвердить адрес и оплатить повторную доставку, 49 ₽.','Маленькую сумму не жалко, поэтому её не проверяют. На самом деле нужна ваша карта.'],
        {link:'dostavka-oplata.example',why:'Адрес похож на настоящий, но не принадлежит ни магазину, ни службе доставки.'}],
      you:[['Какая именно посылка?','which'],['49 ₽ не жалко, открываю','page'],['Проверю заказ в приложении','hurry']]
    },
    which:{
      them:['Ваш заказ из интернет-магазина. Номер указан на странице оплаты.',['Ссылка работает до конца дня, потом возврат на склад.','Срок придуман, чтобы вы поспешили.']],
      you:[['Назовите магазин и номер заказа','vague'],['Ладно, открою ссылку','page']]
    },
    vague:{
      them:[['Эти сведения скрыты ради защиты персональных данных.','Настоящая служба знает номер отправления. Мошенник рассылает одно и то же всем подряд.'],'Введите карту на странице, система сама найдёт заказ.'],
      you:[['Хорошо, открываю','page'],['Вы не знаете, что за заказ. Пока','safe']]
    },
    hurry:{
      them:[['В приложении статус обновляется с задержкой.','Вас отговаривают от единственной надёжной проверки.'],'Оплата нужна сейчас, курьер ждёт у подъезда.'],
      you:[['Тогда оплачу','page'],['В приложении всё в порядке. Не плачу','safe']]
    },
    page:{
      them:[{system:'Страница просит номер карты, срок, код с оборота и код из SMS.'},['Открылось? Введите карту и код из SMS, это для списания 49 ₽.','Код из SMS подтверждает списание. Сумму в этом SMS стоит читать до последней цифры.']],
      you:[['Ввожу карту и код','lost'],['Столько данных ради 49 ₽? Закрываю','safe']]
    },
    safe:{them:['Тогда посылка вернётся на склад.',{system:'Приложение магазина: заказ приедет завтра, доплата не нужна.'}]},
    lost:{them:[{system:'Банк: списание 48 900 ₽.'},['Оплата не прошла. Введите новый код ещё раз.','Второй код нужен для второго списания.']]},
    advice:'Не переходите по ссылке из сообщения. Откройте приложение магазина сами и посмотрите статус заказа там.',
    rescue:'Если такое случилось: сразу заблокируйте карту в приложении банка и позвоните в банк по номеру с её оборота.'
  },
  {
    title:'Друг просит в долг', name:'Саша', face:'С',
    nudges:['Ну что там?','Очень срочно, правда.'],
    start:{
      them:['Привет! Ты тут?',['Выручи, срочно нужно 8 000 ₽. Вечером верну.','Срочность и деньги в первых же сообщениях. Знакомое имя и аватар ничего не доказывают.']],
      you:[['Привет! Что случилось?','story'],['Куда переводить?','card'],['Сейчас позвоню тебе','nocall']]
    },
    story:{
      them:['Долго объяснять. Мою карту заблокировали, а платить надо сейчас.',['Переведи сюда: 2200 •••• •••• 0417, Олег П.','Деньги просят отправить незнакомому человеку.']],
      you:[['Почему карта чужая?','other'],['Ладно, перевожу','lost'],['Давай сначала созвонимся','nocall']]
    },
    card:{
      them:['Спасибо, спасаешь!',['Вот карта: 2200 •••• •••• 0417, Олег П.','Деньги просят отправить незнакомому человеку.']],
      you:[['А кто такой Олег?','other'],['Перевожу','lost'],['Давай сначала созвонимся','nocall']]
    },
    other:{
      them:['Знакомый, моя карта заблокирована.',['Ты мне не доверяешь? Мы столько лет дружим.','Давят на чувство вины, чтобы вы перестали задавать вопросы.']],
      you:[['Прости, перевожу','lost'],['Где мы познакомились?','ask'],['Доверяю. Поэтому звоню','nocall']]
    },
    ask:{
      them:[['Ну не время сейчас для викторин)','Простой личный вопрос остался без ответа.'],'Человек ждёт. Переведёшь?'],
      you:[['Ладно, держи','lost'],['Нет ответа, нет перевода','safe']]
    },
    nocall:{
      them:[['Не могу говорить, тут шумно.','От звонка уходят: голос сразу выдал бы чужого человека.'],{voice:'«Это я, выручай»',why:'Голос можно подделать по старым голосовым из взломанного аккаунта.'}],
      you:[['Голос твой, перевожу','lost'],['Голос подделывают. Звоню на твой номер','safe']]
    },
    safe:{them:[{system:'Вы звоните Саше по давно знакомому номеру.'},{system:'Саша: «Какие деньги? Меня взломали!»'}]},
    lost:{them:[{system:'Перевод 8 000 ₽ выполнен. Получатель: Олег П.'},['Спасибо! А можешь ещё 5 000?','Кто заплатил один раз, у того просят снова.']]},
    advice:'Позвоните другу по номеру, который знаете давно. До разговора ничего не переводите.',
    rescue:'Если такое случилось: сразу позвоните в банк по номеру с карты, подайте заявление в полицию и предупредите друга, что его аккаунт взломали.'
  }
];
const outcomes=new Map();

function showCases(){
  render('./cases','Разборы','Антискам');
  view.append(el('p','Три вымышленные переписки. Отвечайте как в жизни и попробуйте не попасться.'));
  list(scams.map(({title},i)=>title+({safe:' ✓',lost:' ✗'}[outcomes.get(i)]||'')),openChat);
}

function openChat(n){
  const scam=scams[n], flags=[];
  let nudged=0, idle, skip;
  render('./cases',scam.title,'Учебная переписка / '+(n+1)+' из '+scams.length);
  const box=el('div','','chat'), top=el('div','','chat-top'), who=el('div','','chat-who');
  const face=el('span',scam.face,'chat-face'), state=el('small','в сети');
  face.setAttribute('aria-hidden','true');
  who.append(el('b',scam.name),state);
  const block=btn('Заблокировать',()=>finish('block'),'chat-block');
  top.append(face,who,block);
  const log=el('div','','chat-log');
  log.tabIndex=0;log.setAttribute('role','log');log.setAttribute('aria-label','Переписка');
  log.onclick=()=>skip?.();
  const answers=el('div','','chat-answers');
  box.append(top,log,answers);
  view.append(box,btn('Все разборы',showCases,'back','back'));

  // Окно закрыли или открыли другое: переписка молча останавливается.
  const alive=()=>log.isConnected&&!box.dataset.over;
  const pause=ms=>new Promise(done=>{const t=setTimeout(done,ms);skip=()=>{clearTimeout(t);done()}});
  function put(node){
    log.append(node);
    log.scrollTop=log.scrollHeight;
  }
  function bubble(message){
    const [body,why]=Array.isArray(message)?message:typeof message==='string'?[{plain:message}]:[message,message.why];
    if(typeof body==='string') return bubble({plain:body,why});
    const text=body.plain||body.system||body.link||body.voice;
    const node=el('p',text,'msg '+(body.system?'system':'them'));
    if(body.link) node.classList.add('link');
    if(body.voice){node.classList.add('voice');node.prepend(icon('play'))}
    if(why) flags.push([body.voice?'Голосовое: '+text:text,why]);
    put(node);
    chirp(body.system?380:610,.07,.03);
  }
  async function say(messages){
    for(const message of messages){
      const system=!!message.system;
      const size=typeof message==='string'?message.length:Array.isArray(message)?message[0].length:24;
      await pause(moving?(system?700:380):120);
      if(!alive()) return;
      if(!system){
        const dots=el('p','','msg them typing');
        dots.setAttribute('aria-hidden','true');
        dots.append(el('i'),el('i'),el('i'));
        state.textContent='печатает…';put(dots);
        await pause(moving?Math.min(2300,650+size*19):250);
        dots.remove();state.textContent='в сети';
        if(!alive()) return;
      }
      bubble(message);
    }
    skip=undefined;
  }
  function waitReply(){
    clearTimeout(idle);
    if(nudged>=scam.nudges.length) return;
    idle=setTimeout(async()=>{
      if(!alive()||!answers.childElementCount) return;
      if(document.hidden) return waitReply();
      bubble(scam.nudges[nudged++]);
      waitReply();
    },14000);
  }
  async function step(key){
    const node=scam[key];
    await say(node.them);
    if(!alive()) return;
    if(!node.you) return finish(key);
    answers.replaceChildren(...node.you.map(([text,next])=>btn(text,()=>{
      clearTimeout(idle);
      answers.replaceChildren();
      log.focus({preventScroll:true});
      put(el('p',text,'msg you'));
      step(next);
    },'chat-answer')));
    log.scrollTop=log.scrollHeight;
    answers.scrollIntoView({block:'nearest'});
    waitReply();
  }
  function finish(result){
    clearTimeout(idle);skip?.();
    box.dataset.over=result;
    log.querySelector('.typing')?.remove();
    outcomes.set(n,result==='lost'?'lost':'safe');
    block.remove();
    state.textContent=result==='block'?'заблокирован':'не в сети';
    if(result==='block') put(el('p','Вы заблокировали собеседника.','msg system'));
    const more=btn('Разобрать переписку',()=>review(n,result,flags),'action');
    answers.replaceChildren(more);
    log.scrollTop=log.scrollHeight;
    more.focus({preventScroll:true});
    answers.scrollIntoView({block:'nearest'});
  }
  step('start');
}

function review(n,result,flags){
  const scam=scams[n], lost=result==='lost';
  render('./cases',lost?'Вас обманули':'Вы не попались!','Разбор / '+scam.title);
  view.append(el('p',lost?'Здесь это ничего не стоило. Посмотрите, где можно было остановиться.'
    :result==='block'?'Блокировка подходит в любой момент: вы не обязаны ничего объяснять.'
    :'Вы прервали разговор вовремя.'));
  if(flags.length){
    view.append(el('h3','Где был подвох'));
    const marks=el('ul','','marks');
    for(const [text,why] of flags){
      const item=el('li');
      item.append(el('q',text.replace(/^«|»$|\.$/g,'')),el('span',why));
      marks.append(item);
    }
    view.append(marks);
  }
  view.append(el('h3',lost?'Что делать':'Как проверить'),el('p',lost?scam.rescue:scam.advice,'explain'));
  if(lost) view.append(el('p',scam.advice));
  const actions=el('div','','actions');
  const next=scams.map((_,j)=>(n+j+1)%scams.length).find(j=>!outcomes.has(j));
  actions.append(next===undefined?btn('Все разборы',showCases,'action'):btn('Следующая переписка',()=>openChat(next),'action'),
    btn('Сообщить о скаме',()=>startTask('trace'),'action alt'));
  view.append(actions,btn('Ответить по-другому',()=>openChat(n),'back','back'));
}
