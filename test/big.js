/* 12 players with long names: scoring for dropped phones, fit at 1280x720, reactions, quit, host, remove, away */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");
const font=(fam,w,f)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(f).toString("base64")})}`;
const AF="/tmp/fonts/fontsource-archivo-5.3.1/package/files/archivo-latin-";
let CSS="";try{CSS=font("Alfa Slab One",400,"/tmp/fonts/fontsource-alfa-slab-one-5.3.1/package/files/alfa-slab-one-latin-400-normal.woff2")+[400,600,800].map(w=>font("Archivo",w,AF+w+"-normal.woff2")).join("")}catch(e){console.log("note: real fonts missing, using fallbacks")}
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f="/home/claude/fishbowl-timer"+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms));const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage","--disable-gpu"]});
const errs=[];const ok=(c,m)=>{console.log(c?"PASS":"FAIL",m);if(!c)process.exitCode=1};
const pg=async(n,o)=>{const c=await b.newContext(o);await c.route(/fonts\.g/,r=>/googleapis/.test(r.request().url())?r.fulfill({contentType:"text/css",body:CSS}):r.abort());const p=await c.newPage();p.on("pageerror",e=>errs.push(n+": "+e.message));p.on("console",m=>m.type()==="error"&&!/ERR_FAILED|404/.test(m.text())&&errs.push(n+": "+m.text()));return p};
const T=await pg("TV",{viewport:{width:1280,height:720}});await T.addInitScript(()=>{window.speechSynthesis&&(speechSynthesis.speak=()=>{})});
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code);
const N=["Samuel William","Emily Caroline","Maximilian Bee","Theodore James","Junie Marigold","Louis Wolfgang","Josephine Rose","Grandpa Thomas","Grandma Janet!","Uncle Benjamin","Auntie Rebecca","Cousin Frankie"],P=[];
const enter=async p=>{await p.waitForSelector("#top:not([hidden]),button.go",{timeout:20000});if(await p.locator("button.go").count())await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000})};
for(const n of N){const p=await pg(n,{viewport:{width:375,height:667},hasTouch:true,isMobile:true});await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",n);await enter(p);P.push(p)}
await sl(600);
const ev=(f,a)=>T.evaluate(f,a),skip=()=>ev(()=>W&&W.finish());
const shot=(n,p=T)=>p.screenshot({path:"/tmp/t/big-"+n+".png"});
const fit=async n=>{await sl(500);await shot(n);const f=await ev(()=>{const c=[...document.querySelectorAll("#bar .pl")];return{h:document.documentElement.scrollHeight,w:document.documentElement.scrollWidth,rows:new Set(c.map(e=>e.offsetTop)).size,bottom:Math.max(0,...c.map(e=>Math.round(e.getBoundingClientRect().bottom))),target:Math.min(99,...c.map(e=>e.offsetHeight))}});ok(f.h<=720&&f.w<=1280&&f.rows<=2&&f.bottom<=720&&f.target>=44,n+" fits "+JSON.stringify(f))};
const end=async()=>{await ev(()=>{if(game){game.quit=true;W&&W.quit()}});await T.waitForFunction(()=>!game);await sl(400)};
const start=async i=>{await ev(i=>{play(i)},i);await sl(300);await skip();await sl(500)};
const id=i=>P[i].evaluate(()=>localStorage.getItem("party-id"));
const IDS=await Promise.all(P.map((_,i)=>id(i)));
const get=(i,k)=>ev(([x,k])=>{const p=room.players.find(p=>p.id===x);return p?p[k]:undefined},[IDS[i],k]);
const tap=(i,n=0)=>P[i].locator(".opts button").nth(n).click({timeout:8000});
const drop=async i=>{await P[i].evaluate(()=>link.stop());await ev(x=>{room.players.find(p=>p.id===x).seen=0},IDS[i]);await T.waitForFunction(x=>!room.players.find(p=>p.id===x).on,IDS[i],{timeout:8000})};
const back=async i=>{await P[i].reload();await enter(P[i]);await sl(300)};
const right=()=>ev(()=>{const q=document.querySelector("h2").textContent,a=[...TRIVIA,...TRIVIA_KIDS].find(x=>x[0]===q)[1];return [...document.querySelectorAll(".tiles div")].findIndex(d=>d.textContent===a)});
const chip=i=>ev(x=>room.players.find(p=>p.id===x).num,IDS[i]).then(n=>T.locator(`#bar [data-pl="${n}"]`));
const menu=async(i,k)=>{await(await chip(i)).click();await T.click(`#pm [data-m=${k}]`);await sl(400)};
const ctl=i=>P[i].locator("#ctl").innerText();

await fit("lobby");
await ev(()=>{play(1)});await sl(4000);await fit("title-card");await ev(()=>{game.quit=true;W&&W.quit()});await T.waitForFunction(()=>!game);await sl(400);
ok(/Rules again/.test(await ctl(0))&&/Change host/.test(await ctl(0))&&await P[0].locator(".opts button").count()===9,"first phone is the host");
ok(await ev(()=>document.querySelector(".lobby p").textContent.includes("Samuel William")&&document.querySelector(".lobby p").textContent.includes("Click a name")),"lobby names the host and says how to change it");

/* dropped phone keeps its points; 12 names under one tile */
await start(1);let r=await right();
await tap(4,r);await sl(300);await drop(4);for(let i=0;i<12;i++)if(i!==4)await tap(i,r);
await T.waitForSelector(".tiles .yes",{timeout:8000});await fit("trivia");
ok(await get(4,"gs")>0,"dropped-phone player gets trivia points: "+await get(4,"gs"));
await back(4);await skip();await sl(500);await T.waitForSelector(".tiles");await sl(300);r=await right();
await tap(4,r);await sl(300);await drop(4);for(let i=0;i<12;i++)if(i!==4)await tap(i,(r+1)%4);
await T.waitForSelector(".tiles .yes",{timeout:8000});
let n=0;while(!await T.locator(".podium").count()&&n++<80){await skip();await sl(120)}
await sl(5200);await fit("podium");
ok(await T.locator(".podium b",{hasText:"Junie Marigold"}).count()===1&&(await T.locator(".podium .r1 b").first().innerText())==="Junie Marigold","dropped-phone player appears on the podium (and wins)");
await skip();await T.waitForFunction(()=>!game);await back(4);
/* everyone tied: the longest possible winner line */
await ev(()=>{game={quit:false};room.live().forEach(p=>p.gs=1000);ceremony().then(()=>{},()=>{})});await sl(5200);await fit("podium-alltie");await skip();await sl(200);await ev(()=>{game=null;changed()});

/* most likely to */
await start(5);for(let i=0;i<12;i++)await tap(i,3);await sl(1500);await fit("likely");await end();
await start(5);for(let i=0;i<12;i++)await tap(i,i);await sl(1500);await fit("likely-alltie");await end();

/* spotlight */
await start(6);const star=await ev(()=>st.querySelector("em.gold").textContent.trim()),si=N.indexOf(star);
await tap(si,1);for(let i=0;i<12;i++)if(i!==si)await tap(i,0);
await T.waitForSelector(".tiles .yes",{timeout:8000});await fit("spot-reveal");await end();

/* dash */
await start(7);await skip();await sl(500);for(let k=0;k<20;k++){for(const p of P)await p.evaluate(()=>{const m=document.getElementById("mash");m&&m.dispatchEvent(new PointerEvent("pointerdown"))});await sl(20)}
await fit("dash");await skip();await sl(300);await fit("dash-winner");await end();

/* draw it */
await start(3);let d=N.indexOf(await ev(()=>st.querySelector("h2 em").textContent.trim()));await tap(d,0);await P[d].waitForSelector("canvas");await sl(300);
for(let i=0;i<12;i++)if(i!==d){await P[i].fill("form input","some long wrong guess "+i);await P[i].click("form .go")}
await fit("draw");await end();

/* fibber: 13 choices */
await start(4);for(let i=0;i<12;i++){await P[i].fill("form input","a really long made up answer no "+i);await P[i].click("form .go")}
await T.waitForSelector(".tiles");await fit("fib");ok(await T.locator(".tiles div").count()===13,"13 fibber choices");await shot("p-fib",P[5]);
const target=await ev(()=>[...document.querySelectorAll(".tiles div")].findIndex(e=>e.textContent.endsWith("answer no 0")));
for(let i=0;i<12;i++){const l=P[i].locator(".opts button",{hasText:i?/answer no 0$/:/answer no 1$/});await l.click()}
await T.waitForSelector(".tiles .yes",{timeout:8000});await fit("fib-reveal");await end();

/* party mix act card with standings */
await ev(()=>{play(0)});await sl(400);await skip();await sl(500);
for(let k=0;k<60&&!(await ev(()=>!!st.querySelector("ol.stand")));k++){if(await ev(()=>!!st.querySelector(".tiles:not(:has(.yes))"))){const q=await right();if(q>=0){for(let i=0;i<12;i++)await tap(i,q);await T.waitForSelector(".tiles .yes",{timeout:8000})}}await skip();await sl(250)}
await fit("act-card");await end();

/* reactions: never over the tiles, never more than 10 */
const watch=()=>ev(()=>{window.worst={n:0,hit:0};clearInterval(window.wi);window.wi=setInterval(()=>{const s=document.querySelectorAll("#sky div");worst.n=Math.max(worst.n,s.length);const k=document.getElementById("sky");if(!k)return;const a=k.getBoundingClientRect();document.querySelectorAll(".tiles,.lanes,canvas,.podium").forEach(t=>{const b=t.getBoundingClientRect();if(b.right>a.left&&b.left<a.right&&b.bottom>a.top&&b.top<a.bottom)worst.hit++})},60)});
const flood=async ms=>{const t=Date.now();while(Date.now()-t<ms){await Promise.all(P.map(p=>p.evaluate(()=>link.react(Math.floor(Math.random()*6)))));await sl(120)}};
await start(1);await watch();await flood(3500);await shot("react");let w=await ev(()=>worst);
ok(w.n>0&&w.n<=10&&w.hit===0,"reaction flood: most at once "+w.n+", tile overlaps "+w.hit);
ok(await ev(()=>!document.querySelector("#sky b").textContent.trim()&&!!document.querySelector("#sky b img")),"reaction shows the face, no name");
await T.click("#set");await T.click("#rx");await flood(1200);ok(await T.locator("#sky div").count()===0&&await T.locator("#rx").innerText()==="Reactions: off","reactions off: none shown");
ok(await ev(()=>localStorage.getItem("party-react")==="off"),"toggle remembered");await T.click("#rx");await sl(900);await flood(200);ok(await T.locator("#sky div").count()>0,"reactions back on");await end();

/* phone quit needs a second tap; skip is debounced */
await start(1);await P[0].click("#ctl [data-id=quit]");ok(/Yes, quit/.test(await ctl(0))&&/Keep playing/.test(await ctl(0))&&await ev(()=>!!game),"first Quit tap only asks");await shot("p-quit",P[0]);
await sl(5400);ok(/Quit game/.test(await ctl(0))&&!/Yes, quit/.test(await ctl(0)),"confirm reverts after 5s");
await P[0].click("#ctl [data-id=quit]");await P[0].click("#ctl [data-id=keep]");await sl(300);ok(await ev(()=>!!game),"Keep playing keeps the game");
await P[0].click("#ctl [data-id=skip]");await sl(350);await P[0].click("#ctl [data-id=skip]");await sl(1500);
ok(await ev(()=>!!W&&!!st.querySelector(".yes")),"second Skip within 1.5s is ignored");
await P[0].click("#ctl [data-id=quit]");await P[0].click("#ctl [data-id=yes]");await T.waitForFunction(()=>!game,null,{timeout:5000});ok(true,"second tap quits");await sl(400);

/* sticky host */
await drop(0);await sl(500);ok(await P[1].locator(".opts button").count()===9,"next phone stands in while the host is off");
await back(0);ok(await P[0].locator(".opts button").count()===9&&await P[1].locator(".opts button").count()===0,"host gets the job back on return");

/* chip menu in the lobby, by keyboard */
await(await chip(2)).focus();await T.keyboard.press("Enter");ok(await T.locator("#pm").isVisible()&&await ev(()=>document.activeElement.dataset.m==="host"),"Enter on a name opens the menu");
await shot("menu");ok(await ev(()=>[...document.querySelectorAll("#pm button")].every(b=>b.offsetHeight>=44)),"menu targets 44px");
await T.keyboard.press("Escape");ok(!await T.locator("#pm").isVisible()&&await ev(()=>!!document.activeElement.dataset.pl),"Esc closes and focus returns to the name");
await menu(2,"host");ok(await P[2].locator(".opts button").count()===9&&await P[0].locator(".opts button").count()===0,"Make host in the lobby");
await T.reload();await T.click("#go");await T.waitForFunction(()=>room&&room.live().length===12,null,{timeout:30000});await sl(400);ok(await P[2].locator(".opts button").count()===9,"host remembered after TV refresh");
await menu(11,"remove");await P[11].waitForSelector("text=The host removed you. Tap Join to come back.",{timeout:8000});await shot("p-removed",P[11]);
ok(await ev(x=>!room.players.some(p=>p.id===x)&&!JSON.parse(sessionStorage.getItem("party-room")).players.some(p=>p.id===x),IDS[11]),"removed in the lobby, gone from the saved game");
await sl(3000);ok(await get(11,"id")===undefined,"removed phone stays out");
await enter(P[11]);await sl(400);ok(await get(11,"on")===true,"removed player can rejoin");

/* mid game: make host, remove the drawer (while picking and while drawing), remove the host */
await start(3);d=N.indexOf(await ev(()=>st.querySelector("h2 em").textContent.trim()));let h=[0,1,2,3].find(i=>i!==d&&i!==2);
await menu(h,"host");ok(/Skip/.test(await ctl(h))&&!(await ctl(2)).includes("Skip"),"Make host mid game moves Skip and Quit");
await menu(d,"remove");await T.waitForFunction(x=>/is picking something/.test(st.textContent)&&!st.textContent.includes(x),N[d],{timeout:8000});ok(true,"removing the drawer while picking moves to the next drawer");
await enter(P[d]);await sl(400);
let d2=N.indexOf(await ev(()=>st.querySelector("h2 em").textContent.trim()));await tap(d2,0);await P[d2].waitForSelector("canvas");await menu(d2,"remove");
await T.waitForSelector("p:has-text('It was')",{timeout:5000});ok(true,"removing the drawer mid drawing ends the turn");
await skip();await sl(500);ok(await ev(()=>!!game&&/is picking something/.test(st.textContent)),"game carries on");await enter(P[d2]);await end();

await start(6);let s=N.indexOf(await ev(()=>st.querySelector("em.gold").textContent.trim()));await menu(s,"remove");
await T.waitForSelector("h2:has-text('sat this one out')",{timeout:5000});ok(true,"removing the spotlight player ends the round");
await skip();await sl(600);ok(await ev(()=>!!game&&!!st.querySelector(".tiles")),"next spotlight starts");
let boss=N.findIndex((_,i)=>IDS[i]===null);boss=IDS.indexOf(await ev(()=>room.boss));await menu(boss,"remove");ok(await ev(x=>room.boss!==x&&!!room.boss&&!!game,IDS[boss]),"removing the host hands it on");
await enter(P[s]);await enter(P[boss]);await end();

/* away */
await ev(x=>{room.boss=x;room.save();changed()},IDS[0]);await sl(300);
const X=5;await start(1);
const others=async()=>{for(let i=0;i<12;i++)if(i!==X)await tap(i,0)};
await others();await sl(200);await skip();await sl(300);await skip();await sl(300);await skip();await sl(500);
ok(!await get(X,"away")&&!await get(X,"miss"),"a question skipped early doesn't count");
for(let q=0;q<2;q++){await T.waitForSelector(".tiles:not(:has(.yes))");await others();await sl(10500);await skip();await T.waitForSelector(".tiles .yes");if(q<1){await skip();await sl(500)}}
await sl(400);ok(await get(X,"away")===true&&(await(await chip(X)).innerText()).includes("💤"),"two misses in a row: away, 💤 on the chip");
ok(await P[X].locator(".opts button",{hasText:"Tap to keep playing"}).count()===1,"away phone gets the button");await shot("p-away",P[X]);
await skip();await sl(500);await T.waitForSelector(".tiles:not(:has(.yes))");ok(await P[X].locator(".opts button").count()===4,"away player still gets the question");
let t=Date.now();await others();await T.waitForSelector(".tiles .yes",{timeout:6000});ok(Date.now()-t<15000,"round ends without the away player");
await sl(300);await P[X].locator(".opts button",{hasText:"Tap to keep playing"}).click();await sl(600);
ok(await get(X,"away")===false&&!(await(await chip(X)).innerText()).includes("💤"),"tap brings them back");await end();
for(const[g,label]of[[3,"drawer"],[6,"spotlight"]]){
 await ev(x=>{const p=room.players.find(p=>p.id===x);p.away=true;bar()},IDS[X]);await start(g);const seen=new Set();let k=0;
 while(!await T.locator(".podium").count()&&k++<150){const nm=await ev(()=>(st.querySelector("h2 em")||st.querySelector("p em.gold"))?.textContent.trim());if(nm)seen.add(nm);await skip();await sl(100)}
 ok(seen.size>=11&&!seen.has(N[X]),"away player is never the "+label+" ("+seen.size+" others were)");await end()}
ok(errs.length===0,"no page errors "+JSON.stringify(errs));
process.exit(process.exitCode||0)})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
