/* Gallery Night with N phones all drawing at once under the relay limit */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer",N=+process.argv[2]||5;
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);const P=[];
const ctx=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
for(let i=0;i<N;i++){const c=i<3?await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true}):await b.newContext({viewport:{width:375,height:667}});const p=await c.newPage();p.on("pageerror",e=>errs.push("P"+i+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name","P"+i);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);{const c=await P[0].locator(".opts button").count(),f=await P[0].evaluate(()=>{m.scrollTop=9999;const r=[...m.querySelectorAll(".opts button")].pop().getBoundingClientRect().bottom<=m.getBoundingClientRect().bottom+1;m.scrollTop=0;return r});ok(c===await T.evaluate(()=>GAMES.length)&&f,"menu has every game, all reachable "+c)}await P[0].screenshot({path:"/tmp/t/g-menu.png"});
await ev(()=>{const i=GAMES.findIndex(g=>g.t.includes("Gallery"));seen.add(GAMES[i].t);play(i)});
for(const p of P)await p.waitForSelector("canvas",{timeout:20000});await sl(400);await T.screenshot({path:"/tmp/t/g-draw.png"});await P[0].screenshot({path:"/tmp/t/g-pad.png"});
ok(await P[0].evaluate(()=>!tm.hidden),"phone shows the countdown while drawing");
/* everyone scribbles at once for 7s: a long line, dots, a colour change; phone 1 also clears halfway and redraws */
await Promise.all(P.map((p,i)=>p.evaluate(async i=>{const c=document.querySelector("canvas"),sl=ms=>new Promise(r=>setTimeout(r,ms));const pe=(t,u,v)=>{const b=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,pointerType:"touch",isPrimary:true,clientX:b.left+b.width*u,clientY:b.top+b.height*v,buttons:t==="pointerup"?0:1}))};c.setPointerCapture=()=>{};
 const scr=async(secs,ph)=>{const t0=Date.now();pe("pointerdown",.1,.5);while(Date.now()-t0<secs*1000){const t=(Date.now()-t0)/1000;pe("pointermove",.1+.8*(t/secs),.5+.3*Math.sin(t*4+ph+i));await sl(16)}pe("pointerup",.9,.5)};
 await scr(2.5,0);if(i===1){const x=document.querySelector(".pal [data-x]");x.click();x.click()}
 for(let k=0;k<6;k++){pe("pointerdown",.15+k*.12,.15+i*.02);pe("pointerup",.15+k*.12,.15+i*.02);await sl(80)}
 document.querySelector(".pal [data-c='"+(1+i%4)+"']").click();await scr(2.5,2);
 /* finger still down when time runs out */
 if(i===2){pe("pointerdown",.2,.9);for(let k=0;k<20;k++){pe("pointermove",.2+k*.03,.9);await sl(16)}}
},i)));
const grid=(pg,sel)=>pg.evaluate(sel=>{const cs=[...document.querySelectorAll(sel)];return cs.map(c=>{const t=document.createElement("canvas");t.width=100;t.height=75;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,100,75);x.drawImage(c,0,0,100,75);const d=x.getImageData(0,0,100,75).data,o=[];for(let i=0;i<d.length;i+=4)o.push(d[i]+d[i+1]+d[i+2]<690?1:0);return o})},sel);
const ph=[];for(const p of P)ph.push((await grid(p,"canvas"))[0]);
await sl(300);await ev(()=>W.finish());await T.waitForSelector(".wall figure",{timeout:10000});await sl(1200);await T.screenshot({path:"/tmp/t/g-wall.png"});
ok(await T.locator(".wall figure").count()===N,"every picture is on the wall: "+await T.locator(".wall figure").count()+" of "+N);
/* each TV picture matches that phone's canvas */
const order=await ev(()=>{const g=[...st.querySelectorAll(".wall figure")];return g.map((f,k)=>0)});
const tv=await grid(T,".wall canvas");
const sim=(A,B)=>{let on=0,bad=0;for(let k=0;k<A.length;k++){if(A[k]||B[k])on++;if(A[k]!==B[k])bad++}return 1-bad/Math.max(1,on)};
const best=ph.map(a=>Math.max(...tv.map(t=>sim(a,t))));ok(best.every(x=>x>.8),"each phone's drawing is on the TV: "+best.map(x=>(x*100).toFixed(0)+"%").join(" "));
/* vote */
for(const p of P)await p.waitForSelector(".opts button",{timeout:10000});await sl(300);await P[0].screenshot({path:"/tmp/t/g-vote.png"});
ok(await P[0].locator(".opts button").count()===N-1,"can't vote for your own: "+await P[0].locator(".opts button").count()+" options");
ok(await P[0].evaluate(()=>m.scrollHeight<=m.clientHeight+1),"vote list fits the phone");
const before=await ev(()=>room.players.map(p=>p.score));for(const p of P)await p.locator(".opts button").first().click();
await T.waitForSelector(".wall .win",{timeout:10000});await sl(900);await T.screenshot({path:"/tmp/t/g-result.png"});await P[0].screenshot({path:"/tmp/t/g-padres.png"});
const after=await ev(()=>room.players.map(p=>p.score)),gain=after.map((x,i)=>x-before[i]);ok(gain.reduce((a,b)=>a+b,0)===N*300&&gain.every(x=>x%300===0),"300 a vote: "+gain.join(","));
ok(await T.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2),"result wall fits the TV");
console.log("captions",JSON.stringify(await T.locator(".wall figcaption").allTextContents()).slice(0,300));
await ev(()=>{game.quit=true;W&&W.quit()});await sl(800);
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,400));process.exit(1)});
