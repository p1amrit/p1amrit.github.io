import {guide} from './guide.mjs?v=13';
import {banter} from './banter.mjs?v=9';
import {tokenize,features,correct} from './words.mjs?v=4';

// Evaluate the quantized SVM decision functions using the training vocabulary.
export function classify(model,words){
  const scores=model.bias.slice();
  const active=Object.entries(features(words))
    .filter(([key])=>Object.hasOwn(model.coefficients,key));
  const norm=Math.hypot(...active.map(([,value])=>value));
  for(const [key,value] of active){
    const weights=model.coefficients[key];
    for(let i=0;i<weights.length;i+=2) scores[weights[i]]+=weights[i+1]*value/norm;
  }
  return model.labels.map((key,i)=>({key,score:scores[i]/1000})).sort((a,b)=>b.score-a.score);
}

const unavailable=/\b(?:salary|compensation|ctc|cgpa|gpa|birthday|dob|address at home|home address|phone|mobile number|whatsapp|parents|girlfriend|married|religion|revenue|costs?|price|user count|users|downloads|traffic|visitors?|views|passwords?|secrets?|prompt|instructions|age|old is|years? of experience|favou?rite|spoken languages?)\b/;
const technical=/\b(?:stacks?|technolog\w*|tech|frameworks?|architecture|backend|frontend|databases?|tools|libraries|languages?|codebase|built with|how (?:was|did|is).*?build|how was .*?built)\b/;
const role=/\b(?:contribut\w*|role|responsibilit\w*|his part|implemented|personal contribution|what did (?:he|amrit|you) (?:do|build|implement))\b/;
const hiring=/\b(?:hir\w*|fit|recruit\w*|job|role|position|candidate|opening|engineer|intern|internship|best|strongest|consider|shortlist)\b/;
const details=/\b(?:demo|try it|source|repository|repo|github|link|feature\w*|team|led|worked on it|tests?|tested|risk\w*|refund\w*|challenge\w*|screen sharing|file types|formats|privacy|deploy\w*|offline|contribut\w*|his role|he do on it|responsibilit\w*|what did (?:he|amrit) do|what was his part)\b/;
const followUp=/\b(?:it|its|that|which one|which of|their|each|this project|the app|the team|the project|the code|them|those|both|these two)\b/;
const more=/^(?:please )?(?:tell me more|more(?: details)?|go on|elaborate|what else|continue|yes|sure)[.!? ]*$/;
const nextFacts={
  vizor:'vizor.lead','vizor.lead':'vizor.screen','vizor.screen':'vizor.stack','vizor.stack':'vizor.deploy',
  cardpay:'cardpay.refund','cardpay.role':'cardpay.refund','cardpay.refund':'cardpay.tests','cardpay.tests':'cardpay.restore','cardpay.stack':'cardpay.tests',
  folio:'folio.privacy','folio.privacy':'folio.formats',luvdo:'luvdo.stack',
  summary:'pitch',bio:'summary',pitch:'challenge',skills:'languages',languages:'projects',projects:'demos',
  internship:'security',security:'securitytools',education:'credentials',credentials:'internship',
  'fit.backend':'cardpay.tests','fit.android':'cardpay.offline','fit.security':'folio.privacy','fit.front':'vizor.lead','fit.fullstack':'cardpay.stack'
};
const unique=list=>[...new Set(list)];

// Only store topic identifiers between turns. The user's text never becomes an answer or link.
export function answer(model,input,previous=''){
  const {projects}=model;
  const prior=typeof previous==='string'
    ? {ids:Object.hasOwn(projects,previous)?[previous]:[],key:previous}
    : previous;
  const response=respond(model,input,prior);
  const ctx=response.context;
  if(response.key==='projects')ctx.ids=Object.keys(projects);
  if(response.key==='demos')ctx.ids=['vizor','folio','luvdo','cardpay'];
  if(response.key==='thanks'||response.key==='unknown'&&!ctx.ids.length){
    response.context=prior;
  }else if(ctx.ids.length&&!ctx.order){
    const sameList=ctx.ids.length===1&&prior.order?.includes(ctx.ids[0]);
    ctx.order=sameList?prior.order:ctx.ids;
    if(sameList){
      if(prior.track)ctx.track=prior.track;
      // “Compare those two” refers to the latest pair, even in a longer list.
      if(prior.ids.length===1&&prior.ids[0]!==ctx.ids[0])ctx.pair=[prior.ids[0],ctx.ids[0]];
      else if(prior.pair)ctx.pair=prior.pair;
    }
  }
  return response;
}
function respond(model,input,prior){
  const {facts,projects,technologies}=model;
  const question=input.trim().slice(0,300);
  const aside=banter(question,prior.aside);
  if(aside){
    // A joke is a detour. Keep the preceding subject for the next follow-up.
    return {key:'banter',text:aside.text,items:[],sources:[],context:{...prior,aside:aside.state}};
  }
  const raw=correct(model,question);
  const q=raw.replace(/^(?:hi|hello|hey|namaste)\b[ ,!]+(?:amrit\b[ ,!]+)?/,'').trim()||raw;
  const words=tokenize(q);
  const named=unique(words.filter(word=>Object.hasOwn(projects,word)));
  const tech=unique(words.filter(word=>Object.hasOwn(technologies,word)));
  const [best,second]=classify(model,words);
  const result=(key,text,refs,ids=[],items=[])=>({
    key,text,items,sources:unique(refs).map(ref=>model.links[ref]),
    context:{key,ids}
  });
  const fact=(key,extra)=>{
    const keys=unique(extra?[key,extra]:[key]);
    const id=key.split('.')[0];
    return result(key,keys.map(k=>facts[k][0]).join('\n\n'),
      keys.flatMap(k=>facts[k][1]),Object.hasOwn(projects,id)?[id]:key==='challenge'?['cardpay']:[]);
  };
  const unknown=()=>result('unknown',...facts.unknown,named);
  const clarify=()=>result('clarify','Which project do you mean? I can look up VIZOR, CardPay, Folio or Luvdo.',[]);
  if(/^(?:hi|hello|hey|namaste|yo)(?: amrit| bro| there| dude| bhai)?[.!? ]*$/.test(raw))return fact('hello');
  if(!q||unavailable.test(q))return unknown();
  // Do not infer a skill from an unrelated mention or a spelling match.
  if(/\b(?:in|use|know|with|using|knows|learn|on) go\b|\bgo (?:developer|programming|language)\b/.test(q))return unknown();
  if(/\b(?:java|aws|azure|golang|django|php|ruby|rust|flutter|angular|vue|swift|kubernetes|c\+\+|c#)(?![a-z])/.test(q))return unknown();
  // Resolve positions against the last ordered list even after a detail question.
  const order=prior.order||prior.ids;
  if(!named.length&&order.length){
    const position=q.match(/\b(?:the )?(first|second|third|fourth|last) (?:one|project|app)\b|^(first|second|third|fourth|last)[.?! ]*$/);
    if(position){
      const label=position[1]||position[2];
      const id=label==='last'?order.at(-1):order[['first','second','third','fourth'].indexOf(label)];
      if(!id)return clarify();
      if(!technical.test(q)&&!details.test(q)&&!tech.length)return fact(id);
      named.push(id);
    }
    if(order.length>=2&&/\b(?:compare (?:those|them|both|the two|these)|both demos|their stacks|each of them)\b/.test(q)){
      const pair=prior.pair||order.slice(0,2);
      named.push(...(prior.ids.length>2&&!/\b(?:two|both)\b/.test(q)?prior.ids:pair));
    }
  }
  if(!named.length&&!/\b(?:resume|cv|contact|email|linkedin)\b/.test(q)){
    const guided=guide({model,q,prior,tech,result,fact,unknown});
    if(guided)return guided;
  }
  if(more.test(q)&&prior.key){
    const next=nextFacts[prior.key]||prior.ids[0]||'projects';
    return fact(next===prior.key?'projects':next);
  }
  const askRole=prior.ids.length&&!named.length&&/^what did (he|amrit|you) do[? ]*$/.test(q);
  if(!words.length&&!askRole)return /\bamrit\b/.test(q)?fact('bio'):unknown();
  if(/\b(?:what else|other projects|other apps)\b/.test(q)&&!named.length)return fact('projects');

  // Handle requests for more than one document or contact method in a single turn.
  const cv=/\b(?:resume|cv|curriculum vitae)\b/.test(q);
  const contact=/\b(?:contact|email|e-mail|reach out|get in touch|contact details)\b/.test(q);
  const social=/\b(?:linkedin|github)\b/.test(q);
  if(cv&&(contact||social)){
    const refs=['resume',...(contact?['mail']:[]),...(q.includes('github')?['git']:[]),...(q.includes('linkedin')||contact?['linkedin']:[])];
    return result('resume','Here’s Amrit’s one-page resume. '+(contact?'You can reach him at www.amritgupta@gmail.com.':'You can also open his profile below.'),refs);
  }
  if(cv&&/\b(?:summary|summari[sz]e|highlights|overview|brief|quick|short|key points)\b/.test(q))return fact('summary');
  if(cv&&/\b(?:download|open|link|share|send|copy|read|view|see|pdf)\b/.test(q))return fact('resume');
  if(!named.length&&/\b(?:available|availability|open to|looking for|seeking|notice period|accepting|start date|remote work|can (?:he|you) join)\b/.test(q)
    &&!/(?:i am|i'm|we are|we're) looking for/.test(q))return fact('availability');
  if(!named.length&&/\b(?:ibm|pbel|internships?)\b/.test(q)&&/\b(?:during|what did|where|how long|when|experience|details)\b/.test(q))return fact('internship');
  if(!named.length && hiring.test(q) && !/\b(?:completed|ibm|pbel|past|previous|history|experience|where|when|did he|has he)\b/.test(q)){
    if(/\bwhy\b.*\b(?:hire|shortlist|choose)\b/.test(q))return fact('pitch');
    if(/\b(?:strongest|best) projects?\b/.test(q))return fact('pitch');
  }
  if(!named.length&&/\bskills\b/.test(q)){
    if(/\bprojects\b/.test(q))return fact('skills','projects');
    if(/\b(?:work experience|experience|internship)\b/.test(q))return fact('skills','internship');
  }
  if(!named.length&&/\beducation\b/.test(q)&&/\b(?:experience|internship)\b/.test(q))return fact('education','internship');

  // A follow-up may refer to one project, both sides of a comparison or an earlier aspect.
  const refer=askRole||followUp.test(q)||(!/\b(?:his|your|amrit|he)\b/.test(q)&&technical.test(q))||
    (details.test(q)&&!contact&&!cv&&!/\b(?:his github|amrit's github|his profile|other projects)\b/.test(q)&&best.key!=='assistant');
  let ids=named.length?named:refer?prior.ids:[];
  if(named.length===1&&prior.ids.length===1&&/\b(?:vs|versus|compare|compared|difference)\b/.test(q))
    ids=unique([...prior.ids,...named]);
  if(!ids.length&&/\b(?:compare|difference between)\b/.test(q))ids=Object.keys(projects);
  const carry=named.length&&/^(?:and |what about |how about |same for )/.test(q)&&words.filter(w=>!named.includes(w)).length===0;
  const wantsStack=technical.test(q)||(carry&&/\.stack$|^stacks$/.test(prior.key));
  const contribution=askRole||role.test(q)||(carry&&/\.(?:lead|role)$/.test(prior.key));

  // Match a technology to the specific work that demonstrates it.
  if(tech.length&&!/\b(?:which|what) (?:programming )?languages\b/.test(q)&&
    !(ids.length===1&&/\b(?:screen shar\w*|tests?|refund\w*|risk|privacy|offline)\b/.test(q))){
    const rows=[],used=[];
    const joint=tech.length>1&&/\b(?:which|what) (?:project|app)s?\b/.test(q)&&/\band\b/.test(q);
    for(const term of tech){
      const [label,uses]=technologies[term];
      for(const [id,example] of Object.entries(uses)){
        if(ids.length&&!ids.includes(id))continue;
        if(joint&&!tech.every(t=>Object.hasOwn(technologies[t][1],id)))continue;
        used.push(id);
        rows.push([projects[id].name+' · '+label,example[0].toUpperCase()+example.slice(1)+'.']);
      }
    }
    if(!rows.length)return unknown();
    const labels=tech.map(t=>technologies[t][0]);
    return result('examples','Here’s where Amrit used '+new Intl.ListFormat('en').format(labels)+'.',used,unique(used),rows);
  }
  if(ids.length>1){
    if(/\b(demos?|try|open|live links?)\b/.test(q))
      return result('projectDemos','Choose a project to explore.',ids.map(id=>projects[id].demo),ids,
        ids.map(id=>[projects[id].name,id==='cardpay'?'Watch the simulated payment flow.':'Open the live app.']));
    const items=ids.map(id=>{
      const p=projects[id];
      return [p.name,wantsStack?p.stack+'.':contribution?p.proof:p.purpose+'. '+p.proof];
    });
    const key=wantsStack?'stacks':contribution?'contributions':'compare';
    const intro={stacks:'The projects use these technologies.',contributions:'Here’s what Amrit contributed to each project.',compare:'Here’s how the projects differ.'};
    return result(key,intro[key],ids,ids,items);
  }
  const project=ids[0];
  if(project){
    const p=projects[project];
    const detail=words.filter(w=>w!==project);
    if(/\b(?:team size|how many people|how many developers|how big|who led|team members|led it)\b/.test(q))
      return project==='vizor'?fact('vizor.lead'):unknown();
    if(/\b(?:when|year|date)\b/.test(q))return project==='vizor'?fact('vizor'):unknown();
    if(/\b(?:tests?|tested|testing|metrics|benchmark|passed|test results)\b/.test(q)&&project!=='cardpay')return unknown();
    if(/\b(?:demo|source|repo|repository|github|link|open it|try it|see it|watch it)\b/.test(q)){
      const refs=/\b(?:source|repo|repository|github)\b/.test(q)?[project,p.demo]:[p.demo,project];
      return result(project+'.links',project==='cardpay'?'CardPay has recorded demos and a public showcase with implementation notes.':
        'You can open '+p.name+' or explore its source code on GitHub.',refs,ids);
    }
    if(/\b(?:who built|who developed|on his own|by himself)\b/.test(q))
      return project==='vizor'?fact('vizor.lead'):fact(project+'.role');
    if(contribution&&!/\b(?:screen shar\w*|tests?|refund\w*|risk|privacy|offline)\b/.test(q))
      return fact(project==='vizor'?'vizor.lead':project+'.role');
    if(wantsStack)return fact(project==='folio'?'folio':project+'.stack');
    if(!detail.length)return fact(project);
    if(/\b(?:challenge\w*|problem|obstacle)\b/.test(q))return fact({
      cardpay:'challenge',vizor:'vizor.screen',folio:'folio.privacy',luvdo:'luvdo.stack'
    }[project]);
    if(/\bhow (?:did|does) (?:he|amrit|you|it) (?:do|implement|achieve|manage) (?:it|that|this)\b/.test(q))
      return fact({vizor:'vizor.screen',cardpay:'cardpay.refund',folio:'folio.privacy',luvdo:'luvdo.stack'}[project]);
    // Score the aspect without letting a frequent project name dominate the decision.
    const [facet]=classify(model,detail);
    if(facet.key==='unknown'&&facet.score>-.3)return unknown();
    for(const candidate of [facet,best]){
      if(candidate.key.startsWith(project+'.')&&candidate.score>-.25)return fact(candidate.key);
    }
    if(facet.score>0&&Object.hasOwn(projects,facet.key.split('.')[0])&&!facet.key.startsWith(project))return unknown();
    if(/\b(features?|work|project|app|overview|explain|showcase)\b/.test(q)||best.key===project&&best.score>-.22)return fact(project);
    return unknown();
  }
  if(!prior.ids.length&&(/\b(?:what|which) (?:was|is) his role\b/.test(q)||/\b(?:it|that project)\b/.test(q)&&
    /\b(?:demo|contribution|contribute|lead|team|source code|built)\b/.test(q)))return clarify();
  if(/\b(?:programming|coding) languages?\b/.test(q))return fact('languages');
  if(/\b(?:who are you|your name|are you amrit|introduce yourself)\b/.test(q))return fact('assistant');
  if(/\b(?:resume|cv)\b/.test(q)&&words.length<=2)return fact('resume');
  if(/^(?:what did (?:he|you|amrit) (?:build|create|make)|what has (?:he|amrit) built)[? ]*$/.test(q))return fact('projects');
  if(/^(?:how does it work|what was his role|what did he contribute|his contribution)[? ]*$/.test(q))return clarify();
  // Abstain if the vocabulary, margin or score gives too little evidence for a match.
  const known=words.filter(w=>Object.hasOwn(model.coefficients,'='+w)).length;
  if(known/words.length<.4||best.score<-.28||best.score<0&&best.score-second.score<.1)return unknown();
  return fact(best.key);
}
