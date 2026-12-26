// Evidence and follow-ups for a hiring conversation. Reuse the model's public
// project examples, citations and role assessments instead of storing a transcript.
const focus={
  cardpay:{question:'How do you prevent two refunds from spending the same balance?',detail:'cardpay.refund',follow:'How was CardPay tested?'},
  vizor:{question:'How do you switch video sources without making everyone rejoin?',detail:'vizor.screen',follow:'Who led VIZOR?'},
  luvdo:{question:'How do four players share one game while each sees a different board?',detail:'luvdo.stack',follow:'How does Luvdo use WebRTC?'},
  folio:{question:'How does the viewer keep the contents of a document on the device?',detail:'folio.privacy',follow:'What files can Folio open?'}
};
const tracks=[
  [/\b(?:android|mobile|kotlin)\b/,'android',['cardpay','luvdo']],
  [/\b(?:security|cybersecurity|appsec|privacy|private files)\b/,'security',['folio']],
  [/\b(?:fullstack|software|sde)\b/,'fullstack',['cardpay','vizor']],
  [/\b(?:backend|server side|databases?|payments?|testing|concurrency|refunds?)\b/,'backend',['cardpay','vizor']],
  [/\b(?:frontend|ui|user interface)\b/,'front',['vizor','luvdo','cardpay']],
  [/\b(?:real[ -]?time|video|calls?|leadership|team lead)\b/,'realtime',['vizor','luvdo']],
  [/\b(?:multiplayer|games?|gaming)\b/,'games',['luvdo']]
];
const guidePrompts=['Backend engineering','Frontend development','Android development','Application security'];
const followPrompts=id=>[focus[id].follow,'What should I ask in an interview?'];
const recruiting=/\b(?:hiring|hire|recruiting|opening|candidate|internship|job|role|developer|engineer|position|looking for|fit|strongest|best|assess|evaluate)\b/;
const requesting=/\b(?:recommend\w*|suggest\w*|where (?:do|should|can) i start|what (?:should|would) (?:i|we|you) (?:look at|try|see|open|review|check out)|show me (?:a |an |the )?(?:best |strongest )?project|which project (?:would|should|fits?|is best)|pick (?:one|a project))\b/;

export function guide({model,q,prior,tech,result,fact,unknown}){
  const {projects,technologies}=model;
  const [current]=prior.ids;
  const order=prior.order||prior.ids;
  const track=tracks.find(([pattern])=>pattern.test(q));
  const request=requesting.test(q);
  const evaluating=recruiting.test(q)&&!/\b(?:completed|ibm|pbel|past|previous|history|experience|where|when|did he|has he|during)\b/.test(q);
  const guided=prior.key==='guide'||prior.track&&/^(?:and |what about |how about )/.test(q);
  const simple=/^(?:and |how about |what about |for )?(?:backend|frontend|android|mobile|fullstack|application security|security|privacy|real[ -]?time|leadership|multiplayer)(?: developer| engineering| development| roles?)?[?!. ]*$/.test(q);
  const pick=(response,ids,topic)=>{
    response.context.order=ids;
    response.context.ids=ids.slice(0,1);
    response.context.track=topic;
    response.prompts=followPrompts(ids[0]);
    if(ids.length>1)response.prompts.push('What’s another option?');
    return response;
  };
  if(request||evaluating||guided||simple){
    if(tech.length){
      // A request for two technologies needs evidence of both in the same project.
      const matches=Object.keys(projects).filter(id=>tech.every(t=>Object.hasOwn(technologies[t][1],id)));
      if(!matches.length)return unknown();
      const id=matches[0],p=projects[id];
      const rows=tech.map(t=>{
        const [name,usage]=technologies[t];
        return [name,usage[id][0].toUpperCase()+usage[id].slice(1)+'.'];
      });
      return pick(result('recommend','Start with '+p.name+'. '+p.proof,[id],[],rows),matches,'technology');
    }
    if(track&&!(track[1]==='security'&&/intern/.test(q))){
      const [,topic,ids]=track;
      if(topic==='realtime'||topic==='games'){
        const p=projects[ids[0]];
        return pick(result('recommend','Start with '+p.name+'. '+p.purpose+'. '+p.proof,[ids[0],p.demo]),ids,topic);
      }
      return pick(fact('fit.'+topic),ids,topic);
    }
    if(request){
      return {...result('guide','What kind of work are you hiring for? Choose an area below or name a technology like React, WebRTC or Python. I’ll point you to a project and explain what to look for.',[]),prompts:guidePrompts};
    }
  }
  if(!current)return;
  if(/\b(?:another (?:option|project|one|example)|what else would you recommend|other (?:one|options?)|next (?:one|project)|alternative)\b/.test(q)){
    const id=order[order.indexOf(current)+1];
    if(!id)return {...result('guide','That’s the last match I can back up for this search. Want to look at a different area?',[]),prompts:guidePrompts};
    const p=projects[id];
    const reasons={
      android:'Amrit packaged the game for Android with Capacitor. CardPay is the stronger example for native Kotlin.',
      backend:'Amrit used Node.js, Express and Socket.IO for meeting signaling. CardPay is the deeper example for database work.',
      realtime:'Socket.IO synchronizes dice rolls and moves, while WebRTC carries the players’ voice chat.'
    };
    return {...result('alternative','Take a look at '+p.name+'. '+(reasons[prior.track]||p.purpose+'. '+p.proof),[id],[id]),prompts:['Compare those two',focus[id].follow]};
  }
  if(/\b(?:interview question|ask (?:him |amrit )?(?:in |during |at |for )?(?:a |an |the )?interview|what should i ask (?:him|amrit))\b/.test(q)){
    const {question,detail}=focus[current];
    return {...result('interview','I’d ask about '+projects[current].name+'. “'+question+'”',model.facts[detail][1],[current]),prompts:['How did he solve it?',focus[current].follow]};
  }
  if(/^(?:why(?: that one| this one| this| that| it| (?:that|this) project)?|how (?:does it work|did he solve (?:it|that)|did he do that)|what makes (?:it|that) stand out)[?!. ]*$/.test(q)){
    return fact(focus[current].detail);
  }
}
