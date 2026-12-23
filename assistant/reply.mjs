// Build the final, selectable answer first. Only the temporary visual copy is typed.
const highlights=/\b(?:Amrit Kumar Gupta|VIZOR|CardPay|Folio|Luvdo|WebRTC|IBM PBEL|B\.Tech|Lucknow, India|2027|full-stack developer|four-person team|screen sharing|(?:[\d,]+) (?:local tests|Android tests|simultaneous (?:refund )?requests|journal entries|postings))\b/g;

function paragraph(text,emphasize){
  const node=document.createElement('p');
  let start=0;
  if(emphasize){
    const used=new Set();
    for(const {0:phrase,index} of text.matchAll(highlights)){
      if(used.has(phrase))continue;
      if(index>start)node.append(text.slice(start,index));
      const strong=document.createElement('strong');
      strong.textContent=phrase;
      node.append(strong);
      start=index+phrase.length;
      used.add(phrase);
      if(used.size===2)break;
    }
  }
  if(start<text.length)node.append(text.slice(start));
  return node;
}

export function renderAnswer(result){
  const answer=document.createElement('div');
  answer.className='answer';
  for(const part of result.text.split(/\n\n+/)){
    // Separate the direct answer from longer supporting details.
    const split=part.length>150?part.search(/[.!?] (?=[A-Z])/):-1;
    if(split>=32&&part.length-split>44){
      answer.append(paragraph(part.slice(0,split+1),true),paragraph(part.slice(split+2),true));
    }else answer.append(paragraph(part,true));
  }
  for(const [title,detail] of result.items||[]){
    const point=document.createElement('div');
    point.className='answer-point';
    const heading=document.createElement('strong');
    heading.textContent=title;
    point.append(heading,paragraph(detail,false));
    answer.append(point);
  }
  return answer;
}

// Reveal whole words at a time, including their original whitespace and markup.
// Timing uses elapsed time so a busy browser can catch up without a timer per word.
export function typeAnswer(reply,content,scroller,onComplete){
  const draft=content.cloneNode(true);
  draft.classList.add('typing');
  draft.setAttribute('aria-hidden','true');
  const walker=document.createTreeWalker(draft,NodeFilter.SHOW_TEXT);
  const chunks=[];
  let duration=0;
  while(walker.nextNode()){
    const node=walker.currentNode;
    const block=node.parentElement.closest('p, .answer-point > strong');
    for(const word of node.data.match(/\s*\S+\s*|\s+/gu)||[]){
      chunks.push({node,block,word,at:duration});
      const token=word.trim();
      if(token)duration+=38+Math.min(32,token.length*3)+(/[.!?]$/.test(token)?86:/[,)]$/.test(token)?28:0);
    }
    node.data='';
  }
  for(const block of draft.querySelectorAll('p, .answer-point, .answer-point > strong'))block.hidden=true;
  reply.append(draft);
  let index=0,frame=0,cursor=null;
  const start=performance.now();
  const speed=Math.max(1,duration/3600);
  const atBottom=()=>scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<18;

  function finish(){
    cancelAnimationFrame(frame);
    const follow=atBottom();
    draft.replaceWith(content);
    onComplete(follow);
  }
  function paint(now){
    const elapsed=(now-start)*speed;
    if(elapsed>=duration){finish();return}
    if(chunks[index]?.at<=elapsed){
      const follow=atBottom();
      while(index<chunks.length&&chunks[index].at<=elapsed){
        const {node,block,word}=chunks[index++];
        if(cursor!==block){
          cursor?.classList.remove('typing-tail');
          cursor=block;
          block.parentElement.hidden=false;
          block.hidden=false;
          block.classList.add('typing-tail');
        }
        node.appendData(word);
      }
      if(follow)scroller.scrollTop=scroller.scrollHeight;
    }
    frame=requestAnimationFrame(paint);
  }
  paint(start);
  return ()=>finish();
}
