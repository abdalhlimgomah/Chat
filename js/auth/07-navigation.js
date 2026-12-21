/* Gear buttons, page navigation, password eye, terms checkbox.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- gear buttons ---------- */
(function(){
  const acct=$a('.topbar .acct');
  if(acct){const b=document.createElement('button');b.className='acct gear';b.setAttribute('aria-label','Account');b.innerHTML=GEAR;acct.replaceWith(b);b.addEventListener('click',openAccount)}
  const db=$a('.deskbal');
  if(db){const g=document.createElement('button');g.className='gear';g.setAttribute('aria-label','Account');g.innerHTML=GEAR;db.appendChild(g);g.addEventListener('click',openAccount)}
})();

/* ---------- navigation ---------- */
root.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||busy)return;
  const a=b.dataset.a;
  if(a==='close')closeAuth();
  else if(a==='toReg'){show('pReg')}
  else if(a==='toLogin'){resetLogin();show('pLogin')}
  else if(a==='toForgot'){resetForgot();show('pForgot')}
});
$a('#aEye').onclick=()=>{const p=$a('#aPass'),s=p.type==='password';p.type=s?'text':'password';$a('#aEye').innerHTML=s?EYEOFF:EYE};
$a('#aCk').onclick=()=>{$a('#aCk').classList.toggle('on');$a('#aCk').classList.remove('bad')};
