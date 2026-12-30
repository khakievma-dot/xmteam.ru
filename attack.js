'use strict';
// Имитация DDoS на первом экране. Наружу не уходит ни одного запроса: всё рисуется здесь.
const attack=(()=>{
  const hero=document.querySelector('.hero'), stage=hero.querySelector('.stage'), box=document.createElement('div'), root=document.documentElement;
  const badge=[1330,684], gaze=[1180,364], dome=[1200,640,500]; // координаты на картинке
  box.className='raid';box.hidden=true;stage.append(box);
  let phase='', clock=0, since=0, rate=0, extra=0, sent=0, fell=0, load=0, lid=0, raf, prev, hum, ui, said=0;
  let shots=[], sparks=[], debt=0, ring=-1, pulse=0;
  const number=n=>Math.round(n).toLocaleString('ru-RU');
  const near=(from,to,k)=>from+(to-from)*Math.min(1,k);

  function build(){
    const title=el('h2','Сервер работает'), tip=el('p','Это имитация: настоящих запросов нет.','raid-note');
    title.id='raid-title';title.tabIndex=-1;title.setAttribute('role','status');
    const meters=el('dl','','meters');
    const [speed,cpu,reply]=['Запросов/с','Нагрузка','Ответ сайта'].map(name=>{
      const cell=el('div'), value=el('dd','0');
      cell.append(el('dt',name),value);meters.append(cell);
      return value;
    });
    const bar=el('div','','load'), log=el('ol','','raid-log'), foot=el('div','','actions');
    bar.setAttribute('aria-hidden','true');bar.append(el('i'));
    const more=btn('Добавить ботов',boost,'action');
    foot.append(more,btn('Прервать',()=>quit(true),'action alt'));
    box.replaceChildren(title,meters,bar,log,tip,foot);
    ui={title,speed,cpu,reply,fill:bar.firstChild,log,foot,tip,more};
  }
  const say=(text,good)=>{
    ui.log.append(el('li',text,good?'good':''));
    while(ui.log.children.length>3) ui.log.firstChild.remove();
  };

  function start(){
    if(phase) return;
    stir();
    // Высота первого экрана не должна прыгать.
    box.style.minHeight=stage.clientHeight-parseFloat(getComputedStyle(stage).paddingTop)-parseFloat(getComputedStyle(stage).paddingBottom)+'px';
    build();
    hero.classList.add('raided');box.hidden=false;
    clock=since=rate=extra=sent=fell=said=debt=pulse=0;load=12;shots=[];sparks=[];ring=-1;
    phase='calm';
    scrollTo({top:0,behavior:'instant'});
    ui.title.focus({preventScroll:true});
    prev=performance.now();raf=requestAnimationFrame(tick);
  }
  function enter(next){phase=next;since=clock}
  function boost(){
    if(phase!=='calm'&&phase!=='flood') return false;
    extra+=3500+Math.random()*2000;pulse=1;
    chirp(150+Math.random()*60,.1,.06);
    return true;
  }
  function quit(back){
    if(!phase) return;
    cancelAnimationFrame(raf);
    phase='';lid=0;shots=[];sparks=[];ring=-1;
    root.classList.remove('sos','shock');silence();stir();
    hero.classList.remove('raided');box.hidden=true;box.replaceChildren();
    if(back) document.querySelector('#attack').focus({preventScroll:true});
  }

  function rumble(){
    if(!soundEnabled||!output||audio.state==='closed') return;
    const at=audio.currentTime, osc=audio.createOscillator(), soft=audio.createBiquadFilter(), amp=audio.createGain();
    osc.type='sawtooth';osc.frequency.setValueAtTime(42,at);osc.frequency.linearRampToValueAtTime(118,at+6);
    soft.type='lowpass';soft.frequency.setValueAtTime(160,at);soft.frequency.linearRampToValueAtTime(900,at+6);
    amp.gain.setValueAtTime(.0001,at);amp.gain.linearRampToValueAtTime(.11,at+5);
    osc.connect(soft).connect(amp).connect(output);osc.start(at);
    hum={osc,amp};
  }
  function silence(){
    if(!hum) return;
    const at=audio.currentTime;
    hum.amp.gain.cancelScheduledValues(at);hum.amp.gain.setTargetAtTime(.0001,at,.04);
    hum.osc.stop(at+.3);hum=undefined;
  }

  const story={
    flood:[[.3,'Тысячи адресов стучатся одновременно'],[1.7,'1024 worker_connections are not enough'],[3,'502 Bad Gateway'],[4.3,'Посетители видят пустую страницу']],
    held:[[.2,'Лимит запросов с одного адреса'],[.9,'Боты отсеяны до приложения'],[1.6,'Адрес сервера спрятан за фильтром']]
  };
  function tick(now){
    raf=requestAnimationFrame(tick);
    const dt=Math.min(.1,(now-prev)/1000), t=(clock+=dt)-since;
    prev=now;
    const lines=story[phase];
    if(lines?.[said]&&t>lines[said][0]) say(lines[said++][1],phase==='held');
    if(phase==='calm'){
      rate=near(rate,130,dt*6);
      if(t>1.1){enter('flood');said=0;root.classList.add('sos');ui.title.textContent='Идёт атака';rumble()}
    }else if(phase==='flood'){
      rate=near(rate,46000*(1-Math.exp(-t*.55))+extra,dt*5);
      load=Math.max(load,Math.min(100,12+rate/430));
      if(load===100&&!fell){fell=t;ui.title.textContent='Сервер лежит'}
      if(t>6.2){
        enter('wake');said=0;ring=0;
        silence();stir();root.classList.remove('sos');
        ui.title.textContent='Кот проснулся';ui.log.replaceChildren();ui.more.disabled=true;ui.more.textContent='Боты не помогут';
        if(moving){root.classList.add('shock');setTimeout(()=>root.classList.remove('shock'),380)}
        chirp(96,.5,.2);chirp(392,.3,.06,.05);chirp(784,.45,.05,.16);
      }
    }else if(phase==='wake'){
      load=near(load,14,dt*3);
      if(t>1.3){enter('held');ui.title.textContent='Атака отбита'}
    }else if(phase==='held'){
      load=near(load,14,dt*3);
      if(t>2.8) finish();
    }
    if(phase!=='done') sent+=rate*dt;
    const down=phase==='flood'&&fell;
    ui.speed.textContent=number(rate*(.985+Math.random()*.03));
    ui.cpu.textContent=Math.round(load)+'%';
    ui.fill.style.transform=`scaleX(${load/100})`;
    ui.reply.textContent=down?'нет ответа':load>45?((load-40)/6).toFixed(1).replace('.',',')+' с':Math.round(78+load*.9)+' мс';
    // Веки: спит, под ударами вздрагивает, просыпается рывком.
    const want=phase==='calm'||phase==='flood'?(t>4.4&&phase==='flood'?.84+.16*Math.sin(t*17):1):0;
    lid=near(lid,want,dt*(want?7:22));
    pulse=Math.max(0,pulse-dt*3);
  }
  function finish(){
    enter('done');
    const again=btn('Ещё раз',()=>{quit();start()}), leave=btn('На главную',()=>quit(true)), links=el('div','','raid-links');
    links.append(again,leave);
    const go=btn('Защитить мой проект',()=>dive(()=>startTask('guard')),'action');
    ui.foot.replaceChildren(go,btn('Проверить себя',()=>dive(()=>audit()),'action alt'));
    ui.tip.textContent=`Вы отправили ${number(sent)} запросов и уложили сервер за ${number(Math.max(1,fell))} сек. С защитой тот же поток ему не мешает. Это имитация, настоящих запросов не было.`;
    ui.log.remove();ui.foot.after(links);
    if(box.contains(document.activeElement)||document.activeElement===document.body) ui.title.focus({preventScroll:true});
  }

  function spark(x,y,n,friend){
    for(let i=0;i<n&&sparks.length<260;i++){
      const a=Math.random()*7, v=60+Math.random()*330;
      sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,friend});
    }
  }
  // Вызывается из отрисовки дождя, раз в кадр.
  function draw(c,dt){
    if(!phase) return;
    c.save();c.translate(left,topEdge);c.scale(scale,scale);
    const flood=phase==='flood'||phase==='wake'||phase==='held'||phase==='done', guarded=phase==='held'||phase==='done';
    const limit=narrow.matches?90:190;
    debt+=dt*(flood?Math.min(limit*1.5,20+rate/230):0);
    for(;debt>1;debt--){
      if(shots.length>=limit) continue;
      const a=Math.PI*(.72+Math.random()*.95), far=1050+Math.random()*350, aim=(Math.random()-.5)*(guarded?620:70);
      const x=badge[0]+Math.cos(a)*far, y=badge[1]+Math.sin(a)*far, tx=badge[0]+aim*.4, ty=badge[1]+aim, d=Math.hypot(tx-x,ty-y), v=1000+Math.random()*900;
      shots.push({x,y,vx:(tx-x)/d*v,vy:(ty-y)/d*v,left:d/v,age:0,len:.035+Math.random()*.05});
    }
    // Обычные посетители проходят всегда, кроме минут, когда сервер лежит.
    if(!(phase==='flood'&&fell)&&Math.random()<dt*3) shots.push({x:150+Math.random()*300,y:200+Math.random()*500,friend:true,age:0,left:1.7});
    if(ring>=0){ring+=dt*1900;if(ring>2600) ring=-1}
    c.lineCap='round';
    // На широком экране слева текст, над ним следы гаснут.
    const clear=x=>narrow.matches?1:Math.max(0,Math.min(1,(x-690)/220));
    shots=shots.filter(s=>{
      s.age+=dt;s.left-=dt;
      if(s.friend){
        const k=dt/(s.left+dt||dt);
        s.x+=(badge[0]-s.x)*Math.min(1,k);s.y+=(badge[1]-s.y)*Math.min(1,k);
        c.globalAlpha=Math.min(1,s.age*3)*.95;c.fillStyle='#d3fa00';
        c.beginPath();c.arc(s.x,s.y,7,0,7);c.fill();
        if(s.left<=0) spark(...badge,3,true);
        return s.left>0;
      }
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(!s.back){
        if(ring>0&&Math.hypot(s.x-gaze[0],s.y-gaze[1])<ring){s.back=true;s.vx*=-.7;s.vy*=-.7;s.left=.5;spark(s.x,s.y,2)}
        else if(guarded&&Math.hypot(s.x-dome[0],s.y-dome[1])<dome[2]){spark(s.x,s.y,3);return false}
        else if(s.left<=0){spark(s.x,s.y,2);pulse=1;return false}
      }
      c.globalAlpha=Math.min(1,s.age*2.6)*(s.back?Math.max(0,s.left*2):.85)*clear(s.x);
      c.strokeStyle='#fff6e4';c.lineWidth=4.2;
      c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-s.vx*s.len,s.y-s.vy*s.len);c.stroke();
      return s.left>0;
    });
    for(const s of sparks){
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt*2.6;
      if(s.life<=0) continue;
      c.globalAlpha=s.life;c.fillStyle=s.friend?'#d3fa00':'#fff6e4';
      c.fillRect(s.x-3,s.y-3,6,6);
    }
    sparks=sparks.filter(s=>s.life>0);
    c.globalCompositeOperation='screen';
    if(pulse&&phase==='flood'){
      c.globalAlpha=.75*pulse;
      const hit=c.createRadialGradient(...badge,8,...badge,170);
      hit.addColorStop(0,'#e9ff80');hit.addColorStop(1,'rgba(211,250,0,0)');
      c.fillStyle=hit;c.fillRect(badge[0]-170,badge[1]-170,340,340);
    }
    if(guarded){
      c.globalAlpha=.34+.1*Math.sin(clock*5);c.strokeStyle='#d3fa00';c.lineWidth=5;c.setLineDash([26,15]);c.lineDashOffset=-clock*40;
      c.beginPath();c.arc(dome[0],dome[1],dome[2],Math.PI*.8,Math.PI*2.1);c.stroke();c.setLineDash([]);
    }
    if(ring>0){
      const fade=Math.max(0,1-ring/2600);
      c.globalAlpha=fade;c.strokeStyle='#efffa0';c.lineWidth=5+18*fade;
      c.beginPath();c.arc(...gaze,ring,0,7);c.stroke();
      for(const [x,y] of [[1117,390],[1237,339]]){
        const glow=c.createRadialGradient(x,y,2,x,y,230);
        glow.addColorStop(0,'#fbffd6');glow.addColorStop(.25,'rgba(211,250,0,.7)');glow.addColorStop(1,'rgba(211,250,0,0)');
        c.fillStyle=glow;c.fillRect(x-230,y-230,460,460);
      }
    }
    c.restore();
  }
  addEventListener('keydown',e=>{
    if(phase&&e.key==='Escape'&&!document.querySelector('dialog[open]')) quit(true);
  });
  return {start,quit,boost,draw,get lid(){return phase?lid:-1}};
})();
