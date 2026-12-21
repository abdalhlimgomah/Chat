/* Flight curve, plane position, sky and mountains drawing.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
/* flight model measured from the original video:
   the line's end point climbs a straight diagonal (dy = .275*dx) at 81px/s starting at dx=44,
   and the drawn curve is a quadratic bezier from the start with its control point on the baseline at .45*dx */
const X0=44,VX=81,SLOPE=.275,CPX=.45,MAXDX=819,TILT=-.43,POFF=[32,-27];
function curveAt(s){
  const f=Math.min(1,(X0+VX*Math.max(0,s))/MAXDX),DX=f*LDX,DY=f*LDY;
  return {DX,DY,x:PL+DX,y:PB-DY,sat:f>=1};
}
function bez(c,t){const u=1-t;return {x:PL+2*u*t*CPXc*c.DX+t*t*c.DX,y:PB-t*t*c.DY}}
function planePos(){
  const tt=S.phase==='crash'?timeAt(S.crashAt):S.t,c=curveAt(tt),now=performance.now()/1000;
  const bob=c.sat&&S.phase==='fly'?Math.sin(now*1.6)*3*K:0;
  return {x:c.x,y:c.y,c,px:c.x+(MOB?34*K:POFF[0]*KX),py:c.y+(MOB?-24*K:POFF[1]*K)+bob,ang:TILT};
}
function drawBgMob(){
  ctx.fillStyle='#181b3a';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.1)';
  for(const y of [30,69,108.5,147.5,186.5])for(let x=PL;x<W;x+=7*K)ctx.fillRect(x,y*K-1*K,4*K,2*K);
  ctx.fillStyle='#9698b0';
  const gp=37*K,go=(S.mt*39.8*K)%gp;
  for(let y=10*K+go-gp;y<PB-6*K;y+=gp){if(y<4*K)continue;ctx.beginPath();ctx.arc(20*K,y,4*K,0,7);ctx.fill()}
  const sp=132*K,off=(S.mt*132*K)%sp;
  for(let x=PL+113*K-off;x<W+sp;x+=sp){if(x>PL+8*K&&x<W+4*K){ctx.beginPath();ctx.arc(x,PB+8*K,4*K,0,7);ctx.fill()}}
}
function drawBg(){
  if(MOB)return drawBgMob();
  ctx.fillStyle='#181b3a';ctx.fillRect(0,0,W,H);
  // dotted grid + axis dots
  const gy=[231,184,138,92,45].map(d=>PB-d*K);
  ctx.fillStyle='rgba(200,205,255,.03)';
  for(const y of gy)for(let x=PL;x<PR;x+=3*K)ctx.fillRect(x,y-.5,2*K,1.5);
  ctx.fillStyle='rgb(40,46,98)';
  {const gp=46*K,go=(S.mt*49.5*K)%gp;for(let y=PB-gp+go;y>8*K;y-=gp){ctx.beginPath();ctx.arc(42*K,y,2.4*K,0,7);ctx.fill()}}
  const sp=113.4*KX,off=(S.mt*113.4*KX)%sp;
  for(let x=PL+32*K-off;x<PR+sp;x+=sp){if(x>PL-2){ctx.beginPath();ctx.arc(x,PB+7*K,2.2*K,0,7);ctx.fill()}}
}
function drawMountains(){
  ctx.save();ctx.beginPath();ctx.rect(PL,0,PR-PL,PB+.5*K);ctx.clip();
  const im=IM.mountains_a;
  if(ok(im)){
    const tw=TILE*K,th=339*.693*K,top=PB-136*K,off=((S.mt*32*K)%tw);
    ctx.globalAlpha=MOB?.55:1;for(let x=PL+(80-478)*K-off;x<PR;x+=tw)if(x+tw>PL)ctx.drawImage(im,x,top,tw+1,th);ctx.globalAlpha=1;
  }
  const fw=TILE*K,fo=(S.mt*70*K)%fw,h=(MOB?84:60)*K;
  for(let x=PL+2*K-fo-fw;x<PR;x+=fw)ctx.drawImage(tB,0,0,tB.width,tB.height,x,PB-h,fw+1.5,h);
  ctx.restore();
}
