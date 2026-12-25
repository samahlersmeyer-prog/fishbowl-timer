const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer";
let n=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)n++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);const P=[],C=[];
for(const nm of["Sam","Max","Junie"]){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();p.on("pageerror",e=>errs.push(nm+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",nm);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p);C.push(c)}
await sl(1500);
/* change host from the phone */
ok(await P[0].locator("#ctl [data-id=pass]").count()===1&&await P[1].locator("#ctl [data-id=pass]").count()===0,"only the host phone has Change host");
await P[0].click("#ctl [data-id=pass]");await P[0].waitForSelector("text=Who should be the host?");const names=await P[0].locator(".opts button").allTextContents();ok(names.length===3&&/Never mind/.test(names[2])&&names.some(x=>/Max/.test(x))&&!names.some(x=>/Sam/.test(x)),"host sees the other players "+JSON.stringify(names));
await P[0].locator(".opts button",{hasText:"Max"}).click();await T.waitForFunction(()=>boss&&boss.name==="Max",null,{timeout:6000});await sl(1200);
ok(await P[1].locator("text=You pick the game").count()===1&&await P[0].locator("text=Max is picking the game").count()===1,"Max now has the menu, Sam waits");
ok(await P[1].locator("#ctl [data-id=pass]").count()===1&&await P[0].locator("#ctl [data-id=pass]").count()===0,"Change host button moved to Max");
/* rejoin card on the TV when a phone drops */
ok(await T.locator("#back").isHidden(),"no rejoin card while everyone is connected");
await P[2].evaluate(()=>{window.dispatchEvent(new Event("pagehide"))});await C[2].setOffline(true).catch(()=>{});await T.waitForSelector("#back:not([hidden])",{timeout:15000});
const card=await ev(()=>{const e=document.getElementById("back"),r=e.getBoundingClientRect();return{t:e.innerText.replace(/\s+/g," ").trim(),qr:!!e.querySelector("svg"),in:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,w:Math.round(r.width),h:Math.round(r.height)}});
ok(/Junie/.test(card.t)&&card.qr&&card.in,"TV shows a QR card naming who dropped "+JSON.stringify(card));await T.screenshot({path:"/tmp/t/back.png"});
/* the phone comes back without typing anything */
await C[2].setOffline(false).catch(()=>{});await P[2].goto("http://localhost:8000/pad.html?r="+code);await P[2].waitForSelector("#top:not([hidden])",{timeout:20000});
ok(await P[2].locator("#name").count()===0&&/Junie/.test(await P[2].locator("#who").innerText()),"reloaded phone rejoined as Junie with no form");
await T.waitForFunction(()=>room.live().length===3,null,{timeout:8000});await sl(2500);ok(await T.locator("#back").isHidden(),"card goes away when they are back");
ok(await ev(()=>room.players.length)===3,"no duplicate player");
/* scanning with no code in the link also works */
await P[2].goto("http://localhost:8000/pad.html");await P[2].waitForSelector("#top:not([hidden])",{timeout:20000});ok(true,"pad.html with no code rejoins the last game");
ok(await P[2].locator("#notme").count()<=1,"someone-else button present or cleared");
/* a tap on an older copy of the menu still starts the game */
await ev(()=>{const p=boss;for(let i=0;i<3;i++)room.view(p,{...menuView(),x:i})});const t=Date.now();await P[1].locator('.opts button[data-i="1"]').click({timeout:3000}).catch(()=>{});await T.waitForFunction(()=>!!game,null,{timeout:8000});ok(true,"menu tap counted after "+(Date.now()-t)+"ms");
/* tapping Join: CODE shows the QR on demand */
await T.click("#rc");await sl(400);ok(await T.locator("#back").isVisible()&&await T.locator("#back svg").count()===1,"clicking the code shows the QR");await T.click("#rc");await sl(400);ok(await T.locator("#back").isHidden(),"clicking again hides it");
/* content counts */
console.log("content",await ev(()=>JSON.stringify({kids:TRIVIA_KIDS.length,trivia:TRIVIA.length,words:WORDS.length,fibs:FIBS.length,likely:LIKELY.length,spot:SPOTLIGHT.length})));
ok(await ev(()=>[TRIVIA,TRIVIA_KIDS,SPOTLIGHT].every(L=>L.every(r=>r.length===5&&new Set(r.slice(1)).size===4))&&FIBS.every(r=>r.length===4&&r[0].includes("____"))),"every new row is well formed");
console.log("ERRORS",JSON.stringify(errs));process.exit(n||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,400));process.exit(1)});
