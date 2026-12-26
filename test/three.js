/* Hot Potato, Dragon's Cave and Undercover played start to finish with N phones */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer",N=+process.argv[2]||5;
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));T.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push("TV console "+m.text()));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);const P=[];
for(let i=0;i<N;i++){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();p.on("pageerror",e=>errs.push("P"+i+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name","P"+i);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);const S=n=>T.screenshot({path:`/tmp/t/x${N}-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/x${N}-pad-${n}.png`});
const tvfit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight]);ok(r[0]<=r[1]+2,n+" fits the TV "+r)},padfit=async(p,n)=>{const r=await p.evaluate(()=>[m.scrollHeight,m.clientHeight]);ok(r[0]<=r[1]+1,n+" fits the phone "+r)};
ok(await P[0].locator(".opts button").count()===await T.evaluate(()=>GAMES.length),"menu has every game");ok(await P[0].evaluate(()=>{m.scrollTop=9999;const r=[...m.querySelectorAll(".opts button")].pop().getBoundingClientRect().bottom<=m.getBoundingClientRect().bottom+1;m.scrollTop=0;return r}),"every game on the phone menu can be reached");await tvfit("lobby");await S("lobby");await PS(P[0],"menu");
const start=async t=>{await ev(t=>{const i=GAMES.findIndex(g=>g.t.includes(t));play(i)},t);await sl(2500);await tvfit(t+" rules");await padfit(P[0],t+" rules");await S(t.split(" ")[0]+"-rules");await ev(()=>W.finish())};
const pts=()=>ev(()=>room.players.map(p=>p.score));
const end=async()=>{await ev(()=>{game&&(game.quit=true);W&&W.quit()});await sl(900)};
/* ---- potato ---- */
await start("Potato");await T.waitForSelector("#hp span",{timeout:9000});await sl(700);await tvfit("potato");await S("potato");
{let b0=await pts(),n=0,h=new Set(),shot=0;const t0=Date.now();
 while(!await T.locator(".boom").count()&&Date.now()-t0<60000){for(let i=0;i<N;i++){const x=P[i].locator("#hot:not([disabled])");if(await x.count()){if(!shot++){await PS(P[i],"hot");await padfit(P[i],"hot")}await sl(300);await x.click({timeout:800}).then(()=>{n++;h.add(i)}).catch(()=>{});}}await sl(60)}
 await sl(800);await S("boom");const g=(await pts()).map((x,i)=>x-b0[i]);console.log("passes",n,"holders",h.size,"secs",(Date.now()-t0)/1000,g.join());
 ok(g.filter(x=>x===200).length===N-1&&g.filter(x=>x===0).length===1,"everyone but the holder gets 200");ok(h.size>=Math.min(N,4),"potato gets around");await tvfit("boom");
 /* nobody passes: slow holder burns at 12s, and the holder dropping off moves the potato on */
 await T.waitForSelector("#hp span",{timeout:16000});const t1=Date.now();await T.waitForSelector(".boom",{timeout:20000});const s=(Date.now()-t1)/1000;ok(s>10&&s<14,"sitting on it burns after "+s+"s");
 await T.waitForSelector("#hp span",{timeout:16000});const was=await T.locator("#hp").innerText();await ev(()=>{const n=document.querySelector("#hp").innerText.trim();const p=room.players.find(p=>p.name===n);p.on=false;setTimeout(()=>p.on=true,900)});await sl(500);ok(await T.locator("#hp").innerText()!==was,"dropped phone: potato moves on")}
await end();
/* ---- cave ---- */
await ev(()=>{window._r=Math.random;Math.random=()=>.99});
await start("Cave");await T.waitForSelector(".meter",{timeout:9000});for(const p of P)await p.waitForSelector(".opts button");await sl(500);await S("cave1");await PS(P[0],"cave");await tvfit("cave");await padfit(P[0],"cave");
{const b0=await pts();/* P0 runs alone: 100+200 */await P[0].locator(".opts button").nth(0).click();for(let i=1;i<N;i++)await P[i].locator(".opts button").nth(1).click();
 await T.waitForSelector("text=Only one to run",{timeout:6000});await sl(300);await S("cave-run");await tvfit("cave run");ok((await pts())[0]-b0[0]===300,"lone runner gets 100 + 200");
 await T.waitForSelector("text=is carrying",{timeout:9000,state:"attached"});for(let i=1;i<N;i++)await P[i].waitForSelector(".opts button:has-text('200')",{timeout:9000});ok(await P[0].locator(".opts").count()===0,"the runner is out");
 await ev(()=>{Math.random=()=>.001});for(let i=1;i<N;i++)await P[i].locator(".opts button").nth(1).click();
 await T.waitForSelector("text=The dragon woke up",{timeout:12000});await sl(600);await S("dragon");await tvfit("dragon");await PS(P[1],"dragon");ok((await pts()).slice(1).every((x,i)=>x===b0[i+1]),"dragon: stayers get nothing");
 await ev(()=>{Math.random=()=>.99});await T.waitForSelector("text=Cave 2",{timeout:12000});ok(await ev(()=>true),"second cave starts");
 const b1=await pts();for(let k=0;k<7;k++){await P[0].waitForSelector(".opts button:not(.sel)",{timeout:12000});for(const p of P){await p.waitForSelector(".opts:not(.done) button",{timeout:12000});await p.locator(".opts button").nth(1).click()}await sl(300)}
 await T.waitForSelector("text=cleared the whole cave",{timeout:15000});await sl(500);await S("cleared");ok((await pts()).every((x,i)=>x-b1[i]===2000),"clearing the cave pays the full 2,000")}
await ev(()=>{Math.random=window._r});await end();
/* ---- undercover ---- */
await start("Undercover");await T.waitForSelector(".words",{timeout:9000});await sl(900);
const read=async()=>Promise.all(P.map(p=>p.locator("main").innerText()));
for(const mode of["caught-wrong","caught-steal","escape"]){
 await T.waitForSelector("text=One of you is",{timeout:20000});await sl(900);const t=await read(),spy=t.findIndex(x=>/You're the spy/.test(x));ok(t.filter(x=>/You're the spy/.test(x)).length===1,"exactly one spy ("+mode+")");
 const word=t[(spy+1)%N].split("\n").map(s=>s.trim()).filter(Boolean)[0];ok(t.every((x,i)=>i===spy?!x.includes(word):x.includes(word)),"everyone else sees the word: "+word);
 if(mode==="caught-wrong"){await S("spy");await tvfit("spy");await PS(P[spy],"spy");await PS(P[(spy+1)%N],"word")}
 await ev(()=>W.finish());let turns=0;const need=N<5?N*2:N;
 while(turns<need){let hit=0;for(const p of P)if(await p.locator("text=I said it").count()&&!await p.locator(".opts.done").count()){if(turns===1&&mode==="caught-wrong"){await sl(300);await S("clue");await tvfit("clue");await PS(p,"turn")}await p.locator(".opts button").click();turns++;hit=1;await sl(250)}if(!hit)await sl(80)}
 await T.waitForSelector("h2:has-text(\"Who's the spy?\")",{timeout:9000});await sl(800);if(mode==="caught-wrong"){await S("vote");await tvfit("vote");await PS(P[(spy+1)%N],"vote");await padfit(P[(spy+1)%N],"vote")}
 const b0=await pts();for(let i=0;i<N;i++){const o=P[i].locator(".opts button");if(mode!=="escape"&&i!==spy)await o.filter({hasText:new RegExp("P"+spy+"$")}).click();else await o.filter({hasNotText:"P"+spy}).first().click()}
 if(mode!=="escape"){await T.waitForSelector("text=You caught the spy",{timeout:9000});await P[spy].waitForSelector("text=What's the secret word");await sl(400);if(mode==="caught-wrong"){await S("caught");await tvfit("caught");await PS(P[spy],"guess");await padfit(P[spy],"guess")}
  const o=P[spy].locator(".opts button");if(mode==="caught-steal")await o.getByText(word,{exact:true}).click();else await o.filter({hasNotText:new RegExp("^"+word+"$")}).first().click()}
 await T.waitForSelector(".words .hit",{timeout:9000});await sl(600);await S(mode);await tvfit(mode);const g=(await pts()).map((x,i)=>x-b0[i]),want=mode==="caught-wrong"?[0,500]:mode==="caught-steal"?[400,300]:[600,0];
 ok(g.every((x,i)=>x===want[i===spy?0:1]),mode+" scoring "+g.join());await ev(()=>W.finish())}
await end();ok(await T.locator(".lobby").count()===1&&await ev(()=>!document.body.dataset.bg),"back to the lobby with the normal background");
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,500));process.exit(1)});
