import {motion} from './adaptive.mjs?v=14';
const $ = (sel, node=document) => node.querySelector(sel);
const $$ = (sel, node=document) => Array.from(node.querySelectorAll(sel));
const root = document.documentElement;
const topbar = $('.topbar');
const menu = $('.menu');
const navItems = $$('nav a');
const sections = navItems.map(a=>$(a.hash));
const sceneStates=[];
const hero = $('.hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(pointer:fine) and (min-width:821px)');
const progress = $('.reading');
const scrollTimeline = CSS.supports('animation-timeline: scroll(root)');
const dialog = $('#project-info');
const splash = $('#splash');
const askPanel = $('#ask-panel');
function finishIntro() {
  root.classList.remove('intro-running');
  splash.remove();
}
if(root.classList.contains('intro-running')){
  splash.addEventListener('click',finishIntro,{once:true});
  splash.addEventListener('animationend',e=>{
    if(e.target===splash) finishIntro();
  });
  window.addEventListener('keydown',finishIntro,{once:true});
  window.addEventListener('scroll',finishIntro,{once:true,passive:true});
  setTimeout(finishIntro,2200);
} else finishIntro();

// The lily follows the active link in either the horizontal or vertical menu.
function selectNav(index) {
  const link=navItems[index];
  const nav=link.parentElement;
  if(link.offsetWidth){
    nav.style.setProperty('--nav-x',link.offsetLeft+'px');
    nav.style.setProperty('--nav-y',(link.offsetTop+link.offsetHeight/2)+'px');
    nav.style.setProperty('--turn',(index*90)+'deg');
  }
  const talk=topbar.querySelector('.talk');
  if(link.hash==='#contact')talk.setAttribute('aria-current','location');
  else talk.removeAttribute('aria-current');
}

function setMenu(open) {
  topbar.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.querySelector('.menu-label').textContent=open?'Close':'Menu';
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',e=>{
  const open=!topbar.classList.contains('open');
  setMenu(open);
  if(open && e.detail===0)navItems[0].focus({preventScroll:true});
});
document.addEventListener('click',e=>{
  if(topbar.classList.contains('open') && !e.target.closest('.menu')) setMenu(false);
});
document.addEventListener('focusin',e=>{
  if(!topbar.contains(e.target) && topbar.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && topbar.classList.contains('open')){
    setMenu(false);
    menu.focus({preventScroll:true});
  }
});
root.classList.add('js');

// One paint callback combines scroll and pointer changes. It stops when idle.
let nextBoundary=0,previousBoundary=0;
let lastNav=-1, paused=false, previousWidth=innerWidth, pending=0, readLayout=true;
let bounds=[],height=0,docHeight=0,active=-1,tx=0,ty=0,x=0,y=0,last=0;
function schedule(){
  if(!pending && !document.hidden) pending=requestAnimationFrame(paint);
}
function measure(){
  readLayout=true;
  schedule();
}
function paint(now){
  pending=0;
  const scroll=Math.max(0,window.scrollY||0);
  const resized=readLayout;
  if(readLayout){
    height=hero.offsetHeight;
    docHeight=root.scrollHeight;
    bounds=sections.map(section=>section.offsetTop);
    readLayout=false;
  }
  const limit=Math.max(1,docHeight-innerHeight);
  let current=0;
  for (let i=1;i<bounds.length;i++) if(bounds[i]<=scroll+innerHeight*.32) current=i;
  if(scroll>=limit-2) current=sections.length-1;
  if(current!==active){
    navItems.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    active=current;
  }
  if(resized || current!==lastNav){
    selectNav(current);
    lastNav=current;
  }
  topbar.classList.toggle('scrolled',scroll>26);
  root.classList.toggle('away',scroll>=height);
  if(scrollTimeline&&!fine.matches&&!paused){
    const offset=innerHeight*.32;
    const start=current>0?Math.min(limit-2,bounds[current]-offset):0;
    const end=current+1===bounds.length?Infinity:Math.min(limit-2,bounds[current+1]-offset);
    previousBoundary=Math.max(start,scroll>26?26:0,scroll>=height?height:0);
    nextBoundary=Math.min(end,scroll<=26?26:Infinity,scroll<height?height:Infinity);
  }
  if(!scrollTimeline||paused)progress.style.transform='scaleX('+Math.min(1,scroll/limit).toFixed(5)+')';
  // Touch layouts use the one-time entrance animations. Avoid changing
  // inherited styles and scaling entire sections during native scrolling.
  if(paused || !fine.matches || dialog.open || askPanel.open) return;
  // On a busy device leave the content at its natural size. Updating inherited
  // transforms on whole sections can otherwise compete with the scroll itself.
  if(motion.level===2){
    if(sceneStates.length){
      for(const section of sections){
        section.style.removeProperty('--depth');
        section.style.removeProperty('--direction');
      }
      sceneStates.length=0;
      $('.horizon').style.removeProperty('transform');
      $('#stars').style.removeProperty('transform');
    }
    return;
  }
  for (let i=0;i<sections.length;i++){
    const start=bounds[i]-scroll;
    const end=(bounds[i+1]??docHeight)-scroll;
    const entering=Math.max(0,Math.min(1,(start-innerHeight*.58)/(innerHeight*.42)));
    const leaving=Math.max(0,Math.min(1,(innerHeight*.40-end)/(innerHeight*.40)));
    const value=(entering-leaving).toFixed(3);
    if(sceneStates[i]!==value){
      sceneStates[i]=value;
      sections[i].style.setProperty('--depth',Math.abs(value));
      sections[i].style.setProperty('--direction',value);
    }
  }
  if(scroll>=height)return;
  const step=1-Math.exp(-Math.min(56,now-last||16)/108);
  last=now;
  x+=(tx-x)*step;
  y+=(ty-y)*step;
  const t=Math.min(1,scroll/height);
  $('.horizon').style.transform='translate3d('+(-x*.19).toFixed(1)+'px,'+(t*height*.087-y*.2).toFixed(1)+'px,0) scale('+(1.015+t*.085).toFixed(3)+')';
  $('#stars').style.transform='translate3d('+(-x*.36).toFixed(1)+'px,'+(-y*.36).toFixed(1)+'px,0)';
  if(Math.abs(tx-x)+Math.abs(ty-y)>.06) schedule();
}
hero.addEventListener('pointermove',e=>{
  if(!fine.matches || paused || motion.level===2 || e.pointerType==='touch')return;
  tx=(e.clientX/innerWidth-.5)*35;
  ty=(e.clientY/innerHeight-.5)*26;
  schedule();
},{passive:true});
hero.addEventListener('pointerleave',()=>{tx=ty=0;schedule()});
function applyMotionPreference(value) {
  paused=value;
  root.classList.toggle('still',paused);
  if(paused){
    finishIntro();
    tx=ty=x=y=0;
    $('.horizon').style.removeProperty('transform');
    $('#stars').style.removeProperty('transform');
  }
  if(typeof window.syncMotion==='function')window.syncMotion();
  schedule();
}
applyMotionPreference(reduced.matches);
function preferenceChanged(e){root.classList.add('arrived');applyMotionPreference(e.matches)}
if(reduced.addEventListener)reduced.addEventListener('change',preferenceChanged);
else if(reduced.addListener)reduced.addListener(preferenceChanged);
window.addEventListener('resize',()=>{
  // A mobile browser may resize the viewport on every scroll as its toolbar slides.
  if(innerWidth!==previousWidth){
    previousWidth=innerWidth;
    tx=ty=x=y=0;
    setMenu(false);
    measure();
  } else {
    if(!menu.offsetWidth && topbar.classList.contains('open'))setMenu(false);
    schedule();
  }
},{passive:true});
window.addEventListener('scroll',()=>{
  if(scrollTimeline&&!fine.matches&&!paused&&!readLayout){
    const y=Math.max(0,scrollY);
    if(y>previousBoundary&&y<nextBoundary)return;
  }
  schedule();
},{passive:true});
window.addEventListener('pageshow',measure);
askPanel.addEventListener('close',measure);
window.addEventListener('load',measure);
document.addEventListener('visibilitychange',()=>{if(!document.hidden) measure()});
if(window.ResizeObserver){
  const observer=new ResizeObserver(measure);
  observer.observe(document.body);
  observer.observe($('#navigation'));
}
if(document.fonts) document.fonts.ready.then(measure);
if(window.IntersectionObserver){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      if(!paused&&motion.level!==2){
        // Keep the chosen entrance for this element so recovery won't replay it.
        if(motion.level>0)entry.target.classList.add('simple-entry');
        entry.target.classList.add('seen');
      }
      reveal.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px 36px 0px'});
  $$('.reveal').forEach(el=>reveal.observe(el));
  const planetObserver=new IntersectionObserver(entries=>{
    root.classList.toggle('orbit-idle',!entries[0].isIntersecting);
  });
  planetObserver.observe($('.planet'));
}
let seed=115;
const random=()=> (seed=(seed*16807)%2147483647)/2147483647;
const density=fine.matches?142:72;
for(let i=0;i<(fine.matches?3:2);i++){
  const layer=document.createElement('div');
  const stars=[];
  for(let n=0;n<density;n++){
    const light=random();
    const size=(random()**2*.8-.68).toFixed(2);
    stars.push((random()*100).toFixed(2)+'vw '+(random()*76).toFixed(2)+'vh 0 '+size+'px rgba(179,208,255,'+(.3+light*.65).toFixed(2)+')');
  }
  layer.style.boxShadow=stars.join(',');
  layer.style.animationDelay=-i*4.3+'s';
  $('#stars').appendChild(layer);
}

// Ordinary anchors expose the case studies in phone file viewers without scripts.
const projects=$$('.project');
const clocks=$$('.local-time time, .profile-local time');
const lucknowTime=new Intl.DateTimeFormat('en-US',{
  hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'
});
function updateClock(){
  const now=new Date();
  for(const clock of clocks){
    clock.dateTime=now.toISOString();
    clock.textContent=lucknowTime.format(now)+' IST';
  }
}
updateClock();
setInterval(updateClock,15000);
document.addEventListener('visibilitychange',updateClock);
$('.credentials').addEventListener('toggle',measure);
const sheet=$('.sheet-scroll');
const sheetBody=$('.sheet-body');
const dots=$$('.pips i');
let selected=0, opener=null, swipe=null, gripY=null;
// Match the selected card to its full-screen position without animating layout.
let flight;
function expandCover(from){
  if(paused||!from?.width||!dialog.animate)return;
  const preview=$('.showroom .preview');
  const to=preview.getBoundingClientRect();
  if(!to.width||!to.height)return;
  const copy=preview.cloneNode(true);
  copy.classList.add('flying-cover');
  Object.assign(copy.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});
  dialog.append(copy);
  preview.style.visibility='hidden';
  const timing={duration:570,easing:'cubic-bezier(.2,.82,.22,1)'};
  flight=copy.animate([
    {transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')',borderRadius:'26px'},
    {transform:'none',borderRadius:'0'}
  ],timing);
  flight.onfinish=flight.oncancel=()=>{
    copy.remove();
    preview.style.visibility='';
    flight=null;
  };
  $('.description',dialog).animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{...timing,delay:100,fill:'backwards'});
}
function selectProject(index,direction=0){
  flight?.cancel();
  selected=(index+projects.length)%projects.length;
  const article=projects[selected];
  const details=$('.case',article).cloneNode(true);
  $('.close-case',details).remove();
  dialog.dataset.project=article.dataset.id;
  $('.project-category',dialog).textContent=details.dataset.category;
  const number=n=>String(n).padStart(2,'0');
  $('.project-count',dialog).textContent=number(selected+1)+' / '+number(projects.length);
  $('.ask-case span',dialog).textContent='Ask Amrit about '+$('h3',article).textContent;
  const visual=$('.cover',article).cloneNode(true);
  $$('img',visual).forEach(img=>{img.loading='eager'});
  const preview=$('.preview');
  const body=$('.project-text');
  preview.textContent='';
  preview.appendChild(visual);
  if(window.renderDemo) window.renderDemo(article.dataset.id);
  body.textContent='';
  while(details.firstChild)body.appendChild(details.firstChild);
  $('#project-title').textContent=$('h3',article).textContent;
  dots.forEach((dot,i)=>dot.classList.toggle('active',i===selected));
  sheet.scrollTop=0;
  sheetBody.classList.remove('forward','reverse');
  if(direction && !paused){
    requestAnimationFrame(()=>sheetBody.classList.add(direction>0?'forward':'reverse'));
  }
}
sheetBody.addEventListener('animationend',e=>{
  if(e.target===sheetBody)sheetBody.classList.remove('forward','reverse');
});
function stepProject(direction){selectProject(selected+direction,direction)}
function dismiss(){
  if(dialog.open)dialog.close();
}
function showProject(index,button,from){
  selectProject(index);
  opener=button;
  dialog.showModal();
  root.classList.add('sheet-open');
  window.syncMotion?.();
  expandCover(from);
}
if(typeof dialog.showModal==='function'){
  document.addEventListener('open-project',e=>{
    const index=projects.findIndex(p=>p.dataset.id===e.detail);
    if(index<0)return;
    if(dialog.open){
      askPanel.close();
      // Returning to the same case keeps the visitor's demo state intact.
      if(index!==selected)selectProject(index);
      $('.close',dialog).focus({preventScroll:true});
    }else showProject(index,document.activeElement);
  });
  $('.ask-case',dialog).addEventListener('click',()=>{
    document.dispatchEvent(new CustomEvent('ask-project',{detail:dialog.dataset.project}));
  });
  projects.forEach((article,i)=>{
    const link=$('.details',article);
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      showProject(i,link,$('.cover',article).getBoundingClientRect());
      e.preventDefault();
    });
  });
  $('.next').addEventListener('click',()=>stepProject(1));
  $('.previous').addEventListener('click',()=>stepProject(-1));
  $('.close').addEventListener('click',dismiss);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  dialog.addEventListener('close',()=>{
    flight?.cancel();
    root.classList.toggle('sheet-open',askPanel.open);
    if(window.syncMotion)window.syncMotion();
    swipe=null;
    if(window.disposeDemo)window.disposeDemo();
    if(opener&&!askPanel.open)opener.focus({preventScroll:true});
    measure();
  });
  dialog.addEventListener('keydown',e=>{
    if(e.target?.closest?.('input,select,textarea')) return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      stepProject(e.key==='ArrowRight'?1:-1);
    }
  });
  sheet.addEventListener('touchstart',e=>{
    const t=e.touches[0];
    swipe=e.touches.length===1&&!e.target.closest('a,button')?{x:t.clientX,y:t.clientY}:null;
  },{passive:true});
  sheet.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
  sheet.addEventListener('touchend',e=>{
    if(!swipe)return;
    const t=e.changedTouches[0];
    const dx=t.clientX-swipe.x,dy=t.clientY-swipe.y;
    swipe=null;
    if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(dy)*1.7)stepProject(dx<0?1:-1);
  },{passive:true});
  const grip=$('.sheet-head');
  grip.addEventListener('pointerdown',e=>{
    gripY=e.clientY;
    if(grip.setPointerCapture)grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove',e=>{
    if(gripY!==null && !paused)dialog.style.transform='translateY('+Math.min(175,Math.max(0,e.clientY-gripY))+'px)';
  });
  function release(e){
    if(gripY!==null && e.type==='pointerup' && e.clientY-gripY>62)dismiss();
    gripY=null;
    dialog.style.removeProperty('transform');
  }
  grip.addEventListener('pointerup',release);
  grip.addEventListener('pointercancel',release);
}



let noticeTimer;
$('.copy').addEventListener('click', async()=>{
  const address=$('.email a');
  const notice=$('.notice');
  clearTimeout(noticeTimer);
  try{
    await navigator.clipboard.writeText(address.textContent);
    notice.textContent='Email copied';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(address);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    let copied=false;
    try { copied=document.execCommand('copy'); } catch { /* Native text selection is still available. */ }
    notice.textContent=copied?'Email copied':'Select and copy the address above';
  }
  noticeTimer=setTimeout(()=>notice.textContent='',3000);
});

// Ambient motion. Mobile gets fewer layers, and no extra work when the scene is off screen.
(function(){
  if (!document.createDocumentFragment) return;
  let focusTarget,card;
  function clearMouse(){
    if(focusTarget){
      focusTarget.style.removeProperty('--mx');
      focusTarget.style.removeProperty('--my');
    }
    if(card){
      card.style.removeProperty('--pitch');
      card.style.removeProperty('--yaw');
    }
    focusTarget=card=null;
  }
  if(matchMedia('(any-pointer:fine)').matches){
    document.addEventListener('pointermove',e=>{
      if(motion.level>0)return clearMouse();
      if(!fine.matches||paused||e.pointerType!=='mouse'||dialog.open||askPanel.open)return;
      const button=e.target.closest('.actions .btn, .quiet-link, .copy');
      const tile=e.target.closest('.project');
      if(button!==focusTarget||tile!==card)clearMouse();
      focusTarget=button;card=tile;
      if(button||tile){
        const rect=(button||tile).getBoundingClientRect();
        const ox=(e.clientX-rect.left)/rect.width-.5;
        const oy=(e.clientY-rect.top)/rect.height-.5;
        if(button){
          button.style.setProperty('--mx',(ox*10).toFixed(1)+'px');
          button.style.setProperty('--my',(oy*8).toFixed(1)+'px');
        }else{
          card.style.setProperty('--pitch',(-oy*7).toFixed(2)+'deg');
          card.style.setProperty('--yaw',(ox*8).toFixed(2)+'deg');
          card.style.setProperty('--shine-x',(50+ox*100).toFixed(1)+'%');
          card.style.setProperty('--shine-y',(50+oy*100).toFixed(1)+'%');
        }
      }
    },{passive:true});
    document.documentElement.addEventListener('pointerleave',clearMouse);
    window.addEventListener('blur',clearMouse);
    window.addEventListener('scroll',clearMouse,{passive:true});
  }
  const orbital=$('.orbital'),holder=$('.satellites'),caption=$('.orbit-caption');
  const sphere=$('.lattice'),ctx=sphere.getContext('2d');
  const skills=[
    ['React','#7bdfff','I used React for the VIZOR meeting room and the Luvdo board.','<circle cx="16" cy="16" r="2" fill="currentColor"/>'+[0,60,120].map(r=>'<ellipse cx="16" cy="16" rx="14" ry="5.25" transform="rotate('+r+' 16 16)"/>').join('')],
    ['TypeScript','#7cb9ff','In Luvdo, TypeScript describes the pieces and their positions on the board.','TS'],
    ['Kotlin','#cca4ff','Kotlin powers the Android side of CardPay, from the amount keypad to the receipt.','<path d="M4 4H28L16 16 28 28H4Z" stroke="none" fill="currentColor"/>'],
    ['FastAPI','#59f1ce','CardPay’s FastAPI service connects the merchant dashboard to the ledger.','<circle cx="16" cy="16" r="13"/><path d="M18 6 9 18h6l-2 8 10-13h-7z" fill="currentColor" stroke="none"/>'],
    ['WebRTC','#ffbfa3','WebRTC carries video in VIZOR and live voice chat in Luvdo.','<rect x="3" y="8" width="17" height="16" rx="4"/><path d="m20 13 9-5v16l-9-5"/>'],
    ['Node.js','#95e98e','I use Node.js to coordinate real-time events between players in Luvdo.','<path d="m16 2 12 7v14l-12 7-12-7V9Z"/><path d="M11 22V10l10 12V10"/>'],
    ['PostgreSQL','#9ccfff','CardPay uses PostgreSQL to keep simulated payments and refunds in balance.','<ellipse cx="16" cy="7" rx="11" ry="4"/><path d="M5 7v18a11 4 0 0 0 22 0V7M5 16a11 4 0 0 0 22 0"/>'],
    ['Socket.IO','#f5f7ff','I use Socket.IO to keep Luvdo turns in sync and connect VIZOR participants.','<circle cx="16" cy="16" r="13"/><path d="m11 17 10-10-4 8zm10-2-10 10 4-8Z" fill="currentColor" stroke="none"/>']
  ];
  $('.planet').removeAttribute('aria-hidden');
  holder.setAttribute('role','group');holder.setAttribute('aria-label','Technology examples');
  caption.id='skill-example';
  caption.setAttribute('aria-live','polite');
  const labels=$$('.skills dd span');
  let lockUntil=0;
  const tokens=skills.map(([label,color,detail,icon],index)=>{
    const b=document.createElement('button');
    b.className='satellite';b.type='button';b.title=label;b.setAttribute('aria-label',label);
    b.style.color=color;
    b.innerHTML=icon.length<=3?'<strong>'+icon+'</strong>':'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" aria-hidden="true">'+icon+'</svg>';
    b.addEventListener('click',e=>{
      if(e.detail && performance.now()<suppressClick)return;
      choose(index);lockUntil=performance.now()+3500;
    });
    holder.appendChild(b);return b;
  });
  function choose(index){
    tokens.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===index)));
    const [label,,info]=skills[index];
    labels.forEach(el=>{
      const selected=el.textContent===label;
      el.classList.toggle('picked',selected);
      el.firstElementChild?.setAttribute('aria-pressed',String(selected));
    });
    const line=document.createElement('b');line.textContent=label;
    caption.replaceChildren(line,document.createTextNode(info));
    caption.classList.remove('changed');
    if(!paused)requestAnimationFrame(()=>caption.classList.add('changed'));
  }
  // Only labels with project examples are interactive.
  for(const label of labels){
    const index=skills.findIndex(skill=>skill[0]===label.textContent);
    if(index<0)continue;
    const button=document.createElement('button');
    button.type='button';
    button.title='Show '+label.textContent+' example';
    button.textContent=label.textContent;
    button.setAttribute('aria-controls','skill-example');
    button.addEventListener('click',()=>{
      choose(index);
      if(matchMedia('(max-width:780px)').matches) caption.scrollIntoView({block:'center'});
    });
    label.replaceChildren(button);
  }
  choose(0);
  let phase=-.58,width=0,radiusY=0,orbFrame=0,visible=false,focused=false;
  let drag=null,hover=false,velocity=0,previous=0,previousDraw=0,suppressClick=0;
  const twoPi=2*Math.PI;
  const dots3D=[];
  for(let k=1;k<24;k++){
    const phi=k*Math.PI/24;
    const r=Math.sin(phi);
    const count=Math.round(r*55);
    for(let i=0;i<count;i++){
      const theta=twoPi*i/count;
      dots3D.push([r*Math.sin(theta),Math.cos(phi),r*Math.cos(theta)]);
    }
  }
  function renderSphere(){
    if(!ctx)return;
    const a=phase*1.6,cos=Math.cos(a),sin=Math.sin(a);
    ctx.clearRect(0,0,440,440);
    ctx.fillStyle='rgba(188,224,255,.69)';ctx.beginPath();
    for(const [x,y,z] of dots3D){
      const dx=x*cos-z*sin,dz=z*cos+x*sin;
      if(dz<0)continue;
      const sx=220+206*(dx*.92+y*.392),sy=220+206*(y*.92-dx*.392);
      const radius=.9+dz*1.45;
      ctx.moveTo(sx+radius,sy);ctx.arc(sx,sy,radius,0,twoPi);
    }
    ctx.fill();
  }
  function drawOrbit(){
    tokens.forEach((b,i)=>{
      const a=phase+twoPi*i/tokens.length;
      const z=Math.sin(a),xx=width*Math.cos(a),yy=radiusY*z;
      const ox=xx*.951+yy*.309,oy=yy*.951-xx*.309;
      b.style.transform='translate3d('+ox.toFixed(1)+'px,'+oy.toFixed(1)+'px,0) scale('+(1+.08*z).toFixed(3)+')';
      const order=String(20+Math.round(z*10));
      if(b.style.zIndex!==order)b.style.zIndex=order;
    });
  }
  function sizeOrbit(){
    width=orbital.clientWidth*.405;
    radiusY=orbital.clientHeight*.326;
    drawOrbit();renderSphere();
  }
  function queue(){
    if(!orbFrame && visible && !paused && !document.hidden && !dialog.open && !askPanel.open && !focused && !hover && !drag)orbFrame=requestAnimationFrame(tick);
  }
  function tick(now){
    orbFrame=0;
    if(!visible || paused || document.hidden || dialog.open || askPanel.open || focused || hover || drag)return;
    const delta=previous?Math.min(now-previous,64):16;
    motion.sample(now);
    previous=now;
    if(now>lockUntil&&!(motion.level>0&&motion.scrolling)){
      phase+=delta*(.000128+velocity);
      velocity*=Math.exp(-delta/260);
      drawOrbit();
      const interval=motion.level===2?110:motion.level===1?70:44;
      if(now-previousDraw>=interval){renderSphere();previousDraw=now}
    }
    queue();
  }
  function resume(){previous=0;queue()}
  orbital.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible')});
  orbital.addEventListener('focusout',()=>{focused=false;resume()});
  orbital.addEventListener('pointerover',e=>{if(e.pointerType==='mouse' && e.target.closest('button'))hover=true});
  orbital.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'){hover=false;resume()}});
  orbital.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:phase,time:performance.now(),moving:false};
    velocity=0;
  });
  orbital.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    if(!drag.moving){
      if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
      drag.moving=true;orbital.setPointerCapture(e.pointerId);orbital.classList.add('grabbing');
    }
    const now=performance.now();
    const next=drag.start+dx/Math.max(60,width);
    velocity=Math.max(-.002,Math.min(.002,(next-phase)/Math.max(8,now-drag.time)));
    phase=next;drag.time=now;drawOrbit();renderSphere();
  });
  function releaseOrbit(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.moving){suppressClick=performance.now()+240;lockUntil=0}
    if(paused||performance.now()-drag.time>100)velocity=0;
    drag=null;hover=false;orbital.classList.remove('grabbing');resume();
  }
  window.addEventListener('pointerup',releaseOrbit);
  window.addEventListener('pointercancel',releaseOrbit);
  sizeOrbit();
  if(window.ResizeObserver)new ResizeObserver(sizeOrbit).observe(orbital);
  else window.addEventListener('resize',sizeOrbit);
  if(window.IntersectionObserver){
    const watch=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resume()});
    watch.observe(orbital);
  }else{visible=true;queue()}
  window.syncMotion=()=>{clearMouse();velocity=0;resume()};
  document.addEventListener('visibilitychange',resume);

  // Rasterize one deterministic spiral once. Only the canvas's transform animates.
  const stars=$('.galaxy'),g=stars.getContext('2d');
  function galaxy(){
    if(!g)return;
    const w=stars.width,h=stars.height;
    g.clearRect(0,0,w,h);
    g.save();g.translate(w/2,h/2);g.rotate(-.21);
    const gaussian=()=>random()+random()+random()-1.5;
    const count=motion.level>0?2100:4900;
    for(let k=0;k<count;k++){
      const r=Math.sqrt(random())*746;
      const a=(k%3)*twoPi/3+2.6*Math.log(1+r*.011)+gaussian()*.28;
      const x=r*Math.cos(a)+gaussian()*33,y=r*.37*Math.sin(a)+gaussian()*48;
      const fade=Math.min(1,Math.max(.025,(Math.abs(x)+Math.abs(y)*1.55-157)/236));
      const rad=random()**6*1.42+.42;
      g.globalAlpha=fade*(.16+random()*.82);
      g.fillStyle=k%5?'#9cc5ff':'#dfc7ff';
      g.fillRect(x,y,rad,rad);
    }
    g.restore();
  }
  if(window.IntersectionObserver){
    const contact=$('.contact');
    const prepare=new IntersectionObserver(entries=>{
      if(!entries[0].isIntersecting)return;
      prepare.disconnect();
      galaxy();
    },{rootMargin:'600px 0px'});
    prepare.observe(contact);
    const contactWatch=new IntersectionObserver(entries=>contact.classList.toggle('starry',entries[0].isIntersecting));
    contactWatch.observe(contact);
  }else galaxy();
})();



// Small, local interactions explain each project. No payment, media or file access.
(function(){
  const show=$('.experience');
  if(!show || !show.replaceChildren || !document.createDocumentFragment)return;
  const models={
    cardpay:{
      title:'Try a refund',
      markup:'<div class="receipt"><span class="receipt-label">Simulated payment</span><strong class="balance">₹1,000</strong><span>Available to refund</span><div class="receipt-track"><i></i></div><p class="readout" role="status">Sale recorded</p></div>',
      controls:['Refund ₹300','Refund ₹200','Refund ₹600','Reset'],
      init(stage,buttons){
        let amount=1000;
        buttons.forEach((button,i)=>button.onclick=()=>{
          const value=[300,200,600,0][i];
          const accepted=value<=amount;
          if(!value)amount=1000;
          else if(accepted)amount-=value;
          $('.balance',stage).textContent='₹'+amount.toLocaleString('en-IN');
          $('.receipt-track i',stage).style.transform='scaleX('+(amount/1000)+')';
          $('.readout',stage).textContent=!value?'Sale recorded':!accepted?'Refund exceeds balance':'₹'+value+' refunded · ₹'+amount+' remaining';
        });
      }
    },
    vizor:{
      title:'Try the meeting room',
      markup:'<div class="meeting"><div class="speaker"><span>AG</span><small>You</small></div><div class="speaker"><span>G</span><small>Guest</small></div></div><p class="readout" role="status">Simulated meeting</p>',
      controls:['Wave','Applaud','Celebrate','Share screen'],
      init(stage,buttons){
        const share=buttons.pop();
        share.setAttribute('aria-pressed','false');
        share.onclick=()=>{
          const speaker=$('.speaker',stage);
          const sharing=speaker.classList.toggle('presenting');
          $('span',speaker).textContent=sharing?'VIZOR':'AG';
          $('small',speaker).textContent=sharing?'Your screen':'You';
          share.textContent=sharing?'Stop sharing':'Share screen';
          share.setAttribute('aria-pressed',String(sharing));
          $('.readout',stage).textContent=sharing?'Screen track active · Guest stays connected':'Camera restored · Guest stays connected';
        };
        buttons.forEach((button,i)=>button.onclick=()=>{
          const icon=['👋','👏','🎉'][i];
          const status=$('.readout',stage);
          status.textContent=icon+' '+['You waved','You applauded','You celebrated'][i];
          if(paused)return;
          $$('.reaction',stage).forEach(el=>el.remove());
          for(let k=0;k<7;k++){
            const item=document.createElement('span');
            item.className='reaction';item.textContent=icon;item.setAttribute('aria-hidden','true');
            item.style.left=(8+13*k)+'%';
            item.style.animationDelay=(k%4)*.065+'s';
            item.onanimationend=()=>item.remove();
            stage.appendChild(item);
          }
        });
      }
    },
    luvdo:{
      title:'Roll the dice',
      markup:'<div class="roll"><div class="cube"></div></div><p class="readout" role="status">Roll to try a turn</p>',
      controls:['Roll dice'],
      init(stage,buttons){
        const cube=$('.cube',stage);
        const faces=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
        const angles=[[0,0],[0,90],[90,0],[-90,0],[0,-90],[0,180]];
        faces.forEach((pips,i)=>{
          const face=document.createElement('div');face.className='cube-side';
          const [x,y]=angles[i];
          face.style.transform='rotateX('+x+'deg) rotateY('+y+'deg) translateZ(calc(var(--edge) * .5 - .4px))';
          pips.forEach(n=>{
            const pip=document.createElement('b');
            pip.style.gridArea=(1+Math.floor((n-1)/3))+' / '+(1+(n-1)%3);
            face.appendChild(pip);
          });
          cube.appendChild(face);
        });
        let rotation=0;
        buttons[0].onclick=()=>{
          const n=1+Math.floor(Math.random()*6);
          const [x,y]=angles[n-1];
          rotation+=360;
          cube.style.transform='rotateX('+(rotation-x)+'deg) rotateY('+(rotation*2-y)+'deg)';
          const say=()=>{$('.readout',stage).textContent='You rolled '+n+(n===6?' · Roll again':'')};
          if(paused||!cube.animate){say();return}
          const toss=$('.roll',stage).animate([{transform:'translateY(0)'},{transform:'translateY(-17px)',offset:.38},{transform:'translateY(0)',offset:.8},{transform:'translateY(-4px)',offset:.91},{transform:'translateY(0)'}],{duration:650,easing:'ease-out'});
          buttons[0].disabled=true;
          toss.onfinish=()=>{buttons[0].disabled=false;say()};
        };
      }
    },
    folio:{
      title:'Preview files',
      markup:'<div class="sample"><div class="sample-title"></div><div class="sample-body"></div></div>',
      controls:['Notes','Data','Code'],
      init(stage,buttons){
        const examples=[
          ['notes.txt','<strong>Project notes</strong><p>Drop files into the browser, switch between them and keep the originals on your device.</p>'],
          ['projects.csv','<table><thead><tr><th>Project</th><th>Focus</th></tr></thead><tbody><tr><td>CardPay</td><td>Payments</td></tr><tr><td>VIZOR</td><td>Video</td></tr><tr><td>Luvdo</td><td>Games</td></tr></tbody></table>'],
          ['portfolio.js','<pre>const work = [\n  "CardPay", "VIZOR",\n  "Luvdo", "Folio"\n]\n\nexport default work</pre>']
        ];
        function preview(i){
          buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
          $('.sample-title',stage).textContent=examples[i][0];
          $('.sample-body',stage).innerHTML=examples[i][1];
        }
        buttons.forEach((button,i)=>button.onclick=()=>preview(i));
        preview(0);
      }
    }
  };
  window.disposeDemo=function(){
    show.replaceChildren();
    show.hidden=true;
    $('.preview').hidden=false;
  };
  window.renderDemo=function(id){
    window.disposeDemo();
    const model=models[id];
    const stage=document.createElement('div');
    stage.className='demo-view demo-'+id;
    stage.innerHTML='<span class="demo-kicker">Interactive example</span>'+model.markup;
    const controls=document.createElement('div');controls.className='demo-actions';
    const buttons=model.controls.map(label=>{
      const b=document.createElement('button');b.textContent=label;b.type='button';controls.appendChild(b);return b;
    });
    show.append(stage,controls);
    model.init(stage,buttons);
    let toggle=$('.demo-toggle');
    if(!toggle){
      toggle=document.createElement('button');toggle.className='demo-toggle';
      toggle.type='button';toggle.setAttribute('aria-controls','example');
      show.id='example';$('.showroom').appendChild(toggle);
    }
    toggle.textContent=model.title;toggle.setAttribute('aria-expanded','false');
    toggle.onclick=()=>{
      flight?.cancel();
      const open=show.hidden;
      show.hidden=!open;
      $('.preview').hidden=open;
      toggle.textContent=open?'Back to cover':model.title;
      toggle.setAttribute('aria-expanded',String(open));
      sheet.scrollTop=0;
    };
  };
})();
