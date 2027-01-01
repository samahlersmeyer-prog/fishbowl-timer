/* Changing a name or face after joining: lobby, mid-game, two on a phone, lost messages, reload. */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer";
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage","--no-sandbox"]});
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x),P=[];
for(const n of["Sam","Max","Junie"]){const p=await(await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true})).newPage();p.on("pageerror",e=>errs.push(n+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",n);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
const has=(n,i)=>T.waitForFunction(([n,i])=>room.players[i].name===n&&document.getElementById("bar").textContent.includes(n),[n,i],{timeout:9000}).then(()=>true,()=>false);
const shot=(p,n)=>p.screenshot({path:`/tmp/t/r-${n}.png`});await sl(1200);await shot(P[1],"lobby");await shot(P[0],"host");
await P[1].click("#look");await sl(200);await shot(P[1],"sheet");ok(await P[1].inputValue("#me #name")==="Max","starts with the current name");
ok(await P[1].evaluate(()=>{const r=document.querySelector("#me .go").getBoundingClientRect();return r.bottom<=innerHeight&&r.height>=44}),"Save is on screen");
await ev(()=>{room.players[1].score=700});await P[1].fill("#me #name","Maximus");await P[1].click('#me [data-av="🐢"]');await P[1].click("#me .go");
ok(await has("Maximus",1),"TV shows the new name");ok(await ev(()=>room.players[1].av==="🐢"&&room.players[1].score===700&&room.players.length===3),"new face, same score, no extra player");ok(await P[1].locator("#me").isHidden()&&/Maximus/.test(await P[1].locator("#who").innerText()),"phone shows it");
await P[1].click("#who");await P[1].fill("#me #name","");await P[1].click("#me .go");ok(/Type your name/.test(await P[1].locator("#me .err").innerText()),"blank name is explained");await P[1].click("#nah");ok(await ev(()=>room.players[1].name==="Maximus"),"Cancel changes nothing");
await P[2].click("#who");await P[2].fill("#me #name","sam");await P[2].click("#me .go");ok(await has("sam 2",2),"a taken name gets a number");
await P[2].click("#who");await P[2].click("#two");await P[2].fill("#name2","Louie");await P[2].fill("#me #name","Junie");await P[2].click("#me .go");ok(await has("Junie & Louie",2),"second player added later");
/* mid-game, typing underneath is kept */
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Letter Rip"));seen.add(GAMES[i].t);play(i)});await sl(300);await ev(()=>W.finish());await P[1].waitForSelector("form.list",{timeout:9000});await P[1].locator("form.list input").first().fill("Zebra");
await P[1].click("#who");await P[1].fill("#me #name","Mad Max");await P[1].click("#me .go");ok(await has("Mad Max",1),"works mid-game");ok(await P[1].locator("form.list input").first().inputValue()==="Zebra","typing underneath survives");
await P[2].click("#who");await ev(()=>room.view(room.players[2],{v:"pick",q:"Hi",secs:20,end:Date.now()+20000,opts:[{t:"a"}]}));await sl(700);ok(/your turn/.test(await P[2].locator("#me .err").innerText()),"says when it's your turn");await shot(P[2],"turn");await P[2].click("#nah");ok(await P[2].locator("text=Hi").count()===1,"and the turn is waiting underneath");
/* a lost message is sent again, and a reload keeps the new name */
await P[0].evaluate(()=>{const r=link.rename,s=WebSocket.prototype.send;WebSocket.prototype.send=function(){};setTimeout(()=>{WebSocket.prototype.send=s},600)});await P[0].click("#who");await P[0].fill("#me #name","Big Sam");await P[0].click("#me .go");ok(await has("Big Sam",0),"a dropped change is sent again");
await P[0].reload();await sl(3000);ok(await has("Big Sam",0)&&await ev(()=>room.live().length===3),"reload keeps it");
await P[0].click("#who");await P[0].fill("#me #name","<b>Wolfeschlege");await P[0].click("#me .go");await sl(800);await shot(P[0],"long");ok(await P[0].evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"long name fits");ok(!await ev(()=>document.querySelector("#bar .nm b")),"name is shown as text");
await ev(()=>room.remove(room.players[2]));await P[2].waitForSelector("text=The host removed you");await P[2].click("button.go");await T.waitForFunction(()=>room.live().length===3);ok(true,"removed player can rejoin");
ok(!errs.length,"no page errors "+errs);console.log(bad?bad+" FAILED":"all good");process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
