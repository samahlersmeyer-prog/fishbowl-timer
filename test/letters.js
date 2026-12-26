/* Letter Rip with 4 phones, then a 12-player TV fit. SHOTS=dir for pictures */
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
const S=n=>T.screenshot({path:`/tmp/t/l-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/l-pad-${n}.png`}),fit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]);ok(r[0]<=r[1]+2&&r[2]<=r[3],n+" fits the TV "+r)};

const start=async()=>{await ev(()=>void play(GAMES.findIndex(g=>g.t.includes("Letter Rip"))));await sl(900)};
const txt=p=>p.locator("#m").innerText(),score=()=>ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.score])));
const fill=async(p,a)=>{await p.waitForSelector("form.list",{timeout:15000});const I=p.locator("form.list input");for(let i=0;i<a.length;i++)if(a[i])await I.nth(i).fill(a[i])};
const pickS=()=>ev(()=>{window._d=window._d||deal;deal=(k,l,n)=>k==="letters"?["S","B","T"].slice(0,n):_d(k,l,n)});
const flag=async(p,t)=>{await p.waitForSelector("#ok",{timeout:12000});await sl(330);if(t)await p.locator(".opts button",{hasText:t}).click();await p.click("#ok")};
await fit("lobby");await S("lobby");await start();await fit("rules");await S("rules");await pickS();await ev(()=>W.finish());
await T.waitForSelector(".letter");await sl(300);ok(!await P[0].locator("form").count(),"phones wait for the letter");
await T.waitForSelector(".letter.land",{timeout:5000});ok(await T.locator(".letter").innerText()==="S","letter lands");await sl(500);await fit("letter");await S("letter");
await P[0].waitForSelector("form.list");{const r=await P[0].evaluate(()=>[m.scrollHeight,m.clientHeight]);ok(r[0]<=r[1]+2,"the whole form fits the phone "+r);await PS(P[0],"blank")}
/* categories: 0 unique + double + dupe pair, 1 vetoed, 2 wrong letter + nobody else, 3 blank for all, 4 only a draft */
await fill(P[0],["The Silly snake","Sand","Dog","",""]);await sl(200);ok(/start with S/.test(await txt(P[0])),"phone flags the wrong letter");await PS(P[0],"typed");
await P[0].click(".go");ok(/Tap again/.test(await txt(P[0])),"asks once before sending a wrong letter");
await P[1].reload();await fill(P[1],["Skunk","Szzz"]);await sl(1300);await P[1].reload();await P[1].waitForSelector("form.list",{timeout:20000});ok(await P[1].locator("form.list input").first().inputValue()==="Skunk","reload keeps the words");
await fill(P[2],["skunks","Salt"]);await fill(P[3],["Seal","sand","","","Sunscreen"]);
for(const p of[P[0],P[1],P[2]]){const c=async()=>p.locator(".go").click();if(p!==P[0])await c();await c()}
await sl(700);ok(/Got it/i.test(await txt(P[0])),"sent");await sl(700);await ev(()=>W.finish());
await T.waitForSelector(".tiles.said",{timeout:6000});await sl(500);await fit("board");await S("board");
{const t=await T.locator(".tiles").innerText();ok(/Same answer/.test(t)&&/Skunk/.test(t),"singular and plural cancel out");ok(!/Sam\b|Grandma/.test(t),"no names on live answers")}
await PS(P[1],"veto");ok(!(await txt(P[3])).includes("Seal"),"own answer isn't on the list");
for(const p of P)await flag(p);await T.waitForSelector(".tiles .open",{timeout:5000});await sl(300);await S("scored");await fit("scored");
{const s=await ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.gs])));ok(s["Sam"]===200&&s["Grandma Sue"]===100&&!s["Max"]&&!s["Junie & Emily"],"200 double, 100 solo, 0 for a match "+JSON.stringify(s))}
ok(/Someone else had/.test(await txt(P[2])),"phone says why");
/* 1: Sand x2 cancel, Szzz voted out by all three others, Salt survives one flag */
await T.waitForSelector("text=2 of 5",{timeout:12000});await flag(P[0],"Szzz");await flag(P[2],"Szzz");await flag(P[3],"Szzz");await flag(P[1],"Salt");
await T.waitForSelector("text=Thrown out",{timeout:6000});await sl(300);await S("tossed");{const s=await ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.gs])));ok(s["Max"]===100&&!s["Junie & Emily"],"majority throws one out, one vote doesn't "+JSON.stringify(s))}
await T.waitForSelector("text=3 of 5",{timeout:12000});await sl(300);ok(/Wrong letter/.test(await T.locator(".tiles").innerText()),"wrong letter shown");
await T.waitForSelector("text=Nobody had one",{timeout:12000});ok(true,"empty category");
await T.waitForSelector("text=5 of 5",{timeout:9000});await sl(300);ok(/Sunscreen/.test(await T.locator(".tiles").innerText()),"unsent draft still counts");
for(const d of[null,{x:[9]},{x:[0,0]},{x:"a"},{}])await ev(d=>W.input(room.players[0],d),d);ok(await ev(()=>!recent.has(room.players[0])),"junk ignored");
await T.waitForSelector(".letter.land",{timeout:40000});ok(await T.locator(".letter").innerText()==="B","round 2, new letter");
await ev(()=>{game.quit=true;W.quit()});await sl(900);
/* 12 players, all different, then the longest names */
await ev(()=>{const n=["Grandpa Joe","Theodore","Louie","Josie","Uncle Ben","Aunt Becky","Christoph & Maximilli","Tom"];n.forEach((x,i)=>room.players.push({id:"zz"+i,name:x,av:Party.AV[i+4][0],num:100+i,score:0,on:true,ctl:[]}));changed()});await sl(500);
await start();await ev(()=>W.finish());await T.waitForSelector(".letter.land",{timeout:9000});ok(/Round 1 of 2/.test(await T.locator("#st").innerText()),"2 rounds for 12");await fit("12 letter");
await ev(()=>room.players.forEach((p,i)=>W.input(p,{a:[0,1,2,3,4].map(k=>k===1?"Same thing for everybody here":("S"+"abcdefghijkl"[i]+" something long to read it").slice(0,30)),done:1})));
await T.waitForSelector(".tiles.said",{timeout:6000});await sl(500);ok(await T.locator(".tiles>div").count()===12,"12 answers up");await fit("12 board");await PS(P[1],"veto12");{const r=await P[1].evaluate(()=>[Math.round(document.getElementById("ok").getBoundingClientRect().bottom),Math.round(m.getBoundingClientRect().bottom)]);ok(r[0]<=r[1]+1,"All good is always in reach "+r)}
const all=()=>ev(()=>room.players.forEach(p=>p.view.v==="veto"&&W.input(p,{x:[]})));await all();await T.waitForSelector(".tiles .open",{timeout:20000});await sl(400);await fit("12 scored");await S("s12");
await T.waitForSelector("text=2 of 5",{timeout:12000});await sl(400);await fit("12 on one answer");await S("same12");
await ev(()=>{game.quit=true;W.quit()});await sl(900);
await T.click("#kids");await start();await ev(()=>W.finish());await T.waitForSelector(".letter.land",{timeout:9000});ok(await ev(()=>[...st.querySelectorAll(".cats li")].length===4&&[...st.querySelectorAll(".cats li")].every(e=>CATS_KIDS.includes(e.textContent))),"kids: 4 kid categories");
ok(await ev(()=>mixGame("letter").min===2),"in Party Mix");
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,500));process.exit(1)});
