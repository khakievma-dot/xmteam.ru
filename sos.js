'use strict';
// Экстренный вход: сирена, красный город, кот в шоке и Telegram без проверки.
const alarm=(()=>{
  const root=document.documentElement;
  let running=false, since=-1, wail;

  // Перегруз делает сирену плотной и громкой, но не даёт сигналу хрипеть за пределом.
  const crush=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*3.2));
  function siren(loud,length=3.8){
    hush();
    if(!soundEnabled||!output||audio.state==='closed') return;
    const at=audio.currentTime, amp=audio.createGain(), soft=audio.createBiquadFilter(), press=audio.createWaveShaper(), level=audio.createGain();
    soft.type='lowpass';soft.frequency.value=4200;
    press.curve=crush;level.gain.value=loud?.9:.62;
    amp.gain.setValueAtTime(.0001,at);
    amp.gain.exponentialRampToValueAtTime(.5,at+.2);
    amp.gain.setValueAtTime(.5,at+length-.6);
    amp.gain.exponentialRampToValueAtTime(.0001,at+length);
    const voices=[1,1.007].map(tune=>{
      const osc=audio.createOscillator();
      osc.type='sawtooth';
      osc.frequency.setValueAtTime(560*tune,at);
      for(let t=0,up=true;t<length;t+=.42,up=!up) osc.frequency.linearRampToValueAtTime((up?1180:560)*tune,at+t+.42);
      osc.connect(soft);osc.start(at);osc.stop(at+length+.05);
      return osc;
    });
    soft.connect(amp).connect(press).connect(level).connect(output);
    wail={voices,amp};
  }
  function hush(){
    if(!wail) return;
    const at=audio.currentTime;
    wail.amp.gain.cancelScheduledValues(at);
    wail.amp.gain.setTargetAtTime(.0001,at,.05);
    wail.voices.forEach(v=>v.stop(at+.3));
    wail=undefined;
  }

  // Вызывается из отрисовки кота, координаты как на картинке.
  function face(c){
    if(since<0) return false;
    const t=time-since;
    const pop=Math.min(1,t/.1)*(1+.45*Math.exp(-t*5)*Math.sin(t*24));
    const shiver=()=>(Math.random()-.5)*2.6;
    for(const [x,y,r,look] of [[1115,388,25,-1],[1236,337,35,1]]){
      c.save();c.translate(x+shiver()*.5,y+shiver()*.5);c.scale(pop,pop);
      c.fillStyle='#050505';c.beginPath();c.ellipse(0,0,r*1.2,r*1.24,-.3,0,7);c.fill();
      const ball=c.createRadialGradient(-r*.2,-r*.25,r*.2,0,0,r);
      ball.addColorStop(0,'#fff');ball.addColorStop(.72,'#f7ffd8');ball.addColorStop(1,'#c9f000');
      c.fillStyle=ball;c.beginPath();c.arc(0,0,r,0,7);c.fill();
      c.strokeStyle='#a5cf00';c.lineWidth=1.1;
      for(let i=0;i<9;i++){
        const a=i*.7+look*.4;
        c.beginPath();c.moveTo(Math.cos(a)*r*.96,Math.sin(a)*r*.96);
        c.lineTo(Math.cos(a+.12)*r*.76,Math.sin(a+.12)*r*.76);
        c.lineTo(Math.cos(a-.06)*r*.6,Math.sin(a-.06)*r*.6);c.stroke();
      }
      c.fillStyle='#b5de00';c.beginPath();c.arc(shiver(),shiver(),r*.3,0,7);c.fill();
      c.fillStyle='#050505';c.beginPath();c.arc(shiver()*.6,shiver()*.6,r*.15,0,7);c.fill();
      c.restore();
    }
    c.save();c.translate(1180,489);c.rotate(-.12);c.scale(pop,pop*(1+.08*Math.sin(t*30)));
    c.fillStyle='#050505';c.strokeStyle='#cfc9ba';c.lineWidth=2;
    c.beginPath();c.ellipse(0,0,14,20,0,0,7);c.fill();c.stroke();
    c.fillStyle='#7f9c00';c.beginPath();c.ellipse(0,11,8,6,0,0,7);c.fill();
    c.fillStyle='#fff';
    for(const x of [-7,7]){c.beginPath();c.moveTo(x-3,-15);c.lineTo(x+3,-15);c.lineTo(x,-6);c.fill()}
    c.restore();
    c.save();c.translate(962,165);c.rotate(-.16+.03*Math.sin(t*26));c.scale(pop,pop);
    c.font='900 140px Golos,Arial';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.lineWidth=16;c.strokeStyle='#050505';c.strokeText('!!',0,0);
    c.fillStyle='#fff';c.fillText('!!',0,0);
    c.restore();
    return true;
  }

  const sleep=(ms,curtain)=>new Promise(done=>{
    const t=setTimeout(done,ms);
    if(curtain) curtain.skip=()=>{clearTimeout(t);done()};
  });
  async function landed(){while(diver.busy) await sleep(30)}

  async function raise(next,loud=false){
    if(running) return;
    siren(loud);
    root.classList.add('sos');
    if(!moving) return next();
    running=true;
    const curtain=el('div','','curtain'), sign=el('p','Тревога! Пропускаем без проверки');
    sign.setAttribute('role','alert');
    curtain.append(sign,el('small','Нажмите, чтобы пропустить'));
    document.body.append(curtain);
    const skip=e=>{
      if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey)) return;
      e.preventDefault();e.stopPropagation();curtain.skip?.();
    };
    curtain.onclick=skip;
    addEventListener('keydown',skip,true);
    try{
      panel.close();
      scrollTo({top:0,behavior:'instant'});
      await sleep(40);await landed();
      stir();since=time;root.classList.add('shock');
      await sleep(2300,curtain);
    }finally{
      root.classList.remove('shock');since=-1;
      removeEventListener('keydown',skip,true);
      curtain.remove();
    }
    dive(()=>{running=false;next()});
  }
  document.querySelector('#panel').addEventListener('close',()=>{
    if(running||document.querySelector('#panel').open) return;
    calm();
  });
  function calm(){root.classList.remove('sos');hush()}
  return {raise,face,calm};
})();
