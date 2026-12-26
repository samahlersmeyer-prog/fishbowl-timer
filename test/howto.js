/* How to play: the example cards, the phone button, and the fixes that came with them. 4 phones, then 12 players */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer";
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));T.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push("TV console "+m.text()));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);const P=[];
const N=["Sam","Junie & Emily","Max","Grandma Sue"];
for(const n of N){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();p.on("pageerror",e=>errs.push(n+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name","x");await p.evaluate(n=>{document.getElementById("name").removeAttribute("maxlength");document.getElementById("name").value=n},n);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);
const S=n=>T.screenshot({path:`/tmp/t/h-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/h-pad-${n}.png`}),fit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]);ok(r[0]<=r[1]+2&&r[2]<=r[3],n+" fits the TV "+r)};


const go=async t=>{await ev(t=>{const i=GAMES.findIndex(g=>g.t.includes(t));seen.delete(GAMES[i].t);play(i)},t)};
const quit=async()=>{await ev(()=>{if(game){game.quit=true;W&&W.quit()}});await T.waitForFunction(()=>!game);await sl(500)};
const NEW=["Hot Potato","Cave","Undercover","Punchline","Who Said","Pass It On","Mind Meld","Letter Rip","Closest","Two Truths","Tune","Pick Mine"];
ok(await P[1].locator("#hb").isHidden(),"no How to play button in the lobby");
const cards=async tag=>{for(const t of NEW){await go(t);await sl(700);
  if(tag==="4"){ok(await P[1].locator("text=Watch the TV").count()===1,t+": phones point at the TV");ok(await ev(()=>{const e=st.querySelectorAll(".rules li")[2];return +getComputedStyle(e).opacity<.1}),t+": third step waits its turn")}
  await sl(9600);const c=await ev(()=>({n:st.querySelectorAll(".rules.ex li span").length,o:[...st.querySelectorAll(".rules li,.pays")].every(e=>+getComputedStyle(e).opacity>.95),H:document.documentElement.scrollHeight,W:document.documentElement.scrollWidth,b:Math.round((st.querySelector(".count")||st).getBoundingClientRect().bottom),bar:Math.round(document.getElementById("bar").getBoundingClientRect().top)}));
  ok(c.n===3&&c.o&&c.H<=722&&c.W<=1280&&c.b<=c.bar+2,t+" card fits ("+tag+") "+JSON.stringify(c));await S("card"+tag+"-"+t.replace(/ /g,""));
  if(tag==="4"){await P[1].click("#hb");await sl(200);const r=await P[1].evaluate(()=>{const h=document.getElementById("how");return[h.querySelectorAll("li small").length,h.scrollHeight,h.clientHeight]});ok(r[0]===3&&r[1]<=r[2]+1,t+": phone How to play fits "+r);if(t==="Undercover")await PS(P[1],"how");await P[1].click("#how .go");ok(await P[1].locator("#how").isHidden(),t+": closes")}
  await quit()}};
await cards("4");
/* opening it mid-typing keeps the words; a new turn closes it */
await go("Letter Rip");await sl(500);await ev(()=>W.finish());await P[2].waitForSelector("form.list",{timeout:9000});await P[2].locator("form.list input").first().fill("Zebra");await P[2].click("#hb");await P[2].click("#how .go");ok(await P[2].locator("form.list input").first().inputValue()==="Zebra","typing survives How to play");
await PS(P[0],"list-host");{const r=await P[0].evaluate(()=>[m.scrollHeight,m.clientHeight]);console.log("host list",r+"")}
await P[2].click("#hb");await ev(()=>{room.view(room.players[2],{v:"pick",q:"Hi",opts:[{t:"a"}]})});await sl(500);ok(await P[2].locator("#how").isHidden(),"a new turn closes it");await quit();
/* cave: a wake on a big pile must not crash */
{await ev(()=>{window._r=Math.random;Math.random=()=>.99;const i=GAMES.findIndex(g=>g.t.includes("Cave"));seen.add(GAMES[i].t);play(i)});await sl(300);await ev(()=>W.finish());
 for(let k=0;k<4;k++){await T.waitForFunction(()=>W&&W.input&&room.players[0].view.v==="pick",null,{timeout:12000});if(k===0){await sl(400);await PS(P[1],"cave")}if(k===3)await ev(()=>{Math.random=()=>.01});await ev(()=>room.players.forEach(p=>W.input(p,1)));await sl(200)}
 await T.waitForSelector("text=The dragon woke up",{timeout:9000});await sl(700);ok(await ev(()=>!!game&&/dropped/.test(st.innerText)),"dragon wakes on a big pile: "+(await T.locator("#st").innerText()).replace(/\n+/g," | "));await ev(()=>{Math.random=window._r});await sl(6500);ok(await ev(()=>!!game),"and the game goes on");await quit()}
/* mind meld: a moved slider counts, an untouched one doesn't */
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Mind Meld"));seen.add(GAMES[i].t);play(i)});await sl(300);await ev(()=>W.finish());await T.waitForSelector("text=Listen for the clue");
{const g=await ev(()=>room.players.findIndex(p=>p.view.v==="dial"));await sl(400);await PS(P[g],"giver");await P[g].click(".go");const o=[0,1,2,3].filter(i=>i!==g);await P[o[0]].waitForSelector("input[type=range]");await sl(200);await PS(P[o[0]],"slide");
 await ev(()=>{room.players.forEach(p=>{if(p.view.v==="dial")room.view(p,{...p.view,end:Date.now()+3500,secs:45})})});await sl(500);await P[o[0]].locator("input[type=range]").evaluate(e=>{e.value=77;e.dispatchEvent(new Event("input",{bubbles:true}))});await sl(3000);
 const w=await ev(()=>room.players.map(p=>recent.has(p)));ok(w[o[0]]&&!w[o[1]],"only the moved slider is sent "+w)}await quit();
/* tune: the DJ gets time to answer, and the TV's Skip ends the song */
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Tune"));seen.add(GAMES[i].t);play(i)});await sl(300);await ev(()=>W.finish());await P[0].waitForSelector("text=My song is playing");await sl(200);await PS(P[0],"dj");await P[0].click("text=My song is playing");await P[1].waitForSelector("#buzz.open");await P[1].locator("#buzz").dispatchEvent("pointerdown");await P[0].waitForSelector("text=Got the song");await T.waitForSelector("text=was that right?",{timeout:16000});await S("dj");ok(true,"after 12 seconds the TV asks the DJ");
await T.click("#skip");await sl(500);ok(/Nobody got|On to the next/.test(await T.locator("#st").innerText()),"TV Skip ends the song");await quit();
/* undercover lap label, spy text; mine hint; mix has How to play too */
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Undercover"));seen.add(GAMES[i].t);play(i)});await sl(300);await ev(()=>W.finish());await sl(600);{const t=await Promise.all(P.map(p=>p.locator("#m").innerText()));ok(t.some(x=>/one of the 8 on the TV/.test(x)),"spy knows where to look")}await ev(()=>W.finish());await sl(500);ok(/Lap 1 of 2/.test(await T.locator("#st").innerText()),"lap label");await S("lap");await quit();
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Pick Mine"));seen.add(GAMES[i].t);play(i)});await sl(300);await ev(()=>W.finish());await sl(700);await S("mine");ok(/match it/.test(await T.locator("#st").innerText()),"Mine says it on the TV");await quit();
await ev(()=>{seen.add(GAMES[0].t);play(0)});await sl(900);ok(await P[1].locator("#hb").isVisible(),"How to play in Party Mix");await quit();ok(await P[1].locator("#hb").isHidden(),"gone after the game");
await ev(()=>{const n=["Grandpa Joe","Theodore","Louie","Josie","Uncle Ben","Aunt Becky","Christoph & Maximilli","Tom"];n.forEach((x,i)=>room.players.push({id:"zz"+i,name:x,av:Party.AV[i+4][0],num:100+i,score:0,on:true,ctl:[]}));changed()});await sl(500);
await cards("12");
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,500));process.exit(1)});
