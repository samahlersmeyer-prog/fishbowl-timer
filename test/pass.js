/* Pass It On: a phone that reloads mid-drawing, sleeps through a step, or runs out of typing time must not put the wrong picture or words in a book. Quick: drives drawAll directly. */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer";
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--disable-dev-shm-usage"]});
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);
const p=await(await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true})).newPage();p.on("pageerror",e=>errs.push("pad "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name","Max");await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});
/* a vertical bar in column x (0 to 9) */
const bar=x=>p.evaluate(async x=>{const c=document.querySelector("canvas"),r=c.getBoundingClientRect(),f=(t,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:r.left+(.05+x*.1)*r.width,clientY:r.top+y*r.height}));c.setPointerCapture=()=>{};f("pointerdown",.1);for(let j=0;j<20;j++){f("pointermove",.1+j*.04);await new Promise(r=>setTimeout(r,5))}f("pointerup",.9)},x);
const start=w=>ev(w=>{game=game||{};window.res=null;drawAll(room.live(),()=>w,60).then(m=>{const c=[...m.values()][0].cv,d=c.getContext("2d").getImageData(0,187,500,1).data;res=[...Array(10).keys()].filter(i=>d[(25+i*50)*4]<110).join("")})},w);
const end=async()=>{await ev(()=>W.finish());await T.waitForFunction(()=>res!==null,null,{timeout:9000});return ev(()=>res)};
await start("one");await p.waitForSelector("canvas");await bar(1);await sl(700);await bar(2);await sl(1200);ok(await end()==="12","a plain drawing arrives whole");
await start("two");await p.waitForSelector("canvas");for(const x of[1,2,3]){await bar(x);await sl(700)}await p.reload();await p.waitForSelector("canvas",{timeout:20000});for(const x of[7,8]){await bar(x);await sl(700)}{const r=await end();ok(r==="78","after a reload the TV shows the new drawing, not the old one: "+r)}
/* asleep: strokes waiting to go, then two steps later the next drawing starts */
await start("three");await p.waitForSelector("canvas");await bar(1);await sl(700);
await p.evaluate(()=>{clearInterval(flush)});await bar(4);await ev(()=>{const v=room.view;room.view=()=>{};W.finish();setTimeout(()=>{room.view=v},500)});await T.waitForFunction(()=>res!==null,null,{timeout:9000});
await start("four");await p.waitForSelector("h2:has-text('four')");await sl(600);await bar(9);await sl(800);{const r=await end();ok(r==="9","old strokes stay out of the next drawing: "+r)}
/* a dropped stretch is filled in when time is up */
await start("five");await p.waitForSelector("canvas");await bar(0);await sl(700);await p.evaluate(()=>{window._s=link.send;link.send=()=>{}});for(const x of[3,4,5]){await bar(x);await sl(650)}await p.evaluate(()=>{link.send=_s});await bar(8);await sl(1200);{const r=await end();ok(r==="03458","lost strokes are filled in: "+r)}
/* typed but never sent */
await ev(()=>{window.g=null;ask(room.live(),()=>({v:"text",q:"What is it?",max:60,btn:"Guess"}),5,line(60)).then(m=>{g=[...m.values()].map(x=>x.a).join()})});await p.waitForSelector("form input");await p.fill("form input","a cow on skis");await T.waitForFunction(()=>g!==null,null,{timeout:30000});ok(await ev(()=>g)==="a cow on skis","typed but not sent still counts");
ok(!errs.length,"no page errors "+errs);console.log(bad?bad+" FAILED":"all good");process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
