/* Phones as controllers. The TV page calls Party.host(), phones (pad.html) call Party.join().
   Phones talk straight to the TV over WebRTC; the free PeerJS service only introduces them, by room code.
   The TV sends each phone a "view" describing what to show, the phone sends taps and text back. */
const Party=(()=>{
const PRE="ahl-party-",AB="BCDFGHJKLMNPQRSTVWXZ";
const OPT=location.hostname==="localhost"?{host:"localhost",port:9000,path:"/"}:{};
const ss={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const newCode=()=>Array.from({length:4},()=>AB[Math.floor(Math.random()*AB.length)]).join("");
const clean=(s,n)=>String(s==null?"":s).replace(/\s+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function host({code,onJoin,onInput,onCtl,onChange}){
  const fixed=!!code,key="party-"+(code||"room");
  const saved=ss.get(key)||{};
  let peer,tries=0,vid=Date.now(),num=0;
  const room={code:code||saved.code||newCode(),ready:false,error:"",
    players:(saved.players||[]).map(p=>({...p,num:++num,on:false,conn:null,view:null,ctl:[]}))};
  room.live=()=>room.players.filter(p=>p.on&&!p.host);
  room.save=()=>ss.set(key,{code:room.code,players:room.players.filter(p=>!p.host).map(({id,name,team,score})=>({id,name,team,score}))});
  const tx=(p,m)=>{if(p.conn&&p.conn.open)try{p.conn.send(m)}catch(e){}};
  room.view=(p,view)=>{p.vid=++vid;p.view=view;tx(p,{t:"view",vid:p.vid,view})};
  room.ctl=(p,ctl)=>{p.ctl=ctl;tx(p,{t:"ctl",ctl})};
  room.url=()=>new URL("pad.html?r="+room.code,location.href).href;
  room.qr=()=>{const q=qrcode(0,"M");q.addData(room.url());q.make();return q.createSvgTag({cellSize:4,margin:8,scalable:true})};
  const changed=()=>{room.save();onChange&&onChange()};
  const off=p=>{if(!p.on)return;p.on=false;changed()};

  function join(c,m){
    const id=clean(m.id,40);if(!id)return null;
    let p=room.players.find(x=>x.id===id);
    if(!p){
      if(room.players.filter(x=>x.on).length>=24){c.send({t:"full"});return null}
      p={id,num:++num,score:0,team:null,ctl:[],view:null};room.players.push(p);
    }
    const old=p.conn;p.conn=c;p.on=true;p.seen=Date.now();p.host=!!m.host||(!!p.host&&m.host!==false);
    if(old&&old!==c)old.close();
    let n=clean(m.name,14)||"Player",k=2;const base=n;
    while(room.players.some(x=>x!==p&&x.on&&x.name.toLowerCase()===n.toLowerCase()))n=base+" "+k++;
    p.name=n;
    tx(p,{t:"hi",name:n,num:p.num});
    if(p.view)tx(p,{t:"view",vid:p.vid,view:p.view});
    tx(p,{t:"ctl",ctl:p.ctl});
    onJoin&&onJoin(p);changed();return p;
  }
  function open(){
    peer=new Peer(PRE+room.code,OPT);
    peer.on("open",()=>{room.ready=true;room.error="";tries=0;changed()});
    peer.on("connection",c=>{
      let p=null;
      c.on("data",m=>{
        if(!m||typeof m!=="object")return;
        if(m.t==="join"){p=join(c,m);return}
        if(!p||p.conn!==c)return;
        p.seen=Date.now();if(!p.on){p.on=true;changed()}
        if(m.t==="ping")tx(p,{t:"pong"});
        else if(m.t==="in"&&m.vid===p.vid)onInput&&onInput(p,m.d);
        else if(m.t==="ctl")onCtl&&onCtl(p,String(m.id));
      });
      c.on("close",()=>{if(p&&p.conn===c)off(p)});
    });
    peer.on("disconnected",()=>{if(!peer.destroyed)setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)});
    peer.on("error",e=>{
      if(e.type==="unavailable-id"){ /* our own room from before a refresh takes a moment to clear */
        peer.destroy();if(++tries>6&&!fixed){room.code=newCode();tries=0}
        setTimeout(open,1500);
      }else if(!room.ready){room.error="Can't reach the phone link. Check the internet, retrying…";onChange&&onChange();peer.destroy();setTimeout(open,4000)}
    });
  }
  setInterval(()=>room.players.forEach(p=>{if(p.on&&Date.now()-p.seen>14000)off(p)}),3000);
  addEventListener("pagehide",()=>peer&&peer.destroy());
  addEventListener("pageshow",e=>{if(e.persisted)open()});
  open();return room;
}

function myId(){let id=null;try{id=localStorage.getItem("party-id")}catch(e){}
  if(!id){id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,"0")).join("");try{localStorage.setItem("party-id",id)}catch(e){}}return id}

function join(code,{name,host,id,on}){
  let peer=null,conn=null,vid=0,dead=false,okAt=0,startAt=0,ever=false;
  const me={send:d=>tx({t:"in",vid,d}),ctl:x=>tx({t:"ctl",id:x}),stop(){dead=true;clearInterval(iv);peer&&peer.destroy()}};
  const tx=m=>{if(conn&&conn.open)try{conn.send(m)}catch(e){}};
  function dial(){
    if(dead)return;if(peer)peer.destroy();startAt=Date.now();okAt=0;
    const p=peer=new Peer(OPT);
    p.on("open",()=>{if(p!==peer)return;
      const c=conn=p.connect(PRE+code,{reliable:true});
      c.on("open",()=>{if(c===conn)c.send({t:"join",id:id||myId(),name,host})});
      c.on("close",()=>{if(c===conn){okAt=0;startAt=Math.min(startAt,Date.now()-8000);on("lost")}});
      c.on("data",m=>{if(c!==conn||!m)return;okAt=Date.now();
        if(m.t==="hi"){ever=true;on("hi",m)}
        else if(m.t==="view"){const same=m.vid===vid;vid=m.vid;on("view",m.view,same)}
        else if(m.t==="ctl")on("ctl",m.ctl);
        else if(m.t==="full"){dead=true;on("full")}
      });
    });
    p.on("error",e=>{if(p===peer&&e.type==="peer-unavailable")on("none",ever)});
  }
  const iv=setInterval(()=>{
    if(document.hidden)return;
    if(okAt){tx({t:"ping"});if(Date.now()-okAt>9000){on("lost");dial()}}
    else if(Date.now()-startAt>9000)dial();
  },2500);
  /* iPhones drop the link when the screen locks, so check it the moment they come back */
  document.addEventListener("visibilitychange",()=>{if(document.hidden||dead)return;const t=Date.now();tx({t:"ping"});setTimeout(()=>{if(okAt<t&&startAt<t){on("lost");dial()}},1500)});
  dial();return me;
}
return{host,join,esc,clean};
})();
