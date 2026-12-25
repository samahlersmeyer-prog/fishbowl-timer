const {chromium}=require("playwright"),{PeerServer}=require("peer"),http=require("http"),fs=require("fs"),path=require("path");
const R="/home/claude/fishbowl-timer";const A9=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");(async()=>{const a=A9.Aedes.createBroker?await A9.Aedes.createBroker():new A9.Aedes();require("/tmp/t/limit.js")(a);const w=new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"});w.on("connection",c=>a.handle(createWebSocketStream(c)))})();
http.createServer((q,s)=>{const f=path.join(R,q.url.split("?")[0]);try{s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/png");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-features=WebRtcHideLocalIpsWithMdns"]});
 const errs=[];const pg=async(n,o)=>{const c=await b.newContext(o);await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.on("pageerror",e=>errs.push(n+": "+e.message));p.on("console",m=>m.type()==="error"&&!/ERR_FAILED|404/.test(m.text())&&errs.push(n+": "+m.text()));p.n=n;return p};
 const phone={viewport:{width:375,height:667},hasTouch:true,isMobile:true};
 const join=async(n,code)=>{const p=await pg(n,phone);await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",n);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:15000});return p};
 const shot=(p,n)=>p.screenshot({path:"/tmp/t/"+n+".png"});
 const T=await pg("TV",{viewport:{width:1280,height:720}});
 await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);
 const code=await T.evaluate(()=>room.code);
 const P=[];for(const n of["Sam","Max","Junie","<b>Theo"])P.push(await join(n,code));
 await sl(600);await shot(T,"lobby");await shot(P[0],"p-menu");
 const pick=async n=>P[0].locator(".opts button",{has:P[0].locator(`img[alt="${{"Party Mix":"🎬","Kids Trivia":"🐣","Draw It":"✏️","Fibber":"🤥","Most Likely To":"👉","Spotlight":"🌟","Red Light Dash":"🚦","Trivia":"🧠"}[n]||n.split(" ")[0]}"]`)}).click();
 const over=async()=>{await T.waitForFunction(()=>!game,null,{timeout:20000})};
 const quit=async()=>{await P[0].click('#ctl [data-id=quit]');await P[0].click('#ctl [data-id=yes]');await over();await sl(300)};
 const skip=()=>T.evaluate(()=>W&&W.finish());
 // reactions
 for(let i=0;i<4;i++){await P[i].locator("#react button").nth(i).click();await sl(150)}await sl(500);await shot(T,"react");await shot(P[0],"p-react");
 console.log("reactions shown",await T.locator("#sky div").count());
 await P[0].evaluate(()=>{for(let i=0;i<50;i++)link.react(0);link.react(99);link.react("<img>")});await sl(500);console.log("after 50 spam taps",await T.locator("#sky div").count());await sl(4200);console.log("cleared",await T.locator("#sky div").count());
 // trivia
 await pick("🧠 Trivia");await sl(300);await skip();await sl(700);await shot(T,"triv");await shot(P[1],"p-triv");
 const t0=Date.now();for(const p of P)await p.locator(".opts button").first().click();
 await T.waitForSelector(".tiles .yes",{timeout:3000});console.log("trivia all answered, reveal after",Date.now()-t0);await sl(400);await shot(T,"triv2");
 // reconnect mid game
 await P[1].reload();await P[1].waitForSelector("#top:not([hidden])");await sl(300);
 console.log("players after reload",await T.evaluate(()=>room.live().length));
 while(!await T.locator(".podium").count()){await skip();await sl(120)}
 await sl(4500);await shot(T,"final");await skip();await over();console.log("trivia ended ok");await sl(400);

 // TV refresh keeps room, players and scores
 const sc=await T.evaluate(()=>room.players.map(p=>p.score).join());await T.reload();await T.click("#go");await T.waitForFunction(()=>room&&room.live().length===4,null,{timeout:20000});console.log("after TV refresh",code===await T.evaluate(()=>room.code),sc===await T.evaluate(()=>room.players.map(p=>p.score).join()));await sl(500);
 const X=await pg("bad",phone);await X.goto("http://localhost:8000/pad.html?r=ZZZZ");await X.fill("#name","x");await X.click("button.go");await X.waitForSelector(".err:has-text('No game')",{timeout:15000});console.log("bad code ok");await X.close();
 await T.evaluate(()=>{boss=room.players[0];changed()});await sl(300);
 // draw
 await pick("Draw It");await sl(300);await skip();await sl(500);
 let d=null;for(const p of P)if(await p.locator("h2:has-text('Pick one to draw')").count())d=p;
 await d.locator(".opts button").first().click();await d.waitForSelector("canvas");await sl(300);
 const bx=await d.locator("canvas").boundingBox();await d.mouse.move(bx.x+40,bx.y+40);await d.mouse.down();for(let i=0;i<30;i++){await d.mouse.move(bx.x+40+i*8,bx.y+60+Math.sin(i/3)*50);await sl(12)}await d.mouse.up();await d.mouse.click(bx.x+100,bx.y+200);await sl(300);
 const word=(await d.locator("h2").textContent()).replace("Draw: ","");const g=P.filter(p=>p!==d);
 await g[0].fill("form input","banjo");await g[0].click("form .go");await g[0].fill("form input",word.toUpperCase()+"!");await g[0].click("form .go");await sl(400);
 await shot(T,"draw");await shot(d,"p-draw");console.log("drawn px",await T.evaluate(()=>{const c=document.querySelector("canvas");return c.getContext("2d").getImageData(0,0,1000,750).data.filter((v,i)=>i%4===3&&v).length}),"scores",await T.evaluate(()=>room.players.map(p=>p.name+p.gs).join()));
 for(const p of g.slice(1)){await p.fill("form input",word);await p.click("form .go")}
 await T.waitForSelector("text=It was",{timeout:3000});await quit();
 // fib
 await pick("Fibber");await sl(300);await skip();await sl(500);
 const truth=await T.evaluate(()=>FIBS.find(f=>f[0]===document.querySelector("h2").textContent)[1]);
 await P[0].fill("form input",truth);await P[0].click("form .go");await sl(300);console.log("truth typed ->",await P[0].locator("h2").first().textContent());
 for(let i=0;i<4;i++){await P[i].fill("form input",i<2?"same lie":"lie "+i);await P[i].click("form .go")}
 await T.waitForSelector(".tiles",{timeout:4000});await sl(400);console.log("opts per pad",await Promise.all(P.map(p=>p.locator(".opts button").count())));
 for(const p of P)await p.locator(".opts button").first().click();await sl(700);await shot(T,"fib");await quit();
 // likely
 await pick("Most Likely To");await sl(300);await skip();await sl(400);for(const p of P)await p.locator(".opts button").nth(1).click();await sl(700);await shot(T,"likely");await quit();
 // dash
 await pick("Red Light Dash");await sl(300);await skip();await sl(300);await skip();await sl(300);
 for(let i=0;i<40;i++){for(const p of P.slice(0,3))await p.evaluate(()=>{const m=document.getElementById("mash");m&&m.dispatchEvent(new PointerEvent("pointerdown"))});await sl(30)}
 await shot(T,"dash");await shot(P[0],"p-dash");console.log("dash",await T.evaluate(()=>room.players.map(p=>p.name+p.pos).join()));await quit();
 for(const p of P)await p.close();
 // buzzers with TV + host phone (fake Apps Script)
 let S=null;const srv=async r=>{const q=JSON.parse(r.request().postData());let x=null;if(q.fn==="tvHost")x={code:"QRST",key:"k"};if(q.fn==="tvPush")S=q.args[2];if(q.fn==="tvWatch")x=S;await r.fulfill({json:{ok:true,result:x},headers:{"access-control-allow-origin":"*"}})};
 const H=await pg("hostphone",phone),V=await pg("feudTV",{viewport:{width:1280,height:720}});
 for(const p of[H,V])await p.context().route(/script\.google/,srv);
 await H.goto("http://localhost:8000/feud.html");await H.evaluate(()=>document.getElementById("tvBtn").onclick());await H.click("#tvHostGo");
 await V.goto("http://localhost:8000/feud.html?tv=QRST");await sl(1800);await V.click("#tvTap").catch(()=>{});
 await V.click("#bzChip button");await sl(900);await shot(V,"bz-qr");
 const A=await join("Max","QRST"),B=await join("Theo","QRST");
 await A.locator(".opts button").nth(0).click();await B.locator(".opts button").nth(1).click();await V.click("[data-x]");
 await H.waitForSelector("#bzHost button",{timeout:15000});await sl(300);await shot(A,"p-buzz");
 const t1=Date.now();await B.tap("#buzz");await V.waitForSelector("#bzWin:not([hidden])");console.log("buzz latency",Date.now()-t1);await A.tap("#buzz");await sl(400);
 console.log("winner:",await V.locator("#bzWin").innerText(),"| A:",await A.locator("#buzz").innerText(),"| host:",await H.locator("#bzHost p").innerText());
 await A.locator("#react button").nth(1).click();await sl(400);console.log("feud reactions",await V.locator("#sky div").count());await shot(V,"bz-win");await shot(H,"p-host");
 await H.click("[data-id=wrong]");await sl(300);console.log("after wrong B:",await B.locator("#buzz").innerText(),"A:",await A.locator("#buzz").innerText());
 await H.click("[data-id=reset]").catch(()=>{});await sl(200);await A.tap("#buzz");await sl(300);await H.click("[data-id=reset]");await sl(300);
 await H.click("[data-id=write]");await sl(300);for(const p of[A,B]){await p.fill("form input","What is "+p.n);await p.click("form .go")}await sl(300);console.log("host",await H.locator("#bzHost p").innerText());await H.click("[data-id=reveal]");await sl(400);await shot(V,"bz-write");
 for(const f of["jeopardy","chain"]){const J=await pg(f,{viewport:{width:1280,height:720}});await J.goto(`http://localhost:8000/${f}.html`);await J.click("#bzChip button");await sl(700);const c=await J.locator("#bzPanel .code").textContent();const Q=await join("Sam",c);console.log(f,"teams",await Q.locator(".opts").innerText());await Q.click("[data-id=host]");await sl(300);console.log(" host view",await Q.locator("main").innerText());await Q.close()}
 const I=await pg("index",phone);await I.goto("http://localhost:8000/index.html");await shot(I,"p-index");
 console.log("ERRORS",errs);process.exit(0);
})().catch(e=>{console.error("FAIL",e);process.exit(1)});
