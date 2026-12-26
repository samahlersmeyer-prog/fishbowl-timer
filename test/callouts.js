/* Callouts: the line-picking rules, then a real face-off, Fibber round and Closest Guess question with 4 phones */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer";
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const watch=(p,n)=>{p.on("pageerror",e=>errs.push(n+" "+e.message));p.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push(n+" console "+m.text()))};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();watch(T,"TV");await T.addInitScript(()=>{window.spokenLog=[];Object.defineProperty(window,"speechSynthesis",{value:{speaking:false,pending:false,speak(u){spokenLog.push(u.text)},cancel(){spokenLog.push("#cancel")},getVoices:()=>[]}})});
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);
const NAMES=["Sam","<b>Al","Junie & Emily","Theo"],P=[];for(const n of NAMES){const p=await(await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true})).newPage();watch(p,n);await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",n);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1200);

/* typed() */
const kinds=(a,i=0,max=60)=>ev(([a,i,max])=>typed(room.players[i],a,max).map(x=>x[0]+(x[1].o?":"+x[1].o:"")),[a,i,max]);
for(const[a,want,i,max]of[["a hat for Theo","names:Theo"],["Emily's feet","names:Junie & Emily"],["Sam the great","self"],["two big farts","potty"],["the Browns again","browns"],["a Costco run","costco"],["rubber chickens","chicken"],["my dad's socks","dad"],["ask Mama","mom"],["I don't know","idk"],["?","idk"],["STOP IT NOW","caps"],["x".repeat(55),"long"],["ox","tiny"]]){const k=await kinds(a,i||0,max);ok(k.includes(want),`typed ${JSON.stringify(a.slice(0,20))} -> ${want} (${k})`)}
for(const[x,want]of[["my smelly toenails","about smell"],["Video games all day","about video game"],["a hot dog","about hot dog"],["Grandma's pants","about grandma"],["wi-fi","about phone"]])ok((await kinds(x))[0]===want,want+": "+(await kinds(x)));
const dud=await ev(()=>TOPICS.flatMap(([w,...l])=>l.length<2||l.some(x=>!x.includes("{n}")||x.length>75)?[w]:[]));ok(!dud.length,"every topic has at least two short lines with a name "+dud);
ok(!(await kinds("a purple peel and a samurai")).length,"whole words only");
await kinds("banana bread");ok((await kinds("Banana bread!")).includes("again"),"again: same answer later tonight");
ok(!(await kinds("banana bread",3)).includes("again"),"again is per player");

await ev(()=>{window.rnd=Math.random;Math.random=()=>.9});
const lines=await ev(()=>{const out=[];stage("<h2>x</h2>");callout([["zero",{n:"<b>Al",a:"<b>hi</b>"}]]);const e=st.querySelector(".call");out.push(e.textContent,e.children.length);return out});
ok(lines[0].includes("<b>")&&lines[1]===0,"markup stays text: "+lines[0]);
const seq=await ev(()=>{const r=[];for(let i=0;i<8;i++){stage("<h2>x</h2>");callout([["burned",{n:"Sam"}],["burned",{n:"Theo"}]]);r.push(st.querySelector(".call").textContent.includes("Sam")?"S":"T")}return r.join("")});
ok(!/SS|TT/.test(seq),"never the same player twice running: "+seq);
ok(await ev(()=>{stage("<h2>x</h2>");spokenLog.length=0;utter("first");callout([["burned",{n:"Sam"}]]);return spokenLog.length===2&&!spokenLog.includes("#cancel")}),"the call is queued behind the reveal line");
ok(await ev(()=>{stage("<h2>x</h2>");return !callout([["copy",{n:"Sam"}]])&&!callout([["nope",{n:"Sam"}]])&&!st.querySelector(".call")}),"missing placeholder or kind: nothing");
await T.click("#set");await T.click("#cal");
ok(await ev(()=>{stage("<h2>x</h2>");return $("cal").textContent==="Callouts: off"&&localStorage.getItem("party-callouts")==="off"&&!callout([["burned",{n:"Sam"}]])&&!st.querySelector(".call")}),"toggle off: none");
await T.click("#cal");await T.click("#set");await ev(()=>changed());await sl(500);

const type=async(i,v)=>{const x=P[i].locator("form input:not([readonly])");await x.waitFor({timeout:15000});await x.fill(v);await P[i].click("form .go")},tap=i=>P[i].locator(".opts button").first().click({timeout:15000});
const shown=async n=>{await T.waitForSelector(".call",{timeout:20000});await sl(600);const t=await T.locator(".call").innerText();ok(await T.locator(".call").count()===1,n+" call: "+t);
  const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight]);ok(r[0]<=r[1]+2,n+" fits "+r);await T.screenshot({path:`/tmp/t/k-${n}.png`});ok(await ev(()=>W.left()>2500),n+" reveal stays up: "+await ev(()=>Math.round(W.left())));await ev(()=>W.finish());await T.waitForFunction(()=>!game);await sl(900)};

await ev(()=>{takeOver({quit:false},"club",()=>faceOff({q:"The worst thing to find in a stocking",pair:[room.players[0],room.players[1]],a:["Theo's old sock","<b>coal</b>"]},1))});
await sl(800);await tap(2);await tap(3);await shown("punchline");

await ev(()=>{takeOver({quit:false},"",()=>fibber(1))});
for(let i=0;i<4;i++)await type(i,["a giant chicken","purple soup","a tiny hat","seven llamas"][i]);
for(let i=0;i<4;i++)await tap(i);await shown("fibber");

await ev(()=>{takeOver({quit:false},"fair",()=>closest(1))});
for(let i=0;i<3;i++)await type(i,"999999");await sl(500);await ev(()=>W.finish());await shown("closest");

ok(!errs.length,"no page errors "+errs.join(" | "));console.log(bad?bad+" FAILED":"ALL PASS");await b.close();process.exit(bad?1:0)})();
