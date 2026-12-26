/* Who Said It? with 4 phones, then a 12-player TV fit. SHOTS=dir for pictures */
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
const S=n=>T.screenshot({path:`/tmp/t/s-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/s-pad-${n}.png`}),fit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]);ok(r[0]<=r[1]+2&&r[2]<=r[3],n+" fits the TV "+r)};
const start=async()=>{await ev(()=>void play(GAMES.findIndex(g=>g.t.includes("Who Said"))));await sl(900)};
const A={"Sam":"I told you so, and I have the receipts to prove every bit","Junie & Emily":"Who ate my cake?","Max":"Poop","Grandma Sue":"Is there a doctor in the house"};
const write=async p=>{const i=P.indexOf(p);await p.waitForSelector("form input");await p.fill("form input",A[N[i]]);await p.click("form .go")};
/* match everything right, or shifted by one so it is wrong */
const play=async(p,right,fun,shot)=>{await p.waitForSelector(".quote",{timeout:15000});await sl(400);if(shot)await PS(p,"match");
 while(await p.locator(".quote").count()){const t=await p.locator(".quote").innerText(),who=N.find(n=>A[n]===t),bs=p.locator(".opts button"),L=await bs.allInnerTexts();let k=L.findIndex(x=>x.includes(who));if(!right)k=L.findIndex(x=>!x.includes(who));await sl(330);await bs.nth(k<0?0:k).click();await sl(300)}
 if(shot)await PS(p,"funny");await sl(330);const L=await p.locator(".opts button").allInnerTexts();await p.locator(".opts button").nth(Math.max(0,L.findIndex(x=>x.includes(A[fun])))).click()};
await S("lobby");await fit("lobby");await start();await S("rules");await fit("rules");await ev(()=>W.finish());
ok(/Round 1 of 4/.test(await T.locator("#st").innerText()),"4 rounds for 4 players");await P[0].waitForSelector("form input");await PS(P[0],"write");await S("write");
await Promise.all(P.map(write));await T.waitForSelector(".tiles.said",{timeout:8000});await sl(500);await S("guess");await fit("guess");
{const t=await T.locator(".tiles").innerText();ok(!N.some(n=>t.includes(n)),"no names on the TV yet")}
{await P[0].waitForSelector(".quote");const L=await P[0].locator(".opts button").allInnerTexts();ok(!L.some(x=>x.includes("Sam"))&&L.length===3,"own name isn't offered "+L);
 /* a double tap answers once, and undo goes back */
 await sl(350);await P[0].locator(".opts button").first().click();await sl(200);await P[0].locator(".opts button").first().click();await sl(300);ok(/2 of 3/.test(await P[0].locator("#m").innerText()),"double tap counts once");
 await P[0].click("#undo");ok(/1 of 3/.test(await P[0].locator("#m").innerText()),"undo goes back")}
await play(P[0],true,"Max",true);ok(/Got it/i.test(await P[0].locator("#m").innerText().then(async t=>{await sl(700);return P[0].locator("#m").innerText()})),"phone says got it");
await play(P[1],true,"Max");await play(P[2],true,"Sam");await play(P[3],false,"Max");
await T.waitForSelector(".tiles .open",{timeout:8000});await sl(300);ok(await T.locator(".tiles .open").count()===1,"one name at a time");ok(!await P[0].locator("text=+").count(),"phones wait for the names");await S("reveal1");
await T.waitForSelector(".tiles .top",{timeout:12000});await sl(1800);await S("reveal");await fit("reveal");
{const s=await ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.score]))),w=await ev(()=>st.innerText);console.log(JSON.stringify(s),w.replace(/\n/g," | "));
 /* Sam, Junie, Max: 3 right each. Sue: at least 1 wrong. Max: 3 laughs. Sam: 1 laugh */
 ok(s["Max"]>=1200&&s["Sam"]>=800&&s["Junie & Emily"]>=600&&s["Grandma Sue"]<600,"scores");const paid=Object.values(s).reduce((a,b)=>a+b,0);ok(paid%100===0,"round numbers")}
await PS(P[2],"won");ok(/laugh|funniest/.test(await P[2].locator("#m").innerText()),"phone explains the points: "+(await P[2].locator("#m").innerText()).replace(/\n/g," | "));
/* a bad message is ignored; only two answers skips the round */
await T.waitForSelector("text=Round 2 of 4",{timeout:20000});await write(P[0]);await write(P[1]);await sl(400);await ev(()=>W.finish());await T.waitForSelector("text=Not enough answers",{timeout:5000});ok(true,"two answers skips the round");
await T.waitForSelector("text=Round 3 of 4",{timeout:9000});await Promise.all(P.slice(0,3).map(write));await sl(500);await ev(()=>W.finish());await P[3].waitForSelector(".quote",{timeout:9000});await sl(300);
{const L=await P[3].locator(".opts button").count();ok(L===3,"someone who didn't write still guesses among "+L)}
for(const d of[null,7,{m:[0,0,0],f:0},{m:[0,1],f:0},{m:[0,1,2],f:9},{m:[0,1,2]},{m:"abc",f:0}])await ev(d=>W.input(room.players[3],d),d);ok(await ev(()=>!recent.has(room.players[3])),"junk ignored");
await P[1].reload();await P[1].waitForSelector(".quote",{timeout:20000});ok(true,"reload comes back to the board");
await P[0].close();await sl(900);await play(P[3],true,"Max");await play(P[1],true,"Max");await play(P[2],true,"Sam");await T.waitForSelector(".tiles .open",{timeout:9000});ok(true,"a dropped phone doesn't hold it up");
await ev(()=>{W.finish()});await sl(300);ok(await T.locator(".tiles .open").count()===3,"Skip shows every name");
await ev(()=>{game.quit=true;W.quit()});await sl(900);
/* 12 players with long answers */
await ev(()=>{room.players.forEach(p=>p.on=true);const n=["Grandpa Joe","Theodore","Louie","Josie","Uncle Ben","Aunt Becky","Christoph & Maximilli","Tom"];n.forEach((x,i)=>room.players.push({id:"zz"+i,name:x,av:Party.AV[i+4][0],num:100+i,score:0,on:true,ctl:[]}));changed()});await sl(500);
await start();await ev(()=>W.finish());await sl(400);ok(/Round 1 of 3/.test(await T.locator("#st").innerText()),"3 rounds for 12");
await ev(()=>room.players.forEach((p,i)=>W.input(p,("Something long that player number "+i+" typed all the way to the end").slice(0,60))));await T.waitForSelector("text=board 1 of 2",{timeout:9000});await sl(500);ok(await T.locator(".tiles>div").count()===6,"6 answers on a board");await fit("12 guess");await S("g12");
await PS(P[1],"six");{const r=await P[1].evaluate(()=>[m.scrollHeight,m.clientHeight]);ok(r[0]<=r[1]+2,"six names fit the phone "+r)}
const all=()=>ev(()=>room.players.forEach((p,i)=>{const n=p.view.list.length;W.input(p,{m:[...Array(n).keys()],f:i%n})}));
await all();await T.waitForSelector(".tiles .top",{timeout:20000});await sl(1500);await fit("12 reveal");await S("r12");
await T.waitForSelector("text=board 2 of 2",{timeout:20000});ok(true,"the other six get their own board");
await ev(()=>{game.quit=true;W.quit()});await sl(900);
/* kids */
await T.click("#kids");await start();await ev(()=>W.finish());await sl(400);{const q=await T.locator("h2").innerText();ok(await ev(q=>SAID_KIDS.includes(q),q),"kids prompt "+q)}
ok(await ev(()=>mixGame("said").min===3),"in Party Mix");
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,500));process.exit(1)});
