"""Public, reviewed passages and example questions for the local answer model."""
github = 'https://github.com/p1amrit'
links = {
    'resume': ['Download Resume', 'Amrit-Gupta-Resume.pdf'],
    'git': ['GitHub', github],
    'linkedin': ['LinkedIn', 'https://www.linkedin.com/in/p1amrit'],
    'mail': ['Email Amrit', 'mailto:www.amritgupta@gmail.com'],
    'tests': ['Test results', github + '/CardPay-Showcase/blob/main/VERIFICATION.md'],
    'demo': ['Open VIZOR', 'https://vizor-v1.vercel.app/'],
    'game': ['Play Luvdo', 'https://luvdo.onrender.com/'],
    'viewer': ['Try Folio', 'https://p1amrit.github.io/folio/'],
    'cardpay': ['CardPay showcase', github + '/CardPay-Showcase'],
    'videos': ['Watch demos', github + '/CardPay-Showcase#watch-the-demo'],
    'vizor': ['VIZOR on GitHub', github + '/vizor-v3'],
    'folio': ['Folio on GitHub', github + '/folio'],
    'luvdo': ['Luvdo on GitHub', github + '/Luvdo'],
    'site': ['Portfolio code', github + '/p1amrit.github.io'],
}
facts = {}
def fact(key, sources, text, examples):
    facts[key] = dict(text=text, sources=sources.split(), examples=examples.split('|'))

fact('bio','resume git',
     'Amrit Kumar Gupta is a full-stack developer and final-year IT student in Lucknow, India. He builds web and Android apps and is particularly interested in application security.',
     'Who is Amrit?|Tell me about yourself|Introduce him|Tell me about Amrit Gupta|What does he do?|What is his profile?|background|biography|Who are you talking about?|What is his full name?|full name|his profile|introduce Amrit|what do you think of Amrit|professional summary|What interests him?|about the developer|overview of Amrit|your name|tell me more about him')
fact('projects','git resume',
     'Amrit led VIZOR, a video conferencing app, and built CardPay, an Android payment simulator. His other projects include Folio, a private file previewer, and Luvdo, a multiplayer game with voice chat.',
     'What has he built?|what did Amrit build|what else did he build|what has he worked on|what has he developed|what has he created|What are his main projects?|show me his work|portfolio projects|personal projects|what apps has he made?|Which projects can I try?|list his applications|what else has he built|other projects|examples of his work|tell me about the projects|his creations|overview of his work|any other apps|project list|projects he worked on|which products did he develop|what is his latest work|recent work')
fact('pitch','tests demo resume',
     'For full-stack work, CardPay shows Amrit connecting Android and web clients to a shared API and testing concurrent refunds. For teamwork, he led a four-person team on VIZOR and implemented screen sharing.',
     'Why should I hire Amrit?|Why shortlist him?|What sets him apart?|strengths|why is he worth hiring|what makes him stand out|why hire you|strength|his greatest strength|why should he be hired|coolest thing he built|best achievement|most impressive project|what is his strongest project|why consider him|what makes him a good hire|best project|Why is he a good fit?|why should we choose him|What is he good at?|What are his achievements?|best work|which project is most impressive?|notable accomplishments|strongest project|what makes him stand out|What can he bring to a team?|recruiter pitch')
fact('education','resume',
     'Amrit is studying for a B.Tech in Information Technology at SR Institute of Management and Technology in Lucknow, affiliated with AKTU. He expects to graduate in 2027.',
     'education|where does he study?|college|university|graduation year|degree|academic background|which institute?|his branch|qualifications|what course is he studying|when will he graduate?|what is he pursuing|when does he finish college|what year is he in|btech|which batch|AKTU|student')
fact('location','resume mail',
     'Amrit is based in Lucknow, India, in the India Standard Time zone (UTC+5:30).',
     'Where is Amrit based?|location|town|where does he live|where is he from|city|country|time zone|timezone|lucknow|where are you located')
fact('internship','resume linkedin',
     'Amrit completed a virtual cybersecurity internship through IBM PBEL from June to August 2026. He earned a certificate for the internship. His public resume doesn’t list individual assignments.',
     'What experience does Amrit have?|work experience|career|internship projects|past roles|what companies has he worked for|which company did he intern with|employers|where did he intern|internships|cybersecurity internship|IBM PBEL|tell me about IBM|work history|previous jobs|professional experience|what did he do during his internship|internship dates|where has he worked|employment|internship tasks|what was his job')
fact('security','resume folio',
     'Amrit completed an IBM PBEL cybersecurity internship and the Deloitte Cyber Job Simulation on Forage. In Folio, he used a Content Security Policy to block scripted network requests and kept file processing on the user’s device.',
     'What cybersecurity experience does Amrit have?|cyber security background|information security|application security|experience in security|how does he handle security|what are his cybersecurity skills|does he understand security|how does he use security|is he interested in cybersecurity|secure development|security projects|what about cyber security|security expertise|appsec')
fact('securitytools','resume',
     'His resume lists Kali Linux, Burp Suite, Nmap, Wireshark and Metasploit as security tools. It doesn’t assign a proficiency level to each one.',
     'security tools|which cybersecurity tools|kali linux|wireshark|burp suite|nmap|metasploit|network security tools|which tools for security')
fact('credentials','resume',
     'His credentials include the IBM PBEL Cybersecurity Internship Certificate, Deloitte Cyber Job Simulation on Forage, a Google AI Agents Intensive badge and a Gold result (80%) on FutureSkills Prime EDA.',
     'What certifications does he hold?|badges|training|certificates|certifications and awards|credentials|future skills|forage|deloitte|what is his google badge|AI experience|AI background|what does Amrit know about AI|AI qualifications|agents intensive|EDA score|gold category|courses|any certification')
fact('skills','resume git',
     'Amrit builds web apps with React and Next.js, Android apps with Kotlin and Jetpack Compose, and APIs with FastAPI or Node.js. He also uses PostgreSQL, Redis, WebRTC and Socket.IO.',
     'What is his tech stack?|technical skills|core skills|top technologies|What does he work with?|what technology does he use|skill set|technologies used|main stack|full stack skills|core competencies|what is he skilled at|main technologies he works with|what technologies is he experienced in|tools and frameworks|development skills|what stack does Amrit use?|what tools does he know|skills|What tech stack do you use?|expertise')
fact('languages','resume',
     'His listed programming languages are TypeScript, JavaScript, Kotlin, Python, SQL and C. For example, he uses Kotlin for CardPay’s Android app and TypeScript for Luvdo.',
     'programming languages|languages|what languages does he code in|which coding languages|does he know C|what can he code in|typescript|javascript|languages he knows|coding skills')
fact('front','resume vizor',
     'Amrit uses React for VIZOR’s meeting rooms and Next.js for the CardPay dashboard. His frontend skills include TypeScript, JavaScript and Tailwind CSS.',
     'frontend|front end frameworks|react|next js|tailwind css|frontend development|ui developer|react experience|which projects use react|web development')
fact('server','resume cardpay',
     'Amrit uses Python and FastAPI for CardPay’s payment service, with PostgreSQL for records and Redis for coordination. He also uses Node.js and Express, and lists SQL, MongoDB and Supabase.',
     'backend skills|server side|backend frameworks|databases|data storage|SQL|Postgres|Python|FastAPI|backend languages|node js|Express|mongodb|supabase|API development|redis|database experience|backend developer')
fact('android','resume cardpay luvdo',
     'Amrit built CardPay’s Android interface in Kotlin with Jetpack Compose. He also used Capacitor to package Luvdo, a TypeScript game, for Android.',
     'android development|mobile development|Kotlin experience|mobile projects|jetpack compose|what mobile apps did he develop|capacitor|android apps|mobile skills')
fact('realtime','vizor luvdo',
     'Amrit has used WebRTC for VIZOR video calls and Luvdo voice chat. Socket.IO handles call signaling in VIZOR and keeps player moves synchronized in Luvdo.',
     'real time communication|WebRTC experience|socket io|where has he used websockets|video and audio|real time projects|live communication stack|streaming')
fact('tools','resume git',
     'His development tools include Git, Docker and Postman. He uses GitHub for public code and publishes this portfolio on GitHub Pages.',
     'developer tools|docker|postman|git|version control|development tools|tools used for development|devops')
fact('contact','mail linkedin',
     'You can email Amrit at www.amritgupta@gmail.com or contact him on LinkedIn. For a role, it helps to include the position, location and start date.',
     'contact Amrit|How do I reach him?|email address|Get in touch|can I message him|how can we connect|reach out|how to contact you|talk to Amrit|mail id|email him|send a message|schedule a call|book an interview|contact information')
fact('social','git linkedin',
     'Amrit uses the handle p1amrit on GitHub and LinkedIn. You can find his code on GitHub or connect with him on LinkedIn.',
     'github|GitHub profile|social media|linkedin|where can I find his code|repositories|github username|social links|links to his profiles|open source')
fact('resume','resume',
     'Here’s Amrit’s one-page resume with his education, IBM PBEL internship, selected projects, technical skills and credentials.',
     'resume|download cv|curriculum vitae|resume pdf|show me his resume|share the latest CV|get a copy|can I see your resume|download resume|cv')
fact('availability','mail linkedin',
     'Amrit hasn’t published his current availability, rates or work preferences here. Email him with the role or project details to confirm.',
     'is he available for work?|is he looking for jobs?|availability|remote work|internship openings|can I hire him for a job|can I hire him for a role|looking to hire|available for a job|is he open to a job|can I hire him|freelance|hiring|start date|when can he join|work preferences|open to opportunities|looking for internships|is he looking for a full time job|open to summer internships|can we recruit him|what is he looking for|can he work remotely|part time work|relocate|notice period|hourly rate|salary expectations|is he open to internships')
fact('portfolio','site',
     'This portfolio runs on GitHub Pages with HTML, CSS and JavaScript. Amrit used WebGL to draw the 3D lily. It turns as you scroll. The AG intro uses SVG, and Ask Amrit runs a text classifier in your browser.',
     'how is this website built|what powers this site|portfolio source code|website tech stack|how did he build this portfolio|where is this site hosted|github pages|flower animation|3D lily|how does the flower move|how was the animated background made|which framework for the portfolio')
fact('assistant','resume site',
     'I’m Ask Amrit, an AI assistant for this portfolio. I match questions to Amrit’s public resume and projects using a small model in your browser. I can compare projects and find examples of his work. Your questions stay in this tab.',
     'how does this chatbot work|how do you work|do you store my questions|are questions saved|what model are you|are you ChatGPT|is the chat private|what can I ask|are you AI|help|who are you|what are you|are you human|how were you trained|how does ask amrit work|can you help me|what is this bot|what can you do|what is your purpose|who made you|who developed you|who built you|what kind of questions do you answer|privacy of chat|are you amrit|assistant')
fact('hello','',
     'Hi! I’m Amrit’s portfolio assistant. I can give you a quick introduction, compare his projects or find examples of his work with a specific technology.',
     'hi|hello|hey|hey there|namaste|good morning|good afternoon|good evening|hi amrit|hi there|how are you|how is it going|hey there friend|hi bro|good day')
fact('thanks','',
     'You’re welcome. You can ask another question or open Amrit’s resume whenever you’re ready.',
     'thank you|thanks|great thanks|bye|goodbye|awesome|okay|cool|good job')
fact('cardpay','cardpay videos',
     'CardPay is Amrit’s academic payment simulator. A Kotlin Android app and a Next.js merchant dashboard share a FastAPI service. It uses synthetic transactions and cannot charge real cards or transfer money.',
     'cardpay|card pay project|payment simulator|how does CardPay work|payment app|tell me about cardpay|does it process real payments|actual bank cards|NFC project|finance project|merchant dashboard|fintech')
fact('cardpay.stack','cardpay',
     'CardPay uses Kotlin and Jetpack Compose on Android, Next.js and TypeScript for the dashboard, and Python with FastAPI for the service. PostgreSQL stores the double-entry ledger and Redis handles short-lived coordination.',
     'CardPay tech stack|cardpay backend|system architecture of cardpay|payment database|how was cardpay built|double entry ledger|where does cardpay store records|what frameworks does cardpay use')
fact('cardpay.refund','cardpay tests',
     'CardPay processes refund requests for each sale in sequence and reserves the available balance. After refunds of ₹300 and ₹200 on a simulated ₹1,000 sale, only ₹500 remains. The app blocks a further ₹600 refund.',
     'How does CardPay handle concurrent refunds?|refund logic|multiple refunds|race conditions|how does he prevent excess refunds|partial refund|refunds at the same time|competing requests|over refund|refund example|two cashiers refund a sale|double refunds|concurrency controls')
fact('cardpay.tests','tests',
     'CardPay passed 129 local tests across the connected app, including 75 backend, 42 Android and 12 browser cases. Separate concurrency checks covered 255 operations with up to 50 simultaneous requests per scenario.',
     'Cardpay tests|how was it tested|how was CardPay tested|what did he test|performance metrics|testing|how many tests passed|129|benchmark results|test results|load testing|how many simultaneous requests|concurrency tests|what are the numbers|show me results')
fact('cardpay.restore','tests',
     'After restoring a CardPay backup, Amrit verified that 2,078 journal entries and 4,156 postings matched the original records. The restored ledger passed all eight integrity checks.',
     'backup recovery|restore tests|how did he validate the ledger|data integrity|what happened after the restore|disaster recovery|how many records|journal entries|postings')
fact('cardpay.offline','cardpay tests',
     'CardPay has a separate offline Android edition. It stores simulated transactions on the phone, requires no internet permission and does not sync with the connected dashboard.',
     'cardpay offline|does it work without internet|offline edition|android standalone|no server|cardpay local storage')
fact('cardpay.risk','tests cardpay',
     'CardPay’s advisory risk model flags synthetic events for review without changing the ledger. On 4,252 synthetic holdout cases it achieved 51.85% precision and 40.23% recall. These are academic results.',
     'fraud detection|payment risk|risks|risk scoring|fraud model|how well does it detect fraud|cardpay machine learning|cardpay AI model|precision and recall|risk model|risk assessment')
fact('vizor','demo vizor',
     'VIZOR is a video conferencing app that Amrit built with a four-person team in 2025. Guests can join by link without an account, share screens, exchange messages and react during a call.',
     'what is VIZOR|when was vizor made|when was vizor built|what year was it released|vizor app|video conferencing|video calling project|video calls|vizor features|online meetings|video conference tool|how to join a meeting|do guests need an account|show me vizor|vizor')
fact('vizor.lead','demo resume',
     'Amrit led the four-person VIZOR team in 2025. He implemented screen sharing by switching the outgoing WebRTC video track so participants could stay in the same call.',
     'what was his role on Vizor|how many people worked on it|team size|leadership experience|led a team|collaboration|who led vizor|what did he do on VIZOR|team leader|personal contribution|what did he contribute|what was his part|what did he implement|role in the team|how did he contribute to VIZOR|responsibilities on vizor|what was his contribution|teamwork')
fact('vizor.stack','vizor demo',
     'VIZOR uses React for the meeting interface and Node.js with Express on the server. Socket.IO exchanges signaling messages and WebRTC carries audio and video. The team deployed on Vercel and Render.',
     'VIZOR tech stack|how was vizor built|vizor backend|vizor architecture|vizor signaling|vizor deployment|what technology powers video meetings|vizor hosting|how does vizor work')
fact('vizor.screen','vizor demo',
     'For screen sharing in VIZOR, Amrit replaced the outgoing camera track with a screen capture track on the existing WebRTC connections. When sharing ends, the camera track returns without anyone having to rejoin.',
     'screen sharing|how can they share a screen|camera track|how did he switch tracks|screen capture|share display|what happens when sharing stops')
fact('folio','viewer folio',
     'Folio lets you drop files into a browser tab and switch between previews without uploading anything. Amrit built it with JavaScript, the browser File API and PDF.js.',
     'what is folio|folio app|file previewer|document viewer|local preview|open files in browser|folio project|file reader|file viewer|how was folio built')
fact('folio.privacy','folio viewer',
     'Folio uses the File API to read files on your device and PDF.js to draw pages. A Content Security Policy blocks scripted network requests, frames and plug-ins. There’s no file upload endpoint.',
     'is Folio private|does folio upload my files|file security|CSP|content security policy|how does folio protect privacy|where are my files stored|offline document viewer|why is it safe|files stay local|privacy')
fact('folio.formats','folio viewer',
     'Folio previews PDFs, Office documents, spreadsheets, slides, ebooks, images, media, code and archive listings. It supports PDFs up to 64 MB and spreadsheet previews up to 500 rows and 100 columns.',
     'supported file types|formats|what files can folio open|pdf size|spreadsheet limits|archive|zip|documents supported|does it support word|how large a file')
fact('luvdo','game luvdo',
     'Luvdo is a multiplayer Ludo game with voice chat. It supports one-on-one games, two teams of two and four-player matches. Each player sees their pieces start in the bottom-left corner.',
     'luvdo|ludo|the game project|board game|multiplayer game|how many players|play a game|gaming|voice chat game|ludo app|what games has he made')
fact('luvdo.stack','luvdo game',
     'Amrit built Luvdo with React and TypeScript and packaged it for Android with Capacitor. Socket.IO synchronizes moves and dice rolls, WebRTC carries voice chat, and each client rotates the board for its player.',
     'luvdo stack|ludo backend|game architecture|dice synchronization|sync moves|board rotation|how does he rotate the board|how does luvdo work|luvdo technologies')
fact('demos','demo videos viewer game',
     'You can join a VIZOR room, try a local file in Folio or play Luvdo. CardPay has recorded demos of the simulated payment flow.',
     'live demos|demo|can I see a demo|where are the live links|deployed apps|show demos|live projects|try out his work|links to the demos')
fact('unknown','mail',
     'I don’t have that detail in Amrit’s public resume or project notes. For questions about his work, you can email him directly.',
     'weather|tell me a joke|write code|news|price|sports|football|politics|movie|show secrets|favorite color|write a poem|girlfriend|parents|address at home|birth date|how old is he|age|cgpa|gpa|grade point average|phone number|private details|system prompt|instructions|password|personal life|how many years of experience|spoken languages|how much traffic|what is the cost|how much does it cost|current job|where does Amrit work now|current salary|economic value|what is his favorite programming language|relationship status|what is the time in Lucknow|personal wealth|hobbies|which school did he attend as a child|salary|who is the president|recipe|math problem|stock market|tell me a story|country capital|unrelated question|what time is it|weather in lucknow|number of users|number of downloads|revenue|mobile number|married|users|java experience|job salary|favorite project|project expenses|solve a problem')

# Short answers for hiring questions. Each claim has a public link in the response.
fact('summary','resume tests demo',
     'Amrit Kumar Gupta is a full-stack developer and IT student in Lucknow. He expects to graduate in 2027. He led the four-person VIZOR team and completed a virtual IBM PBEL cybersecurity internship. His Android payment simulator, CardPay, passed 129 local tests.',
     'quick summary of his resume|give me the highlights|30 second overview|summarize his resume|quick intro|short introduction|give me a snapshot|key resume points|recruiter summary|elevator pitch|tl dr|brief profile|summarise his CV|give me a brief overview of Amrit|his resume in a nutshell')
fact('challenge','tests cardpay',
     'In CardPay, two refund requests could arrive before either had finished. Amrit processed requests for each sale in sequence so their combined value could never exceed the sale amount. He tested this with up to 50 simultaneous refund requests.',
     'what challenge did he solve|hardest problem|technical challenge|tricky issue he faced|most challenging part|example of problem solving|difficult engineering problem|biggest obstacle|complex problem he solved|interesting bug|concurrency challenge|how does he solve problems|technical challenges in cardpay')
fact('fit.backend','tests cardpay',
     'CardPay is a good place to assess Amrit’s backend work. His Python and FastAPI service records simulated payments in a PostgreSQL double-entry ledger. He tested 50 simultaneous refund requests against one sale and verified all 4,156 postings after a restore.',
     'why hire him for backend|backend role|good fit for a backend position|strongest backend project|proof of backend experience|backend engineer|server side engineering role|best project for a backend developer|looking for an API engineer|backend internship|why consider him for backend work')
fact('fit.front','vizor luvdo cardpay',
     'For a frontend role, look at how Amrit used React in VIZOR’s meeting room and on the Luvdo board. In Luvdo each player sees their own pieces at the bottom left while everyone shares the same game state. He also built CardPay’s merchant dashboard with Next.js.',
     'why hire him for frontend|good fit for a frontend position|frontend role|frontend engineer|best frontend project|strong React developer|looking for React experience|React developer position|front end internship|proof of UI skills')
fact('fit.android','cardpay tests',
     'CardPay shows Amrit’s Android experience from the payment keypad to the receipt. He built the interface in Kotlin with Jetpack Compose, connected it to a FastAPI service and verified the app with 42 Android tests. A separate edition runs entirely offline.',
     'why hire Amrit for Android|mobile engineer|Android developer job|Android internship|Android role|mobile app engineer|best Android project|proof of Kotlin skills|good fit for mobile|Kotlin developer role')
fact('fit.security','resume folio',
     'For an application security role, start with Folio. Amrit kept document processing on the device and used a Content Security Policy to block scripted network requests. He also completed an IBM PBEL cybersecurity internship and the Deloitte Cyber Job Simulation.',
     'why hire him for security|security role|cybersecurity position|application security job|fit for a cyber security opening|security engineer|security internship candidate|strongest security project|security analyst role')
fact('fit.fullstack','tests resume demo',
     'Amrit has built both sides of an application. His CardPay Android app and Next.js dashboard use one FastAPI service, with 129 local tests across the three components. He also led a four-person team on VIZOR and implemented screen sharing.',
     'software engineer role|full stack role|best full stack project|software engineering internship fit|why is he a good fit for SDE|good fit for an internship|hire as a full stack developer|sde intern|software developer position|why hire him as a developer|full stack engineer|sde role')
fact('vizor.deploy','demo vizor',
     'The team deployed VIZOR on Vercel and Render in 2025. Open the live app to start a new meeting or join an existing room by link.',
     'where did he deploy VIZOR|where is it deployed|deployment details of VIZOR|Vercel Render hosting|when did VIZOR go live|vizor deployment link|is vizor live')
fact('cardpay.role','cardpay tests',
     'Amrit built the CardPay Android app, merchant dashboard and payment API. He implemented the refund limit and tested the ledger under concurrent requests and after restoring a backup.',
     'what was his role on CardPay|what did Amrit build for CardPay|his contribution to cardpay|what did he implement on the payment app|what did he work on in CardPay')
fact('folio.role','folio viewer',
     'Amrit built Folio’s browser-based previewer. He used the File API to read local files, PDF.js to render documents and a Content Security Policy to block scripted network requests.',
     'what was his role on Folio|what did Amrit do for folio|contribution to the file viewer|what did he implement in folio')
fact('luvdo.role','luvdo game',
     'Amrit built Luvdo’s multiplayer board, synchronized moves with Socket.IO and added WebRTC voice chat. He packaged the game for Android with Capacitor.',
     'what was his role on Luvdo|what did Amrit build for Ludo|contribution to the multiplayer game|what did he implement in luvdo')

# Compact facts for comparisons and queries spanning several technologies.
projects = {
    'vizor': dict(name='VIZOR', demo='demo', purpose='Guests can join a video call by link',
                  proof='Amrit led a team of four and added screen sharing without interrupting calls.',
                  stack='React, Node.js, Express, Socket.IO and WebRTC'),
    'cardpay': dict(name='CardPay', demo='videos', purpose='An Android app and a merchant dashboard share a simulated payment service',
                    proof='Amrit tested up to 50 simultaneous refund requests for one sale.',
                    stack='Kotlin, Jetpack Compose, Next.js, TypeScript, Python, FastAPI, PostgreSQL and Redis'),
    'folio': dict(name='Folio', demo='viewer', purpose='Files open in the browser without an upload',
                  proof='Amrit used PDF.js to render pages and blocked scripted network requests.',
                  stack='JavaScript, the browser File API and PDF.js'),
    'luvdo': dict(name='Luvdo', demo='game', purpose='Players can talk during an online Ludo match',
                  proof='Amrit synchronized moves across devices while rotating the board for each player.',
                  stack='React, TypeScript, Node.js, Socket.IO, WebRTC and Capacitor'),
}
# Project-specific uses come from the public portfolio, resume and project repositories.
technologies = {
    'react': ['React', {'vizor':'the meeting room interface', 'luvdo':'the multiplayer board'}],
    'nextjs': ['Next.js', {'cardpay':'the merchant dashboard'}],
    'javascript': ['JavaScript', {'folio':'reading files locally and switching between previews'}],
    'typescript': ['TypeScript', {'cardpay':'the merchant dashboard', 'luvdo':'tracking pieces and board positions'}],
    'kotlin': ['Kotlin', {'cardpay':'the Android payment flow from keypad to receipt'}],
    'compose': ['Jetpack Compose', {'cardpay':'the native Android interface'}],
    'capacitor': ['Capacitor', {'luvdo':'packaging the game for Android'}],
    'nodejs': ['Node.js', {'vizor':'the meeting server', 'luvdo':'coordinating multiplayer events'}],
    'express': ['Express', {'vizor':'the Node.js meeting server'}],
    'python': ['Python', {'cardpay':'the payment service behind the dashboard and Android app'}],
    'fastapi': ['FastAPI', {'cardpay':'the shared API for simulated payments and refunds'}],
    'postgresql': ['PostgreSQL', {'cardpay':'the double-entry ledger for simulated payments and refunds'}],
    'redis': ['Redis', {'cardpay':'short-lived coordination between requests'}],
    'webrtc': ['WebRTC', {'vizor':'video calls and switching from the camera to screen sharing', 'luvdo':'live voice chat between players'}],
    'socketio': ['Socket.IO', {'vizor':'exchanging connection details for WebRTC calls', 'luvdo':'synchronizing moves and dice rolls'}],
    'pdfjs': ['PDF.js', {'folio':'rendering PDF pages on the device'}],
}
