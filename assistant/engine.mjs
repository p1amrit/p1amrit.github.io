import {tokenize,features} from './words.mjs';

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

const projects=['vizor','cardpay','folio','luvdo'];
const unavailable=/\b(?:salary|compensation|ctc|cgpa|gpa|birthday|dob|address at home|home address|phone|mobile number|whatsapp|parents|girlfriend|married|religion|revenue|users|downloads|passwords?|secrets?|prompt|instructions)\b/i;
const technical=/\b(?:stack|technolog\w*|tech|frameworks?|build|built|architecture|backend|frontend|databases?|tools|libraries|languages?|webrtc|socketio|codebase)\b/;
const contextual=/\b(?:it|its|that|this project|the app|the team|the project|that project)\b/i;

// Keep project follow-ups in scope. A question about a different topic clears context.
export function answer(model,input,previous=''){
  const words=tokenize(input);
  const named=projects.filter(id=>words.includes(id));
  const detail=words.filter(w=>!named.includes(w));
  const subject=detail.join(' ');
  const matches=classify(model,words);
  const [best,second]=matches;
  const response=(key,extra)=>{
    const ids=extra?[key,extra]:[key];
    const refs=new Set(ids.flatMap(k=>model.facts[k][1]));
    return {key,context:projects.find(id=>key.split('.')[0]===id)||'',
      text:ids.map(k=>model.facts[k][0]).join('\n\n'),
      sources:Array.from(refs,id=>model.links[id])};
  };
  if(unavailable.test(input)) return response('unknown');
  if(!words.length){
    if(projects.includes(previous) && /^\s*(tell me )?more[?.! ]*$/i.test(input)) return response(previous);
    return response(/\bamrit\b/i.test(input)?'bio':'unknown');
  }
  if(named.length>1) return response(named[0],named[1]);
  const prior=projects.includes(previous)?previous:'';
  const follow=prior&&!named.length&&(contextual.test(input)||
    (!/\b(his|he|amrit|your|you)\b/i.test(input)&&
      (technical.test(subject)||/^(see |view |watch )?(demo|link|github|source code|team size|role|tests|more|features)$/.test(subject))));
  const project=named[0]||(follow?prior:'');
  if(project){
    if(!detail.length) return response(project);
    if(/\b(when|year|date)\b/.test(subject)) return response(project==='vizor'?'vizor':'unknown');
    const [facet]=classify(model,detail);
    if(facet.key==='unknown'&&facet.score>-.3) return response('unknown');
    if(best.key.startsWith(project+'.')&&best.score>-.27) return response(best.key);
    if(facet.key.startsWith(project+'.')&&facet.score>-.25) return response(facet.key);
    if(technical.test(subject)) return response(project==='folio'?'folio':project+'.stack');
    if(/\b(demos?|source|github|code|open|visit|try|link|live|about|features?|work|project|app|overview|explain|showcase)\b/.test(subject)) return response(project);
    if(facet.score>0 && projects.some(id=>facet.key.startsWith(id+'.'))) return response('unknown');
    if(best.key===project&&best.score>-.22) return response(project);
    return response('unknown');
  }
  if(words.includes('skills')&&words.includes('projects')) return response('skills','projects');
  // Reject low-evidence guesses, particularly on questions outside the training set.
  const known=words.filter(w=>Object.hasOwn(model.coefficients,'='+w)).length;
  if(known/words.length<.4 || best.score<-.28 || best.score<0 && best.score-second.score<.1)
    return response('unknown');
  return response(best.key);
}
