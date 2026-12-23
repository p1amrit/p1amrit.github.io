import {answer} from './engine.mjs?v=6';
import {renderAnswer,typeAnswer} from './reply.mjs?v=5';

const panel=document.querySelector('#ask-panel');
const trigger=document.querySelector('.ask-trigger');
const body=panel.querySelector('.chat-body');
const welcome=panel.querySelector('.chat-welcome');
const log=panel.querySelector('.chat-log');
const suggestions=panel.querySelector('.chat-suggestions');
const reset=panel.querySelector('.chat-reset');
const form=panel.querySelector('form');
const input=panel.querySelector('input');
const send=panel.querySelector('.chat-send');
const starters=['What did Amrit do on VIZOR?', 'Give me a 30-second overview', 'Compare VIZOR and CardPay', 'Which projects use WebRTC?'];
const icons=['work','spark','grid','code'];
const related={
  vizor:['How does screen sharing work?', 'What stack did VIZOR use?', 'What was his role on VIZOR?', 'Open the VIZOR demo'],
  cardpay:['How was CardPay tested?', 'How do refunds work?', 'What’s the CardPay stack?', 'Can CardPay work offline?'],
  luvdo:['How does Luvdo work?', 'How does Luvdo use WebRTC?', 'Open the Luvdo demo'],
  folio:['What files can Folio open?', 'How does Folio protect privacy?', 'Open the Folio demo'],
  compare:['Compare their stacks', 'Show both demos'],
  stacks:['What did he contribute to each?', 'Show both demos'],
  projects:['Show live demos', 'Compare VIZOR and CardPay', 'Which projects use React?'],
  skills:['Which languages?', 'What about Android?', 'Show his projects'],
  security:['Which security tools?', 'Where did he intern?'],
  internship:['What certifications does he hold?', 'What are his skills?'],
  summary:['Why hire him?', 'What challenge did he solve?'],
  pitch:['What challenge did he solve?', 'How can I contact him?'],
  banter:['What did Amrit build?', 'What’s his tech stack?'],
  hello:['Give me a 30-second overview','Compare VIZOR and CardPay'],
  clarify:['VIZOR','CardPay','Folio','Luvdo'],
  unknown:['Show his projects', 'What’s his tech stack?', 'How can I contact him?'],
  resume:['Summarize his resume','How can I contact him?']
};
const visited=new Set();
function followUps(model,result){
  const ids=result.context.ids;
  const project=ids.length===1?ids[0]:'';
  const choices=related[result.key]||(ids.length>1?related.compare:related[project])||
    (result.key.startsWith('fit.')?['What challenge did he solve?', 'How can I contact him?']:[]);
  const options=[...new Set([...choices,'Show his projects','View Resume','How can I contact him?','What’s his tech stack?'])];
  return options.map(q=>({q,key:answer(model,q,result.context).key}))
    .filter(({key})=>key!==result.key&&key!=='unknown')
    .sort((a,b)=>Number(visited.has(a.key))-Number(visited.has(b.key)))
    .slice(0,result.key==='clarify'?4:2).map(({q})=>q);
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let modelPromise,context='',revision=0,busy=false,finishTyping=null;
function completeReply(){finishTyping?.()}
reduced.addEventListener('change',completeReply);
document.addEventListener('visibilitychange',()=>{if(document.hidden)completeReply()});
function loadModel(){
  if(!modelPromise) modelPromise=fetch(new URL('model.json?v=4',import.meta.url))
    .then(r=>{if(!r.ok)throw Error('Model unavailable');return r.json()})
    .catch(()=>{modelPromise=null;return null});
  return modelPromise;
}
function element(tag,cls,text){
  const node=document.createElement(tag);
  node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function icon(name){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.classList.add('ico');
  svg.setAttribute('aria-hidden','true');
  const use=document.createElementNS(ns,'use');
  use.setAttribute('href','#'+name);
  svg.append(use);
  return svg;
}
function copyButton(content){
  const copy=element('button','copy-answer');
  copy.type='button';
  copy.setAttribute('aria-label','Copy answer');
  copy.append(icon('duplicate'),element('span','','Copy'));
  copy.addEventListener('click',async()=>{
    const label=copy.lastChild;
    try{
      await navigator.clipboard.writeText(content.innerText);
      label.textContent='Copied';
    }catch{
      const range=document.createRange();
      range.selectNodeContents(content);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent='Selected';
    }
    setTimeout(()=>{label.textContent='Copy'},1800);
  });
  return copy;
}
function suggest(prompts){
  suggestions.replaceChildren();
  for(const [i,prompt] of prompts.entries()){
    const button=element('button','prompt',prompt);
    if(prompts===starters)button.prepend(icon(icons[i]));
    button.type='button';
    button.addEventListener('click',()=>ask(prompt));
    suggestions.append(button);
  }
}
function updateSend(){send.disabled=busy||!input.value.trim()}
async function ask(question){
  if(!question||busy)return;
  // A follow-up can start immediately, even while the previous reply is appearing.
  completeReply();
  const turn=++revision;
  log.setAttribute('aria-busy','true');
  busy=true;
  welcome.hidden=true;
  reset.hidden=false;
  suggestions.replaceChildren();
  input.value='';
  updateSend();
  const pair=element('div','exchange');
  pair.append(element('p','question',question));
  const pending=element('p','loading-answer','Preparing your answer…');
  pair.append(pending);
  log.append(pair);
  if(log.children.length>24)log.firstElementChild.remove();
  body.scrollTop=body.scrollHeight;
  const model=await loadModel();
  if(turn!==revision)return;
  const following=body.scrollHeight-body.clientHeight-body.scrollTop<18;
  pending.remove();
  const result=model?answer(model,question,context):{
    key:'retry',context:'',sources:[['Download Resume','Amrit-Gupta-Resume.pdf']],
    text:'I couldn’t load the model. Check your connection and try your question again.'
  };
  context=result.context;
  const reply=element('div','reply');
  const label=element('div','reply-label','Ask Amrit');
  label.prepend(element('span','ai-orb'));
  const content=renderAnswer(result);
  reply.append(label);
  pair.append(reply);
  visited.add(result.key);
  busy=false;
  updateSend();

  function ready(follow){
    finishTyping=null;
    if(turn!==revision)return;
    label.append(copyButton(content));
    addSources(reply,result.sources);
    suggest(model?followUps(model,result):[question]);
    log.setAttribute('aria-busy','false');
    if(follow){
      // Never skip the answer to bring links and suggestions into view.
      body.scrollTop=Math.min(body.scrollHeight-body.clientHeight,Math.max(pair.offsetTop,body.scrollTop));
    }
  }
  if(!model||reduced.matches||!panel.open||document.hidden){
    reply.append(content);
    ready(following);
  }else{
    if(following)body.scrollTop=body.scrollHeight;
    finishTyping=typeAnswer(reply,content,body,ready);
  }
}

function addSources(reply,sources){
  if(sources.length){
    const links=element('div','references');
    for(const [name,url] of sources){
      const link=element('a','reference',name);
      link.href=url;
      if(url==='Amrit-Gupta-Resume.pdf'){
        link.download='';
        link.prepend(icon('download'));
      }else if(!url.startsWith('mailto:')){link.target='_blank';link.rel='noopener noreferrer'}
      links.append(link);
    }
    reply.append(links);
  }
}
function resize(){
  const viewport=window.visualViewport;
  if(!viewport||!panel.open)return;
  panel.style.setProperty('--chat-height',viewport.height+'px');
  panel.style.setProperty('--chat-offset',viewport.offsetTop+'px');
}
function sync(){
  document.documentElement.classList.toggle('sheet-open',panel.open);
  window.syncMotion?.();
}
trigger.addEventListener('click',()=>{
  panel.showModal();
  resize();
  sync();
  loadModel();
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
});
panel.querySelector('.chat-close').addEventListener('click',()=>panel.close());
panel.addEventListener('click',event=>{if(event.target===panel)panel.close()});
panel.addEventListener('close',()=>{completeReply();sync();trigger.focus({preventScroll:true})});
window.visualViewport?.addEventListener('resize',resize);
window.visualViewport?.addEventListener('scroll',resize);
reset.addEventListener('click',()=>{
  ++revision;
  completeReply();
  log.setAttribute('aria-busy','false');
  context='';
  visited.clear();
  busy=false;
  log.replaceChildren();
  reset.hidden=true;
  welcome.hidden=false;
  input.value='';
  updateSend();
  suggest(starters);
  body.scrollTop=0;
  input.focus({preventScroll:true});
});
input.addEventListener('input',updateSend);
form.addEventListener('submit',event=>{
  event.preventDefault();
  ask(input.value.trim());
  input.focus({preventScroll:true});
});
suggest(starters);
trigger.hidden=typeof panel.showModal!=='function';
