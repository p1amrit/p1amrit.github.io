// Shared by the browser and the training script. Keep product names as single words.
const filler = new Set(('a an the and in with on for at to of as from is are do does did will can has have had was were be been how why who what whats which is there me tell show know discuss i im i d we our you your he it they him his this their about give want like please amrit kumar gupta any more s some much also other explain share find anything would could tell get about if just really').split(' '));
export function tokenize(input){
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/\bwhat did (he|you|amrit) do (on|in|for|with)\b/g,'personal contribution ')
    .replace(/\bhow are you\b/g,'hello')
    .replace(/\b(who are you|what are you|how do you work)\b/g,'chatbot identity')
    .replace(/\b(what (does he|does amrit|do you) do|who is (he|amrit)|tell me about (him|amrit|yourself))\b/g,'biography')
    .replace(/\b(card|cyber|web|socket|next|node)[ .-]+(pay|security|rtc|io|js)\b/g,'$1$2')
    .replace(/\b(front|back)[ -]+end\b/g,'$1end').replace(/\bviz[oe]r\b/g,'vizor')
    .replace(/\bludo\b/g,'luvdo').replace(/\b(luv|lu) do\b/g,'luvdo')
    .split(/[^a-z0-9]+/).filter(t=>t&&!filler.has(t));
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
