/* Withdraw page (opened from the "Withdraw" button of the deposit page; separate page withdraw.html).
   Group: Withdraw page (js/withdraw/). Loaded by withdraw.html AFTER the deposit group (it re-uses its helpers, texts, providers and styles).
   Flow: pick a provider -> amount + own phone number -> the amount is taken from the balance at once (held) and a request is saved as 'pending'.
   The player can cancel it (amount returns); the admin approves it, or rejects it (amount returns). See supabase/009_withdrawals.sql. */
'use strict';
const wel=document.createElement('div');wel.className='dp';wel.id='wd';wel.hidden=true;document.body.appendChild(wel);
let wId='',wP='',wSending=false,WL=[];
const wPending=()=>WL.find(r=>r.status==='pending')||null;
function wbuild(id){
  wel.dir=LD()==='ar'?'rtl':'ltr';
  wel.innerHTML=`<div class="dp-wrap"><div class="dp-top"><button class="dp-hb dp-bk" data-x="back" aria-label="back">${SV('arrow',34,2)}</button><h2>${tD('w_title')}</h2>${headBtns()}</div>
  <div class="dp-white">
   <div class="dp-topup"><span>${tD('w_acc')}</span><b>${id}</b><button class="dp-cp" data-x="copy" aria-label="copy">${SV('copy',30,1.8)}</button></div>
   <button class="dp-types" data-x="types">${tD('types')}</button>
   <div class="wd-help"><i class="ex">!</i><p>${tD('w_helpb')}${(window.PG_CONFIG&&window.PG_CONFIG.supportEmail)?`<br><a class="ltr" href="mailto:${window.PG_CONFIG.supportEmail}">${window.PG_CONFIG.supportEmail}</a>`:''}</p></div>
  </div>
  <div class="wd-pend" hidden></div>
  <div class="dp-secs">${SECTIONS.map(section).join('')}
  </div></div>
  <div class="dp-sheet" hidden><div class="dp-box"><button class="x" data-x="sheetx" aria-label="close">${SV('close',24,2.2)}</button>
   <div class="dp-lg2"></div>
   <div class="dp-bd">
   <div class="dp-row"><div class="dp-lab b">${tD('w_amtl').replace('|','<br>')}</div><div class="dp-fw"><input class="dp-amt wd-amt" type="number" inputmode="decimal" min="50" max="20000" value="50.00"></div></div>
   <div class="dp-row wd-r2"><div class="dp-lab">${tD('w_tolbl')}</div><div class="dp-fw"><input class="dp-from wd-to" type="tel" inputmode="numeric" maxlength="11" autocomplete="off"><small class="dp-cnt">0/11</small></div></div>
   <div class="dp-err"></div><button class="dp-ok" data-x="ok">${tD('ok')}</button></div></div></div>
  <div class="dp-msg" hidden></div>`;
}
/* the green box with the open request (method, wallet, number, amount, status + cancel) */
function wPaint(){
  const box=$d('.wd-pend',wel),r=wPending();if(!box)return;
  if(!r){box.hidden=true;box.innerHTML='';return}
  const p=PV[r.provider],row=(l,v)=>`<div class="r"><span class="l">${l}</span><span class="v">${v}</span></div>`;
  box.innerHTML=row(tD('w_method'),tD('w_method_v'))+row(tD('w_wallet'),p?p[0]:r.provider)+row(tD('w_number'),`<span class="ltr">${r.to_number||''}</span>`)
    +row(tD('w_amount'),`<span class="ltr">EGP ${Number(r.amount).toFixed(2)}</span>`)
    +row(tD('w_status'),`${tD('w_pending')} (<a href="#" class="wd-cancel" data-x="wcancel" data-id="${r.id||''}">${tD('w_cancel')}</a>)`);
  box.hidden=false;
}
function wInfo(text){const m=$d('.dp-msg',wel);
  m.innerHTML=`<div class="dp-mbox dp-info"><div class="dp-mh"><span>${tD('w_msgt')}</span><button class="x" data-x="msgx" aria-label="close">${SV('close',22,2.2)}</button></div><div class="dp-mb c">${text}</div><button class="dp-mok full" data-x="msgx">${tD('okb')}</button></div>`;m.hidden=false}
async function wLoad(){
  const N=NETD();if(!N)return;
  try{
    const {data,error}=await N.from('pg_withdrawals').select('id,amount,provider,to_number,status,created_at').order('created_at',{ascending:false}).limit(10);
    if(error)throw error;
    WL=data||[];wPaint();      /* the history list is on the notifications page */
  }catch(e){}
}
function wOpenSheet(pid){
  wP=pid;$d('.dp-lg2',wel).innerHTML=logoHtml(pid);
  $d('.wd-amt',wel).value='50.00';$d('.wd-to',wel).value='';$d('.dp-cnt',wel).textContent='0/11';$d('.dp-err',wel).textContent='';
  $d('.dp-sheet',wel).hidden=false;$d('.dp-sheet',wel).scrollTop=0;
}
async function wSubmit(){
  if(wSending)return;
  const err=$d('.dp-err',wel),btn=$d('.dp-ok',wel),N=NETD();
  const v=Math.round(parseFloat($d('.wd-amt',wel).value)*100)/100,to=$d('.wd-to',wel).value.replace(/\s/g,'');
  if(!N){err.textContent=tD('offline');return}
  if(wPending()){$d('.dp-sheet',wel).hidden=true;wInfo(tD('w_open'));return}
  if(!(v>=50&&v<=20000)){err.textContent=tD('w_bad');return}
  if(!/^01\d{9}$/.test(to)){err.textContent=tD('frombad');return}
  err.textContent='';wSending=true;btn.disabled=true;btn.innerHTML=DOTS;const t0=Date.now();
  try{
    const r=await N.rpc('pg_submit_withdrawal',{p_provider:wP,p_amount:v,p_to_number:to});
    if(r.error)throw r.error;
    await new Promise(ok=>setTimeout(ok,Math.max(0,700-(Date.now()-t0))));
    WL.unshift({id:r.data&&r.data.id,amount:v,provider:wP,to_number:to,status:'pending',created_at:new Date().toISOString()});
    $d('.dp-sheet',wel).hidden=true;wPaint();wInfo(tD('w_created'));wLoad();
    if(window.__refreshBal)try{window.__refreshBal()}catch(_){}
  }catch(e){const m=String((e&&e.message)||e);
    err.textContent=/NO_FUNDS/.test(m)?tD('w_nofunds'):/PENDING_EXISTS/.test(m)?tD('w_open'):tD('fail')+(m?': '+m:'')}
  finally{wSending=false;btn.disabled=false;btn.textContent=tD('ok')}
}
async function wCancel(id){
  const N=NETD();if(!N||!id)return;
  try{const r=await N.rpc('pg_cancel_withdrawal',{p_id:+id});if(r.error)throw r.error}catch(e){toastD(tD('fail'))}
  await wLoad();
  if(window.__refreshBal)try{window.__refreshBal()}catch(_){}
}
function openWithdraw(id){wId=id;WL=[];wbuild(id);wel.hidden=false;wel.scrollTop=0;wLoad();loadUnread(wel)}
