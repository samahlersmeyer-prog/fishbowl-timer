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
 const ok=(c,m)=>{console.log(c?"PASS":"FAIL",m);if(!c)process.exitCode=1};
 const stub=()=>{window.said=[];Object.defineProperty(window,"speechSynthesis",{value:{speaking:false,speak(u){said.push(u.text)},cancel(){said.push("#cancel")},getVoices:()=>[]}})};
 const T=await pg("TV",{viewport:{width:1280,height:720}});await T.addInitScript(stub);
 await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);
 const code=await T.evaluate(()=>room.code);
 const jp=await pg("form",phone);await jp.goto("http://localhost:8000/pad.html?r="+code);await jp.fill("#name","Grandpa Joe");await jp.click('[data-av="🦖"]');await shot(jp,"join-375");
 ok(await jp.locator(".avs button").count()===16,"16 faces");
 ok(await jp.evaluate(()=>[...document.querySelectorAll(".avs button")].every(b=>b.getAttribute("aria-label")&&b.offsetWidth>=44&&b.offsetHeight>=44)),"faces labelled and 44px+");
 ok(await jp.evaluate(()=>document.querySelector("main").scrollHeight<=document.querySelector("main").clientHeight),"join form fits 375x667");
 await jp.context().close();
 const faces=["🦖","🦄","🤖","🐼"],names=["Sam","Maximilian Jr","Junie","<b>Theo"],P=[];
 const joinAs=async(i)=>{const p=await pg(names[i],phone);await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",names[i]);await p.click(`[data-av="${faces[i]}"]`);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:15000});return p};
 for(let i=0;i<4;i++)P.push(await joinAs(i));
 await sl(600);
 ok((await P[0].locator("#who img").getAttribute("alt"))==="🦖","avatar in pad top bar");
 ok(await T.evaluate(f=>f.every(a=>document.querySelector(`#bar img[alt="${a}"]`)),faces),"avatars in TV player bar");
 /* bad avatar straight through the network layer */
 const E=await pg("evil",phone);await E.goto("http://localhost:8000/pad.html?r="+code);
 await E.evaluate(c=>{window.l=Party.join(c,{name:"Evil",av:"<img src=x onerror=alert(1)>",id:"evil1",on(){}})},code);
 await T.waitForFunction(()=>room.players.some(p=>p.id==="evil1"));
 ok(await T.evaluate(()=>room.players.find(p=>p.id==="evil1").av==="🦊"&&![...document.images].some(i=>!i.src.includes("/art/"))),"invalid avatar rejected, default used");
 await E.evaluate(()=>l.stop());await E.context().close();
 await T.evaluate(()=>{room.players=room.players.filter(p=>p.id!=="evil1");changed()});
 const fit=()=>T.evaluate(()=>({h:document.documentElement.scrollHeight,w:document.documentElement.scrollWidth,head:document.querySelector("header").offsetHeight}));
 let f=await fit();await shot(T,"lobby");ok(f.h<=720&&f.w<=1280,"lobby fits 1280x720 "+JSON.stringify(f));
 ok(await T.locator(".menu button").count()===18,"18 menu items");ok(await T.locator("#snow i").count()===28,"December snow");
 await shot(P[0],"p-menu");
 const L=await pg("small",phone);await L.goto("http://localhost:8000/party.html");await L.click("#go");await L.waitForFunction(()=>room&&room.ready);await sl(300);await L.screenshot({path:"/tmp/t/lobby-375.png",fullPage:true});
 ok(await L.evaluate(()=>document.documentElement.scrollWidth<=375),"lobby no sideways scroll at 375");await L.context().close();
 const pick=n=>P[0].locator(".opts button",{has:P[0].locator(`img[alt="${{"Party Mix":"🎬","Kids Trivia":"🐣","Draw It":"✏️","Fibber":"🤥","Most Likely To":"👉","Spotlight":"🌟","Red Light Dash":"🚦","Trivia":"🧠"}[n]||n.split(" ")[0]}"]`)}).click();
 const skip=()=>T.evaluate(()=>W&&W.finish()),click=p=>p.locator(".opts button");
 const ev=(f,a)=>T.evaluate(f,a),gs=()=>ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.gs||0])));
 const star=async()=>{for(const p of P)if(!p.isClosed()&&await p.locator(".sub:has-text(\"spotlight\")").count())return p};
 /* quit during countdown */
 await pick("Spotlight");await T.waitForSelector(".count span");await shot(T,"countdown");
 f=await fit();ok(f.head<80&&f.w<=1280,"header one row in game "+JSON.stringify(f));
 await P[0].click("#ctl [data-id=quit]");await P[0].click("#ctl [data-id=yes]");await T.waitForFunction(()=>!game);await sl(300);
 ok(await T.locator(".menu button").count()===18&&await click(P[0]).count()===18,"quit during countdown returns to lobby");
 /* spotlight */
 await pick("Spotlight");await sl(300);await skip();await T.waitForSelector(".tiles");await sl(500);
 let S=await star();ok(!!S,"someone is in the spotlight");const sname=names[P.indexOf(S)],G=P.filter(p=>p!==S);
 await shot(T,"spotlight");await shot(S,"p-spot");
 ok(await ev(()=>{const q=document.querySelector("h2").textContent;return !q.includes("{name}")&&said.includes(q)&&said.some(x=>x.startsWith("Red: "))&&said.some(x=>x.startsWith("Green: "))}),"spotlight question and options read aloud");
 await click(G[0]).nth(1).click();await click(G[1]).nth(1).click();await click(G[2]).nth(0).click();await click(S).nth(1).click();
 await T.waitForSelector(".tiles .yes",{timeout:4000});await sl(400);await shot(T,"spot-reveal");
 let g=await gs();ok(g[sname]===400&&g[names[P.indexOf(G[0])]]===500&&g[names[P.indexOf(G[1])]]===500&&g[names[P.indexOf(G[2])]]===0,"spotlight scoring "+JSON.stringify(g));
 await skip();await sl(500);
 /* spotlight player drops mid-round */
 S=await star();const i=P.indexOf(S),before=await gs();await S.close({runBeforeUnload:true});
 await ev(n=>{const p=room.players.find(p=>p.name===n);if(p.on){p.seen=0}},names[i]);await sl(3500);
 for(const p of P.filter(p=>!p.isClosed()))await click(p).nth(0).click();
 await T.waitForSelector("h2:has-text('sat this one out')",{timeout:8000});await shot(T,"spot-drop");
 ok(JSON.stringify(await gs())===JSON.stringify(before),"dropped spotlight player: round skipped, no points");
 P[i]=await joinAs(i);await skip();await sl(500);
 /* spotlight player never answers */
 S=await star();const b2=await gs();await skip();await sl(500);
 ok(await T.locator("h2:has-text('sat this one out')").count()===1&&JSON.stringify(await gs())===JSON.stringify(b2),"no answer: skipped");
 let n=0;while(!await T.locator(".podium").count()&&n++<80){await skip();await sl(120)}
 ok(n<80,"spotlight game finishes");await skip();await T.waitForFunction(()=>!game);await sl(300);
 await T.evaluate(()=>{room.boss=room.players.find(p=>p.on&&p.name==="Sam").id;changed()});await sl(300);
 /* quit mid mix */
 await pick("Party Mix");await T.waitForSelector("h2:has-text('Act 1')");await skip();await T.waitForSelector(".tiles");
 await P[0].click("#ctl [data-id=quit]");await P[0].click("#ctl [data-id=yes]");await T.waitForFunction(()=>!game);await sl(300);
 ok(await T.locator(".menu button").count()===18&&!await T.evaluate(()=>W),"quit during mix returns to lobby");
 /* full mix */
 await ev(()=>{mixPicks=()=>["dash","spot","draw","fib"]}); /* the middle acts are random; pin them so a drawing turn happens */
 const s0=await ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.score])));
 await pick("Party Mix");await T.waitForSelector("h2:has-text('Act 1')");await sl(200);await skip();await T.waitForSelector(".tiles");await sl(200);
 ok(await ev(()=>+document.getElementById("clk").textContent>=29),"30s trivia clock with voice on");
 const answer=()=>ev(()=>{const q=document.querySelector("h2").textContent,a=[...TRIVIA,...TRIVIA_KIDS].find(x=>x[0]===q)[1];return [...document.querySelectorAll(".tiles div")].findIndex(e=>e.firstChild.textContent===a)});
 let r=await answer();for(const p of P)await click(p).nth(r).click();await T.waitForSelector(".tiles .yes",{timeout:4000});await sl(400);await shot(T,"trivia-reveal");
 g=await gs();ok(names.every(x=>g[x]===500),"mix trivia points (kids question, flat 500) "+JSON.stringify(g));
 const acts=["Act 1"];let drew=false,leak=false,last=null,finale=false,steps=0;
 while(!await T.locator(".podium").count()&&steps++<150){
  const s=await ev(()=>({h:document.querySelector("h2")?.textContent||"",p:st.querySelector("p")?.textContent||"",act:!!st.querySelector(".count"),draw:!!st.querySelector("canvas")&&st.querySelector("p").textContent.includes("drawing"),lt:!!document.getElementById("lt")}));
  const m=s.h.match(/^Act \d/);if(m&&!acts.includes(m[0])){acts.push(m[0]);if(acts.length===3){await sl(300);await shot(T,"act")}}
  if(s.draw&&!drew){drew=true;let d;for(let k=0;k<20&&!d;k++){for(const p of P)if(await p.locator("canvas").count())d=p;if(!d)await sl(150)}
   const word=(await d.locator("h2").textContent()).replace("Draw: ","");const o=P.find(p=>p!==d);const b=await gs();
   leak=await ev(w=>{const i=said.findLastIndex(x=>x.includes("is picking something"));return i<0||said.slice(i+1).some(x=>x.toLowerCase().includes(w.toLowerCase()))},word);
   await o.fill("form input",word);await o.click("form .go");await sl(400);const a=await gs();
   ok(a[names[P.indexOf(o)]]-b[names[P.indexOf(o)]]>=900,"mix draw guess scored");ok(!leak,"word not spoken during drawing")}
  if(s.p.startsWith("Final question")&&!finale){finale=true;await sl(300);const b=await gs();r=await answer();for(const p of P)await click(p).nth(r).click();await T.waitForSelector(".tiles .yes",{timeout:4000});const a=await gs();
   ok(names.every(x=>a[x]-b[x]>=1800&&a[x]-b[x]<=2000),"finale worth double "+names.map(x=>a[x]-b[x]))}
  await skip();await sl(150)}
 ok(acts.length===6&&drew&&finale,"all six acts ran: "+acts.join(", "));
 await sl(1900);await shot(T,"podium-mid");ok(await ev(()=>!/wins!|tie!/.test(document.querySelector("h2").textContent)),"winner hidden until revealed");
 await sl(3000);await shot(T,"podium");ok(await ev(()=>document.querySelectorAll("#confetti i").length===60),"confetti");
 const t=await ev(()=>room.live().map(p=>({n:p.name,d:p.score,gs:p.gs})));ok(t.every(p=>p.d-s0[p.n]===p.gs),"p.gs totals the whole mix "+JSON.stringify(t));
 f=await fit();ok(f.h<=720,"podium fits "+JSON.stringify(f));
 await skip();await T.waitForFunction(()=>!game);await sl(300);ok(!await T.locator("#confetti").count(),"confetti removed");
 /* podium with ties and with two players */
 for(const[nm,sc]of[["podium-tie",[900,900,500,100]],["podium-two",[900,500,0,0]],["podium-alltie",[700,700,700,700]]]){
  await ev(sc=>{game={quit:false};room.live().forEach((p,k)=>p.gs=sc[k]);ceremony().then(()=>{},()=>{})},sc);await sl(5000);await shot(T,nm);console.log(nm,await T.locator("h2").innerText(),JSON.stringify(await fit()));await skip();await sl(100);await ev(()=>{game=null;changed()})}
 /* toggles remembered */
 await T.click("#set");await T.click("#vox");await T.click("#mus");await T.reload();await T.click("#go");await T.waitForFunction(()=>room&&room.live().length===4,null,{timeout:20000});
 ok(await T.locator("#vox").innerText()==="Voice: off"&&await T.locator("#mus").innerText()==="Music: off","toggles remembered");
 ok(await ev(f=>f.every(a=>room.live().some(p=>p.av===a)),faces),"avatars survive TV refresh");
 await ev(()=>{room.boss=room.players.find(p=>p.on&&p.name==="Sam").id;changed();said.length=0});await sl(1800);
 await pick("🧠 Trivia");await sl(200);await skip();await T.waitForSelector(".tiles");await sl(200);
 ok(await ev(()=>!said.some(x=>x!=="#cancel")&&+document.getElementById("clk").textContent<=25),"voice off: silent, 25s clock");
 await P[0].click("#ctl [data-id=quit]");await P[0].click("#ctl [data-id=yes]");await T.waitForFunction(()=>!game);
 for(const p of P)await p.context().close();
 /* no speech support at all */
 const U=await pg("nospeech",{viewport:{width:1280,height:720}});await U.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
 await U.goto("http://localhost:8000/party.html");await U.click("#go");await U.waitForFunction(()=>room&&room.ready);
 ok(await U.locator("#vox").innerText()==="Voice: not supported"&&await U.locator("#vox").isDisabled(),"unsupported voice shown");
 const Q=await join("Solo",await U.evaluate(()=>room.code));await Q.locator('.opts button:has(img[alt="🧠"])').click();await sl(300);await U.evaluate(()=>W.finish());await U.waitForSelector(".tiles");
 await Q.locator(".opts button").first().click();await U.waitForSelector(".tiles .yes",{timeout:4000});ok(true,"game plays without speech");
 console.log("ERRORS",errs);process.exit(process.exitCode||0);
})().catch(e=>{console.error("FAIL",e);process.exit(1)});
