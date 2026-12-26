// Frame times are local to this visit. Quality 0 = full, 1 = balanced, 2 = light.
// Device hints choose a starting point. Delivered frames decide what to keep.
export function createBudget({constrained=false,saveData=false,change=()=>{}}={}){
  let level=saveData?2:constrained?1:0;
  let period=1000/60,fast=0,veryFast=0;
  let previous=null,elapsed=0,late=0,lateTime=0,steady=0;
  function clearWindow(){
    elapsed=late=lateTime=0;
  }
  function reset(){
    previous=null;
    period=1000/60;
    fast=veryFast=steady=0;
    clearWindow();
  }
  function setLevel(value){
    if(value===level)return;
    level=value;
    steady=0;
    change(level);
  }
  function sample(now){
    // Scroll, WebGL and globe callbacks can run on the same animation frame.
    if(saveData||now===previous)return;
    const dt=previous===null?0:now-previous;
    previous=now;
    if(dt<=0||dt>600)return;
    // Several fast frames distinguish a high-refresh display from timer jitter.
    fast=dt<13?fast+1:0;
    veryFast=dt<9.5?veryFast+1:0;
    if(fast===5)period=Math.min(period,1000/90);
    if(veryFast===5)period=1000/120;
    const cost=Math.min(80,dt);
    elapsed+=cost;
    if(dt>period*1.5){
      late++;
      lateTime+=cost;
    }
    if(elapsed<450)return;
    // Isolated stalls such as image decoding never trigger a quality change.
    // Recovery needs several uninterrupted healthy windows to prevent flicker.
    if(late>=3&&lateTime>=elapsed*.28){
      setLevel(Math.min(2,level+1));
      steady=0;
    }else if(lateTime<=elapsed*.08){
      steady+=elapsed;
      if(steady>=4000)setLevel(Math.max(0,level-1));
    }else steady=0;
    clearWindow();
  }
  return {
    get level(){return level},sample,reset,
    setSaveData(on){
      if(saveData===on)return;
      saveData=on;
      reset();
      if(on)setLevel(2);
    }
  };
}

function watchMotion(){
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const connection=navigator.connection;
  const constrained=(navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=3;
  const dialogs=[...document.querySelectorAll('dialog')];
  let scrolling=false,until=0,frame=0;
  function apply(level){
    root.dataset.quality=['full','balanced','light'][level];
    root.classList.toggle('lite',level>0);
  }
  const budget=createBudget({constrained,saveData:connection?.saveData,change:apply});
  apply(budget.level);
  function endScroll(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    scrolling=false;
    root.classList.remove('scrolling');
  }
  function observe(now){
    frame=0;
    if(now>until||document.hidden||dialogs.some(d=>d.open))return endScroll();
    budget.sample(now);
    frame=requestAnimationFrame(observe);
  }
  // Only probe while the page moves. WebGL and the globe report their own
  // timestamps, so there is no background sampling loop on a stationary phone.
  window.addEventListener('scroll',()=>{
    if(reduce.matches||document.hidden)return;
    until=performance.now()+160;
    if(scrolling)return;
    scrolling=true;
    root.classList.add('scrolling');
    frame=requestAnimationFrame(observe);
  },{passive:true});
  function reset(){
    endScroll();
    budget.reset();
  }
  document.addEventListener('visibilitychange',reset);
  document.addEventListener('close',reset,true);
  reduce.addEventListener('change',reset);
  connection?.addEventListener?.('change',()=>budget.setSaveData(connection.saveData));
  return {
    get level(){return budget.level},
    get scrolling(){return scrolling},
    sample:budget.sample
  };
}
export const motion=typeof document==='undefined'?null:watchMotion();
