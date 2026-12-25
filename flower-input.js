// Track the user's turn independently of the scroll path and the idle motion.
// The same gesture controls the WebGL model and the two mobile petal layers.
export function flowerInput(flower, reduced){
  const button=flower.querySelector('.spin-flower');
  const petals=flower.querySelector('picture');
  let drag=null,angle=0,speed=0,frame=0,last=0,moved=false;
  const limit=x=>Math.max(-8,Math.min(8,x));
  function turn(delta){
    angle+=delta;
    petals.style.rotate=angle+'rad';
  }
  function stop(){
    if(drag&&button.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id);
    drag=null;
    speed=0;
    cancelAnimationFrame(frame);
    frame=0;
    flower.classList.remove('turning');
  }
  function coast(now){
    frame=0;
    if(document.hidden||reduced.matches||document.querySelector('dialog[open]'))return stop();
    // Integrate friction in seconds so a flick travels the same distance at
    // different refresh rates. Never hold a frame loop open while idle.
    const dt=Math.max(0,Math.min(.064,(now-last)*.001));
    last=now;
    const decay=Math.exp(-4.2*dt);
    turn(speed*(1-decay)/4.2);
    speed*=decay;
    if(Math.abs(speed)>.015)frame=requestAnimationFrame(coast);
  }
  function spin(velocity){
    speed=limit(velocity);
    last=performance.now();
    if(!frame)frame=requestAnimationFrame(coast);
  }
  function nudge(direction){
    if(reduced.matches)turn(direction*Math.PI/6);
    else spin(speed+direction*4.4);
  }
  button.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    stop();
    const box=button.getBoundingClientRect();
    moved=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,
      cx:box.left+box.width/2,cy:box.top+box.height/2,size:box.width};
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    const x=drag.x-drag.cx,y=drag.y-drag.cy;
    const movement=Math.hypot(dx,dy);
    if(!moved){
      if(movement<5)return;
      if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))return stop();
      moved=true;
      flower.classList.add('turning');
      // A sweep along the rim follows the finger's arc. A swipe across
      // the center uses horizontal distance, including through the origin.
      const radius=Math.hypot(x,y);
      drag.arc=radius>.2*drag.size&&Math.abs(x*dy-y*dx)>.7*radius*movement;
    }
    let delta=dx*4.8/drag.size;
    if(drag.arc){
      const r=drag.size*.1;
      delta=Math.hypot(x,y)<r||Math.hypot(x+dx,y+dy)<r ? 0
        : Math.atan2(x*dy-y*dx,x*(x+dx)+y*(y+dy));
    }
    const ms=Math.max(1,e.timeStamp-drag.t);
    speed+=(limit(delta*1000/ms)-speed)*(1-Math.exp(-ms/35));
    turn(delta);
    drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp;
  });
  button.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const flick=moved&&e.timeStamp-drag.t<85&&!reduced.matches?speed:0;
    stop();
    if(Math.abs(flick)>.08)spin(flick);
  });
  for(const type of ['pointercancel','lostpointercapture']){
    button.addEventListener(type,e=>{if(drag?.id===e.pointerId)stop()});
  }
  button.addEventListener('click',e=>{
    if(!moved||e.detail===0)nudge(1);
  });
  button.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    e.preventDefault();
    nudge(e.key==='ArrowRight'?1:-1);
  });
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',stop);
  reduced.addEventListener('change',stop);
  return {
    get angle(){return angle},
    get held(){return moved&&!!drag},
    enable(on){
      if(button.hidden===!on)return;
      if(!on)stop();
      button.hidden=!on;
      flower.classList.toggle('interactive',on);
    }
  };
}
