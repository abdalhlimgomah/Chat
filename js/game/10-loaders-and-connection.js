/* Startup loader, reconnect indicator, window.__lag / __addBal / __refreshBal / __net.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= loaders (startup + reconnect) ================= */
let LOCK=true,booting=true;
const WIFI='<svg viewBox="0 0 64 64" fill="none" stroke="#bfe0ff" stroke-width="4.5" stroke-linecap="round"><path d="M6 24c15-13 37-13 52 0"/><path d="M15 34c10-9 24-9 34 0"/><path d="M24 44c5-4.500 11-4.500 16 0"/><circle cx="32" cy="53" r="2.600" fill="#bfe0ff" stroke="none"/></svg>';
const connHTML=()=>'<div class="conn"><div class="ring">'+WIFI+'</div><div>'+(lang==='ar'?'\u062c\u0627\u0631\u064d \u0627\u0644\u0627\u062a\u0635\u0627\u0644...':'Connecting...')+'</div></div>';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function chipDraw(p){
  const NS='http://www.w3.org/2000/svg',svg=$('#chipSvg'),C=80,n=16,span=360/n,gap=5.5;let s='';
  const pt=(r,a)=>[(C+r*Math.sin(a*Math.PI/180)).toFixed(2),(C-r*Math.cos(a*Math.PI/180)).toFixed(2)];
  const lit=Math.ceil(p/100*n);
  for(let i=0;i<n;i++){
    const a0=i*span+gap/2,a1=(i+1)*span-gap/2,o0=pt(76,a0),o1=pt(76,a1),i1=pt(63,a1),i0=pt(63,a0);
    s+='<path d="M'+o0+' A76 76 0 0 1 '+o1+' L'+i1+' A63 63 0 0 0 '+i0+' Z" fill="'+(i<lit?'#bfe0ff':'none')+'" stroke="#bfe0ff" stroke-width="2.600" stroke-linejoin="round"/>';
  }
  s+='<circle cx="80" cy="80" r="53" fill="none" stroke="#bfe0ff" stroke-width="3.500" stroke-dasharray="11 7.500"/><circle cx="80" cy="80" r="44" fill="none" stroke="#bfe0ff" stroke-width="2.600"/>';
  svg.innerHTML=s;$('#chipPct').textContent=Math.round(p)+'%';
}
async function bootSeq(){
  const B=$('#boot'),d=$('.b-dots'),ch=$('.b-chip'),cn=$('#bootConn');
  await sleep(400);
  d.hidden=false;await sleep(1000);d.hidden=true;
  ch.hidden=false;chipDraw(10);
  const steps=[10,10,24,41,41,58,73,73,89,100];
  for(const p of steps){chipDraw(p);await sleep(150+Math.random()*130)}
  await sleep(150);ch.hidden=true;
  cn.innerHTML=connHTML();cn.hidden=false;await sleep(1300);
  B.classList.add('out');
  LOCK=false;booting=false;S.last=performance.now();if(!ON.on)startWait();
  setTimeout(()=>B.remove(),500);
}
let lagTimer=0,netBad=false;
function lagHide(){const L=$('#lag');if(!L||netBad||navigator.onLine===false)return;L.classList.remove('on');LOCK=false;S.last=performance.now()}
function showLag(ms){
  if(booting)return;
  const L=$('#lag');if(!L)return;
  LOCK=true;if(!L.classList.contains('on')){L.innerHTML=connHTML();L.classList.add('on')}
  clearTimeout(lagTimer);
  if(ms)lagTimer=setTimeout(function end(){if(netBad||navigator.onLine===false){lagTimer=setTimeout(end,400);return}lagHide()},ms);
}
addEventListener('offline',()=>showLag(600));
addEventListener('online',()=>showLag(900));
if(navigator.connection&&navigator.connection.addEventListener)navigator.connection.addEventListener('change',()=>{const c=navigator.connection;if(c.effectiveType==='slow-2g'||c.effectiveType==='2g'||c.downlink===0){netBad=true;showLag(700)}else if(netBad){netBad=false;showLag(900)}});
/* real connection check: tiny request every 2.5s; failure or slow answer => Connecting... */
(function netWatch(){
  if(!/^https?:$/.test(location.protocol))return;
  let slowHits=0;
  async function ping(){
    if(booting||document.hidden)return;
    const t0=performance.now(),ac=new AbortController(),to=setTimeout(()=>ac.abort(),3500);
    let ok=false;
    try{const r=await fetch('config.js?_='+Date.now(),{method:'HEAD',cache:'no-store',signal:ac.signal});ok=r.ok}catch(e){ok=false}
    clearTimeout(to);
    const slow=!ok||performance.now()-t0>1800;
    slowHits=slow?slowHits+1:0;
    if(slowHits>=1&&slow){if(!netBad){netBad=true;showLag(0)}}
    else if(netBad&&!slow){netBad=false;showLag(900)}
  }
  setInterval(ping,2500);
})();
window.__lag=showLag;
window.__addBal=v=>{if(!ON.on)setBal(balance+v)};
window.__refreshBal=()=>{if(!ON.on)balance=store.get('pg_bal',balance);setBal(balance)};
['pageshow','focus','visibilitychange','storage'].forEach(ev=>addEventListener(ev,()=>window.__refreshBal()));
window.__net=function(bad){netBad=!!bad;bad?showLag(0):showLag(700)};
