/* Human check (slider game).
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- human check (score a goal) ---------- */
const BY=230,BALL_S=1.1,TOL=20,LOCK_SEC=30,RANGE=230;     // ball height, hit tolerance (inside the target), lock time (s), ball travel per half slider
let V={x:.5,bs:114,drag:false,fails:0,locked:false,done:false,lt:0,until:0};
function ballX(){return Math.min(456,Math.max(60,V.bs+(V.x-.5)*2*RANGE))}
function newScene(){                                       // new random round: keeper on one side, ball on the other, target never moves
  V.x=.5;V.drag=false;
  const kr=Math.random()<.5,m=kr?1:-1,kx=kr?360+Math.random()*40:116+Math.random()*40,lean=11+Math.random()*6;
  $a('#kpw').setAttribute('transform','translate('+kx.toFixed(1)+' 200)scale('+m+' 1)rotate('+lean.toFixed(1)+')');
  V.bs=kr?100+Math.random()*40:376+Math.random()*40;
  place();
}
function startVerify(){
  V.done=false;V.fails=0;clearInterval(V.lt);
  $a('#aScene').classList.remove('done','lock');$a('#aTrk').classList.remove('done');
  newScene();
  if(Date.now()<V.until)lock(true);                        // leaving the page does not skip the waiting time
}
function setBall(x,y,sc,rot){$a('#ball').setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')scale('+sc.toFixed(3)+')');$a('#ballr').setAttribute('transform','rotate('+rot.toFixed(1)+')')}
function place(){
  const trk=$a('#aTrk'),h=$a('#aHdl'),max=trk.clientWidth-h.offsetWidth;
  h.style.left=(V.x*max)+'px';
  const bx=ballX();setBall(bx,BY,BALL_S,(bx-V.bs)*1.6);    // only the pattern spins; the shading stays fixed
}
function lock(resume){
  const sc=$a('#aScene');V.locked=true;V.x=.5;place();sc.classList.add('lock');
  if(!resume)V.until=Date.now()+LOCK_SEC*1000;
  const tick=()=>{const n=Math.max(0,Math.ceil((V.until-Date.now())/1000));$a('#lkTime').textContent='00:'+String(n).padStart(2,'0');return n};
  clearInterval(V.lt);tick();
  V.lt=setInterval(()=>{if(tick()<=0){clearInterval(V.lt);V.locked=false;V.fails=0;sc.classList.remove('lock');newScene()}},250);
}
function miss(){V.fails++;if(V.fails>=3)lock();else newScene()}
(function(){
  const trk=$a('#aTrk'),h=$a('#aHdl');let sx=0,s0=0;
  const down=e=>{if(V.done||V.locked)return;V.drag=true;sx=e.clientX;s0=V.x;h.setPointerCapture&&h.setPointerCapture(e.pointerId);e.preventDefault()};
  const move=e=>{if(!V.drag)return;const max=trk.clientWidth-h.offsetWidth;V.x=Math.min(1,Math.max(0,s0+(e.clientX-sx)/max));place()};
  const up=()=>{if(!V.drag)return;V.drag=false;
    if(Math.abs(ballX()-RX)<=TOL)win();else miss()};
  h.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  trk.addEventListener('pointerdown',e=>{if(e.target===h||h.contains(e.target)||V.done||V.locked)return;const r=trk.getBoundingClientRect(),max=trk.clientWidth-h.offsetWidth;V.x=Math.min(1,Math.max(0,(e.clientX-r.left-h.offsetWidth/2)/max));place();V.drag=true;up()});
  addEventListener('resize',place);
})();
