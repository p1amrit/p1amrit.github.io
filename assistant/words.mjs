// Shared by the browser and the training script. Preserve product and framework names.
const filler=new Set(('a an the and in with on for at to of as from is are do does did will can has have had was were be been how why who what whats which there me tell show know discuss i im d we our you your he it they him his this their about give want like please amrit kumar gupta any more s some much also other explain share find anything would could get if just really').split(' '));
export function normalize(input){
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[’']/g,"'").replace(/\b(linked|git)[ -]+(in|hub)\b/g,'$1$2')
    .replace(/\b(card|cyber|web|socket|next|node|pdf)[ .-]+(pay|security|rtc|io|js)\b/g,'$1$2')
    .replace(/\b(front|back|full)[ -]+(end|stack)\b/g,'$1$2')
    .replace(/\bviz[oe]r\b/g,'vizor').replace(/\b(ludo|(?:luv|lu) do)\b/g,'luvdo')
    .replace(/\breact[ .-]?js\b/g,'react').replace(/\bpostgres\b/g,'postgresql')
    .replace(/\bfast[ -]api\b/g,'fastapi').replace(/\bnode\b/g,'nodejs')
    .replace(/\bjs\b/g,'javascript').replace(/\bts\b/g,'typescript')
    .replace(/\b(h+i{2,}|he+y+|hello+|how (are|r) (you|u))\b/g,'hello');
}
export function tokenize(input){
  return normalize(input)
    .replace(/\bwhat did (he|you|amrit) do (on|in|for|with) (?=(?:vizor|cardpay|luvdo|folio|it)\b)/g,'personal contribution ')
    .replace(/\b(who are you|what are you|how do you work|what can you do|how can you help|who (built|created|made) you|who is your creator)\b/g,'chatbot identity')
    .replace(/\b(what (does he|does amrit|do you) do|who is (he|amrit)|tell me about (him|amrit|yourself)(?!'s| and ))\b/g,'biography')
    .split(/[^a-z0-9]+/).filter(t=>t&&!filler.has(t));
}

// Correct a single typo only when there is one unambiguous portfolio term.
// Never rewrite words the model already knows or guess short technology names.
const terms=('resume github linkedin projects skills education experience developer internship internships certifications contact languages security cybersecurity technologies background availability backend frontend android graduation university '+
  'vizor cardpay folio luvdo webrtc socketio nodejs nextjs fastapi javascript typescript postgresql python kotlin react refunds testing screensharing').split(' ');
function oneEdit(a,b){
  if(a.length>b.length)return oneEdit(b,a);
  if(b.length-a.length>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
export function correct(model,input){
  return normalize(input).replace(/\b[a-z]{4,}\b/g,word=>{
    if(Object.hasOwn(model.coefficients,'='+word)||terms.includes(word))return word;
    const matches=terms.filter(term=>oneEdit(word,term));
    return matches.length===1?matches[0]:word;
  });
}
export function features(words){
  const weights=new Map();
  words.forEach((word,i)=>{
    weights.set('='+word,2.7);
    if(i)weights.set(words[i-1]+' '+word,1.7);
    const str='^'+word+'$';
    for(let j=0;j+3<=str.length;j++)weights.set(str.slice(j,j+3),.95);
  });
  return Object.fromEntries(weights);
}
