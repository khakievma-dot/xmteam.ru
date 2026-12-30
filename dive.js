'use strict';
// Камера влетает в зрачок кота и вылетает обратно, когда окно закрывают.
const diver=(()=>{
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
  canvas.id='dive';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const eye=[1236,335], wide=15;
  let busy=false, inside=false, flights=0, raf, stop;
  const mix=(a,b,k)=>a+(b-a)*k;
  const clamp=k=>Math.max(0,Math.min(1,k));
  const smooth=k=>{k=clamp(k);return k*k*(3-2*k)};

  function paintEye(size,open){
    const seen=smooth((size-2.2)/4);
    if(!seen) return;
    c.save();c.globalAlpha=seen;
    // Веки повторяют форму глаза на картинке, а дальше раскрываются перед камерой.
    const lid=smooth((open-.35)/.4)*45;
    c.beginPath();
    c.moveTo(1211-lid,352+lid*.6);
    c.quadraticCurveTo(1230-lid,325-lid,1260+lid,314-lid*.6);
    c.quadraticCurveTo(1258+lid,373+lid,1211-lid,352+lid*.6);
    c.clip();
    const iris=c.createRadialGradient(...eye,2,...eye,46);
    iris.addColorStop(0,'#e6ff4a');iris.addColorStop(.35,'#d3fa00');iris.addColorStop(.7,'#86ab00');iris.addColorStop(1,'#1c2500');
    c.fillStyle=iris;c.fillRect(1130,230,220,220);
    c.translate(...eye);
    for(let i=0;i<220;i++){
      const a=i*Math.PI/110+Math.sin(i*7.3)*.02, near=4+(i*37%11)*.8, far=20+(i*53%23), turn=Math.sin(i*2.1)*.09;
      c.strokeStyle=i%3?'rgba(52,76,0,.42)':'rgba(248,255,170,.36)';
      c.lineWidth=.1+(i*29%7)*.055;
      c.beginPath();c.moveTo(Math.cos(a)*near,Math.sin(a)*near);
      c.quadraticCurveTo(Math.cos(a+turn)*(near+far)/2,Math.sin(a+turn)*(near+far)/2,Math.cos(a)*far,Math.sin(a)*far);c.stroke();
    }
    // Зрачок раскрывается из щели в круг.
    const grow=smooth((open-.3)/.6);
    c.rotate(-.42*(1-grow));
    c.fillStyle='#020302';
    c.beginPath();c.ellipse(0,0,mix(2.6,wide,grow),mix(12.5,wide,grow),0,0,Math.PI*2);c.fill();
    c.restore();
  }
  function frame(k){
    const w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio||1,1.5);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    const area=sky.getBoundingClientRect();
    // В конце радужка остаётся светлой каймой в углах экрана.
    const near=Math.max(w,h)*.52/wide, zoom=scale*(near/scale)**k;
    const x=mix(area.left+left+eye[0]*scale,w/2,smooth(k*1.25));
    const y=mix(area.top+topEdge+eye[1]*scale,h/2,smooth(k*1.25));
    c.setTransform(ratio,0,0,ratio,0,0);
    c.clearRect(0,0,w,h);
    c.save();
    const spread=smooth(k*2.6);
    const l=mix(area.left,0,spread),t=mix(area.top,0,spread);
    c.beginPath();c.rect(l,t,mix(area.right,w,spread)-l,mix(area.bottom,h,spread)-t);c.clip();
    c.fillStyle='#060606';c.fillRect(0,0,w,h);
    c.translate(x,y);c.scale(zoom,zoom);c.translate(-eye[0],-eye[1]);
    c.drawImage(picture(),0,0,1774,887);
    paintEye(zoom,k);
    c.restore();
    canvas.style.opacity=smooth(k*8);
  }
  function picture(){
    const bare=document.querySelector('.bare');
    return document.documentElement.classList.contains('pwned')&&bare?.naturalWidth?bare:document.querySelector('.city img');
  }
  function whoosh(from,to,length){
    if(!soundEnabled||!output||audio.state==='closed') return;
    const at=audio.currentTime,osc=audio.createOscillator(),amp=audio.createGain();
    osc.type='triangle';
    osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+length);
    amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(.05,at+length*.7);
    amp.gain.exponentialRampToValueAtTime(.0001,at+length+.12);
    osc.connect(amp);amp.connect(output);osc.start(at);osc.stop(at+length+.15);
  }
  function fly(from,to,length,done){
    busy=true;canvas.hidden=false;
    const start=performance.now();
    let guard;
    stop=()=>{
      cancelAnimationFrame(raf);clearTimeout(guard);
      busy=false;stop=undefined;done();
    };
    // Если вкладка спит и кадров нет, раздел всё равно откроется.
    guard=setTimeout(()=>stop?.(),length+400);
    const tick=now=>{
      const k=clamp((now-start)/length);
      frame(mix(from,to,to>from?k*k*(2.2-1.2*k):1-(1-k)**3));
      if(k<1) raf=requestAnimationFrame(tick);
      else stop();
    };
    raf=requestAnimationFrame(tick);
  }
  function leave(){
    inside=false;canvas.hidden=true;
  }
  function dive(open){
    if(busy) return;
    if(!moving||!c||!picture().naturalWidth) return open();
    const length=flights++?520:950;
    whoosh(70,330,length/1000);
    fly(0,1,length,()=>{frame(1);inside=true;open()});
  }
  // Нажатие во время полёта пропускает его.
  addEventListener('pointerdown',()=>stop?.(),true);
  addEventListener('keydown',e=>{if(!e.repeat&&stop&&e.key!=='Tab'){e.preventDefault();stop()}},true);
  addEventListener('resize',()=>{if(inside&&!busy)frame(1)});
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{
    // Одно окно могло смениться другим: тогда остаёмся внутри.
    if(!inside||document.querySelector('dialog[open]')) return;
    inside=false;
    if(!moving) return leave();
    whoosh(260,80,.4);
    fly(1,0,480,leave);
  }));
  return {dive,leave,get busy(){return busy}};
})();
const dive=diver.dive;
