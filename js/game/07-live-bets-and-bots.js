/* Live bets list and the offline fake players.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= fake players ================= */
function genBots(){
  const n=ri(780,1120),list=[];
  const base=[10,10,20,20,25,30,50,50,100,100,150,200,250,300,300,300,400,500];
  for(let i=0;i<n;i++){
    let bet=Math.random()<.45?base[ri(0,base.length-1)]:Math.exp(rnd(Math.log(12),Math.log(560)));
    if(Math.random()<.004)bet=rnd(700,1700);
    const r=Math.random(),tg=r<.4?rnd(1.1,2):r<.75?rnd(2,5):r<.95?rnd(5,15):rnd(15,50);
    list.push({d:String(ri(0,99)).padStart(2,'0'),bet:r2(bet),target:Math.floor(tg*100)/100,status:'play',at:S.WAIT*.98*Math.pow(Math.random(),1/2.2)});
  }
  list.sort((a,b)=>b.bet-a.bet);S.bots=list;
}
function botTick(){for(const b of S.bots)if(b.status==='play'&&S.mult>=b.target&&b.target<S.crashAt){b.status='win';b.win=r2(b.bet*b.target)}}
const MY_ID=(()=>{let id=store.get('uid',null);if(!id){id='17487'+String(ri(0,99999)).padStart(5,'0');store.set('uid',id)}return id})();
let lastR=0;
function renderBets(force){
  const now=performance.now();if(!force&&now-lastR<220)return;lastR=now;
  const vis=S.phase==='wait'?S.bots.filter(b=>b.at<=S.waitT):S.bots;
  const mine=(S.me||[]).map(m=>({d:String(S.round%100).padStart(2,'0'),me:1,bet:m.bet,status:m.status,target:m.coef,win:m.win}));
  const rows=mine.concat(S.real||[],vis);
  let tb=0,tw=0;for(const r of rows){tb+=r.bet;if(r.status==='win')tw+=r.win}
  $('#sN').textContent=rows.length;$('#sB').textContent=money(tb);$('#sW').textContent=money(tw);
  $('#blist').innerHTML=rows.slice(0,30).map(r=>{const w=r.status==='win';
    return `<div class="trow ${r.me?'me':''} ${w?'w':r.status==='lose'?'l':''}"><div><bdi dir="ltr">${r.me?(ON.on?(ON.name||''):MY_ID):'*******'+r.d}</bdi></div><div class="o">${w?'x'+r.target.toFixed(2):'x0'}</div><div>${money(r.bet)}</div><div>${w?money(r.win):money(0)}</div></div>`}).join('');
}
