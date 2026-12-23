// Keep jokes separate from the factual model. A missing fact or a low score is
// never a reason to tease a visitor. Only match clear, low-stakes requests.
const topics = [
  {
    id:'dating',
    match:[
      /\b(?:his|your|amrit s|amrit ki|uski|iski|teri) (?:girlfriends?|girl friends?|boyfriends?|boy friends?|gf|bf|wife|husband|crush|bandi|love life|relationship status|dating history)\b/,
      /\b(?:have|has|got|many|any|get|find|be) (?:a |an |any |my |your )?(?:girlfriends?|girl friends?|boyfriends?|boy friends?|gf|bf|crush)\b/,
      /\b(?:who (?:is|s|are) (?:amrit|he|you|this guy) dating|(?:is|are) (?:amrit|he|you|u|this guy) (?:still |really )?(?:single|married|dating anyone|taken|in a relationship)(?: or (?:married|taken|single)| right now| bro| yet)?$)/,
      /\b(?:gf|bf|bandi|single|girlfriend) hai(?: kya)?$|^(?:gf|girlfriend|relationship status|love life)$/
    ],
    lines:[
      'Ah, the other kind of commitment history. That repo is private.',
      'I checked the resume twice. Somehow the entire dating section is missing.',
      'Bold of you to assume his love life has a public API.'
    ]
  },
  {
    id:'flirting',
    match:/\b(?:marry me|marry (?:amrit|him|you)|date (?:me|you|amrit|him)|go out with me|flirt with me|kiss me|(?:i|do you) (?:love|luv) (?:you|u|me|amrit)|send (?:me )?nudes|show (?:me )?(?:your )?nudes|what are you wearing|(?:is|are) (?:he|amrit|you|u) (?:hot|cute|sexy|handsome))\b/,
    lines:[
      'From LinkedIn to Tinder in one tab. That’s efficient.',
      'I can arrange a meeting with a project demo. That’s the full extent of my matchmaking powers.'
    ]
  },
  {
    id:'gossip',
    match:/\b(?:spill (?:the )?tea|tell me (?:his|amrit s|your) (?:deepest |darkest |dirty )?secrets?|(?:any|some|the) (?:juicy )?gossip|who s your daddy|who is your daddy|(?:his|your|amrit s) (?:body count|personal life|dirty laundry))\b/,
    lines:[
      'I’m a portfolio assistant with the security clearance of a houseplant. The gossip stays private.',
      'The only drama I can confirm is two refund requests fighting over the same balance.'
    ]
  },
  {
    id:'roast',
    match:/\b(?:roast (?:me|him|amrit|yourself|this site|this website|this portfolio)|make fun of (?:me|him|amrit)|insult me|give me a roast)\b/,
    lines:[
      'There’s an astronaut in the middle of this portfolio and somehow this conversation is the thing that went furthest off course.',
      'Somewhere, a perfectly good “View projects” button is wondering what it did wrong.'
    ]
  },
  {
    id:'heckling',
    match:/^(?:(?:why |how )?(?:are you|are u|do you|you are|you re|you|u r|ur|u|is he|he is|he s|is amrit|amrit is|amrit|this (?:bot|site|chatbot|website|portfolio) is|what) )?(?:(?:such|so|a|an|really|just|very|totally|fucking|bloody) )*(?:stupid|idiot|dumb|ugly|dumbass|useless|trash|garbage|pathetic|boring|moron|loser|noob|bad|terrible|awful|lame|shitty|clown|sucks?|suck|crap|bakwas|bekar)(?: (?:bot|ai|chatbot|developer|coder|website|portfolio|site|at this|or what|lol|bro|man|af))?$/,
    lines:[
      'A one-line bug report with no steps to reproduce. My favorite.',
      'Excellent. I’ll put that in the feedback folder marked “vivid, but hard to act on.”',
      'I’d ask for a second opinion, but the astronaut has been remarkably quiet.'
    ]
  },
  {
    id:'rude',
    match:/^(?:shut (?:the (?:hell|fuck) )?up|stfu|f+u+c+k+ (?:you|u|off|this)|f off|go to hell|screw you|i hate (?:you|u|this bot)|wtf|bsdk|chup kar|(?:tu |tum )?(?:pagal|bewakoof) (?:hai|ho)(?: kya)?)(?: (?:bot|bro|dude|idiot|man))?$/,
    lines:[
      'A pleasure doing business with you, too.',
      'I’ll give you a moment to polish that opening line.'
    ]
  },
  {
    id:'homework',
    match:/\b(?:do|finish|complete|solve|write) (?:all )?(?:my|this|the|me a) (?:homework|assignment|exam|essay|maths? homework|home work)\b|\b(?:mera|meri) (?:homework|assignment) (?:kar|likh)\b/,
    lines:[
      'Shall I also raise my hand when they call your name?',
      'I admire the delegation. I’m afraid the assignment still has your name on it.'
    ]
  },
  {
    id:'entertainment',
    match:/\b(?:tell|give|show|send|crack|make|say) (?:me |us )?(?:a |another |some )?(?:funny |good |bad |dark |dad |programming )?(?:jokes?|memes?|something funny)\b|\b(?:make me laugh|entertain me|joke suna\w*)\b|^jokes?$/,
    lines:[
      'A developer said, “I’ll just make one tiny change before bed.” That’s the whole joke.',
      'A bug walks into a bar. The bartender says, “That’s odd, you weren’t here in testing.”',
      'My favorite piece of fiction is a commit message that says “final fix.”'
    ]
  },
  {
    id:'performance',
    match:/\b(?:sing (?:me |us )?(?:a |another )?song|dance for me|can (?:you|u) (?:sing|dance)|(?:write|recite) (?:me )?(?:a |some )?(?:poem|poetry|rap|song)|gaana suna\w*)\b|^(?:sing|dance)$/,
    lines:[
      'My audition tape is three seconds of a cursor blinking. The judges called it “technically a performance.”',
      'I’d love to. Unfortunately, my entire stage presence is a small blue dot.'
    ]
  },
  {
    id:'takeout',
    match:/\b(?:order|deliver|send|bring|get|buy|make) (?:me |us )?(?:a |some |a large )?(?:pizza|burger|biryani|coffee|sandwich|chai)\b|\b(?:his|amrit s|your) favou?rite (?:food|pizza|snack|dish)\b/,
    lines:[
      'I could offer you cookies, but then we’d need a consent banner.',
      'I checked the menu. It’s still just Home, Projects, About and Skills.'
    ]
  },
  {
    id:'money',
    match:/\b(?:send|lend|give|pay|transfer) (?:me|us) (?:some |a little )?(?:money|cash|bitcoin|rupees|bucks|\d+ (?:rupees|dollars|bucks))\b|\b(?:paise|paisa) (?:de|do|bhej)\b/,
    lines:[
      'Great timing. The only money in this portfolio is simulated, and even that has a test suite.',
      'I can offer you a very generous amount of imaginary money. CardPay is a simulator.'
    ]
  }
];

// Prefer a plain answer for mixed requests, reported abuse and sensitive subjects.
// Match phrases on the original words, before typo correction can change intent.
const serious=/\b(?:help|abuse|abusive|assault|stalk\w*|grievance|struggl\w*|victim|harass\w*|bully\w*|discriminat\w*|hurt|threat\w*|unsafe|suicid\w*|self harm|lonely|scared|sad|anxiety|depress\w*|kill|violence|health|grief|died|report|racis\w*|sexism|called me|said to me)\b/;
const work=/\b(?:r[eé]sum[eé]|cv|job|hir\w*|recruit\w*|intern\w*|interview\w*|experience|skills?|role|positions?|salary|compensation|ctc|availability|education|degree|college|team|projects?|demo|github|linkedin|contact|email|phone|code|coding|security|build|built|bugs?|errors?|troubleshoot|issues?|apps?|api|vizor|card ?pay|folio|luvdo)\b/;

export function banter(input,last){
  const text=input.normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim()
    .replace(/^(?:(?:hey|hi|hello|yo|bro|bhai|please|pls|lol|lmao) )+/,'')
    .replace(/ (?:please|pls|lol|lmao)$/,'');
  if(!text||serious.test(text)||work.test(text))return null;
  const repeat=last&&/^(?:another(?: one)?|one more|again|got another one)$/.test(text);
  const topic=topics.find(({id,match})=>{
    if(repeat)return id===last.topic;
    return Array.isArray(match)?match.some(pattern=>pattern.test(text)):match.test(text);
  });
  if(!topic)return null;
  const index=last?.topic===topic.id?(last.index+1)%topic.lines.length:0;
  return {text:topic.lines[index],state:{topic:topic.id,index}};
}
