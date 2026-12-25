/* Online mode (Supabase): polling, server clock, round sync.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';


/* ================= ONLINE (Supabase) ================= */
function prng(hex){let a=parseInt(hex.slice(0,8),16)>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function genBotsSeeded(hash){            /* same list on every device: derived from the public round hash */
  const R=prng(hash),rn=(a,b)=>a+R()*(b-a),rI=(a,b)=>Math.floor(rn(a,b+1));
  const n=rI(780,1120),list=[],base=[10,10,20,20,25,30,50,50,100,100,150,200,250,300,300,300,400,500];
  for(let i=0;i<n;i++){
    let bet=R()<.45?base[rI(0,base.length-1)]:Math.exp(rn(Math.log(12),Math.log(560)));
    if(R()<.004)bet=rn(700,1700);
    const r=R(),tg=r<.4?rn(1.1,2):r<.75?rn(2,5):r<.95?rn(5,15):rn(15,31);
    list.push({d:String(rI(0,99)).padStart(2,'0'),bet:r2(bet),target:Math.floor(tg*100)/100,status:'play',at:S.WAIT*.98*Math.pow(R(),1/2.2)});
  }
  list.sort((a,b)=>b.bet-a.bet);S.bots=list;
}
const errText=e=>String((e&&(e.message||e.details))||e||'');
/* ---- how the plane is driven online ----
   The server NEVER sends the crash point before the crash. The page only learns "the round is still alive as of server time T"
   (T = the server clock stamped on every answer). The plane is drawn on a display clock that runs a little behind the server
   clock (LAG) and is never allowed past the last confirmed T, so it can never overshoot the crash: when the crash arrives the
   plane is still below it, keeps flying to exactly crashed_at and stops on exactly crash_point. */
const POLL_FLY=300,POLL_IDLE=2000;
ON.rtt=120;ON.safe=0;ON.safeRound=0;ON.lastPull=0;ON.offOk=false;
const lagMs=()=>Math.min(1500,Math.max(450,POLL_FLY+ON.rtt+100));
async function onPull(){
  try{
    const t0=Date.now(),{data,error}=await NET.rpc('pg_state');
    const t1=Date.now();ON.lastPull=t1;
    if(error)throw error;if(!data)throw new Error('pg_state returned nothing');
    const rtt=t1-t0,sv=Date.parse(data.now);
    ON.rtt=ON.rtt*.7+rtt*.3;
    const off=sv-(t0+t1)/2;                              /* server clock - local clock */
    if(!ON.offOk||rtt<=ON.rtt*1.3){ON.off=ON.offOk?ON.off*.8+off*.2:off;ON.offOk=true}
    ON.cfg=data.config;GA=+data.config.growth_a;GB=+data.config.growth_b;
    S.WAIT=+data.config.wait_seconds+ +data.config.preflight_seconds;
    roomUi(data.room);
    if(data.round){
      ON.err='';
      if(data.round.status!=='crashed'){if(ON.safeRound!==data.round.id){ON.safeRound=data.round.id;ON.safe=0}ON.safe=Math.max(ON.safe,sv)}
      onRound(data.round);
    }else ON.err='NO_ROUND';
  }catch(e){ON.err=errText(e)||'unknown error';console.warn('[plane] pg_state failed:',e)}
  srvBanner();
}
let pulling=false;
async function pullSafe(){if(pulling)return;pulling=true;try{await onPull()}finally{pulling=false}}
function pollTick(){
  const r=ON.round,real=Date.now()+ON.off;
  const hot=r&&r.status!=='crashed'&&real>=Date.parse(r.started_at)-2500;   /* takeoff is close or the plane is flying */
  if(Date.now()-ON.lastPull>=(hot?POLL_FLY:POLL_IDLE))pullSafe();
}
/* balance rooms: badge with the room name + a notice when the server moves the player to another room */
function roomUi(room){
  if(!room)return;
  let b=$('#roombadge');
  if(!b){b=document.createElement('div');b.id='roombadge';
    b.style.cssText='position:fixed;left:10px;top:10px;z-index:59;pointer-events:none;background:#181B3A;border:1px solid #2b3070;color:#fff;padding:4px 10px;border-radius:99px;font:600 12px/1.4 Roboto,Arial,sans-serif';
    document.body.appendChild(b)}
  b.textContent=room.label;
  if(ON.room&&ON.room.id!==room.id){
    ON.round=null;                                   /* round ids of another room may be lower: accept the new room's round */
    const m=document.createElement('div');m.textContent='تم نقلك إلى '+room.label;
    m.style.cssText='position:fixed;left:50%;top:110px;transform:translateX(-50%);z-index:61;background:#0c1030;border:1px solid #2fc2b2;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px/1.5 Roboto,Arial,sans-serif';
    document.body.appendChild(m);setTimeout(()=>m.remove(),4000)}
  ON.room=room;
}
/* visible message instead of a silently frozen plane */
function srvBanner(){
  let el=$('#srvmsg');
  const bad=ON.on&&!ON.round&&!booting&&Date.now()-ON.t0>4000;
  if(!bad){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='srvmsg';
    el.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);max-width:92vw;background:#0c1030;border:1px solid #e5405a;color:#fff;padding:10px 14px;border-radius:10px;font:500 13px/1.4 Roboto,Arial,sans-serif;z-index:200;text-align:center;direction:ltr';
    document.body.appendChild(el)}
  el.textContent=t('srv_err')+': '+(ON.err&&ON.err!=='NO_ROUND'?ON.err:t('srv_noround'));
}
function onRound(r){
  if(ON.round&&r.id<ON.round.id)return;
  if(ON.round&&r.id===ON.round.id&&ON.round.status==='crashed'&&r.status!=='crashed')return;   /* an older answer must not undo the crash */
  ON.round=r;
  if(r.id!==ON.curId){                       /* a new round started */
    ON.curId=r.id;ON.safe=0;ON.safeRound=r.id;S.round=r.id;S.me=[];S.real=[];S.crashAt=Infinity;S.mult=1;S.t=0;S.crashT=0;S.waitT=0;
    genBotsSeeded(r.seed_hash);
    if(S.lost)addMsg('lose');S.lost=false;
    panels.forEach(p=>{if(p.state==='cashed'||p.state==='lost')p.state='idle';if(p.state!=='placed')p.bet=0;p.betId=p.state==='placed'?p.betId:null});
    if(r.status==='waiting')panels.forEach(p=>{if(loggedIn()&&(p.state==='queued'||(p.auto&&p.state==='idle')))onPlace(p)});
    panels.forEach(p=>p.refresh());renderBets(true);
  }
}
function netStep(){
  const r=ON.round;if(!r)return;
  const pn=performance.now(),dt=Math.min(.1,Math.max(0,(pn-S.last)/1000));S.last=pn;
  const st=Date.parse(r.started_at),crashed=r.status==='crashed';
  let dn=Date.now()+ON.off-lagMs();                       /* display clock (server time, a little behind) */
  if(!crashed&&dn>st)dn=Math.min(dn,Math.max(ON.safe,st)); /* never past the last time the server confirmed the plane alive */
  const ce=crashed?Date.parse(r.crashed_at):Infinity;
  if(crashed&&dn>=ce){                                     /* the display reached the crash instant: stop on exactly the crash point */
    if(S.phase!=='crash'){S.phase='crash';S.crashAt=S.mult=+r.crash_point;S.t=timeAt(S.crashAt)}
    S.crashT=Math.max(0,(dn-ce)/1000);
    if(ON.crashDone!==r.id){ON.crashDone=r.id;onCrashed(r)}
  }else if(dn<st){S.phase='wait';S.waitT=Math.max(0,S.WAIT-(st-dn)/1000);S.t=0;S.mult=1;S.crashAt=Infinity}
  else{
    S.phase='fly';S.t=(dn-st)/1000;S.mt+=dt;S.mult=multAt(S.t);
    if(crashed)S.mult=Math.min(S.mult,+r.crash_point);
    S.crashAt=Infinity;botTick();
    for(const p of panels){if(p.state==='placed'&&p.auto&&p.cfg.cash>=1.01&&S.mult>=p.cfg.cash&&!p._ac){p._ac=1;onAutoShown(p)}}
  }
  updMsgs(dt);
  if(!document.hidden&&S.phase==='fly')panels.forEach(p=>{if(p.state==='placed')p.refresh()});
}
function onAutoShown(p){                     /* the server pays it at the crash; show the win right away */
  const m=p.cfg.cash,win=r2(p.bet*m),me=(S.me||[]).find(x=>x.p===p);
  if(me){me.status='win';me.coef=m;me.win=win}
  p.state='cashed';p.bet=0;addMsg('win',win);if(p.auto)nextStake(p,true);p.refresh();renderBets(true);
}
async function onCrashed(r){
  S.bots.forEach(b=>{if(b.status==='play'){if(b.target<+r.crash_point){b.status='win';b.win=r2(b.bet*b.target)}else b.status='lose'}});
  S.crashAt=S.mult=+r.crash_point;
  await syncMine(r.id);renderBets(true);
  setTimeout(moveRoom,1200);                  /* after the explosion is seen: pick the room for the current balance */
}
async function moveRoom(){
  if(!ON.uid)return;
  while(pulling)await new Promise(r=>setTimeout(r,50));
  pulling=true;                               /* no poll in parallel: an older answer must not bring the old room back */
  try{const {error}=await NET.rpc('pg_move_room');if(error)throw error;await onPull()}
  catch(e){console.warn('[plane] pg_move_room failed:',errText(e))}
  finally{pulling=false}
}
async function syncMine(rid){
  try{
    const {data}=await NET.from('pg_bets').select('id,status,cashout_mult,win').eq('round_id',rid);
    for(const p of panels){
      if(!p.betId)continue;const row=(data||[]).find(x=>x.id===p.betId);if(!row)continue;
      const me=(S.me||[]).find(x=>x.p===p);
      if(row.status==='cashed'&&p.state==='placed'){if(me){me.status='win';me.coef=+row.cashout_mult;me.win=+row.win}p.state='cashed';addMsg('win',+row.win);if(p.auto)nextStake(p,true)}
      else if(row.status==='lost'&&(p.state==='placed')){if(me)me.status='lose';p.state='lost';S.lost=true;if(p.auto)nextStake(p,false)}
      p.bet=0;p._ac=0;p.refresh();
    }
    await refreshProfile();await refreshHistory();
  }catch(e){}
}
async function refreshProfile(){
  if(!ON.uid)return;
  const {data}=await NET.from('pg_profiles').select('username,balance').eq('id',ON.uid).maybeSingle();
  if(data){ON.name=data.username;setBal(+data.balance)}
}
async function refreshHistory(){
  if(!ON.uid){roundHistory=[];renderHistory();return}
  const {data}=await NET.from('pg_my_history').select('*').order('id',{ascending:false}).limit(60);
  roundHistory=(data||[]).map(x=>({ts:Date.parse(x.created_at),round:x.round_id,bet:+x.amount,odds:+(x.cashout_mult||0),win:+x.win,crash:x.crash_point==null?null:+x.crash_point}));
  renderHistory();
}
async function pollReal(){
  if(!ON.round||document.hidden)return;
  try{
    const {data}=await NET.rpc('pg_live_bets',{p_round:ON.round.id});
    const mine=new Set(panels.map(p=>p.betId).filter(Boolean));
    S.real=(data||[]).filter(x=>!mine.has(x.id)).map(x=>({d:String(x.name).slice(-2),bet:+x.amount,status:x.status==='cashed'?'win':x.status==='lost'?'lose':'play',target:+x.cashout_mult||0,win:+x.win||0}));
  }catch(e){}
}
async function onSession(session){
  ON.uid=session&&session.user?session.user.id:null;
  if(ON.uid){await refreshProfile();try{localStorage.setItem('pg_session',JSON.stringify(ON.name||'user'))}catch(e){}}
  else{ON.name='';try{localStorage.setItem('pg_session','null')}catch(e){}setBal(0)}
  await refreshHistory();await moveRoom();panels.forEach(p=>{if(!ON.uid){p.state='idle';p.betId=null;p.bet=0}p.refresh()});
  if(window.__refreshBal)window.__refreshBal();
}
