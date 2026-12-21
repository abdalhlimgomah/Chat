/* Plane, win / lose messages, shine, crash picture, round timer drawing.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* stage messages: stacked, each fades in, holds, fades out on its own (measured from the original) */
const GREEN='#92d63c',WIN_SHOW=1.6,LOSE_SHOW=1.6,MFIN=.3,MFOUT=.7,MSLIDE=14,MPITCH=77,MCY=132;
S.msgs=[];
function addMsg(kind,amt){if(kind==='acc')S.msgs.forEach(m=>{if(m.kind==='acc'&&m.out<0)m.out=0});S.msgs.push({kind,amt,age:0,out:-1,a:0,y:null,hold:kind==='win'?WIN_SHOW:kind==='lose'?LOSE_SHOW:null})}
function msgText(m){return m.kind==='win'?t('won')+num(m.amt)+t('wonsfx'):m.kind==='lose'?t('lose'):t('acc')}
function updMsgs(dt){
  if(S.phase!=='wait')S.msgs.forEach(m=>{if(m.kind==='acc'&&m.out<0)m.out=0});
  for(const m of S.msgs){
    m.age+=dt;
    if(m.out>=0)m.out+=dt;else if(m.hold!=null&&m.age>=MFIN+m.hold)m.out=0;
    const fin=Math.min(1,m.age/MFIN),fout=m.out>=0?Math.max(0,1-m.out/MFOUT):1;
    m.a=fin*fin*(3-2*fin)*fout;
  }
  S.msgs=S.msgs.filter(m=>m.out<MFOUT);
  const n=S.msgs.length;
  S.msgs.forEach((m,i)=>{const ty=MCY+(i-(n-1)/2)*MPITCH;if(m.y==null)m.y=ty;else m.y+=(ty-m.y)*(1-Math.exp(-MSLIDE*dt))});
}
function drawMsg(){
  for(const m of S.msgs){
    if(m.a<=0)continue;
    const col=m.kind==='lose'?'#e2581f':GREEN;
    let x,y,w,h,f;
    if(MOB){w=356*K;h=52*K;x=68*K;y=m.y*K-h/2;f=22*K}
    else{w=357*K;h=52*K;x=PL+.33*(PR-PL)-w/2;y=H*.49+(m.y-MCY)*K-h/2;f=22*K}
    ctx.save();ctx.globalAlpha=m.a;
    ctx.fillStyle='rgba(8,11,36,.82)';ctx.strokeStyle='rgba(60,66,120,.45)';ctx.lineWidth=Math.max(1,1.2*K);
    ctx.beginPath();ctx.roundRect(x,y,w,h,9*K);ctx.fill();ctx.stroke();
    ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=lang==='ar'?'rtl':'ltr';
    ctx.font='500 '+f+'px Roboto,"Segoe UI",Tahoma,Arial,sans-serif';ctx.fillText(msgText(m),x+w/2,y+h/2+1*K);
    ctx.restore();
  }
}
function drawShine(x,y,s){
  const fade=MOB?Math.max(0,Math.min(1,(3-S.mult)/1.5)):1;if(fade<=0)return;
  const r=88*K,g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,196,60,.62)');g.addColorStop(.45,'rgba(255,170,40,.26)');g.addColorStop(1,'rgba(255,150,30,0)');
  ctx.save();ctx.globalAlpha=fade;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();
}
function drawPlane(x,y,ang){
  const s=sc();drawShine(x,y,s);const im=IM.plane;if(!ok(im))return;
  const fi=Math.floor((performance.now()%3000)/3000*48)%48;
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(im,fi*FW,0,FW,FH,-FW*s/2,-FH*s/2,FW*s,FH*s);ctx.restore();
}
function drawCrash(x,y){const im=IM.crash;if(!ok(im))return;const s=1*K,fi=Math.min(24,Math.floor(S.crashT*30));ctx.drawImage(im,fi*CW,0,CW,200,x-CW*s/2-8*K,y-128*s,CW*s,200*s)}
function drawTimer(){
  const w=S.waitT,left=5.5-w;if(left<=0)return;
  const Kt=MOB?K*1.113:K,R=119.5*Kt,cx=MOB?W-66*K:W-86*K,cy=MOB?PB-41*K:PB-58*K,rad=Math.PI/180;
  let p=0,pulse=0;
  for(let n=0;n<5;n++){const u=Math.min(1,Math.max(0,(w-(n+.7))/.5));p+=u*u*(3-2*u);if(u>0&&u<1)pulse=Math.sin(Math.PI*u)}
  ctx.save();ctx.lineCap='round';
  const dash=(deg,col,al,lw,hl)=>{if(al<=0)return;const a=deg*rad;ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=lw*Kt;ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a)*(R-hl*Kt),cy+Math.sin(a)*(R-hl*Kt));ctx.lineTo(cx+Math.cos(a)*(R+hl*Kt),cy+Math.sin(a)*(R+hl*Kt));ctx.stroke()};
  for(let k=0;k<5;k++){const q=k+p;dash(-74-30*q,'#fff',Math.min(1,(4.4-q)/.4),6,3)}
  dash(-44-30*p,'#f06514',Math.min(1,p/.3),8,6);
  ctx.globalAlpha=1;
  const ba=170.8*rad;ctx.fillStyle='#fff';ctx.beginPath();
  ctx.arc(cx+Math.cos(ba)*96.4*Kt,cy+Math.sin(ba)*96.4*Kt-7*Kt*pulse,8*Kt,0,7);ctx.fill();
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='700 '+57*Kt+'px Roboto,system-ui,sans-serif';
  ctx.fillText(String(Math.ceil(left)),cx+1*K,MOB?PB-21*K:PB-39*K);ctx.restore();
}
