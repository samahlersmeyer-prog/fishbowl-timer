/* Draw It under the real relay's 10-messages-a-second limit: does the TV picture match the phone? */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT=process.env.ROOT||"/home/claude/fishbowl-timer";
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms));const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});const errs=[];
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push(e.message));await T.addInitScript(()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}});
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code);const P=[];
for(const n of["Sam","Max","Junie"]){const p=await(await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true})).newPage();p.on("pageerror",e=>errs.push(n+": "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",n);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);await T.evaluate(()=>{play(GAMES.findIndex(g=>g.t.includes("Draw")))});await sl(600);await T.evaluate(()=>W&&W.finish());
let d=null;for(let i=0;i<60&&!d;i++){await sl(200);for(const p of P)if(await p.locator("h2:has-text('Pick one to draw')").count())d=p}
await d.locator(".opts button").first().click();await d.waitForSelector("canvas",{timeout:8000});await sl(600);
const bx=await d.locator("canvas").boundingBox();const pt=(u,v)=>[bx.x+bx.width*u,bx.y+bx.height*v];
// a long looping scribble (6s), a row of quick dots, a second colour, the eraser, then a clear and a final shape
const scribble=async(secs,ph)=>{const t0=Date.now();let [x,y]=pt(.1,.5);await d.mouse.move(x,y);await d.mouse.down();while(Date.now()-t0<secs*1000){const t=(Date.now()-t0)/1000;[x,y]=pt(.1+.8*(t/secs),.5+.35*Math.sin(t*5+ph));await d.mouse.move(x,y);await sl(12)}await d.mouse.up()};
await scribble(6,0);for(let i=0;i<8;i++){const [x,y]=pt(.15+i*.1,.12);await d.mouse.click(x,y);await sl(90)}
await d.locator(".pal [data-c='2']").click();await scribble(3,2);await d.locator(".pal [data-c='6']").click();await scribble(2,4);
await d.locator(".pal [data-x]").click();await d.locator(".pal [data-c='1']").click();await scribble(4,1);for(let i=0;i<5;i++){const [x,y]=pt(.2+i*.15,.88);await d.mouse.click(x,y);await sl(100)}
const t0=Date.now();let diff=1,ms=0;const ink=p=>p.evaluate(()=>{const c=document.querySelector("canvas"),a=c.getContext("2d").getImageData(0,0,1000,750).data;const o=new Uint8Array(250*188);for(let y=0;y<750;y+=4)for(let x=0;x<1000;x+=4){const i=(y*1000+x)*4;o[(y>>2)*250+(x>>2)]=a[i+3]>40?(a[i]>200&&a[i+1]<120?1:a[i+2]>150&&a[i]<80?2:3):0}return Array.from(o)});
for(let i=0;i<40;i++){const [A,B]=[await ink(d),await ink(T)];let on=0,bad=0;for(let k=0;k<A.length;k++){if(A[k]||B[k])on++;if(A[k]!==B[k])bad++}diff=bad/Math.max(1,on);ms=Date.now()-t0;if(diff<.03)break;await sl(250)}
await T.locator("canvas").screenshot({path:"/tmp/t/draw-tv.png"});await d.locator("canvas").screenshot({path:"/tmp/t/draw-phone.png"});
console.log((diff<.03?"PASS":"FAIL")+" TV picture matches the phone: "+(100-diff*100).toFixed(1)+"% the same, caught up "+ms+"ms after the pen lifted");
// a guess still lands and the feed works while drawing traffic is flowing
const g=P.find(p=>p!==d);const word=(await d.locator("h2").textContent()).replace("Draw: ","");await g.fill("form input",word);await g.click("form .go");await sl(1500);console.log(((await T.locator("#feed .hit").count())?"PASS":"FAIL")+" a right guess registers");
console.log("ERRORS",JSON.stringify(errs));process.exit(0)})().catch(e=>{console.log("FAIL",e.message.slice(0,300));process.exit(1)});
