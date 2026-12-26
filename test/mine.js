/* Don't Pick Mine played with 4 phones, then a 12-player TV fit */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer",N=+process.argv[2]||4;
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));T.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push("TV console "+m.text()));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);const P=[];
for(let i=0;i<N;i++){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();p.on("pageerror",e=>errs.push("P"+i+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name","P"+i);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);
const S=n=>T.screenshot({path:`/tmp/t/m-${n}.png`}),fit=async n=>{const r=await ev(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]);ok(r[0]<=r[1]+2&&r[2]<=r[3],n+" fits the TV "+r)};
const pts=()=>ev(()=>room.players.map(p=>p.score)),txt=p=>p.locator("#m, main").first().innerText(),opt=(p,k)=>p.locator(".opts button").nth(k).click();
const rnd=v=>ev(v=>{window._r=window._r||Math.random;Math.random=v===null?window._r:()=>v},v);
const go=async()=>{await ev(()=>void play(GAMES.findIndex(g=>g.t.includes("Mine"))));await sl(900)};
const round=async n=>{await T.waitForFunction(n=>new RegExp("Round "+n+",").test(st.innerText)&&st.querySelector(".tiles")&&!st.querySelector(".tiles small"),n,{timeout:25000});await sl(700)};
const reveal=async()=>{await T.waitForSelector(".tiles small",{timeout:25000});await sl(600)};
ok(await P[0].locator(".opts button").count()===await ev(()=>GAMES.length),"menu has every game");await S("lobby");await fit("lobby");
await go();await fit("rules");await S("rules");await rnd(0);await ev(()=>W.finish());
await round(1);await fit("round 1");await S("q4");await P[0].screenshot({path:"/tmp/t/m-pad.png"});
ok(await T.locator(".tiles>div").count()===8,"4 players: 8 options");
await opt(P[0],0);await opt(P[1],1);await opt(P[2],2);await rnd(.5);const t0=Date.now();await reveal();
ok(Date.now()-t0>9000,"waited for the slow one");await fit("reveal 1");await S("r4");
ok((await pts()).join()==="0,100,100,100","round 1 scores "+await pts());
ok(/Time ran out, you got/.test(await txt(P[3])),"no answer got a random pick");ok(/You're out/.test(await txt(P[0])),"caught phone");ok(/Safe/.test(await txt(P[1])),"safe phone");
ok(/P0 is out/.test(await T.locator("h2").innerText()),"TV says P0 is out");
await rnd(0);const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true}),L=await c.newPage();L.on("pageerror",e=>errs.push("late "+e.message));
await round(2);await L.goto("http://localhost:8000/pad.html?r="+code);await L.fill("#name","Late");await L.click("button.go");await sl(1500);
ok(/next game/.test(await txt(L)),"late joiner told to wait");ok(await P[0].locator(".opts button").count()===0&&/You're out/.test(await txt(P[0])),"out player has no buttons");
await ev(()=>W.input(room.players[0],1));ok(await ev(()=>!recent.has(room.players[0])),"out player's tap ignored");
ok(await T.locator(".tiles>div").count()===7,"round 2: 7 options");
await P[3].close();await sl(800);await opt(P[1],0);await rnd(.5);await opt(P[2],1);await reveal();await S("r-drop");
ok((await pts()).slice(0,4).join()==="0,100,200,200","dropped phone got a random pick "+await pts());
await rnd(0);await round(3);ok(await T.locator(".tiles>div").count()===6,"round 3: 6 options");await opt(P[2],1);
await T.waitForSelector("text=last one standing",{timeout:30000});await sl(500);await S("win");await fit("winner");
ok((await pts()).slice(0,4).join()==="0,100,800,200","winner +100 +500 "+await pts());
await T.waitForSelector(".podium",{timeout:12000});await ev(()=>{game.quit=true;W.quit()});await sl(900);
/* everyone left goes out together */
await ev(()=>{room.players=room.players.filter(p=>p.on);room.players.forEach(p=>p.score=0);changed()});await rnd(0);await go();await ev(()=>W.finish());await round(1);
ok(await T.locator(".tiles>div").count()===8,"4 players again");for(const p of[P[0],P[1],P[2],L])await opt(p,0);await reveal();await S("allout");
await T.waitForSelector("text=Nobody survived",{timeout:12000});await sl(400);await S("tie");await fit("tie");ok((await pts()).every(x=>x===250),"all out tie "+await pts());
await ev(()=>{game.quit=true;W.quit()});await sl(900);
/* 3 players start at 6; nobody left connected ends the game */
await ev(()=>{room.remove(room.players.find(p=>p.name==="Late"))});await rnd(null);await go();await ev(()=>W.finish());await round(1);ok(await T.locator(".tiles>div").count()===6,"3 players: 6 options");
await ev(()=>{game.quit=true;W.quit()});await sl(900);await ev(()=>{room.players.forEach(p=>p.on=true);changed()});
/* 12 players */
await ev(()=>{const n=["Grandma Sue","Grandpa Joe","Junie","Theodore","Louie","Josie","Emily","Max","Uncle Ben"];n.forEach((x,i)=>room.players.push({id:"zz"+i,name:x,av:Party.AV[i+3][0],num:100+i,score:0,on:true,ctl:[]}));changed()});await sl(500);
await rnd(0);await go();await ev(()=>W.finish());await round(1);await fit("12 question");await S("q12");
/* nine of the twelve pile onto one tile that is not the TV's */
await ev(()=>{room.players.forEach((p,i)=>W.input(p,i<9?1:i<10?0:2))});await reveal();await fit("12 reveal crowded tile");await S("r12");
await ev(()=>W.finish());await rnd(0);await round(2);await ev(()=>W.finish());await reveal();await fit("12 reveal many out");await S("r12b");
await ev(()=>{game.quit=true;W.quit()});await sl(900);
/* the round cap (Party Mix) ties whoever is left */
await rnd(null);await ev(()=>{void takeOver({quit:false},"fair",()=>mine(1))});await sl(500);
await ev(()=>{const s=Math.random;room.players.forEach((p,i)=>W.input(p,i%8))});await reveal();await T.waitForSelector("text=made it the furthest",{timeout:12000});await sl(400);await S("cap");await fit("cap tie");
ok(await ev(()=>mixGame("mine").min===2),"in Party Mix");
/* nobody left connected ends the game */
await ev(()=>{game&&(game.quit=true,W.quit())});await sl(900);await ev(()=>{room.players=room.players.filter(p=>!p.id.startsWith("zz"));changed()});await rnd(null);await go();await ev(()=>W.finish());await round(1);
for(const p of[P[0],P[1],P[2]])await p.close();await sl(800);await ev(()=>W&&W.finish());
await T.waitForSelector("text=/made it the furthest|last one standing|Nobody survived/",{timeout:30000}).then(()=>ok(true,"nobody connected ends it")).catch(async()=>ok(false,"nobody connected ends it "+await T.locator("main").innerText()));
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,500));process.exit(1)});
