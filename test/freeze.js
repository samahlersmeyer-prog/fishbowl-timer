/* freeze whichever TV line the phones are using; phones must come back by themselves, and new phones must still get in */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);const all=[];new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>{all.push(c);a.handle(createWebSocketStream(c))});
http.createServer((q,s)=>{try{const f="/home/claude/fishbowl-timer"+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const freeze=c=>{c.send=()=>{};c._socket.pause()};
const b=await chromium.launch({executablePath:"/usr/bin/google-chrome"});const T=await b.newPage();await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);await T.waitForTimeout(500);const tv=[...all];console.log("tv lines",tv.length);
const code=await T.evaluate(()=>room.code),join=async n=>{const p=await(await b.newContext()).newPage();await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",n);const t=Date.now();await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});console.log(n,"joined",Date.now()-t);return p};
freeze(tv[0]);const A=await join("LineOneDead");
await T.waitForTimeout(12000);const fresh=all.filter(c=>c.readyState===1);console.log("tv replaced frozen line:",await T.evaluate(()=>room.live().length)===1);
/* now freeze every current server-side line at once: TV and phone */
fresh.forEach(freeze);const t=Date.now();await T.waitForTimeout(3000);
await A.waitForFunction(()=>document.getElementById("net").textContent==="",null,{timeout:30000});let ok=0;while(!ok&&Date.now()-t<30000){const n=await T.evaluate(()=>document.querySelectorAll("#sky div").length);await A.locator("#react button").first().click();await T.waitForTimeout(400);ok=await T.evaluate(()=>document.querySelectorAll("#sky div").length)>0}
console.log("all lines frozen, working again after",Date.now()-t,"ok",!!ok);process.exit(ok?0:1)})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
