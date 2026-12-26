import {flowerInput} from './flower-input.js?v=13';

const main=document.querySelector('#main');
const home=document.querySelector('.flower-home');
const flower=home.querySelector('.flower');
const canvas=flower.querySelector('canvas');
const mobile=matchMedia(flower.querySelector('source').media);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const input=flowerInput(flower,reducedMotion);
const hero=document.querySelector('#home');
const projects=document.querySelector('#projects');
const about=document.querySelector('#about');
const skills=document.querySelector('#skills');
const contact=document.querySelector('#contact');
const dialogs=[...document.querySelectorAll('dialog')];
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
let renderer,frame=0,dirty=true,base,clock=0,last=0;
let px=0,py=0,aimX=0,aimY=0;
const magnet=new Float32Array(3);
let still=reducedMotion.matches,lite=false,small=false,slow=0;
let track,slopes,leave,arrival,endSize,endX,endY;
let nativeScroll,interactiveEnd;
const pose=new Float64Array(9);
let position=0,velocity=0;

// Shape-preserving cubic interpolation. Keep velocity continuous through
// intermediate poses, slowing to a stop only at a change of direction.
function tangents(points){
  return points.map((p,i)=>p.map((value,j)=>{
    if(i===0||i===points.length-1)return 0;
    const prev=points[i-1],next=points[i+1];
    const incoming=(value-prev[j])/(p[0]-prev[0]);
    const outgoing=(next[j]-value)/(next[0]-p[0]);
    return incoming*outgoing<=0?0:2*incoming*outgoing/(incoming+outgoing);
  }));
}
function sample(y){
  let i=0;
  while(i<track.length-2&&y>track[i+1][0])i++;
  const a=track[i],b=track[i+1],span=b[0]-a[0];
  const t=clamp((y-a[0])/span),s=ease(t);
  const left=span*t*(1-t)*(1-t),right=span*t*t*(t-1);
  for(let j=1;j<a.length;j++){
    pose[j-1]=a[j]+(b[j]-a[j])*s+slopes[i][j]*left+slopes[i+1][j]*right;
  }
  return pose;
}
function sizeBuffer(){
  const limit=lite?(small?320:520):940;
  const size=Math.round(Math.min(limit,Math.max(400,base*Math.min(1.65,devicePixelRatio))));
  if(canvas.width!==size)canvas.width=canvas.height=size;
}
function placement(x,y,diameter){
  return 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+diameter/base+')';
}
// Let the compositor follow the scroll position even when the main thread
// is busy. Sample the same curve used in browsers without scroll timelines.
function animateHome(h){
  if(!window.ScrollTimeline||!window.Animation||!('rangeEnd' in Animation.prototype))return;
  const frames=[];
  for(let i=0;i<=32;i++){
    const y=leave*i/32;
    const [cx,cy,size,spin]=sample(y);
    frames.push({
      transform:placement(cx,cy,size)+' rotate('+((spin-.13)*.78)+'rad)',
      opacity:ease(clamp((leave-y)/(h*.18)))
    });
  }
  try{
    const timeline=new ScrollTimeline({source:document.scrollingElement});
    const animation=flower.animate(frames,{timeline,rangeEnd:leave+'px'});
    if(animation.timeline===timeline)return animation;
    animation.cancel();
  }catch{ /* Use the frame-driven path on partial implementations. */ }
}
function measure(){
  dirty=false;
  nativeScroll?.cancel();
  nativeScroll=null;
  const box=home.getBoundingClientRect();
  const w=document.documentElement.clientWidth,h=innerHeight;
  const startX=box.left+box.width/2,startY=box.top+box.height/2+scrollY;
  const p=projects.offsetTop,a=about.offsetTop,k=skills.offsetTop,c=contact.offsetTop;
  const narrow=w<=780,stacked=startX<w*.6;
  const pad=contact.querySelector('.wrap').offsetTop;
  const spaceAboveText=c+pad-document.documentElement.scrollHeight+h-(narrow?68:92);
  endSize=Math.min(w*.77,pad*1.02,Math.max(206,spaceAboveText-18));
  endX=w*.5;
  endY=c+pad-endSize*.51-12;
  const middle=Math.min(w*.39,h*.62,640);
  const maxHeight=stacked?(mobile.matches ? .96 : 1.12):1;
  base=Math.min(box.width,box.height*maxHeight);
  flower.style.width=flower.style.height=base+'px';
  if(!mobile.matches&&renderer)sizeBuffer();

  // Scroll offset, x, y, diameter, spin, pitch, bank, opacity, stem, curl.
  const initial=[0,startX,startY,base,.13,.54,.23,1,1,0];
  interactiveEnd=p*.48;
  // On phones, finish the turn before the project heading scrolls under it.
  // Anchor the path to the hero so the browser toolbar cannot shift it.
  if(mobile.matches){
    leave=p*.67;
    arrival=Math.max(leave,c-h*.60);
    track=[
      initial,
      [.37*p,stacked ? .54*w : startX-.015*w,.46*p,base*.72,.86,0,0,1,0,0],
      [leave,stacked ? .70*w : startX,.22*p,base*.24,1.9,0,0,1,0,0]
    ];
    slopes=tangents(track);
    nativeScroll=animateHome(h);
    return;
  }
  // On desktop the flower recedes during About. Skills has its own globe.
  const gap=a-Math.min(.46*h,.32*(a-p));
  const edge=a-.13*Math.min(h,a-p);
  leave=k-Math.min(.36*h,.49*(k-a));
  arrival=Math.max(leave,c-h*.60);
  track=[
    initial,
    [.37*p,stacked ? .54*w : startX-.015*w,.46*h,base*.72,.86,1.02,.02,1,.50,-.07],
    [.64*p,w*(narrow ? .69 : .65),h*(narrow ? .27 : .34),middle*.69,1.57,1.42,-.36,.94,0,-.1],
    [p-(narrow ? .20 : .10)*h,w*(narrow ? .99 : .68),.24*h,middle*.49,2.08,1.57,-.20,narrow ? .26 : .82,0,.03],
    [p+.19*(a-p),.96*w,.49*h,middle*1.03,2.98,1.03,.36,.49,0,.11],
    [p+.45*(a-p),.98*w,.47*h,middle*1.18,3.75,.74,.62,.24,0,.04],
    [gap,.52*w,a-gap,middle*.60,4.44,1.44,-.12,.52,0,-.06],
    [edge,.08*w,.45*h,middle*1.06,5.18,1.85,-.46,.14,0,.04],
    [leave,.035*w,.38*h,middle*.57,6.06,1.27,-.14,0,0,.02]
  ];
  slopes=tangents(track);
}

// Exact critically damped response to wheel and touch input. Only the artwork
// trails the input. The browser owns the scrollbar, anchors and touch inertia.
function follow(target,dt){
  const rate=20,offset=position-target;
  const change=(velocity+rate*offset)*dt,decay=Math.exp(-rate*dt);
  position=target+(offset+change)*decay;
  velocity=(velocity-rate*change)*decay;
  if(Math.abs(position-target)<.05&&Math.abs(velocity)<1){
    position=target;
    velocity=0;
  }
}
function queue(){
  if(!frame&&!document.hidden&&!still)frame=requestAnimationFrame(update);
}
function update(now){
  frame=0;
  if(still||document.hidden||dialogs.some(dialog=>dialog.open)){
    last=0;
    return;
  }
  const dt=last?Math.min(.064,(now-last)*.001):0;
  last=now;
  if(dirty)measure();
  const scroll=Math.max(0,scrollY);
  const draw=mobile.matches?null:renderer;
  if(syncRegion(scroll)||(nativeScroll&&scroll<leave)){
    // The browser animates the mobile hero. No frame loop behind the globe.
    last=0;
    return;
  }
  const ending=scroll>arrival;
  if(!dt||ending!==(position>arrival)){
    position=scroll;
    velocity=0;
  }else follow(scroll,dt);

  // Keep frame delivery in step with the display. On slower GPUs lower
  // rendering cost instead of skipping frames during a gesture.
  if(draw&&!lite){
    slow=dt>.025?slow+1:Math.max(0,slow-.5);
    if(slow>=8){
      lite=true;
      main.classList.add('flower-lite');
      sizeBuffer();
    }
  }
  // Ease the rotation, but keep the center anchored above the contact text.
  const progress=ease(clamp((position-arrival)/(innerHeight*.62)));
  const [x,y,diameter,spin,pitch,bank,opacity,stem,curl]=ending?
    [endX,endY-scroll,endSize,6.4+progress*.91,1.08+progress*.38,-.32+progress*.23,
      ease(clamp((scroll-arrival)/Math.min(innerHeight*.36,endSize))),0,-.06]:sample(position);
  const alpha=ending?opacity*ease(clamp(y/(endSize*.66))):
    opacity*ease(clamp((leave-scroll)/(innerHeight*.18)));
  let rotation='';
  if(draw){
    if(!input.held)clock+=dt;
    const chase=input.held?0:1-Math.exp(-dt*6.5);
    px+=(aimX-px)*chase;
    py+=(aimY-py)*chase;
    // Let the model float independently of its hit target and focus ring.
    canvas.style.translate='0 '+(.7*Math.sin(clock*1.05))+'%';
    const turn=spin+.088*clock+.29*px-input.angle;
    const roll=bank+.05*px+.038*Math.sin(.78*clock);
    const tilt=pitch+.13*py+.047*Math.sin(.73*clock);
    // Two stable sizes avoid continuously reallocating the drawing buffer.
    if(lite&&(small?diameter>445:diameter<375)){
      small=!small;
      sizeBuffer();
    }
    const followPointer=1-Math.exp(-dt*12);
    magnet[0]+=(input.field.x-magnet[0])*followPointer;
    magnet[1]+=(input.field.y-magnet[1])*followPointer;
    magnet[2]+=(input.field.power-magnet[2])*followPointer;
    draw(clock*.8,turn,tilt,roll,curl,stem,lite,magnet);
    if(!flower.classList.contains('rendered'))flower.classList.add('rendered');
  }else{
    const angle=mobile.matches?(spin-.13)*.78:spin*.34+bank-.27;
    rotation=' rotate('+angle+'rad)';
  }
  flower.style.transform=placement(x,y,diameter)+rotation;
  flower.style.opacity=alpha;
  if(draw||position!==scroll)queue();
}
function syncRegion(scroll){
  input.enable(scroll<interactiveEnd);
  const hidden=scroll>=leave&&scroll<=arrival;
  flower.classList.toggle('resting',hidden);
  return hidden;
}
function resize(){dirty=true;queue()}
async function loadModel(){
  // Phones use the high-resolution petal layers and never compile shaders.
  renderer=null;
  try{
    const {createFlower}=await import('./flower.js?v=13');
    if(mobile.matches||still){renderer=undefined;return}
    renderer=createFlower(canvas);
    resize();
  }catch{ /* Keep the responsive image if WebGL or the module is unavailable. */ }
}
function setup(){
  last=0;
  if(still){
    cancelAnimationFrame(frame);frame=0;
    nativeScroll?.cancel();
    nativeScroll=null;
    input.enable(true);
    main.classList.remove('flower-moving','flower-lite');
    flower.classList.remove('rendered','resting');
    flower.removeAttribute('style');
    home.append(flower);
    return;
  }
  if(mobile.matches)flower.classList.remove('rendered');
  else if(renderer===undefined)loadModel();
  main.classList.add('flower-moving');
  main.classList.toggle('flower-lite',mobile.matches||lite);
  hero.after(flower);
  resize();
}
window.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||still)return;
  aimX=2*event.clientX/innerWidth-1;
  aimY=2*event.clientY/innerHeight-1;
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{aimX=aimY=0});
window.addEventListener('scroll',()=>{
  // During native scrolling only crossing a section boundary needs JS.
  if(nativeScroll&&!dirty&&scrollY<=arrival){
    syncRegion(scrollY);
    last=0;
    return;
  }
  queue();
},{passive:true});
window.addEventListener('resize',()=>{
  // Mobile address bars resize the viewport during a swipe. ResizeObserver
  // handles real changes to the hero without rebuilding its timeline mid-swipe.
  if(!nativeScroll||!window.ResizeObserver||scrollY>=leave)resize();
});
window.addEventListener('pageshow',resize);
document.addEventListener('visibilitychange',()=>{last=0;queue()});
document.addEventListener('close',resize,true);
if(window.ResizeObserver){
  const observer=new ResizeObserver(resize);
  for(const node of [hero,home,projects,about,skills,contact])observer.observe(node);
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();renderer=null;
  flower.classList.remove('rendered');
  queue();
});
canvas.addEventListener('webglcontextrestored',()=>{renderer=undefined;setup()});
mobile.addEventListener('change',setup);
reducedMotion.addEventListener('change',event=>{still=event.matches;setup()});
setup();
