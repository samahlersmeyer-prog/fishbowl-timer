/* Phones as controllers. The TV page calls Party.host(), phones (pad.html) call Party.join().
   Messages go through a public relay, so it works on any Wi-Fi or on cell data.
   The TV sends each phone a "view" describing what to show, the phone sends taps and text back. */
const Party=(()=>{
/* Public MQTT relays (free, no account). The TV listens on all of them; a phone uses whichever answers first.
   The first relay is listed twice on purpose: single connections sometimes freeze, so each entry is its own lane. */
const RELAYS=location.hostname==="localhost"?["ws://localhost:9000","ws://localhost:9000"]:["wss://broker.emqx.io:8084/mqtt","wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt"];
const AB="BCDFGHJKLMNPQRSTVWXZ";
/* Player faces. The phone picks one, the TV only accepts one from this list. */
const AV=[["🦊","Fox"],["🐻","Bear"],["🐧","Penguin"],["🐸","Frog"],["🐯","Tiger"],["🐼","Panda"],["🦉","Owl"],["🐰","Rabbit"],["🦖","Dinosaur"],["🦄","Unicorn"],["🤖","Robot"],["🐙","Octopus"],["🦝","Raccoon"],["🐶","Dog"],["🐱","Cat"],["🐥","Chick"],["🦫","Capybara"],["🐢","Turtle"],["🦥","Sloth"],["🦈","Shark"]];
/* Emoji are the ids; art/ has the picture for each (a0-a19 faces in AV order, g0-g24 games; 🦫 stands in for a capybara, which has no emoji). deco() escapes text, then swaps them in. */
const ART=new Map([...AV.map(([e],i)=>[e,"a"+i]),["🎬","g0"],["🏆","g0"],["🧠","g1"],["🐣","g2"],["✏️","g3"],["🤥","g4"],["👉","g5"],["🚦","g6"],["🌟","g7"],["🎨","g8"],["🥔","g9"],["🕵️","g10"],["🐉","g11"],["💥","g12"],["💰","g13"],["🐲","g14"],["🎤","g15"],["📞","g16"],["🎯","g17"],["📏","g18"],["🤞","g19"],["🎵","g20"],["🙊","g21"],["💬","g22"],["🔤","g23"],["🐠","g24"]]);
const RX=new RegExp([...ART.keys()].join("|"),"g");
const REACT=["❤️","😂","👏","😮","🔥","🎉"];
/* a reaction floats up a narrow strip at the far right with the sender's face; one per 800ms each, 10 on screen at most */
let sky=null;
function float(p,i){
  const now=Date.now();if(!REACT[i]||now-(p.re||0)<800)return;p.re=now;
  if(!sky){
    document.head.insertAdjacentHTML("beforeend",`<style>#sky{position:fixed;right:0;bottom:0;width:max(6vw,48px);height:100vh;overflow:hidden;pointer-events:none;z-index:70}
#sky div{position:absolute;bottom:9vh;left:calc(var(--x)*(100% - 1.3em));width:1.3em;text-align:center;font-size:clamp(26px,5vh,54px);line-height:1;animation:rise 3.4s cubic-bezier(.2,.6,.4,1) both}#sky span{display:block;animation:sway 1.7s ease-in-out infinite alternate}
#sky b{display:block}#sky b .ic{width:.8em;height:.8em;border-radius:50%;vertical-align:top}
@keyframes rise{0%{opacity:0;transform:translateY(4vh) scale(.5)}10%{opacity:1;transform:translateY(0) scale(1.12)}18%{transform:translateY(-6vh) scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-72vh)}}
@keyframes sway{from{transform:translateX(-.12em) rotate(-6deg)}to{transform:translateX(.12em) rotate(6deg)}}@keyframes blink{0%,100%{opacity:0}15%,75%{opacity:1}}
@media(prefers-reduced-motion:reduce){#sky div{animation:blink 2.4s both;bottom:var(--y)}#sky span{animation:none}}</style>`);
    sky=document.createElement("div");sky.id="sky";sky.setAttribute("aria-hidden","true");document.body.append(sky);
  }
  if(sky.children.length>=10)sky.firstChild.remove();
  const d=document.createElement("div");d.style.cssText=`--x:${Math.random().toFixed(2)};--y:${(10+Math.random()*55).toFixed(0)}vh`;
  d.innerHTML=`<span>${REACT[i]}</span>${p.av?`<b>${deco(p.av)}</b>`:""}`;
  d.onanimationend=e=>{if(e.target===d)d.remove()};sky.append(d);
}
const deco=s=>esc(s).replace(RX,e=>`<img class="ic" src="art/${ART.get(e)}.webp" alt="${e}">`);
const face=(...a)=>a.find(v=>AV.some(x=>x[0]===v))||AV[0][0];
const hex=(n)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");
/* The room code makes both the topic and the encryption key, so relays only see scrambled messages.
   shortcut: a 4-letter code can be guessed with real effort; fine for game answers, not for anything private. */
const keys={};
const roomKey=code=>keys[code]||(keys[code]=(async()=>{
  const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveBits"]);
  const b=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode("ahl-party-v1"),iterations:200000},raw,384));
  return{topic:"ahlparty/"+Array.from(b.slice(32),x=>x.toString(16).padStart(2,"0")).join(""),key:await crypto.subtle.importKey("raw",b.slice(0,32),"AES-GCM",false,["encrypt","decrypt"])};
})());
/* The few pieces of MQTT 3.1.1 we need (connect, subscribe, publish at QoS 0, ping) on one relay, reconnecting by itself. */
function wire(lane,code,sub,{up,msg}){
  const url=RELAYS[lane];
  let ws=null,dead=false,live=false,seen=0,out=Promise.resolve(),inn=Promise.resolve();
  /* The public relay lets each connection publish about 10 messages a second and silently drops the rest
     (measured: a burst of 12 delivers 10). So publishes are counted, and anything past 9 in a second waits its turn instead of being lost. */
  let q=[],tick=0,pk=null;const sent=[];
  const pump=()=>{tick=0;
    while(q.length){
      if(!(ws&&ws.readyState===1)){q=[];return}
      const now=Date.now();
      if(sent.length>=9&&now-sent[0]<1050){tick=setTimeout(pump,sent[0]+1050-now);return} /* at most 9 in any second: bursts go at once, floods wait */
      ws.send(q.shift().u);sent.push(now);if(sent.length>9)sent.shift();
    }};
  const str=s=>{const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]};
  const packet=(h,...parts)=>{let n=parts.reduce((t,p)=>t+p.length,0);const len=[];let r=n;do{let d=r%128;r=r>>7;len.push(r?d|128:d)}while(r);
    const u=new Uint8Array(1+len.length+n);u[0]=h;u.set(len,1);let i=1+len.length;for(const p of parts){u.set(p,i);i+=p.length}
    if(h===0x30){const key=pk;pk=null;if(key)q=q.filter(x=>x.key!==key); /* a newer screen for the same phone replaces one still waiting */
      if(q.length>=160)q.shift();q.push({u,key});if(!tick)pump()}else if(ws&&ws.readyState===1)ws.send(u)};
  async function open(){
    const k=await roomKey(code);if(dead)return;
    const me=ws=new WebSocket(url,"mqtt");ws.binaryType="arraybuffer";seen=Date.now();let buf=new Uint8Array(0);
    ws.onopen=()=>packet(0x10,str("MQTT"),[4,2,0,30],str("ahl"+hex(9)));
    ws.onmessage=e=>{if(me!==ws)return;seen=Date.now();
      const d=new Uint8Array(e.data),j=new Uint8Array(buf.length+d.length);j.set(buf);j.set(d,buf.length);buf=j;
      for(;;){
        let i=1,n=0,m=1,x;if(buf.length<2)return;
        do{if(i>=buf.length)return;x=buf[i++];n+=(x&127)*m;m*=128}while(x&128);
        if(buf.length<i+n)return;
        const type=buf[0]>>4,body=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(type===2){if(body[1])ws.close();else packet(0x82,[0,1],str(k.topic+lane+sub),[0])}
        if(type===9){live=true;up&&up()}
        if(type===3){const p=body.slice(2+(body[0]<<8|body[1]));
          inn=inn.then(async()=>{try{msg(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:p.slice(0,12)},k.key,p.slice(12)))))}catch(err){if(err.name!=="OperationError"&&!(err instanceof SyntaxError))console.error(err)}})}
      }};
    ws.onclose=()=>{if(me!==ws)return;live=false;ws=null;if(!dead)setTimeout(open,1000)};
  }
  const iv=setInterval(()=>{if(!ws)return;if(Date.now()-seen>(live?9000:18000)){const w=ws;w.onclose=null;w.close();ws=null;live=false;open()}else if(live)packet(0xC0)},3000);
  open();
  return{get live(){return live},get fresh(){return live&&Date.now()-seen<4500},lane,url,
    send(to,m,ln=lane){out=out.then(async()=>{const k=await roomKey(code),v=crypto.getRandomValues(new Uint8Array(12));
      const c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:v},k.key,new TextEncoder().encode(JSON.stringify(m))));pk=m&&(m.t==="view"||m.t==="ctl"||m.t==="pong")?to+m.t:null;packet(0x30,str(k.topic+ln+to),v,c)}).catch(()=>{});return out},
    stop(){dead=true;clearInterval(iv);if(ws)ws.close()}};
}
const ss={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const newCode=()=>Array.from({length:4},()=>AB[Math.floor(Math.random()*AB.length)]).join("");
const clean=(s,n)=>String(s==null?"":s).replace(/\s+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function host({code,onJoin,onInput,onCtl,onChange,onBack,reacts}){
  const key="party-"+(code||"room");
  const saved=ss.get(key)||{};
  let vid=Date.now(),num=0;
  const room={code:code||saved.code||newCode(),ready:false,error:"",
    players:(saved.players||[]).map(p=>({...p,av:face(p.av),num:++num,on:false,conn:null,view:null,ctl:[]}))};
  room.boss=typeof saved.boss==="string"?saved.boss:null; /* id of the phone that picks games */
  room.live=()=>room.players.filter(p=>p.on&&!p.host);
  room.save=()=>ss.set(key,{code:room.code,boss:room.boss,players:room.players.filter(p=>!p.host).map(({id,name,av,team,score})=>({id,name,av,team,score}))});
  const tx=(p,m)=>{if(p.conn&&p.conn.open)try{p.txAt=Date.now();p.conn.send(m)}catch(e){}};
  /* a "loose" screen (the game menu) is redrawn as players come and go; a tap on any version of it since it first showed still counts */
  room.view=(p,view)=>{p.vid=++vid;p.lo=view&&view.loose?(p.view&&p.view.loose&&p.lo||p.vid):0;p.view=view;p.viewAt=Date.now();tx(p,vmsg(p))};
  /* a screen with a deadline tells the phone how long is left at the moment it is sent, so a resent or late screen still counts down right */
  const vmsg=p=>({t:"view",vid:p.vid,view:p.view&&p.view.end?{...p.view,left:Math.max(0,p.view.end-Date.now())}:p.view});
  room.ctl=(p,ctl)=>{p.ctl=ctl;tx(p,{t:"ctl",ctl})};
  room.url=()=>new URL("pad.html?r="+room.code,location.href).href;
  room.qr=()=>{const q=qrcode(0,"M");q.addData(room.url());q.make();return q.createSvgTag({cellSize:4,margin:8,scalable:true})};
  const changed=()=>{room.save();onChange&&onChange()};
  const off=p=>{if(!p.on)return;p.on=false;p.offAt=Date.now();changed()};

  function named(p,m){
    let n=clean(m.name,22)||p.name||"Player" /* 22 so two sharing a phone fit */,k=2;const base=n;
    while(room.players.some(x=>x!==p&&x.on&&x.name.toLowerCase()===n.toLowerCase()))n=base+" "+k++;
    p.name=n;p.av=face(m.av,p.av);
    tx(p,{t:"hi",name:n,num:p.num,av:p.av,r:m.r});
  }
  function join(c,m){
    const id=clean(m.id,40);if(!id)return null;
    let p=room.players.find(x=>x.id===id);
    if(!p){
      if(room.players.filter(x=>x.on).length>=24){c.send({t:"full"});return null}
      p={id,num:++num,score:0,team:null,ctl:[],view:null};room.players.push(p);
    }
    const old=p.conn;p.conn=c;p.on=true;p.offAt=0;p.seen=Date.now();p.host=!!m.host||(!!p.host&&m.host!==false);
    if(old&&old!==c)old.close();
    named(p,m);
    if(p.view)tx(p,vmsg(p));
    tx(p,{t:"ctl",ctl:p.ctl});
    onJoin&&onJoin(p);changed();return p;
  }
  const conns=new Map(),kicked=new Set();
  /* take a player out of the game; their phone can tap Join to come back */
  room.remove=p=>{
    conns.forEach((c,id)=>{if(c.p===p){kicked.add(id);c.send({t:"kick"});c.open=false;conns.delete(id)}});
    p.on=false;room.players=room.players.filter(x=>x!==p);changed()};
  function heard(w,m){
    if(!m||typeof m!=="object"||typeof m.c!=="string"||!/^[0-9a-f]{12}$/.test(m.c))return;
    if(m.t==="hey"){w.send("/p/"+m.c,{t:"yo"});return}
    if(kicked.has(m.c)){w.send("/p/"+m.c,{t:"kick"});return} /* in case the first one was lost */
    let c=conns.get(m.c);
    if(m.t==="join"){
      /* each phone gets one of the TV's lines to the same relay, so a room of phones shares the sending budgets. The first replies go back on the line that heard the phone: a stalled line looks fine for a few seconds */
      if(!c){const same=wires.filter(x=>x.url===w.url),o=same[rr++%same.length]||w,t0=Date.now();c={open:true,p:null,send:x=>(o.fresh&&Date.now()-t0>5000?o:w).send("/p/"+m.c,x,w.lane),close(){this.send({t:"gone"});this.open=false;conns.delete(m.c)}};conns.set(m.c,c)}
      if(!c.p||!c.p.on)c.p=join(c,m);return}
    if(!c){if(m.t==="ping")w.send("/p/"+m.c,{t:"who"});return} /* we were refreshed: ask the phone to join again */
    const p=c.p;if(!p||p.conn!==c)return;
    if(m.t==="bye"){conns.delete(m.c);c.open=false;off(p);return}
    p.seen=Date.now();if(!p.on){p.on=true;changed()}
    if(m.t==="ping"){
      /* a phone that missed its latest screen says so in its ping, and gets it again */
      if(typeof m.v==="number"&&p.view&&m.v!==p.vid&&Date.now()-(p.viewAt||0)>1500){p.viewAt=Date.now();tx(p,vmsg(p));tx(p,{t:"ctl",ctl:p.ctl})}
      else if(Date.now()-(p.txAt||0)>2500)tx(p,{t:"pong"}); /* anything sent lately already told the phone we're here */
    }
    else if(m.t==="react"||m.t==="in"||m.t==="ctl"||m.t==="me"){
      /* any tap means they're still playing; the "still there?" button is only that, not an answer */
      const now=m.t==="in"&&(m.vid===p.vid||p.lo&&m.vid>=p.lo&&m.vid<p.vid),back=p.view&&p.view.back;
      p.act=Date.now();p.miss=0;if(p.away){p.away=false;onBack&&onBack(p)}
      if(m.t==="react"){if(!p.host&&(!reacts||reacts()))float(p,m.e)}
      else if(m.t==="me"){named(p,m);changed()} /* a new name or face; the score stays */
      else if(m.t==="ctl")onCtl&&onCtl(p,String(m.id));
      else if(now&&!back)onInput&&onInput(p,m.d);
    }
  }
  const wires=[];let rr=0;
  RELAYS.forEach((u,i)=>{const w=wire(i,room.code,"/h",{up(){if(!room.ready){room.ready=true;room.error="";changed()}},msg:m=>heard(w,m)});wires.push(w)});
  /* two more lines to the first relay that only send, so a big room's screens all go out at once */
  for(let i=0;i<2;i++)wires.push(wire(0,room.code,"/x"+i,{msg(){}}));
  setTimeout(()=>{if(!room.ready){room.error="Can't reach the phone link. Check the internet, still trying…";onChange&&onChange()}},9000);
  setInterval(()=>room.players.forEach(p=>{if(p.on&&Date.now()-p.seen>14000)off(p)}),3000);
  return room;
}

function myId(){let id=null;try{id=localStorage.getItem("party-id")}catch(e){}
  if(!id){id=hex(12);try{localStorage.setItem("party-id",id)}catch(e){}}return id}

function join(code,{name,av,host,id,on}){
  let wires=[],pick=null,c="",vid=0,dead=false,okAt=0,startAt=0,liveAt=0,ever=false,told=false;
  const tx=m=>{if(pick)return pick.send("/h",{...m,c})};
  let reAt=0,ask=0,tries=0; /* a name change is sent again until the TV answers it */
  const tell=()=>{tries--;tx({t:"me",name,av,r:ask})};
  const me={rename(n,a){name=n;av=a;ask++;tries=8;tell()},react:e=>{const n=Date.now();if(n-reAt<800)return;reAt=n;tx({t:"react",e})}, /* the TV shows one per 800ms anyway; don't let taps pile up in the line */send:d=>{tx({t:"in",vid,d})},ctl:x=>{tx({t:"ctl",id:x})},stop(){dead=true;clearInterval(iv);clear()}};
  const clear=()=>{wires.forEach(w=>w.stop());wires=[];pick=null};
  function dial(){
    if(dead)return;clear();c=hex(6);startAt=Date.now();okAt=0;liveAt=0;const mine=c;
    wires=RELAYS.map((u,i)=>{const w=wire(i,code,"/p/"+c,{up(){liveAt=liveAt||Date.now();if(!pick||pick===w)w.send("/h",{t:"hey",c:mine})},msg(m){
      if(mine!==c||dead||!m)return;
      if(m.t==="yo"){if(pick&&pick!==w)return;if(!pick){pick=w;wires.filter(x=>x!==w).forEach(x=>x.stop());wires=[w]}if(!okAt)tx({t:"join",id:id||myId(),name,av,host});return}
      if(pick!==w)return;okAt=Date.now();
      if(m.t==="hi"){if(m.r===ask)tries=0;ever=true;told=false;on("hi",m)}
      else if(m.t==="who")tx({t:"join",id:id||myId(),name,av,host});
      else if(m.t==="view"){if(m.vid<vid)return;const same=m.vid===vid;vid=m.vid;on("view",m.view,same)}
      else if(m.t==="ctl")on("ctl",m.ctl);
      else if(m.t==="full"||m.t==="gone"||m.t==="kick"){me.stop();on(m.t)}
    }});return w});
  }
  const iv=setInterval(()=>{
    if(document.hidden)return;
    if(okAt){tx({t:"ping",v:vid});if(tries>0)tell();if(Date.now()-okAt>7000){on("lost");dial()}}
    else{if(!pick)wires.forEach(w=>w.live&&w.send("/h",{t:"hey",c}));
      /* a busy relay can take several seconds to let a phone in; only say "no game" once a relay is up and the TV stays silent */
      if(liveAt&&Date.now()-liveAt>7000){if(!told){told=true;on("none",ever)}dial()}
      else if(!liveAt&&Date.now()-startAt>20000)dial()}
  },2000);
  /* iPhones drop the link when the screen locks, so check it the moment they come back */
  document.addEventListener("visibilitychange",()=>{if(document.hidden||dead)return;const t=Date.now();tx({t:"ping"});setTimeout(()=>{if(!dead&&okAt<t&&startAt<t){on("lost");dial()}},1500)});
  addEventListener("pagehide",()=>tx({t:"bye"}));
  dial();return me;
}
return{host,join,esc,clean,AV,deco,RX,REACT};
})();
