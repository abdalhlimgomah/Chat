/* Round flow: wait -> fly -> crash, cash out, next stake, history entry.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= round flow ================= */
function startWait(){
  S.phase='wait';S.waitT=0;S.mult=1;S.t=0;S.crashT=0;S.round++;S.me=[];S.crashAt=genCrash();if(S.lost)addMsg('lose');S.lost=false;
  panels.forEach(p=>{
    if(p.state==='cashed'||p.state==='lost')p.state='idle';
    if(p.state==='queued'||(p.auto&&p.state==='idle')){p.state='idle';p.place()}
    p.bet=p.state==='placed'?p.bet:0;
  });
  genBots();if(panels.some(p=>p.state==='placed'))addMsg('acc');panels.forEach(p=>p.refresh());renderBets(true);
}
function startFly(){S.phase='fly';S.t=0;panels.forEach(p=>p.refresh())}
function crash(){
  S.phase='crash';S.crashT=0;S.mult=S.crashAt;
  S.bots.forEach(b=>{if(b.status==='play')b.status='lose'});
  panels.forEach(p=>{
    if(p.state==='placed'){
      pushHist({bet:p.bet,odds:0,win:0,crash:S.crashAt});
      S.lost=true;const m=(S.me||[]).find(m=>m.p===p);if(m)m.status='lose';p.state='lost';p.bet=0;if(p.auto)nextStake(p,false);
    }
  });
  S.pending.forEach(h=>h.crash=S.crashAt);S.pending=[];store.set('pg_hist',roundHistory);renderHistory();
  panels.forEach(p=>p.refresh());renderBets(true);
  setTimeout(startWait,2800);
}
function nextStake(p,won){
  const c=p.cfg,rule=won?c.win:c.lose,cur=parseFloat(p.inp.value)||c.base;
  let n=rule==='double'?cur*2:c.base;
  if(c.max>0)n=Math.min(n,Math.max(c.max,c.base));
  p.inp.value=r2(Math.min(34464.03,Math.max(10,n)));
}
function cashOut(p,at){
  if(S.phase!=='fly'||p.state!=='placed')return;
  const m=at||S.mult,win=r2(p.bet*m);setBal(balance+win);
  const h=pushHist({bet:p.bet,odds:m,win,crash:null});S.pending.push(h);
  const me=(S.me||[]).find(x=>x.p===p);if(me){me.status='win';me.coef=m;me.win=win}
  p.state='cashed';p.bet=0;if(p.auto)nextStake(p,true);p.load('cash',600);addMsg('win',win);renderBets(true);
}
function pushHist(o){const d=new Date();
  const h=Object.assign({ts:d.getTime(),round:S.round},o);roundHistory.unshift(h);roundHistory=roundHistory.slice(0,60);store.set('pg_hist',roundHistory);renderHistory();return h}
