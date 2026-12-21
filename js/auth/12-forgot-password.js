/* Forgot password, check-your-e-mail, new password.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- messages, forgot password, e-mail check, new password ---------- */
function errMsg(r){
  const k='e_'+((r&&r.code)||'other');
  if(r&&r.code==='other')return r.msg||tA('e_other');
  return TXA[LA()][k]||TXA.en[k]||(r&&r.msg)||tA('e_other');
}
function showMsg(el,text,ok){el.textContent=text;el.className='msg on'+(ok?' ok':'')}
function cool(btn,sec){
  const key=btn.dataset.t;let n=sec;btn.disabled=true;btn.textContent=tA(key)+' ('+n+')';
  const iv=setInterval(()=>{n--;if(n<=0){clearInterval(iv);btn.disabled=false;btn.textContent=tA(key)}else btn.textContent=tA(key)+' ('+n+')'},1000);
}
function resetForgot(){const v=$a('#aUser').value.trim();$a('#fEmail').value=v;$a('#fMsg').className='msg';const b=$a('#fSend');if(!b.disabled)b.textContent=tA('fg_btn')}
function showMail(email){mailAddr=email;$a('#mlAddr').textContent=email;$a('#mMsg').className='msg';show('pMail')}
$a('#fSend').onclick=async()=>{
  const b=$a('#fSend'),v=$a('#fEmail').value.trim(),m=$a('#fMsg');
  if(b.disabled)return;
  if(!window.PGNET||!window.PGNET.on){showMsg(m,tA('fg_off'));return}
  if(!v){showMsg(m,tA('fg_need'));return}
  b.disabled=true;
  const r=await window.PGNET.forgot(v);
  b.disabled=false;
  if(r.ok){showMsg(m,tA('fg_sent'),1);cool(b,60)}else showMsg(m,errMsg(r));
};
$a('#fEmail').addEventListener('keydown',e=>{if(e.key==='Enter')$a('#fSend').click()});
$a('#mResend').onclick=async()=>{
  const b=$a('#mResend'),m=$a('#mMsg');
  if(b.disabled||!mailAddr||!window.PGNET||!window.PGNET.on)return;
  b.disabled=true;
  const r=await window.PGNET.resend(mailAddr);
  b.disabled=false;
  if(r.ok){showMsg(m,tA('ml_sent'),1);cool(b,60)}else showMsg(m,errMsg(r));
};
$a('#nSave').onclick=async()=>{
  const p1=$a('#nPw1').value,p2=$a('#nPw2').value,m=$a('#nMsg'),b=$a('#nSave');
  if(b.disabled)return;
  if(p1.length<6){showMsg(m,tA('e_weak'));return}
  if(p1!==p2){showMsg(m,tA('np_mismatch'));return}
  b.disabled=true;
  const r=await window.PGNET.setPassword(p1);
  b.disabled=false;
  if(r.ok){showMsg(m,tA('np_ok'),1);await sleepA(1200);$a('#nPw1').value=$a('#nPw2').value='';closeAuth()}
  else showMsg(m,errMsg(r));
};
[$a('#nPw1'),$a('#nPw2')].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')$a('#nSave').click()}));
