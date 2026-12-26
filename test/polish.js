/* readable vote results, the Settings popover, game tags, the shuffled Party Mix and crowning the champion */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),{Aedes}=require("aedes"),{WebSocketServer,createWebSocketStream}=require("ws");const ROOT="/home/claude/fishbowl-timer",N=4;
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
(async()=>{const a=await Aedes.createBroker();require("/tmp/t/limit.js")(a);new WebSocketServer({port:9000,host:"127.0.0.1",handleProtocols:()=>"mqtt"}).on("connection",c=>a.handle(createWebSocketStream(c)));
http.createServer((q,s)=>{try{const f=ROOT+q.url.split("?")[0];s.setHeader("content-type",f.endsWith(".js")?"text/javascript":f.endsWith(".html")?"text/html":"image/webp");s.end(fs.readFileSync(f))}catch(e){s.statusCode=404;s.end()}}).listen(8000);
const sl=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
const stub=()=>{try{Object.defineProperty(window,"speechSynthesis",{value:{speak(){},cancel(){},getVoices:()=>[],speaking:false}})}catch(e){}};
const T=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();T.on("pageerror",e=>errs.push("TV "+e.message));T.on("console",m=>m.type()==="error"&&!/ERR_|Failed to load/.test(m.text())&&errs.push("TV console "+m.text()));await T.addInitScript(stub);
await T.goto("http://localhost:8000/party.html");await T.click("#go");await T.waitForFunction(()=>room&&room.ready);const code=await T.evaluate(()=>room.code),ev=(f,x)=>T.evaluate(f,x);const P=[];
for(let i=0;i<N;i++){const c=await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true});const p=await c.newPage();p.on("pageerror",e=>errs.push("P"+i+" "+e.message));await p.goto("http://localhost:8000/pad.html?r="+code);await p.fill("#name",["Sam","Max","Junie","Theo"][i]);await p.click("button.go");await p.waitForSelector("#top:not([hidden])",{timeout:20000});P.push(p)}
await sl(1500);const S=n=>T.screenshot({path:`/tmp/t/z-${n}.png`}),PS=(p,n)=>p.screenshot({path:`/tmp/t/z-${n}.png`});
const fit=()=>ev(()=>[document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll(".menu button,.menu small,.menu button>span")].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=="inline"||e.scrollHeight>e.clientHeight+1&&e.tagName==="BUTTON").length]);
const tags=await ev(()=>GAMES.map(g=>g.x));ok(tags.length===19&&tags.every(x=>x&&x.length<=24),"every game has a short tag");
/* ---- tags ---- */
ok(JSON.stringify((await T.locator(".menu small").allTextContents()).sort())===JSON.stringify([...tags].sort()),"TV tiles show the tags");
ok(JSON.stringify((await P[0].locator(".opts button small").allTextContents()).sort())===JSON.stringify([...tags].sort()),"phone menu shows the tags");
ok(await ev(()=>[...document.querySelectorAll(".menu small")].every(e=>parseFloat(getComputedStyle(e).fontSize)>=12)),"tag text is 12px or more");
await S("lobby4");await PS(P[0],"menu");await P[0].evaluate(()=>m.scrollTop=9999);await PS(P[0],"menu-end");
await ev(()=>{for(let i=0;i<10;i++)room.players.push({id:"zz"+i,name:"Fakename "+i,av:"🦊",num:100+i,score:0,on:true,ctl:[]});changed()});await sl(600);
{const f=await fit();ok(f[0]&&!f[1],"14 players: 1280x720, no scroll, nothing clipped "+f)}await S("lobby14");
await ev(()=>{room.players=room.players.filter(p=>!p.id.startsWith("zz"));changed()});await sl(500);
await ev(()=>{const p=room.players;room.players=p.slice(0,1);changed();window.all=p});await sl(300);ok(/Needs 3 players/.test(await T.locator(".menu").innerText()),"Needs N players replaces the tag");await ev(()=>{room.players=all;changed()});await sl(900);
/* ---- settings ---- */
const exp=()=>T.getAttribute("#set","aria-expanded"),top=()=>ev(()=>Math.round(document.querySelector(".lobby").getBoundingClientRect().top));
ok(await T.locator("#rx").isHidden()&&await T.locator("#crown").isHidden(),"switches tucked away; no crown button before anyone scores");
const y=await top();await T.click("#set");await sl(150);await S("settings");
ok(await exp()==="true"&&await ev(()=>document.activeElement.id)==="rx"&&await top()===y,"opens, focuses the first switch, no layout shift");
ok(await ev(()=>["rx","snd","vox","mus","fs"].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.right<=innerWidth&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).id===id})),"all five on top and on screen");
await T.click("#snd");ok(await T.locator("#snd").innerText()==="Sound: off"&&await T.locator("#sp").isVisible(),"a switch works and the panel stays");await T.click("#snd");
await T.keyboard.press("Escape");ok(await T.locator("#sp").isHidden()&&await exp()==="false"&&await ev(()=>document.activeElement.id)==="set","Escape closes and returns focus");
await T.click("#set");await T.mouse.click(5,400);ok(await T.locator("#sp").isHidden()&&await exp()==="false","click outside closes");
await T.click("#set");await T.click("#set");ok(await T.locator("#sp").isHidden(),"second click closes");
/* ---- readable vote results ---- */
const op=()=>ev(()=>[...st.querySelectorAll(".tiles .no")].map(e=>[getComputedStyle(e).opacity,getComputedStyle(e.querySelector("small")||e).opacity].join()));
const type=async f=>{for(let k=0;k<3;k++){for(let i=0;i<N;i++){const x=P[i].locator("form input:not([readonly])");if(await x.count()){await x.fill(f(i),{timeout:700}).then(()=>P[i].click("form .go",{timeout:700})).catch(()=>{})}}await sl(500)}};
await ev(()=>{seen.add("🎤 Punchline");play(GAMES.findIndex(g=>g.t.includes("Punchline")))});await sl(600);await ev(()=>W.finish());
await T.waitForSelector("text=Write something");await sl(600);await type(i=>"Joke number "+i);
await T.waitForSelector("text=Which one is funnier",{timeout:15000});await sl(600);
for(const p of P)if(await p.locator(".opts button").count()===2)await p.locator(".opts button").first().click();
await T.waitForSelector(".tiles small",{timeout:25000});await sl(600);await S("faceoff");{const o=await op();ok(o.length===1&&o[0]==="0.85,1","face-off loser stays readable "+o)}
for(let k=0;k<60&&!(await ev(()=>/The final/.test(st.innerText)));k++){await ev(()=>W&&W.finish());await sl(150)}
await sl(500);await type(i=>"Final joke "+i);await T.waitForSelector("text=Vote for your favorite",{timeout:15000});await sl(600);
for(const p of P)await p.locator(".opts button").first().click();await T.waitForSelector("text=The votes are in",{timeout:20000});await sl(600);await S("final-result");{const o=await op();ok(o.length&&o.every(x=>x==="0.85,1"),"final losers stay readable "+o)}
ok(await ev(()=>{const d=document.createElement("div");d.innerHTML='<div class="tiles"><div class="no">x</div></div>';st.append(d);const v=getComputedStyle(d.querySelector(".no")).opacity;d.remove();return v})==="0.55","trivia style losers unchanged");
await ev(()=>{game.quit=true;W&&W.quit()});await T.waitForFunction(()=>!game);await sl(900);
/* ---- Party Mix ---- */
ok(await ev(()=>{const slow=["spot","draw","fib","spy"];for(let i=0;i<300;i++){const p=mixPicks();if(p.length!==4||new Set(p).size!==4||p.some((k,j)=>j&&slow.includes(k)&&slow.includes(p[j-1])))return false}return true}),"300 picks: four different acts, no two slow ones in a row");
const seenKeys=await ev(()=>{const s=new Set();for(let i=0;i<30;i++)mixPicks().forEach(k=>s.add(k));return s.size});ok(seenKeys===10,"all ten rotate in "+seenKeys);
const BG={Trivia:"",Red:"",Spotlight:"",Draw:"",Fibber:"",Hot:"kitchen","Dragon's":"cave",Undercover:"spy",Mind:"cosmic",Closest:"fair","Don't":"fair"};
const runMix=async(label)=>{const acts=[],rounds={},bgs=[];await ev(()=>{seen.clear();play(0)});let shot=new Set(),t0=Date.now();
 while(Date.now()-t0<240000){const s=await ev(()=>({g:!!game,over:!!(game&&game.over),h:st.querySelector("h2")?.textContent||"",t:st.innerText,bg:document.body.dataset.bg||"",li:st.querySelectorAll(".rules li").length,fit:document.documentElement.scrollHeight<=innerHeight+2}));
  if(!s.g||s.over)break;
  const m=s.h.match(/^Act (\d): (.*)/);
  if(m&&!acts[m[1]-1]){acts[m[1]-1]=m[2];bgs.push(s.bg);if(s.li!==1||!s.fit)ok(false,"act card "+s.h+" rule/fit "+s.li+" "+s.fit);await S(label+"-act"+m[1])}
  const rn=s.t.match(/(?:Question|Round|Race|Cave) (\d+) of (\d+)/);if(rn&&acts.length){rounds[acts.length]=+rn[2];if(!shot.has(acts.length)){shot.add(acts.length);ok(s.fit,label+" act "+acts.length+" play screen fits");await S(label+"-play"+acts.length)}}
  await ev(()=>W&&W.finish());await sl(200)}
 await ev(()=>W&&W.finish());await T.waitForFunction(()=>!game,null,{timeout:15000});await sl(600);
 console.log(label,JSON.stringify({acts,rounds,bgs}));
 ok(acts.length===6&&/Trivia for all ages/.test(acts[0])&&/finale/.test(acts[5]),label+": six acts, trivia first, finale last");
 ok(acts.slice(1,5).every((a,i)=>{const k=a.split(" ")[0];return BG[k]===bgs[i+1]})&&bgs[0]===""&&bgs[5]==="",label+": each act has its own background, cleared when it has none");
 ok(await ev(()=>!document.body.dataset.bg),label+": background cleared in the lobby");return{acts,rounds}};
await runMix("mix");
await ev(()=>{window.realPicks=mixPicks;mixPicks=()=>["closest","spy","meld","fib"]});
{const{acts,rounds}=await runMix("mix2");ok(/Closest.*Undercover.*Meld.*Fibber/.test(acts.join()),"stubbed picks run in order");ok(rounds[2]===3&&rounds[4]===3&&rounds[5]===3,"Closest 3 questions, Mind Meld 3 rounds, Fibber 3 "+JSON.stringify(rounds))}
await ev(()=>{mixPicks=realPicks});
/* ---- champion ---- */
await ev(()=>{room.players.forEach((p,i)=>{p.score=[2400,1800,900,300][i];p.shown=undefined;p.gs=0});changed()});await sl(900);
ok(await T.locator("#crown").isVisible()&&await P[0].locator("#ctl [data-id=crown]").count()===1&&await P[1].locator("#ctl [data-id=crown]").count()===0,"crown button on the TV and the host phone only");
ok(await ev(()=>document.querySelector("header").offsetHeight<80),"header still one row");await S("lobby-crown");await PS(P[0],"host-lobby");
const scores=()=>ev(()=>room.players.map(p=>p.score).join()),before=await scores();
await P[0].click("#ctl [data-id=crown]");await T.waitForSelector(".podium",{timeout:6000});ok(/Tonight's champion is/.test(await T.locator("h2").innerText()),"title");
ok(await T.locator("#skip").isVisible()&&await T.locator("#quit").isVisible()&&await T.locator("#crown").isHidden(),"Skip and Quit showing");
await T.waitForSelector("h2:has-text('wins')",{timeout:12000});await sl(1500);await S("champion");await PS(P[0],"champion-host");
ok(JSON.stringify(await T.locator(".podium [data-n]").allTextContents())==='["1800","2400","900"]',"podium shows totals");
ok(JSON.stringify(await P[0].locator("#ctl button").allTextContents())==='["Back to the menu"]',"host gets only Back to the menu");
ok(/2400 points tonight|2400/.test(await P[0].locator("#m").innerText()),"winner's phone shows the total");
await P[0].click("#ctl [data-id=skip]");await T.waitForFunction(()=>!game,null,{timeout:6000});await sl(600);ok(await scores()===before&&await P[0].locator("text=You pick the game").count()===1,"back to the menu, scores kept");
await T.click("#crown");await T.waitForSelector(".podium");await sl(1700);await T.click("#skip");await T.waitForFunction(()=>!game,null,{timeout:6000});ok(true,"TV Skip leaves the ceremony");
await T.click("#crown");await T.waitForSelector(".podium");await T.click("#quit");await T.click("#quit");await T.waitForFunction(()=>!game,null,{timeout:6000});ok(await scores()===before,"TV Quit works, scores kept");
console.log("ERRORS",JSON.stringify(errs));process.exit(bad||errs.length?1:0)})().catch(e=>{console.log("FAIL",e.message.slice(0,700),JSON.stringify(errs));process.exit(1)});
