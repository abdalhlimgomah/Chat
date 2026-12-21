/* Credentials page, copy / share, auto login after register.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
function rndA(n,al){let s='',c=al||'0123456789';for(let i=0;i<n;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
function newId(a){let id;do{id=String(1+Math.floor(Math.random()*9))+rndA(9)}while(a[id]);return id}
async function win(){
  V.done=true;busy=true;
  $a('#aTrk').classList.add('done');
  await new Promise(r=>{const b0=ballX(),t0=performance.now(),rot0=(b0-V.bs)*1.6;     // the ball rolls into the target
    (function f(t){const k=Math.min(1,(t-t0)/380),e=1-Math.pow(1-k,3);setBall(b0+(RX-b0)*e,BY+(RY-BY)*e,BALL_S*(1-.22*e),rot0+e*120);k<1?requestAnimationFrame(f):r()})(t0)});
  $a('#aScene').classList.add('done');
  await sleepA(1300);
  const a=acc(),pw=rndA(8,'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  creds={id:newId(a),pw,email:regEmail};
  if(window.PGNET&&window.PGNET.on){                 /* real account: create it now (a confirmation e-mail is sent) */
    let r;
    for(let i=0;i<3;i++){r=await window.PGNET.register(creds.id,pw,regEmail);if(r.ok||r.code!=='dberr')break;creds.id=newId(a)}
    if(!r.ok){creds=null;busy=false;show('pReg');toastA(errMsg(r),4200);return}
    creds.res=r;
  }
  $a('#sUser').textContent=creds.id;$a('#sPass').textContent=pw;$a('#sMail').textContent=regEmail||'';$a('#sMailRow').style.display=regEmail?'':'none';
  show('pReg');busy=false;
  await sleepA(120);$a('#aShade').classList.add('on');$a('#aSheet').classList.add('on');
}
$a('#aCopy').onclick=async()=>{const txt=creds.id+'\n'+creds.pw;try{await navigator.clipboard.writeText(txt)}catch(e){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove()}toastA(tA('copied'))};
$a('#aShare').onclick=async()=>{const txt=creds.id+'\n'+creds.pw;if(navigator.share){try{await navigator.share({text:txt})}catch(e){}}else{$a('#aCopy').click()}};

/* ---------- Next: fill the login page by itself and sign in ---------- */
async function typeInto(el,txt){el.focus&&0;for(const ch of txt){el.value+=ch;await sleepA(55+Math.random()*40)}}
$a('#aNext').onclick=async()=>{
  if(busy||!creds)return;busy=true;
  $a('#aSheet').classList.remove('on');$a('#aShade').classList.remove('on');
  await sleepA(250);
  if(window.PGNET&&window.PGNET.on){
    const r=creds.res||{};
    if(!r.session){creds=null;$a('#aCk').classList.remove('on');busy=false;showMail(r.email||regEmail);return}   /* waiting for the e-mail link */
    /* account is ready: continue below -> login page fills itself and signs in */
  }
  resetLogin();show('pLogin');
  await sleepA(550);
  await typeInto($a('#aUser'),creds.id);await sleepA(280);
  await typeInto($a('#aPass'),creds.pw);await sleepA(450);
  const b=$a('#aLogin');b.classList.add('press');await sleepA(180);b.classList.remove('press');await sleepA(120);
  busy=false;
  pend={id:creds.id,pw:creds.pw};
  doLogin(creds.id,creds.pw,true);
  creds=null;$a('#aCk').classList.remove('on');
};
