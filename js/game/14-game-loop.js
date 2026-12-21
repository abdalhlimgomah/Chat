/* Simulation step and the animation frame loop.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
/* game logic runs on real elapsed time, so it keeps going when the tab is in the background */
function simStep(){
  const now=performance.now();
  if(LOCK){S.last=now;return}
  if(ON.on){netStep();return}
  let el=Math.min(120,Math.max(0,(now-S.last)/1000));S.last=now;
  while(el>0){
    const dt=Math.min(.05,el);el-=dt;
    if(S.phase==='wait'){S.waitT+=dt;if(S.waitT>=S.WAIT)startFly()}
    else if(S.phase==='fly'){
      S.t+=dt;S.mt+=dt;S.mult=multAt(S.t);
      for(const p of panels){if(p.state==='placed'&&p.auto){const a=p.cfg.cash;if(a>=1.01&&S.mult>=a)cashOut(p,a)}}
      botTick();if(S.mult>=S.crashAt)crash();
      if(S.phase==='fly'&&!document.hidden)panels.forEach(p=>{if(p.state==='placed')p.refresh()});
    }else if(S.phase==='crash')S.crashT+=dt;
    updMsgs(dt);
  }
  if(document.hidden)return;
  panels.forEach(p=>{if(p.state==='placed'&&S.phase==='fly')p.refresh()});
}
setInterval(simStep,250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){simStep();renderBets(true);panels.forEach(p=>p.refresh())}});
function frame(now){
  if(LOCK){S.last=performance.now();requestAnimationFrame(frame);return}
  simStep();
  drawBg();
  const live=S.phase!=='wait'&&!(S.phase==='fly'&&S.t<0),p=live?planePos():null;
  let sy=PB;
  if(live){
    const N=60,pts=[];for(let i=0;i<=N;i++)pts.push(bez(p.c,i/N));
    ctx.save();ctx.beginPath();ctx.rect(PL,0,PR-PL,H);ctx.clip();
    ctx.beginPath();ctx.moveTo(pts[0].x,sy);pts.forEach(q=>ctx.lineTo(q.x,q.y));ctx.lineTo(p.x,sy);ctx.closePath();
    if(MOB){ctx.restore();}else{
    const fg=ctx.createLinearGradient(0,PB-LDY,0,sy);fg.addColorStop(0,'rgba(214,104,40,.78)');fg.addColorStop(1,'rgba(242,106,29,0)');ctx.fillStyle=fg;ctx.fill();
    ctx.restore();}
  }
  drawMountains();
  if(live){
    const N=60,pts=[];for(let i=0;i<=N;i++)pts.push(bez(p.c,i/N));
    if(MOB){ctx.fillStyle='#414666';ctx.fillRect(31*K,7*K,2*K,PB-7*K);ctx.fillStyle='#454867';ctx.fillRect(PL,PB-1*K,W-PL,2*K)}else{ctx.fillStyle='rgba(55,60,90,1)';ctx.fillRect(PL,PB,PR-PL,1)}
    ctx.save();ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));
    const lg=ctx.createLinearGradient(PL,0,PL+LDX,0);lg.addColorStop(0,'#cdb40f');lg.addColorStop(.62,'#c28c1e');lg.addColorStop(.66,'#dc8c00');lg.addColorStop(1,'#cd7000');
    ctx.strokeStyle=lg;ctx.lineWidth=4.8*K;ctx.lineCap='round';ctx.lineJoin='round';if(!MOB){ctx.shadowColor='rgba(255,160,30,.35)';ctx.shadowBlur=14*K}ctx.stroke();ctx.restore();
    if(S.phase==='fly')drawPlane(p.px,p.py,p.ang);
    else{drawCrash(p.x,p.y);ctx.fillStyle='#dd8805';ctx.beginPath();ctx.arc(p.x,p.y,5.8*K,0,7);ctx.fill()}
    ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.fillStyle=MOB?'#fbfcfc':'#d2d5e7';
    ctx.font='700 '+(MOB?66:63)*K+'px Roboto,system-ui,sans-serif';ctx.fillText(S.mult.toFixed(2)+'x',MOB?W-33*K:W-65*K,MOB?PB-11*K:PB-21*K);
  }else drawTimer();
  drawMsg();
  if(S.phase!=='crash')renderBets();
  requestAnimationFrame(frame);
}
