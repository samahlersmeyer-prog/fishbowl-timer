const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer";
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
const errs=[];(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms));const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));T.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push("TV console "+m.text()));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);
const S=n=>T.screenshot({path:`/tmp/t/w-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/w-pad-${n}.png`});
const fit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth]);ok(r[0]<=r[1]+2&&r[2]<=1280,n+" fits the TV "+r)};
const P=[],names=[["Sam"],["Junie","Emily"],["Alexandrina","Bartholomew"],["Christopher","Maximillian"]];
for(let i=0;i<4;i++){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();p.on("pageerror",e=>errs.push("P"+i+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",names[i][0]);
 if(names[i][1]){if(i===1){await PS(p,"join");await p.click("#two");await p.click("#one");ok(await p.locator("#second").isHidden(),"second name can be removed")}await p.click("#two");await p.fill("#name2",names[i][1]);if(i===1)await PS(p,"join-two")}
 await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);
const nm=await ev(()=>room.players.map(p=>p.name));ok(JSON.stringify(nm)==='["Sam","Junie & Emily","Alexandri & Bartholom","Christoph & Maximilli"]',"names "+nm);
await P[1].reload();await P[1].waitForSelector("#top:not([hidden])",{timeout:20000});await sl(1500);ok(await ev(()=>room.players.length===4&&room.players[1].name==="Junie & Emily"),"reload rejoins as the same pair");ok(/Junie & Emily/.test(await P[1].locator("#who").innerText()),"phone shows both names");
await fit("lobby");await S("lobby");
await ev(()=>{room.players[1].score=100;seen.add("x");changed()});await sl(900);{const h=await P[0].evaluate(()=>[document.getElementById("ctl").offsetHeight,document.querySelectorAll("#ctl button").length]);ok(h[1]===5&&h[0]<=130,"all five host controls in two rows "+h)}await PS(P[0],"host-all");await ev(()=>{room.players[1].score=0;seen.clear();changed()});await PS(P[0],"menu");
ok(await P[0].evaluate(()=>{const c=document.getElementById("ctl");return c.offsetHeight<=130}),"host controls in two rows "+await P[0].evaluate(()=>document.getElementById("ctl").offsetHeight));
await ev(()=>{for(let i=0;i<10;i++)room.players.push({id:"zz"+i,name:i%2?"Grandmaxx & Grandpaxx":"Fake"+i,av:"🦊",num:100+i,score:1000,on:true,ctl:[]});changed()});await sl(600);await fit("lobby with 14");await S("lobby14");await ev(()=>{room.players=room.players.filter(p=>!p.id.startsWith("zz"));changed()});await sl(500);
/* ---- kids switch ---- */
ok(await T.getAttribute("#kids","aria-pressed")==="false","kids off by default");
await T.click("#kids");ok(await T.getAttribute("#kids","aria-pressed")==="true","TV switch turns on");await P[0].waitForSelector("#ctl [data-id=kids]:has-text('Kids: on')");ok(true,"phone follows the TV");await S("kids-on");await PS(P[0],"host-kids");
await P[0].click("#ctl [data-id=kids]");await T.waitForSelector("#kids[aria-pressed=false]");ok(true,"host phone turns it off");await P[0].click("#ctl [data-id=kids]");await T.waitForSelector("#kids[aria-pressed=true]");
const start=async t=>{await ev(t=>{const i=GAMES.findIndex(g=>g.t.includes(t));seen.add(GAMES[i].t);play(i)},t);await sl(700);await ev(()=>W.finish());await sl(600)};
const end=async()=>{await ev(()=>{game&&(game.quit=true);W&&W.quit()});await T.waitForFunction(()=>!game);await sl(700)};
const h2=()=>T.locator("#st h2").first().innerText(),inList=(expr,s)=>ev(([e,s])=>eval(e).includes(s),[expr,s]);
const setKids=async on=>{if((await T.getAttribute("#kids","aria-pressed")==="true")!==on)await T.click("#kids")};
/* use up the kid half, so "off" has to deal from the grown-up half */
const useUp=()=>ev(()=>{localStorage.setItem("party-used-potato",JSON.stringify([...POTATO.keys()]));localStorage.setItem("party-used-spy",JSON.stringify([...SPY.keys()]))});
for(const on of[true,false]){await setKids(on);if(!on)await useUp();const k=on?"kids":"grown";
 await start("Trivia");let q=await h2();ok(await inList(on?"TRIVIA_KIDS.map(x=>x[0])":"TRIVIA.map(x=>x[0])",q),k+" trivia Q1: "+q);
 if(on){await ev(()=>W.finish());await T.waitForSelector("text=Question 2 of",{timeout:15000}).catch(async()=>{await ev(()=>W.finish())});for(let n=0;n<20&&!/Question 2 of/.test(await T.locator("#st").innerText());n++){await ev(()=>W&&W.finish());await sl(300)}q=await h2();ok(await inList("TRIVIA.map(x=>x[0])",q),"kids trivia Q2 is a regular one: "+q)}
 await end();
 await start("Potato");q=(await h2()).replace("Name ","");ok(await inList(on?"POTATO":"POTATO_GROWN",q),k+" potato: "+q);await end();
 await start("Undercover");await T.waitForSelector(".words");q=await T.locator(".words div").first().innerText();ok(await inList((on?"SPY":"SPY_GROWN")+".flat()",q),k+" undercover: "+q);await end();
 await start("Punchline");await P[0].waitForSelector("form input");q=await P[0].locator("main h2").innerText();ok(await inList(on?"PUNCH_KIDS":"PUNCH",q),k+" punchline: "+q);
 ok(await ev(n=>room.players[0].view.secs===n,on?140:100),k+" writing clock "+await ev(()=>room.players[0].view.secs));await end();
 await start("Closest");q=await h2();ok(await inList((on?"GUESS_KIDS":"GUESS")+".map(x=>x[0])",q),k+" closest: "+q);ok(await ev(n=>room.players[0].view.secs===n,on?42:30),k+" closest clock");await end();
 await start("Mind Meld");await T.waitForSelector(".scale");q=await T.locator(".scale .ends b").allTextContents();ok(await ev(([q,on])=>{const r=SCALES.find(r=>r[0]===q[0]&&r[1]===q[1]);return!!r&&(!on||!r.some(x=>SCALES_GROWN.includes(x)))},[q,on])&&await ev(s=>!!JSON.parse(localStorage.getItem("party-dealt"))[cardId(s)],q[0]),k+" mind meld: "+q);await end();
 await start("Party Mix");for(let n=0;n<200&&!/Final question/.test(await T.locator("#st").innerText());n++){await ev(()=>W&&W.finish());await sl(150)}q=await h2();ok(await inList((on?"TRIVIA_KIDS":"TRIVIA")+".map(x=>x[0])",q),k+" mix finale: "+q);await end()}
/* ---- long names during play ---- */
await ev(()=>room.players.forEach(p=>{p.score=0}));
await start("Most Likely");await P[0].waitForSelector(".opts button");await PS(P[0],"vote");ok(await P[0].evaluate(()=>[...m.querySelectorAll(".opts button")].every(b=>b.scrollWidth<=b.clientWidth+1)),"long names fit the vote buttons");
for(const p of P)await p.locator(".opts button").nth(2).click();await T.waitForSelector("#st ol li");await sl(500);await fit("most likely result");await S("likely");await end();
await start("Potato");await T.waitForSelector("#hp span",{timeout:9000});await ev(()=>{$("hp").innerHTML=`<span>${who(room.players[2])}</span>`});await sl(200);await fit("potato");await S("potato");await end();
await start("Dash");await T.waitForSelector(".lane");await sl(300);await fit("dash");await S("dash");await end();
await start("Mind Meld");await T.waitForSelector(".scale");{const d=await ev(()=>room.players.findIndex(p=>p.view.v==="dial"));await P[d].click("button.go");for(let i=0;i<4;i++)if(i!==d){await P[i].waitForSelector("input[type=range]");await P[i].locator("input[type=range]").fill(String(30+i*15));await P[i].click("button.go")}}
await T.waitForSelector(".spots span",{timeout:9000});await sl(500);await fit("meld spots");await S("spots");await end();
await start("Gallery");for(const p of P){await p.waitForSelector("canvas");await p.evaluate(()=>{const c=document.querySelector("canvas");c.setPointerCapture=()=>{};const r=c.getBoundingClientRect(),e=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:r.left+x,clientY:r.top+y}));e("pointerdown",40,40);e("pointermove",200,150);e("pointerup",200,150)})}
await sl(1500);await ev(()=>W.finish());await T.waitForSelector("text=Tap your favorite",{timeout:12000});await sl(500);for(const p of P)await p.locator(".opts button").first().click();await T.waitForSelector(".wall .win",{timeout:12000});await sl(800);await fit("wall captions");await S("wall");await end();
await ev(()=>{room.players.forEach((p,i)=>p.score=[900,2400,1800,1200][i]);changed()});await ev(()=>champion());await T.waitForSelector("h2:has-text('wins')",{timeout:15000});await sl(1200);await fit("podium");await S("podium");await end();
/* ---- Name That Tune ---- */
await ev(()=>{room.players.forEach(p=>{p.score=0;p.shown=undefined});changed()});await setKids(false);
const pts=()=>ev(()=>room.players.map(p=>p.score));
const has=s=>T.waitForSelector("text="+s,{timeout:12000}),btn=(p,t)=>p.locator(".opts:not(.done) button",{hasText:t}).click({timeout:12000}),buzz=i=>P[i].locator("#buzz.open").click({timeout:12000});
await start("Name That");await has("DJ Sam, play");await sl(500);await fit("tune pick");await S("tune-pick");await PS(P[0],"dj-pick");
const first=await h2();await btn(P[0],"Different idea");await sl(1200);ok(await h2()!==first,"different idea deals another");
await btn(P[0],"playing");await has("Listen");await P[1].waitForSelector("#buzz.open");await sl(300);ok(/Know it\? Tap!/.test(await P[1].locator("#buzz").innerText()),"buzzer wording");await PS(P[1],"buzz");await S("tune-listen");await fit("tune listen");ok(await P[0].locator("#buzz").count()===0&&await ev(()=>!bed),"DJ has no buzzer, music bed off");
await buzz(1);await P[1].waitForSelector("#buzz.mine");await P[2].waitForSelector("#buzz.lock");await sl(600);ok(+await T.locator("#clk").innerText()>=9,"12s countdown");await S("tune-buzzed");await fit("tune buzzed");await PS(P[0],"dj-judge");await PS(P[2],"locked");
await btn(P[0],"Wrong");await P[1].waitForSelector("#buzz.out");ok(/You already guessed/.test(await P[1].locator("#buzz").innerText()),"wrong player sits out");await PS(P[1],"out");
await buzz(2);await btn(P[0],"Got the song");await has("got it!");await sl(400);await S("tune-got");await fit("tune got");ok(JSON.stringify(await pts())==="[100,0,500,0]","500 to the player, 100 to the DJ "+await pts());
await has("Song 2 of 8");await btn(P[0],"playing");await buzz(3);await btn(P[0],"Song and artist");await has("got it!");ok(JSON.stringify(await pts())==="[200,0,500,1000]","1,000 for song and artist "+await pts());
await has("Song 3 of 8");await btn(P[0],"playing");await btn(P[0],"Nobody knows it");await has("Nobody got that one");ok(true,"nobody knows it ends the round");
await has("Song 4 of 8");await btn(P[0],"playing");for(const i of[1,2,3]){await buzz(i);await btn(P[0],"Wrong")}await has("Nobody got that one");ok(true,"everyone out ends the round");
await has("Song 5 of 8");await btn(P[0],"playing");await buzz(1);const t0=Date.now();await P[1].waitForSelector("#buzz.out",{timeout:30000});const s=(Date.now()-t0)/1000;ok(s>23&&s<28,"no DJ tap counts as wrong after "+s+"s");
await buzz(2);await P[0].click("#ctl [data-id=skip]");await has("Nobody got that one");ok(true,"Skip while judging");
await has("Song 6 of 8");await sl(1600);await P[0].click("#ctl [data-id=skip]");await has("Song 7 of 8");ok(true,"Skip while picking");
await btn(P[0],"playing");await has("Listen");await ev(()=>{room.boss=room.players[1].id;changed()});await sl(500);ok(await P[0].locator(".opts button",{hasText:"Nobody"}).count()===1,"host change keeps the DJ");await sl(1200);await P[1].click("#ctl [data-id=skip]");await has("Nobody got that one");ok(true,"Skip while buzzers are open");
await has("Song 8 of 8");await btn(P[0],"playing");await btn(P[0],"Nobody");await T.waitForSelector(".podium",{timeout:15000});ok(true,"eight songs then the ceremony");await sl(6000);await S("tune-end");await end();
await ev(()=>{room.boss=room.players[0].id;changed()});await sl(600);
await start("Name That");await has("DJ Sam, play");await btn(P[0],"playing");await has("Listen");await P[0].close();const t1=Date.now();await has("The DJ dropped off");const d=(Date.now()-t1)/1000;ok(d>7&&d<12,"DJ drop ends the game after "+d+"s");await S("tune-drop");await T.waitForSelector("text=Good game",{timeout:12000});ok(true,"then the ceremony");
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,600),JSON.stringify(errs));process.exit(1)});
