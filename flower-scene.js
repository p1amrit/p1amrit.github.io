import {createFlower} from './flower.js?v=8';

const main=document.querySelector('#main');
const home=document.querySelector('.flower-home');
const flower=home.querySelector('.flower');
const canvas=flower.querySelector('canvas');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const hero=document.querySelector('#home');
const projects=document.querySelector('#projects');
const about=document.querySelector('#about');
const skills=document.querySelector('#skills');
const orbital=skills.querySelector('.orbital');
const contact=document.querySelector('#contact');
const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
let draw,frame=0,dirty=true,track=[],base,clock=0,last=0,lastDraw=0;
let px=0,py=0,aimX=0,aimY=0,scroll,slow=0;
let captionY,captionHeight,captionX,captionWidth;
let lite=false,still=reducedMotion.matches;

// Measure in page coordinates, independent of the sections' reveal transforms.
function center(element){
  let x=element.offsetWidth/2,y=element.offsetHeight/2;
  for(let p=element;p;p=p.offsetParent){x+=p.offsetLeft;y+=p.offsetTop}
  return [x,y];
}
function measure(){
  dirty=false;
  const box=home.getBoundingClientRect();
  const w=document.documentElement.clientWidth,h=innerHeight;
  const startX=box.left+box.width/2,startY=box.top+box.height/2+scrollY;
  const p=projects.offsetTop,a=about.offsetTop,k=skills.offsetTop,c=contact.offsetTop;
  const [orbitX,orbitY]=center(orbital);
  const orbitSize=Math.min(orbital.offsetWidth,orbital.offsetHeight)*.64;
  const narrow=w<=780,stacked=startX<w*.6;
  const caption=skills.querySelector('.orbit-caption');
  [captionX,captionY]=center(caption);
  captionHeight=caption.offsetHeight;
  captionWidth=caption.offsetWidth;
  const pad=contact.querySelector('.wrap').offsetTop;
  const spaceAboveText=c+pad-document.documentElement.scrollHeight+h-(narrow?68:92);
  const endSize=Math.min(w*.77,pad*1.02,Math.max(206,spaceAboveText-18));
  const endY=c+pad-endSize*.51-12;
  const middle=Math.min(w*.39,h*.62,640);
  base=Math.min(box.width,box.height*(stacked?1.12:1));
  flower.style.width=flower.style.height=base+'px';
  // A fixed drawing buffer avoids reallocating GPU resources while scrolling.
  const side=Math.round(Math.min(lite?540:940,Math.max(420,base*Math.min(1.65,devicePixelRatio))));
  if(canvas.width!==side)canvas.width=canvas.height=side;

  // Each stop sets page scroll, screen x/y, diameter, spin, pitch, bank,
  // visibility, stem length, and petal curl. Follow the scroll exactly when
  // docked inside the skills orbit and above the contact details.
  const overSkills=Math.max(k-.20*h,orbitY-.72*h);
  const outSkills=orbitY-.28*h;
  const endStart=Math.max(outSkills+120,endY-h*.52);
  const beforeSkills=Math.max(k-.32*h,overSkills-.29*h);
  const betweenProjects=a-Math.min(.46*h,.33*(a-p));
  const aboveSkills=Math.min(k-.46*h,beforeSkills-85);
  const middleAbout=Math.min(k-.64*h,aboveSkills-80);
  track=[
    [0,startX,startY,base,.13,.54,.23,1,1,0],
    [.37*p,stacked?.54*w:startX-.015*w,.46*h,base*.72,1.49,1.09,-.06,1,.46,-.07],
    [.64*p,w*(narrow?.69:.65),h*(narrow?.27:.34),middle*.69,2.8,1.49,-.48,.94,0,-.1],
    [p-(narrow?.20:.10)*h,w*(narrow?.99:.68),.24*h,middle*.49,3.85,1.68,-.24,narrow?.26:.82,0,.03],
    [p+.19*(a-p),.96*w,.49*h,middle*1.03,5.55,.93,.6,.49,0,.11],
    [p+.53*(a-p),.99*w,.45*h,middle*1.24,7.08,.66,.91,.26,0,.04],
    [betweenProjects,.52*w,a-betweenProjects,middle*.60,8.34,1.44,-.28,.58,0,-.06],
    [a-.16*h,w*.07,.45*h,middle*1.12,9.62,1.97,-.73,.14,0,.04],
    [middleAbout,w*.09,.53*h,middle*.91,10.8,1.33,-.38,.14,0,.04],
    [aboveSkills,w*(narrow?.84:.56),k-aboveSkills,middle*.57,11.73,1.02,.33,.54,0,.07],
    [beforeSkills,w*(narrow?.94:.68),.62*h,orbitSize*.8,12.72,1.26,.22,.17,0,.03],
    [overSkills,orbitX,orbitY-overSkills,orbitSize,13.54,1.47,.24,1,0,-.05,true],
    [outSkills,orbitX,orbitY-outSkills,orbitSize,15.23,1.61,-.09,1,0,-.05],
    [endStart,w*.5,endY-endStart,endSize,17.09,1.12,-.38,1,0,-.07,true],
    [endStart+h*2,w*.5,endY-endStart-h*2,endSize,20.62,1.79,.14,1,0,.03]
  ];
  // Keep stops in order on very tall screens and after text zoom.
  for(let i=1;i<track.length;i++)track[i][0]=Math.max(track[i-1][0]+1,track[i][0]);
}
function pose(y){
  let i=0;
  while(i<track.length-2&&y>track[i+1][0])i++;
  const a=track[i],b=track[i+1],t=clamp((y-a[0])/(b[0]-a[0]));
  const smooth=ease(t);
  // A pinned segment moves one pixel up for each pixel scrolled.
  return a.slice(1,10).map((value,j)=>mix(value,b[j+1],(j===1&&a[10])||j===3?t:smooth));
}

function queue(){
  if(!frame&&!document.hidden&&!still&&!document.querySelector('dialog[open]')){
    frame=requestAnimationFrame(update);
  }
}
function update(now){
  frame=0;
  if(still||document.hidden||document.querySelector('dialog[open]'))return;
  const delta=last?Math.min(now-last,90):16;
  last=now;
  const resized=dirty;
  const moved=resized||scroll!==scrollY;
  if(dirty)measure();
  scroll=scrollY;
  if(!lite){
    slow=delta>48?slow+1:Math.max(0,slow-1);
    if(slow>=10){
      lite=true;
      if(canvas.width>540){canvas.width=canvas.height=540;lastDraw=-Infinity}
    }
  }
  clock+=delta*.001;
  const chase=1-Math.exp(-delta/180);
  px+=(aimX-px)*chase;py+=(aimY-py)*chase;
  const [x,y,diameter,spin,pitch,bank,alpha,stem,curl]=pose(Math.max(0,scroll));
  const scale=diameter/base;
  const bob=diameter*.009*Math.sin(clock*1.3);
  const turn=spin+.128*clock+.38*px;
  const roll=bank+.06*px+.045*Math.sin(.93*clock);
  const tilt=pitch+.16*py+.054*Math.sin(.86*clock);
  const fallback=draw?'':' rotate('+(spin*.34+bank-.27)+'rad)';
  flower.style.transform='translate3d('+x+'px,'+(y+bob)+'px,0) translate(-50%,-50%) scale('+scale+')'+fallback;
  // Dim the flower briefly if it passes behind a technology description.
  const dx=Math.max(0,Math.abs(captionX-x)-captionWidth/2);
  const dy=Math.max(0,Math.abs(captionY-y-scroll)-captionHeight/2);
  const clear=ease(clamp(Math.hypot(dx,dy)/(.35*diameter)));
  flower.style.opacity=alpha*mix(.12,1,clear);
  // Keep CSS positioning in sync with native scrolling even on a slow GPU.
  const interval=lite?(moved?42:75):(moved?0:30);
  if(draw&&(resized||now-lastDraw>=interval||!flower.classList.contains('rendered'))){
    draw(clock,turn,tilt,roll,curl,stem,lite);
    if(!flower.classList.contains('rendered'))flower.classList.add('rendered');
    lastDraw=now;
  }
  if(draw)queue();
}
function resize(){dirty=true;queue()}
function setup(){
  last=0;
  if(still){
    cancelAnimationFrame(frame);frame=0;
    main.classList.remove('flower-moving');
    flower.classList.remove('rendered');
    flower.removeAttribute('style');
    home.append(flower);
    return;
  }
  if(draw===undefined){
    try{draw=createFlower(canvas)}catch{draw=null}
  }
  main.classList.add('flower-moving');
  main.prepend(flower);
  resize();
}
window.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||still)return;
  aimX=2*event.clientX/innerWidth-1;
  aimY=2*event.clientY/innerHeight-1;
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{aimX=aimY=0});
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
document.addEventListener('visibilitychange',()=>{last=0;queue()});
document.addEventListener('close',resize,true);
if(window.ResizeObserver){
  const observer=new ResizeObserver(resize);
  for(const node of [hero,projects,about,skills,orbital,contact])observer.observe(node);
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();draw=null;
  flower.classList.remove('rendered');
  queue();
});
canvas.addEventListener('webglcontextrestored',()=>{draw=undefined;setup()});
reducedMotion.addEventListener('change',event=>{still=event.matches;setup()});
setup();
