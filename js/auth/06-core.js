/* Core: open / close pages, toast, current session.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- helpers ---------- */
let creds=null,busy=false,pend=null;
function applyText(){
  root.classList.toggle('ar',LA()==='ar');
  $$a('[data-t]',root).forEach(e=>e.textContent=tA(e.dataset.t));
  $$a('[data-p]',root).forEach(e=>e.placeholder=tA(e.dataset.p));
  $a('#sx',root)&&($a('#sx').textContent='SUCCESS');
}
function show(id){root.classList.toggle('reg',id==='pReg');$$a('.pg',root).forEach(p=>p.classList.toggle('on',p.id===id));const pg=$a('#'+id);if(pg)pg.scrollTop=0}
function toastA(m,ms){const e=$a('#aToast');e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||1600)}
const sleepA=ms=>new Promise(r=>setTimeout(r,ms));
const acc=()=>storeA.get('pg_accounts',{});
const me=()=>storeA.get('pg_session',null);
function openAuth(page){
  applyText();root.classList.add('on');document.documentElement.style.overflow='hidden';
  if(page==='acc'){show('');$a('#aMe').textContent=me();$a('#aAcc').style.display='flex'}
  else{$a('#aAcc').style.display='none';show(page||'pLogin')}
}
function closeAuth(){root.classList.remove('on');document.documentElement.style.overflow='';$a('#aAcc').style.display='none'}
function openAccount(){ if(me()){ if(window.__deposit)window.__deposit.open(me()); else openAuth('acc'); } else {resetLogin();openAuth('pLogin')} }
function resetLogin(){$a('#aUser').value='';$a('#aPass').value='';$a('#aPass').type='password';$a('#aEye').innerHTML=EYE;$a('#aErr').classList.remove('on')}
