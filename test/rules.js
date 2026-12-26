/* rules cards, flat kids scoring, close spelling, Mix caps, lost taps, wake lock */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{execSync}=require("child_process"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");
const R="/home/claude/fishbowl-timer",old=execSync("git -C "+R+" show b0786c46636daf633fd91aff52fbd135e7805085:pad.html");
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const font=(fam,w,f)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(f).toString("base64")})}`;
const AF="/tmp/fonts/fontsource-archivo-5.3.1/package/files/archivo-latin-";
let CSS="";try{CSS=font("Alfa Slab One",400,"/tmp/fonts/fontsource-alfa-slab-one-5.3.1/package/files/alfa-slab-one-latin-400-normal.woff2")+[400,600,800].map(w=>font("Archivo",w,AF+w+"-normal.woff2")).join("")}catch(e){console.log("note: real fonts missing, using fallbacks")}
const CARD=[
["Party Mix",["Six short games back to back, about 20 minutes.","Your points add up across all of them.","The last question is worth double."]],
["Trivia",["Tap the color that matches the right answer.","You get one tap, so no changing your mind.","Right answers score 500 to 1,000. Faster is worth more."]],
["Kids Trivia",["Listen to the question, then tap the matching color.","You get one tap.","Every right answer is 500 points. No need to rush."]],
["Draw It",["One player draws a secret word on their phone.","Everyone else types guesses. Close spelling counts.","Faster guesses score more. The artist scores when you get it."]],
["Fibber",["You'll see a strange true fact with a blank.","Type a fake answer that sounds real.","Then pick the truth: 1,000 for finding it, 500 each time someone picks your fib."]],
["Most Likely To",["Vote for who fits best. You can vote for yourself.","Score 200 when you pick the same person as most of the room."]],
["Spotlight",["One player secretly answers a question about themselves.","Everyone else guesses what they picked.","500 for a right guess. The spotlight player scores for everyone who knows them."]],
["Red Light Dash",["Tap as fast as you can while the light is green.","Stop on red, or you slide back.","Three races. First three to the finish score 500, 300 and 200."]]];
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const u=q.url.split("?")[0];s.setHeader("content-type",u.endsWith(".js")?"text/javascript":u.endsWith(".html")?"text/html":"image/webp");s.end(u==="/oldpad.html"?old:fs.readFileSync(R+u))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage","--disable-gpu"]});
const errs=[];const ok=(c,m)=>{console.log(c?"PASS":"FAIL",m);if(!c)process.exitCode=1};
const pg=async(n,o)=>{const c=await b.newContext(o);await c.route(/fonts\.g/,r=>/googleapis/.test(r.request().url())?r.fulfill({contentType:"text/css",body:CSS}):r.abort());const p=await c.newPage();p.on("pageerror",e=>errs.push(n+": "+e.message));p.on("console",m=>m.type()==="error"&&!/ERR_FAILED|404/.test(m.text())&&errs.push(n+": "+m.text()));return p};
const stub=()=>{window.spokenLog=[];window.wakes=0;Object.defineProperty(window,"speechSynthesis",{value:{speaking:false,pending:false,speak(u){spokenLog.push(u.text)},cancel(){},getVoices:()=>[]}});
  Object.defineProperty(navigator,"wakeLock",{value:{request(){wakes++;return Promise.resolve()}}})};
const T=await pg("TV",{viewport:{width:1280,height:720}});await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code);
const phone={viewport:{width:375,height:667},hasTouch:true,isMobile:true};
const join=async(n,page="pad.html")=>{const p=await pg(n,phone);await p.goto(`http://localhost:8000/${page}?r=${code}`);await p.fill("#name",n);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});return p};
const N=["Samuel William","Emily Caroline","Maximilian Bee","Theodore James","Junie Marigold","Louis Wolfgang","Josephine Rose","Grandpa Thomas","Grandma Janet!","Uncle Benjamin","Auntie Rebecca","Cousin Frankie"],P=[];
for(let i=0;i<4;i++)P.push(await join(N[i]));
const ev=(f,x)=>T.evaluate(f,x),skip=()=>ev(()=>W&&W.finish());
const end=async()=>{await ev(()=>{if(game){game.quit=true;W&&W.quit()}});await T.waitForFunction(()=>!game);await sl(400)};
const stop=async()=>{await ev(()=>{game.quit=true;W&&W.quit()});await sl(200);await ev(()=>{game=null;W=null;changed()});await sl(400)};
const card=()=>ev(()=>({h:st.querySelector("h2").textContent,li:[...st.querySelectorAll(".rules li")].map(e=>e.textContent),count:!!st.querySelector(".count"),H:document.documentElement.scrollHeight,W:document.documentElement.scrollWidth,
  bottom:Math.round(st.querySelector(".count").getBoundingClientRect().bottom),bar:Math.round(document.getElementById("bar").getBoundingClientRect().top)}));
const pfit=p=>p.evaluate(()=>{const m=document.querySelector("main");return m.scrollHeight<=m.clientHeight&&document.documentElement.scrollWidth<=375});
await ev(()=>{play(4)});await sl(900);await T.screenshot({path:"/tmp/t/rules-fib-4.png"});await end();
await ev(()=>{play(0)});await sl(900);await T.screenshot({path:"/tmp/t/rules-mix-4.png"});await end();
await ev(()=>{seen.clear();keep();changed()});
for(let i=4;i<12;i++)P.push(await join(N[i]));
const O=await join("OldPhone","oldpad.html");await sl(600);
/* every card, first time */
for(let i=0;i<8;i++){const[name,lines]=CARD[i];
  await ev(i=>{spokenLog.length=0;play(i)},i);await sl(900);const c=await card();
  ok(c.h===name&&JSON.stringify(c.li)===JSON.stringify(lines),name+": card text on TV");
  ok(await ev(l=>l.every(x=>spokenLog.includes(x)),lines),name+": read aloud");
  ok(JSON.stringify(await P[3].locator(".rule").allTextContents())===JSON.stringify(lines),name+": same text on phone");
  ok((await O.locator(".sub").textContent())===lines.join(" "),name+": old phone page shows it too");
  ok(await pfit(P[3]),name+": fits 375x667");
  ok(c.H<=720&&c.W<=1280&&c.bottom<=c.bar,name+": fits 1280x720 with 13 phones "+JSON.stringify([c.H,c.W,c.bottom,c.bar]));
  if(i===4){await T.screenshot({path:"/tmp/t/rules-fib-12.png"});await P[3].screenshot({path:"/tmp/t/rules-phone.png"})}
  if(i===0){await T.screenshot({path:"/tmp/t/rules-mix-12.png"});await skip();await sl(600);
    ok(await ev(()=>/^Act 1/.test(st.querySelector("h2").textContent)&&st.querySelectorAll(".rules li").length===1),"Mix: one Skip clears the card, act 1 has a one-line rule")}
  await end();}
/* second time */
await ev(()=>{spokenLog.length=0;play(4)});await sl(600);
ok(await ev(()=>!st.querySelector(".rules")&&!!st.querySelector(".count")&&st.querySelector("p").textContent==="Make up a fake fact and fool the room"),"second time: short countdown");
let t=Date.now();await T.waitForFunction(()=>!st.querySelector(".count"),null,{timeout:9000});ok(Date.now()-t<5000,"short countdown length unchanged");await end();
ok(await T.locator("#rr").isVisible(),"TV shows Rules again in the lobby");
await T.screenshot({path:"/tmp/t/rules-lobby.png"});
ok(await ev(()=>document.querySelector("header").offsetHeight<80),"lobby header still one row");
await T.click("#rr");await ev(()=>{play(4)});await sl(600);ok((await card()).li.length===3,"TV Rules again shows the long card");await end();
await P[0].click("#ctl [data-id=rules]");await sl(600);ok(await ev(()=>!seen.size),"host phone Rules again works");
/* timing: voice off about 12s; voice still talking holds it, capped at 20s */
const time=async(setup)=>{await ev(setup);await ev(()=>{seen.clear();play(1)});const t=Date.now();await T.waitForSelector(".tiles",{timeout:30000});const d=(Date.now()-t)/1000;await end();return d};
let d=await time(()=>{voiceOn=false});ok(d>11&&d<13.5,"voice off: card lasts "+d);
d=await time(()=>{voiceOn=true;speechSynthesis.speaking=true;setTimeout(()=>speechSynthesis.speaking=false,14000)});ok(d>15.5&&d<17.5,"waits for the voice to finish: "+d);
d=await time(()=>{speechSynthesis.speaking=true});ok(d>19&&d<21,"capped at 20s: "+d);
await ev(()=>{speechSynthesis.speaking=false});
/* kids flat, regular scales */
const answers=()=>ev(()=>{const q=document.querySelector("h2").textContent,a=[...TRIVIA,...TRIVIA_KIDS].find(x=>x[0]===q)[1];return [...document.querySelectorAll(".tiles div")].findIndex(e=>e.textContent===a)});
const gs=()=>ev(()=>Object.fromEntries(room.players.map(p=>[p.name,p.gs||0])));
for(const[i,kid]of[[2,true],[1,false]]){
  await ev(i=>{play(i)},i);await sl(400);await skip();await T.waitForSelector(".tiles");await sl(400);const r=await answers();
  await P[0].locator(".opts button").nth(r).click();await sl(7000);for(let k=1;k<12;k++)await P[k].locator(".opts button").nth(r).click();await O.locator(".opts button").nth(r).click();
  await T.waitForSelector(".tiles .yes",{timeout:8000});await sl(500);const g=await gs();
  if(kid){ok(g[N[0]]===500&&g[N[1]]===500,"kids: fast and slow both exactly 500");ok((await P[1].locator(".sub").textContent())==="+500","kids: phone says +500");await P[1].screenshot({path:"/tmp/t/rules-kids-result.png"})}
  else ok(g[N[0]]>g[N[1]]&&g[N[0]]<=1000&&g[N[1]]>=500,"regular: faster is worth more "+g[N[0]]+" vs "+g[N[1]]);
  await end()}
/* matcher */
const cases=[["girafe","giraffe",true],["dinasour","dinosaur",true],["cat","car",false],["ship","chip",false],["snow man","snowman",true],["cats","cat",true],["The Sled","sled",true],["christmas","Christmas tree",false],["","sled",false],["gingerbred hous","gingerbread house",true],["jirafe","giraffe",false]];
ok(await ev(c=>c.every(([g,w,x])=>spelled(g,w)===x),cases),"spelling matcher cases "+JSON.stringify(await ev(c=>c.filter(([g,w,x])=>spelled(g,w)!==x),cases)));
/* a near miss in a real turn, standalone artist 200 each; then the Mix cap */
const who=async()=>{let i=-1;for(let k=0;k<50&&i<0;k++){const n=await ev(()=>st.querySelector("h2 em, p em.gold")?.textContent.trim());i=N.indexOf(n);if(n==="OldPhone")i=12;if(i<0)await sl(100)}return i};
const all=[...P,O];
for(const mix of[false,true]){
  await ev(mix=>{game={quit:false};room.players.forEach(p=>p.gs=0);drawIt(1,mix).catch(()=>{})},mix);
  const i=await who(),D=all[i];await D.locator(".opts button").first().waitFor();
  const words=await D.locator(".opts button").allTextContents(),k=Math.max(0,words.findIndex(w=>w.replace(/ /g,"").length>=5));
  await D.locator(".opts button").nth(k).click();await D.waitForSelector("canvas");const w=words[k].trim(),miss=w.replace(/ /g,"").length>=5?w.slice(0,2)+w.slice(3):w;
  const G=all.filter(p=>p!==D);await sl(500);
  for(const p of G){await p.fill("form input",miss);await p.click("form .go")}
  await sl(1500);const g=await gs(),name=i===12?"OldPhone":N[i];
  ok(Object.entries(g).filter(([n,v])=>n!==name&&v>=300).length===12,"near miss '"+miss+"' for '"+w+"' scores");
  ok(await ev(m=>!document.getElementById("feed").textContent.includes(m)&&document.querySelectorAll("#feed .hit").length===12,miss),"feed says got it, not the typed text");
  ok(g[name]===(mix?300:2400),(mix?"mix artist capped at 300: ":"standalone artist 200 each: ")+g[name]);
  await stop()}
/* spotlight caps */
for(const mix of[false,true]){
  await ev(mix=>{game={quit:false};room.players.forEach(p=>p.gs=0);spotlight({laps:1,max:1,mix}).catch(()=>{})},mix);
  const i=await who(),name=i===12?"OldPhone":N[i];await sl(600);
  for(const p of all)await p.locator(".opts button").nth(1).click();
  await T.waitForSelector(".tiles .yes",{timeout:8000});await sl(500);const g=await gs(),want=mix?300:2400;
  ok(g[name]===want,(mix?"mix spotlight capped at 300: ":"standalone spotlight 200 each: ")+g[name]);
  ok((await all[i].locator(".sub").textContent())==="+"+want,"spotlight phone shows +"+want);
  await stop()}
/* Mix act cards with standings */
await ev(()=>{seen.clear();room.players.forEach((p,k)=>p.score=0);play(0)});await sl(500);await skip();await sl(500);
await skip();await T.waitForSelector(".tiles");await sl(300);const r=await answers();for(const p of all)await p.locator(".opts button").nth(r).click();
for(let k=0;k<60&&!(await ev(()=>!!st.querySelector("ol.stand")));k++){await skip();await sl(250)}
await sl(500);let c=await card();await T.screenshot({path:"/tmp/t/rules-act-12.png"});
ok(c.li.length===1&&c.H<=720&&c.bottom<=c.bar,"act card with standings and rule fits "+JSON.stringify([c.li,c.H,c.bottom,c.bar]));await end();
/* lost taps and duplicates */
const lose=p=>p.evaluate(()=>{window.sent=0;const o=link.send;link.send=d=>{if(sent++)o(d)}});
await ev(()=>{window.plays=0;const g=GAMES[1],run=g.run;g.run=(...x)=>{plays++;return run(...x)}});
await lose(P[0]);await P[0].locator('.opts button[data-i="1"]').click();await sl(1500);ok(!await ev(()=>!!game),"first menu tap was dropped");
await T.waitForFunction(()=>!!game,null,{timeout:6000});ok(true,"menu pick still lands on resend");
await sl(500);await skip();await T.waitForSelector(".tiles");await sl(500);
const q=await answers();await lose(P[1]);await P[1].locator(".opts button").nth(q).click();
await P[2].evaluate(()=>{window.sent=0;const o=link.send;link.send=d=>{sent++;o(d);o(d)}});await P[2].locator(".opts button").nth(q).click();
await sl(8500);ok(await ev(n=>[...recent.keys()].some(p=>p.name===n),N[1]),"dropped trivia answer arrives on resend");
{const a=await P[1].evaluate(()=>sent),b=await P[2].evaluate(()=>sent);ok(a>=3&&a<=5&&b>=3&&b<=5,"answer keeps resending while the question is up "+a+","+b)}
for(const k of[0,3,4,5,6,7,8,9,10,11,12])await all[k].locator(".opts button").nth(q).click();
await T.waitForSelector(".tiles .yes",{timeout:8000});await sl(500);const g=await gs();
ok(g[N[1]]>=500&&g[N[1]]<=1000&&g[N[2]]>=500&&g[N[2]]<=1000,"duplicates score once "+g[N[1]]+" "+g[N[2]]);
ok(await ev(()=>plays===1),"one game started");await end();
await P[0].evaluate(()=>{const o=link.send;link.send=d=>{o(d);o(d);o(d);link.send=o}});await P[0].locator('.opts button[data-i="1"]').click();await sl(6500);
ok(await ev(()=>plays===2),"tripled menu tap starts one game "+JSON.stringify(await ev(()=>[plays,!!game,boss&&boss.name]))+await P[0].locator("#m").innerText());await end();
/* buzzer pages: team pick and typed answer survive a drop, and repeats */
const F=await pg("feud",{viewport:{width:1280,height:720}});await F.goto("http://localhost:8000/feud.html");
await F.evaluate(()=>sessionStorage.setItem("buzz-on","1"));await F.reload();await F.click("#bzChip button");await F.waitForFunction(()=>document.querySelector("#bzPanel .code")?.textContent.length===4);
const fc=await F.locator("#bzPanel .code").textContent(),B=await pg("buzzer",phone);await B.goto("http://localhost:8000/pad.html?r="+fc);await B.fill("#name","Buzz");await B.click("button.go");await B.waitForSelector(".opts button");
await lose(B);await B.locator(".opts button").first().click();await B.waitForSelector("#buzz",{timeout:8000});ok(true,"team pick lands on resend");
const H=await pg("bhost",phone);await H.goto("http://localhost:8000/pad.html?r="+fc);await H.fill("#name","Host");await H.click("button.go");await H.click("#ctl [data-id=host]");await H.click("#ctl [data-id=write]");
await B.waitForSelector("form input");await lose(B);await B.fill("form input","pie");await B.click("form .go");await B.waitForSelector("h2:has-text('Answer locked in')",{timeout:8000});ok(true,"typed answer lands on resend");
/* wake lock */
const w0=await ev(()=>wakes);await ev(()=>document.dispatchEvent(new Event("visibilitychange")));
ok(w0===1&&await ev(()=>wakes)===2,"wake lock asked at start and again when visible");
await ev(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"))});ok(await ev(()=>wakes)===2,"not while hidden");
console.log("ERRORS",errs);process.exit(errs.length?1:process.exitCode||0);
})().catch(e=>{console.error("FAIL",e);process.exit(1)});
