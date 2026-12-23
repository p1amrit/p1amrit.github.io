import {answer} from './engine.mjs';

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
const starters=['What did Amrit do on VIZOR?', 'How does CardPay handle refunds?', 'What’s his tech stack?', 'What’s his security background?'];
const related={
  vizor:['How does screen sharing work?', 'What stack did VIZOR use?', 'What was his role on VIZOR?'],
  cardpay:['How was CardPay tested?', 'What’s the CardPay stack?', 'How do refunds work?'],
  luvdo:['How does Luvdo work?', 'What is WebRTC used for?'],
  folio:['What files can Folio open?', 'How does Folio protect privacy?'],
  projects:['Show live demos', 'Tell me about CardPay', 'What is VIZOR?'],
  skills:['Which languages?', 'What about Android?', 'Show his projects'],
  security:['Which security tools?', 'Where did he intern?'],
  internship:['What certifications does he hold?', 'What are his skills?'],
  unknown:['Who is Amrit?', 'Show his projects', 'How can I contact him?']
};
let modelPromise,context='',revision=0,busy=false;
function loadModel(){
  if(!modelPromise) modelPromise=fetch(new URL('model.json?v=3',import.meta.url))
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
function suggest(prompts){
  suggestions.replaceChildren();
  for(const prompt of prompts){
    const button=element('button','prompt',prompt);
    button.type='button';
    button.addEventListener('click',()=>ask(prompt));
    suggestions.append(button);
  }
}
function updateSend(){send.disabled=busy||!input.value.trim()}
async function ask(question){
  if(!question||busy)return;
  const turn=++revision;
  busy=true;
  welcome.hidden=true;
  reset.hidden=false;
  suggestions.replaceChildren();
  input.value='';
  updateSend();
  const pair=element('div','exchange');
  pair.append(element('p','question',question));
  const pending=element('p','loading-answer','Loading the on-device model…');
  pair.append(pending);
  log.append(pair);
  if(log.children.length>24)log.firstElementChild.remove();
  body.scrollTop=body.scrollHeight;
  const model=await loadModel();
  if(turn!==revision)return;
  pending.remove();
  const result=model?answer(model,question,context):{
    key:'retry',context:'',sources:[['Résumé PDF','Amrit-Gupta-Resume.pdf']],
    text:'I couldn’t load the model. Check your connection and try your question again.'
  };
  context=result.context;
  const reply=element('div','reply');
  const label=element('div','reply-label','Ask Amrit');
  label.prepend(element('span','ai-orb'));
  reply.append(label,element('p','answer',result.text));
  if(result.sources.length){
    const links=element('div','references');
    for(const [name,url] of result.sources){
      const link=element('a','reference',name);
      link.href=url;
      if(!url.startsWith('mailto:')){link.target='_blank';link.rel='noopener noreferrer'}
      links.append(link);
    }
    reply.append(links);
  }
  pair.append(reply);
  const choices=related[context||result.key]||['Show his projects','View résumé','How can I contact him?'];
  suggest(model?choices.filter(q=>answer(model,q,context).key!==result.key).slice(0,2):[question]);
  busy=false;
  updateSend();
  // Keep the start of the latest answer visible, including when the keyboard is open.
  body.scrollTop=Math.min(body.scrollHeight-body.clientHeight,pair.offsetTop);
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
panel.addEventListener('close',()=>{sync();trigger.focus({preventScroll:true})});
window.visualViewport?.addEventListener('resize',resize);
window.visualViewport?.addEventListener('scroll',resize);
reset.addEventListener('click',()=>{
  ++revision;
  context='';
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
