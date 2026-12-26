// Track the user's turn independently of the scroll path and the idle motion.
// The same gesture controls the WebGL model and the two mobile petal layers.
export function flowerInput(flower, reduced, motion){
  const button=flower.querySelector('.spin-flower');
  const petals=flower.querySelector('picture');
  let drag=null,angle=0,speed=0,frame=0,last=0,moved=false;
  const limit=x=>Math.max(-8,Math.min(8,x));
  // The canvas uses normalized view coordinates. The phone layers use the
  // same attraction in CSS pixels, only while the visitor moves a pointer.
  const field={x:0,y:0,power:0};
  const sparks=new Set();
  let lastSpark=0;
  function attract(x,y,size){
    if(reduced.matches)return;
    field.x=1.68*x/size;
    field.y=-1.68*y/size;
    field.power=Math.max(0,1-.62*Math.hypot(field.x,field.y));
    if(!flower.classList.contains('rendered'))petals.style.translate=(x*.105*field.power)+'px '+(y*.105*field.power)+'px';
  }
  function relax(){
    field.power=0;
    petals.style.removeProperty('translate');
  }
  function scatter(count,sign){
    if(reduced.matches||!flower.animate||document.hidden)return;
    const small=matchMedia('(pointer:coarse)').matches;
    const limit=motion.level===2?4:motion.level===1?7:small?9:15;
    if(motion.level===2)count=Math.ceil(count*.5);
    for(let i=0;i<count&&sparks.size<limit;i++){
      const node=document.createElement('i');
      node.className='pollen';
      node.setAttribute('aria-hidden','true');
      const a=angle+i*2.4+Math.random()*.8;
      const radius=25+Math.random()*11;
      node.style.left=50+radius*Math.cos(a)+'%';
      node.style.top=50+radius*Math.sin(a)+'%';
      node.style.color=Math.random()<.23?'#ffda92':'#aceaff';
      const drift=sign*(.85+Math.random()*.6);
      const x=Math.cos(a)-Math.sin(a)*drift,y=Math.sin(a)+Math.cos(a)*drift;
      const distance=(small?22:36)*(1+Math.random());
      flower.append(node);
      const flight=node.animate([
        {opacity:0,transform:'scale(.25)'},
        {opacity:1,offset:.16,transform:'translate('+x*distance*.28+'px,'+y*distance*.28+'px) scale(1)'},
        {opacity:0,transform:'translate('+x*distance+'px,'+(y*distance+12)+'px) scale(.14)'}
      ],{duration:520+Math.random()*420,easing:'ease-out'});
      sparks.add(flight);
      flight.onfinish=flight.oncancel=()=>{sparks.delete(flight);node.remove()};
    }
  }
  function turn(delta){
    angle+=delta;
    petals.style.rotate=angle+'rad';
  }
  function stop(){
    if(drag&&button.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id);
    drag=null;
    relax();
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
    else{spin(speed+direction*4.4);scatter(6,direction)}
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
    if(!drag){
      if(e.pointerType==='mouse'&&!reduced.matches){
        const rect=button.getBoundingClientRect();
        attract(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,rect.width);
      }
      return;
    }
    if(drag.id!==e.pointerId)return;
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
    attract(x+dx,y+dy,drag.size);
    turn(delta);
    if(Math.abs(speed)>.65&&e.timeStamp-lastSpark>75){
      scatter(2,Math.sign(speed));
      lastSpark=e.timeStamp;
    }
    drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp;
  });
  button.addEventListener('pointerleave',()=>{if(!drag)relax()});
  button.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    // Ease out the flick if a slow display delivers the last move late.
    const release=Math.exp(-Math.max(0,e.timeStamp-drag.t-45)/70);
    const flick=moved&&!reduced.matches?speed*release:0;
    stop();
    if(Math.abs(flick)>.08){spin(flick);scatter(4,Math.sign(flick))}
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
    field,
    get angle(){return angle},
    get held(){return moved&&!!drag},
    enable(on){
      if(button.hidden===!on)return;
      if(!on){stop();for(const flight of sparks)flight.cancel()}
      button.hidden=!on;
      flower.classList.toggle('interactive',on);
    }
  };
}
