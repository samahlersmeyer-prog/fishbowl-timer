/* Punchline, Pass It On, Mind Meld, Closest Guess and Two Truths played start to finish with N phones, plus the grouped menus */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer",N=+process.argv[2]||5,ONLY=process.argv[3]||"";
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const watch=(p,n)=>{p.on("pageerror",e=>errs.push(n+" "+e.message));p.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push(n+" console "+m.text()))};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();watch(T,"TV");await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);
global.errs=errs;global.dbg=async()=>console.log("TV state",JSON.stringify(await ev(()=>[st.innerText.slice(0,200),room.players.map(p=>p.name+" "+p.view.v+" "+(p.view.msg||p.view.q)+" on="+p.on+" away="+!!p.away),!!game,!!W])));
const S=n=>T.screenshot({path:`/tmp/t/y${N}-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/y${N}-pad-${n}.png`});
const tvfit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth]);ok(r[0]<=r[1]+2&&r[2]<=1280,n+" fits the TV "+r)},padfit=async(p,n)=>{const r=await p.evaluate(()=>[m.scrollHeight,m.clientHeight,document.documentElement.scrollWidth]);ok(r[0]<=r[1]+1&&r[2]<=375,n+" fits the phone "+r)};
await S("lobby0");await tvfit("lobby, nobody in");
const P=[];for(let i=0;i<N;i++){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();watch(p,"P"+i);await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",i===1?"<b>P1":"P"+i);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);await S("lobby");await tvfit("lobby");
/* menus */
ok(await P[0].locator(".opts button").count()===await T.evaluate(()=>GAMES.length),"menu has every game");await PS(P[0],"menu");
ok(await P[0].evaluate(()=>[...m.querySelectorAll(".opts button")].every(b=>b.offsetHeight>=48)),"menu tap targets are 48px or more");
await P[0].evaluate(()=>m.scrollTop=9999);await sl(100);await PS(P[0],"menu-end");ok(await P[0].evaluate(()=>{const l=[...m.querySelectorAll(".opts button")].pop().getBoundingClientRect();return l.bottom<=m.getBoundingClientRect().bottom+1}),"last game can be scrolled into view");
ok(await T.locator("[data-g]").count()===19,"TV lobby has 19 tiles");
if(N===5){const extra=await ev(()=>{const keep=room.players.slice();for(let i=0;i<9;i++)room.players.push({id:"zz"+i,name:"Fake"+i,av:"🦊",num:100+i,score:0,on:true,ctl:[]});changed();return 1});await sl(600);await S("lobby14");await tvfit("lobby with 14");await ev(()=>{room.players=room.players.filter(p=>!p.id.startsWith("zz"));changed()});
 await T.setViewportSize({width:1920,height:1080});await sl(500);await S("lobby1080");ok(await ev(()=>document.documentElement.scrollHeight<=innerHeight+2),"lobby fits 1920x1080");await T.setViewportSize({width:1280,height:720});await sl(400)}
const start=async t=>{await ev(t=>{seen.delete(t);const i=GAMES.findIndex(g=>g.t.includes(t));seen.delete(GAMES[i].t);play(i)},t);await sl(1800);await tvfit(t+" rules");await S(t.split(" ")[0]+"-rules");await PS(P[0],t.split(" ")[0]+"-rules");await ev(()=>W.finish())};
const pts=()=>ev(()=>room.players.map(p=>p.score));
const end=async()=>{await ev(()=>{game&&(game.quit=true);W&&W.quit()});await T.waitForFunction(()=>!game);await sl(900);
 for(const p of P)if(await p.locator("#name").count()){await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});await sl(900)}};
const has=(i,sel)=>P[i].locator(sel).count();
/* type into every open text box until nothing is left to answer; skip lists phones that stay quiet */
const type=async(f,{skip=[],until,shot}={})=>{let shotDone=!shot,t0=Date.now();
 while(!await until()&&Date.now()-t0<40000){for(let i=0;i<N;i++){if(skip.includes(i))continue;const x=P[i].locator("form input:not([readonly])");if(!await x.count())continue;const q=await P[i].locator("main h2").innerText().catch(()=>"");
   if(!shotDone){shotDone=true;await PS(P[i],shot);await padfit(P[i],shot)}
   await x.fill(String(f(i,q)),{timeout:700}).then(()=>P[i].click("form .go",{timeout:700})).catch(()=>{})}await sl(150)}};
const tap=async(i,n=0)=>{await P[i].locator(".opts button").nth(n).click({timeout:8000})};
const scribble=p=>p.evaluate(async()=>{const c=document.querySelector("canvas"),sl=ms=>new Promise(r=>setTimeout(r,ms));c.setPointerCapture=()=>{};const pe=(t,u,v)=>{const b=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:b.left+b.width*u,clientY:b.top+b.height*v}))};pe("pointerdown",.2,.5);for(let k=0;k<=20;k++){pe("pointermove",.2+k*.03,.5+.3*Math.sin(k/3));await sl(15)}pe("pointerup",.8,.5)});
const run=n=>!ONLY||ONLY.includes(n);

if(run("punch")){ /* ---- Punchline ---- */
await start("Punchline");for(const p of P)await p.waitForSelector("form input",{timeout:9000});await sl(500);await S("punch-write");await tvfit("punch write");
const quiet=N>3?N-1:-1; /* one phone never answers */
await type((i,q)=>i===1?"<b>bold</b> "+q.slice(0,20):"Joke from number "+i+" that goes on a good long while",{skip:[quiet],until:async()=>quiet<0?await ev(()=>!/Write something/.test(st.innerText)):await ev(n=>recent.size>=n,N-1),shot:"punch-write"});
if(quiet>=0)await ev(()=>W.finish());
let faces=0,solo=0,voted=false,dropped=false,t0=Date.now();
while(Date.now()-t0<150000){
 const h=await ev(()=>st.innerText);if(/The final/.test(h))break;if(/Round 2/.test(h)&&!voted){voted=true;await S("punch-round2");await type((i)=>"Second joke "+i,{until:async()=>!!await ev(()=>/funnier|Only one|Great minds/.test(st.innerText))})}
 if(/Which one is funnier/.test(h)){faces++;await sl(500);if(faces===1){await S("punch-vote");await tvfit("punch vote");ok(await ev(()=>!st.querySelector(".tiles small")),"no names while voting");ok(await ev(()=>!st.querySelector(".tiles b")),"a name or answer with <b> stays text on the TV")}
  const v=[];for(let i=0;i<N;i++)if(await has(i,".opts button:not(.sel)")&&await has(i,".opts.done")===0)v.push(i);
  if(faces===1){ok(v.length===N-2,"the two authors can't vote: "+v.length+" voters");await PS(P[v[0]],"punch-vote");await padfit(P[v[0]],"punch vote")}
  const b0=await pts();for(const i of v)await tap(i,0).catch(()=>{});await T.waitForSelector(".tiles small",{timeout:25000});await sl(500);
  const g=(await pts()).map((x,i)=>x-b0[i]),m=/Double/.test(await ev(()=>st.innerText))?2:1;
  if(faces===1){await S("punch-result");await tvfit("punch result");const want=v.length>=2?1250:1000;ok(g.filter(x=>x).length===1&&g.some(x=>x===want||x===want*m),"unanimous vote pays "+want+": "+g.join())}
  if(!dropped){dropped=true;await ev(()=>{const p=room.players[room.players.length-1];p.on=false;setTimeout(()=>{p.on=true;changed()},3000)})}
  await ev(()=>W&&W.finish());await sl(300);continue}
 if(/Only one answer/.test(h)&&!solo){solo=1;await S("punch-solo");await tvfit("punch solo");await ev(()=>W&&W.finish())}
 await sl(200)}
ok(faces>=(N>8?N/2-2:N-2),"face-offs played: "+faces);
for(const p of P)await p.waitForSelector("form input:not([readonly])",{timeout:12000});
await type(i=>i===1?"<b>hi</b>":"Final answer "+i+" with a few more words on the end",{until:async()=>!!await ev(()=>/Vote for your favorite/.test(st.innerText)),shot:"punch-final"});
await sl(600);await S("punch-final-vote");await tvfit("punch final vote");await PS(P[0],"punch-final-vote");await padfit(P[0],"punch final vote");
ok(await has(0,".opts button")===N-1,"can't vote for your own final answer");ok(await ev(()=>!st.querySelector(".tiles b")),"final answers are escaped");
{const b0=await pts();for(let i=0;i<N;i++)await tap(i,0);await T.waitForSelector(".tiles small",{timeout:12000});await sl(500);await S("punch-final-result");await tvfit("punch final result");const g=(await pts()).map((x,i)=>x-b0[i]);ok(g.reduce((a,b)=>a+b,0)===300*N,"300 a vote: "+g.join())}
await end()}

if(run("pass")){ /* ---- Pass It On ---- */
await start("Pass It On");for(const p of P)await p.waitForSelector(".opts button",{timeout:9000});await sl(400);await S("pass-pick");await tvfit("pass pick");await PS(P[0],"pass-pick");await padfit(P[0],"pass pick");
for(let i=0;i<N;i++)await tap(i,0);
const steps=N<5?2:4,gone=N>3?N-1:-1;
for(let s=1;s<=steps;s++){
 if(s%2){for(let i=0;i<N;i++)if(!(i===gone&&s>1))await P[i].waitForSelector("canvas",{timeout:15000});await sl(300);if(s===1){await S("pass-draw");await tvfit("pass draw");await PS(P[0],"pass-draw")}
  /* player 0 leaves one picture blank */
  await Promise.all(P.map((p,i)=>(i===0&&s===1)||(i===gone&&s>1)?0:scribble(p)));await sl(1200);await ev(()=>W.finish())}
 else{await T.waitForSelector("text=Type your best guess",{timeout:15000});for(let i=0;i<N;i++)if(!(i===gone&&s>2))await P[i].waitForSelector("form input:not([readonly])",{timeout:15000});await sl(400);
  if(s===2){await S("pass-guess");await tvfit("pass guess");const pics=[];let wild=0;for(let i=0;i<N;i++){pics.push(await has(i,"img.pic"));wild+=await has(i,"text=Take a wild guess")}ok(pics.filter(x=>x).length===N-1&&wild===1,"guessers see the drawing, the blank one says guess wildly "+pics.join("")+" "+wild);
   const k=pics.lastIndexOf(1);await PS(P[k],"pass-guess");await padfit(P[k],"pass guess");ok(await P[k].evaluate(()=>{const r=m.querySelector("img.pic");return r.offsetHeight<=innerHeight*.35&&r.src.length<30000}),"drawing is small enough "+await P[k].evaluate(()=>m.querySelector("img.pic").src.length));
   await P[1].setViewportSize({width:375,height:400});await sl(200);await PS(P[1],"pass-guess-keyboard");await P[1].setViewportSize({width:375,height:667});
   if(gone>=0)await ev(()=>room.remove(room.players[room.players.length-1]))}
  /* player 2 types the phrase the drawing came from: a match */
  const from=await ev(()=>{const p=room.players.find(p=>p.name==="P2");return p&&p.view.v==="text"?1:0});
  await type(i=>i===1?"<b>sneaky</b> guess":"guess number "+i,{skip:gone>=0?[gone]:[],until:async()=>!await ev(()=>/Type your best guess/.test(st.innerText))})}}
await T.waitForSelector("text=Book 1 of",{timeout:20000});const b0=await pts();let books=0;
for(let k=0;k<N;k++){await T.waitForSelector(`text=Book ${k+1} of`,{timeout:25000});books++;if(k<2){await T.waitForFunction(n=>st.querySelectorAll(".wall figure").length===n,steps,{timeout:16000});await sl(500);await S("pass-book"+(k+1));await tvfit("pass book "+(k+1));ok(await ev(()=>!st.querySelector(".wall b:not(figcaption b)")&&!st.querySelector(".said div b")),"guesses are escaped")}await ev(()=>W.finish());await sl(250)}
ok(books===N,"every book was shown");
await T.waitForSelector("text=Which book was the funniest",{timeout:9000});await sl(900);await S("pass-vote");await tvfit("pass vote");const who=gone>=0?N-1:N;await P[0].waitForSelector(".opts button");await PS(P[0],"pass-vote");await padfit(P[0],"pass vote");
{const b1=await pts();for(let i=0;i<who;i++)await tap(i,0);await T.waitForSelector("text=The votes are in",{timeout:25000});await sl(500);await S("pass-result");await tvfit("pass result");const g=(await pts()).map((x,i)=>x-b1[i]);ok(g.every(x=>x%(100*who)===0)&&g.some(x=>x),"100 a vote for everyone on the book: "+g.join())}
await end()}

if(run("meld")){ /* ---- Mind Meld ---- */
await start("Mind Meld");const rounds=Math.min(6,N);
const giver=async()=>{for(let k=0;k<80;k++){for(let i=0;i<N;i++)if(await has(i,".line"))return i;await sl(150)}return -1};
let g=await giver();await sl(300);await S("meld-clue");await tvfit("meld clue");await PS(P[g],"meld-giver");await padfit(P[g],"meld giver");
const target=await ev(()=>room.players.find(p=>p.view.mark!=null).view.mark);ok(target>=6&&target<=94,"target "+target);
await P[g].click("button.go");const others=[...Array(N).keys()].filter(i=>i!==g);
for(const i of others)await P[i].waitForSelector("input[type=range]",{timeout:9000});await sl(300);await PS(P[others[0]],"meld-dial");await padfit(P[others[0]],"meld dial");await S("meld-guess");
ok(await P[others[0]].evaluate(()=>m.querySelector("input[type=range]").offsetHeight>=44),"slider is at least 44px");
{const b0=await pts(),want=[];for(let k=0;k<others.length;k++){const d=[0,8,15,40][k%4],v=target+d<=100?target+d:target-d;want.push(d<=4?500:d<=10?300:d<=18?100:0);const p=P[others[k]];await p.locator("input[type=range]").fill(String(v));await p.click("button.go")}
 await T.waitForSelector(".spots span",{timeout:12000});await sl(700);await S("meld-reveal");await tvfit("meld reveal");const gain=(await pts()).map((x,i)=>x-b0[i]),avg=Math.round(want.reduce((a,b)=>a+b,0)/want.length/10)*10;
 ok(others.every((i,k)=>gain[i]===want[k])&&gain[g]===avg,"meld scoring "+gain.join()+" giver "+avg)}
await ev(()=>W.finish());
g=await giver();await ev(()=>W.finish());for(let i=0;i<N;i++)if(i!==g)await P[i].waitForSelector("input[type=range]",{timeout:9000});
/* all the same spot: the faces have to stack */
for(let i=0;i<N;i++)if(i!==g){await P[i].locator("input[type=range]").fill("100");await P[i].click("button.go")}
await T.waitForSelector(".spots span",{timeout:12000});await sl(700);await S("meld-stack");await tvfit("meld stacked");
await ev(()=>W.finish());g=await giver();await ev(()=>{const p=room.players.find(p=>p.view.mark!=null),iv=setInterval(()=>p.on=false,20);setTimeout(()=>{clearInterval(iv);p.on=true;changed()},1500)});
await T.waitForSelector("text=The clue giver dropped out",{timeout:5000});ok(true,"a dropped clue giver skips the round");await S("meld-gone");await tvfit("meld gone");await sl(2500);await end()}

if(run("closest")){ /* ---- Closest Guess ---- */
await start("Closest");for(const p of P)await p.waitForSelector("form input[inputmode=numeric]",{timeout:9000});await sl(400);await S("closest-q");await tvfit("closest question");await PS(P[0],"closest-q");await padfit(P[0],"closest question");
await P[0].fill("form input","ten");await P[0].click("form .go");ok(await P[0].locator(".err").innerText()==="Numbers only"&&await ev(()=>!recent.size),"words are refused on the phone");await PS(P[0],"closest-err");
const ans=await ev(()=>GUESS.find(g=>g[0]===st.querySelector("h2").textContent)[1]);
{const b0=await pts();for(let i=0;i<N;i++){await P[i].fill("form input",(i===0?ans:ans+i*1000).toLocaleString("en-US"));await P[i].click("form .go")}
 await T.waitForSelector("ol.stand",{timeout:12000});await sl(600);await S("closest-reveal");await tvfit("closest reveal");await PS(P[0],"closest-result");const gain=(await pts()).map((x,i)=>x-b0[i]);ok(gain.join()===[1000,300,100,...Array(N).fill(0)].slice(0,N).join(),"closest scoring "+gain.join());ok(await T.locator("ol.stand li").count()===Math.min(6,N),"up to six listed")}
await ev(()=>W.finish());for(const p of P)await p.waitForSelector("form input:not([readonly])",{timeout:9000});
{await ev(()=>{const p=room.players[room.players.length-1];iv=setInterval(()=>p.on=false,20);setTimeout(()=>{clearInterval(iv);p.on=true;changed()},6000)});const t=Date.now();for(let i=0;i<N-1;i++){await P[i].fill("form input","5");await P[i].click("form .go")}await T.waitForSelector("ol.stand",{timeout:12000});ok(Date.now()-t<9000,"a dropped phone doesn't hold the question");await sl(5000)}
await end()}

if(run("truths")){ /* ---- Two Truths ---- */
await start("Two Truths");for(const p of P)await p.waitForSelector("form input",{timeout:9000});await sl(400);await S("truths-write");await tvfit("truths write");
const lazy=N>3?N-1:-1;
await type((i,q)=>/lie/.test(q)?"LIE from "+i+", I once ate forty tacos in one sitting":(i===1?"<b>true</b> ":"True thing ")+i+" "+q.slice(0,8),{skip:[lazy],until:async()=>lazy<0?await ev(()=>!/Write yours/.test(st.innerText)):await ev(n=>recent.size>=n,N-1),shot:"truths-write"});
if(lazy>=0)await ev(()=>W.finish());
await T.waitForSelector("text=Which one is",{timeout:12000});await sl(700);await S("truths-vote");await tvfit("truths vote");ok(await ev(()=>!st.querySelector(".tiles b")),"truths are escaped");
const author=await ev(()=>room.players.findIndex(p=>p.view.v!=="pick"&&p.view.msg==="Poker face!"));const voters=[...Array(N).keys()].filter(i=>i!==author);
await P[voters[0]].waitForSelector(".opts button");await PS(P[voters[0]],"truths-vote");await padfit(P[voters[0]],"truths vote");
{const b0=await pts(),lieAt=(await T.locator(".tiles div").allTextContents()).findIndex(t=>t.startsWith("LIE"));for(let k=0;k<voters.length;k++)await tap(voters[k],k?(lieAt+1)%3:lieAt);
 await T.waitForSelector(".tiles .yes",{timeout:12000});await sl(600);await S("truths-reveal");await tvfit("truths reveal");const gain=(await pts()).map((x,i)=>x-b0[i]);ok(gain[voters[0]]===500&&gain[author]===200*(voters.length-1),"truths scoring "+gain.join())}
await ev(()=>W.finish());await T.waitForSelector("text=2 of",{timeout:9000});await ev(()=>room.remove(room.players[0]));await sl(1500);await end();
/* nobody finishes */
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Two Truths"));play(i)});await sl(1000);await ev(()=>W.finish());await T.waitForSelector("text=Write yours",{timeout:9000});await sl(600);await ev(()=>W.finish());await T.waitForSelector("text=Not enough answers",{timeout:5000});ok(true,"too few finished: says so and ends");await S("truths-none");await end()}

console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(async e=>{console.log("FAIL",e.message.slice(0,700),JSON.stringify(global.errs));await global.dbg();process.exit(1)});
