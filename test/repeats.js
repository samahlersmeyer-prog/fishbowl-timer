/* Prompts don't come back: plain node, no browser. Run from anywhere: node test/repeats.js */
const fs=require("fs"),vm=require("vm"),path=require("path"),R=path.join(__dirname,"..");
const h=fs.readFileSync(R+"/party.html","utf8"),src=h.slice(h.indexOf("const shuffle="),h.indexOf("const norm="));
const store={},localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
const c=vm.createContext({localStorage,console});
vm.runInContext(fs.readFileSync(R+"/party-content.js","utf8")+src+";this.x={deal,cardId,SKIP,PUNCH,PUNCH_KIDS,PUNCH_FINAL,PUNCH_FINAL_KIDS,GUESS,GUESS_KIDS,TRIVIA,TRIVIA_KIDS,WORDS,PROMPTS,PASS_ON,REWORDED}",c);
const X=c.x,id=X.cardId;let bad=0;const ok=(v,m)=>{console.log((v?"PASS ":"FAIL ")+m);if(!v)bad++};
const wipe=()=>{for(const k in store)delete store[k];vm.runInContext("dealt={}",c)};
for(const[n,l,per]of[["punchline",X.PUNCH,16],["kids punchline",X.PUNCH_KIDS,16],["punchline final",X.PUNCH_FINAL,1],["kids punchline final",X.PUNCH_FINAL_KIDS,1],["numbers",X.GUESS,8],["kids numbers",X.GUESS_KIDS,8],["trivia",X.TRIVIA,10],["kids trivia",X.TRIVIA_KIDS,10],["draw it",X.WORDS,24],["pass it on",X.PROMPTS.concat(X.PASS_ON),24]]){
  wipe();const live=new Set(l.map(id).filter(i=>!X.SKIP.has(i))).size,games=Math.floor(live/per),seen=[];
  for(let g=0;g<games;g++)seen.push(...X.deal("t",l,per).map(id));
  ok(new Set(seen).size===seen.length&&seen.length===games*per,`${n}: ${games} games in a row with no repeat (${live} prompts)`);
  const next=X.deal("t",l,per).map(id),recent=new Set(seen.slice(-Math.floor(live/2)));ok(new Set(next).size===per&&!next.some(i=>recent.has(i)),`${n}: after running out, nothing recent comes back`);
}
wipe();store["party-used-punch"]=JSON.stringify([...Array(170).keys()]);
{const old=new Set(X.PUNCH.slice(0,170).map(id)),got=X.deal("punch",X.PUNCH,60).map(id);ok(!got.some(i=>old.has(i))&&!("party-used-punch"in store),"what they already played carries over")}
wipe();{const a=X.deal("punch",X.PUNCH,X.PUNCH.length-1).map(id),b=X.deal("punchkids",X.PUNCH_KIDS,60).map(id);ok(!b.some(i=>a.includes(i)),"kids list skips what the grown-up list already used")}
{const F=[...X.PUNCH,...X.WORDS,...X.PROMPTS,...X.PASS_ON,...X.PUNCH_KIDS];const every=new Set([...X.TRIVIA,...X.TRIVIA_KIDS,...X.GUESS,...X.GUESS_KIDS,...F].map(id));const miss=X.REWORDED.filter(t=>!every.has(id(t)));ok(!miss.length,"every retired line matches a real one "+miss)}
for(const l of[X.TRIVIA,X.TRIVIA_KIDS])for(const q of l)if(q.length!==5||new Set(q).size!==5&&new Set(q.slice(1)).size!==4)ok(false,"bad question "+q[0]);
for(const l of[X.GUESS,X.GUESS_KIDS])for(const q of l)if(!Number.isInteger(q[1])||!q[2])ok(false,"bad number "+q[0]);
console.log(bad?bad+" FAILED":"all good");process.exit(bad?1:0);
