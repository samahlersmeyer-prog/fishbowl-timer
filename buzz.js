/* Phone buzzers for the game-show pages (Feud, Jeopardy, Chain).
   The big screen runs the buzzers; the host's phone (this same page, linked by TV code) gets a control strip. */
(()=>{
const esc=Party.esc,q=s=>document.querySelector(s),tv=document.body.classList.contains("tvmode");
const tvCode=()=>{const b=q("#tvBar:not([hidden]) b.code");return b?b.textContent.trim():""};
document.head.insertAdjacentHTML("beforeend",`<style>
.bz,.bz *{box-sizing:border-box}
.bz button{font:800 16px Archivo,system-ui,sans-serif;min-height:48px;padding:0 16px;border-radius:12px;border:1px solid #ffffff2e;background:#4a1424;color:#fff4e6;cursor:pointer;touch-action:manipulation;transition:transform .12s}
.bz button:active{transform:scale(.96)}.bz button.hot{background:#f6b93b;color:#2a0a14;border-color:transparent}
#bzChip{position:fixed;right:14px;bottom:14px;z-index:45}
#bzPanel{position:fixed;inset:0;z-index:60;background:#12030acc;display:grid;place-items:center;padding:16px;overflow:auto}
#bzPanel>div{background:#2a0a14;border:4px solid #f6b93b;border-radius:22px;padding:22px;max-width:760px;width:100%;text-align:center;color:#fff4e6}
#bzPanel h2{font:400 clamp(24px,4vw,40px)/1.1 "Alfa Slab One",Georgia,serif;color:#f6b93b;margin:0 0 12px}
#bzPanel .qr{width:min(300px,42vh,70vw);margin:0 auto 10px;background:#fff;border-radius:12px;padding:6px}#bzPanel .qr svg{display:block;width:100%;height:auto}
#bzPanel .code{font:400 44px/1 "Alfa Slab One",Georgia,serif;letter-spacing:.14em;color:#f6b93b}
#bzPanel ul{list-style:none;padding:0;margin:14px 0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#bzPanel li{background:#ffffff18;border-radius:99px;padding:6px 14px;font-weight:700}
#bzWin{position:fixed;left:50%;bottom:3vh;transform:translateX(-50%);z-index:55;background:#f6b93b;color:#2a0a14;border:5px solid #fff4e6;border-radius:22px;padding:14px 32px;text-align:center;max-width:94vw;box-shadow:0 12px 50px #000a;cursor:pointer;animation:bzin .3s cubic-bezier(.2,.8,.2,1)}
#bzWin b{display:block;font:400 clamp(34px,7vw,92px)/1 "Alfa Slab One",Georgia,serif;overflow-wrap:anywhere}#bzWin span{font-weight:800;font-size:clamp(16px,2vw,26px)}
#bzWin table{font-size:clamp(18px,2.6vw,34px);text-align:left;border-spacing:14px 4px;font-weight:800}
@keyframes bzin{from{opacity:0;transform:translateX(-50%) scale(.9)}}
@media(prefers-reduced-motion:reduce){#bzWin{animation:none}}
#bzHost{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#12030a;border-top:3px solid #f6b93b;padding:10px 12px calc(10px + env(safe-area-inset-bottom));color:#fff4e6;text-align:center}
#bzHost p{margin:0 0 8px;font-weight:800;font-size:18px}#bzHost div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.bz [hidden],.bz[hidden]{display:none!important}</style>`);

/* ---- host's phone: linked to a TV that has buzzers on ---- */
if(!tv){
  let link=null,linked="",el=null;
  setInterval(()=>{
    const c=tvCode();if(c===linked)return;linked=c;if(link)link.stop();link=null;if(el){el.remove();el=null;document.body.style.paddingBottom=""}
    chip.hidden=!!c;if(!c)return;
    const show=()=>{if(el)return;el=document.createElement("div");el.id="bzHost";el.className="bz";el.innerHTML="<p></p><div></div>";document.body.append(el);document.body.style.paddingBottom="140px";
      el.onclick=e=>{const b=e.target.closest("button");if(b)link.ctl(b.dataset.id)}};
    link=Party.join(c,{name:"Host",host:true,id:"host-"+c,on(k,v){
      if(k==="hi")show();if(!el)return;
      if(k==="view")el.firstChild.textContent=v.msg;
      if(k==="lost")el.firstChild.textContent="Buzzers reconnecting…";
      if(k==="ctl")el.lastChild.innerHTML=v.map(x=>`<button data-id="${esc(x.id)}" class="${x.hot?"hot":""}">${esc(x.t)}</button>`).join("");
    }});
  },1000);
}

/* ---- big screen ---- */
let room=null,mode="buzz",win=null,out=new Set(),ans=new Map(),shown=false;
const chip=document.createElement("div");chip.className="bz";chip.id="bzChip";chip.innerHTML="<button>📱 Buzzers</button>";
const panel=document.createElement("div");panel.className="bz";panel.id="bzPanel";panel.hidden=true;
const banner=document.createElement("div");banner.className="bz";banner.id="bzWin";banner.hidden=true;banner.setAttribute("role","status");
document.body.append(chip,panel,banner);
chip.onclick=()=>{start();panel.hidden=false;paint()};
panel.onclick=e=>{if(e.target===panel||e.target.closest("[data-x]"))panel.hidden=true};
banner.onclick=()=>act("reset");
const names=()=>{const n=[...document.querySelectorAll(".teams .team input")].map(i=>i.value.trim()).filter(Boolean);return n.length>1?n:["Team 1","Team 2"]};
const tname=p=>p.team==null?"":names()[p.team]||"Team "+(p.team+1);
let AC=null;
function ding(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();[880,1320].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.11;o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.32)})}catch(e){}}

function start(){
  if(room)return;
  try{sessionStorage.setItem("buzz-on","1")}catch(e){}
  room=Party.host({code:tv?tvCode():"",onChange:paint,onJoin:show,
    onInput(p,d){
      if(p.host)return;
      if(p.view.v==="pick"){if(Number.isInteger(d)&&names()[d]!=null){p.team=d;room.save();show(p);paint()}return}
      if(mode==="buzz"&&!win&&!out.has(p.team)&&d==="buzz"){win=p;ding();all()}
      if(mode==="write"&&!shown&&typeof d==="string"){ans.set(p,Party.clean(d,80));all()}
    },
    onCtl(p,id){
      if(id==="team"){p.team=null;show(p);return}
      if(id==="host"){p.host=true;p.view=null;show(p);paint();return}
      if(!p.host)return;
      if(id==="unhost"){p.host=false;show(p);paint();return}
      act(id)}
  });
}
function act(id){
  if(id==="reset"){mode="buzz";win=null;out.clear();ans.clear();shown=false}
  if(id==="wrong"&&win){out.add(win.team);win=null;if(names().every((n,i)=>out.has(i)))out.clear()}
  if(id==="write"){mode="write";win=null;ans.clear();shown=false}
  if(id==="reveal")shown=true;
  all();
}
function show(p){
  if(p.host){
    room.view(p,{v:"wait",emoji:"🎙️",msg:mode==="write"?(shown?"Answers are on the TV":ans.size+" of "+room.live().length+" answers in"):win?`${win.name} buzzed${win.team==null?"":" ("+tname(win)+")"}`:"Buzzers are open ("+room.live().length+" phones)"});
    const c=mode==="write"?[shown?{id:"reset",t:"Back to buzzers",hot:1}:{id:"reveal",t:"Show answers",hot:1}]:win?[{id:"reset",t:"Reset buzzers",hot:1},{id:"wrong",t:"Wrong, others buzz"}]:[{id:"write",t:"Everyone types an answer"}];
    if(mode==="write"&&!shown)c.push({id:"reset",t:"Cancel"});
    if(!p.id.startsWith("host-"))c.push({id:"unhost",t:"Stop hosting"});
    room.ctl(p,c);return}
  if(p.team==null){room.ctl(p,[{id:"host",t:"I'm the host"}]);room.view(p,{v:"pick",q:"Which team are you on?",opts:names().map(t=>({t}))});return}
  room.ctl(p,[{id:"team",t:"Switch team"},{id:"host",t:"I'm the host"}]);
  if(mode==="write"){
    if(shown||ans.has(p))room.view(p,{v:"wait",emoji:shown?"📺":"✅",msg:shown?"Answers are on the TV":"Answer locked in"});
    else if(!p.view||p.view.v!=="text")room.view(p,{v:"text",q:"Type your answer",sub:"Nobody sees it until the host shows it.",max:80,btn:"Lock it in"});
  }else room.view(p,{v:"buzz",st:win===p?"mine":win?"lock":out.has(p.team)?"out":"open",who:win?win.name:"",team:tname(p)});
}
const all=()=>{room.players.forEach(p=>p.on&&show(p));paint()};
function paint(){
  if(!room)return;const live=room.live();
  chip.firstChild.textContent=`📱 ${room.code} · ${live.length} in`;
  room.players.forEach(p=>{if(p.host&&p.on&&p.count!==live.length){p.count=live.length;show(p)}});
  if(!panel.hidden)panel.innerHTML=`<div><h2>Grab your phone, it's your buzzer</h2><div class="qr">${room.qr()}</div><div class="code">${esc(room.code)}</div>
    <p>${room.error?esc(room.error):room.ready?"Point your camera at the square and tap the link.":"Starting…"}</p>
    <ul>${live.map(p=>`<li>${esc(p.name)}${p.team==null?"":" · "+esc(tname(p))}</li>`).join("")||"<li>Waiting for players</li>"}</ul><button class="hot" data-x>Close and play</button></div>`;
  banner.hidden=!(win||mode==="write");
  if(win)banner.innerHTML=`<span>🔔 ${esc(tname(win)||"Buzz!")}</span><b>${esc(win.name)}</b>`;
  else if(mode==="write")banner.innerHTML=shown?`<table>${[...ans].map(([p,a])=>`<tr><td>${esc(p.name)}</td><td>${esc(a)}</td></tr>`).join("")||"<tr><td>No answers came in</td></tr>"}</table>`:`<span>✍️ Type your answer · ${ans.size} of ${live.length} in</span>`;
}
let was=null;try{was=sessionStorage.getItem("buzz-on")}catch(e){}
if(was&&(tv||!tvCode()))start();
})();
