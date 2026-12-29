/* Build and open the deposit page / transfer sheet.
   Group: Deposit page (js/deposit/). Files of this group are loaded by index.html in numeric order and share one scope.
   Only "Mobile wallet" (electronic transfer) is live: the player sees the number to transfer to, types the number he sent from,
   adds a photo of the receipt and sends a request. The admin approves it in the separate admin project (balance is added there). */
'use strict';
/* account is protected once any one security method was added */
const secOK=()=>{let v={};try{v=JSON.parse(localStorage.getItem('pg_security_state'))||{}}catch(e){}return !!(v.phone||v.question||v.twofa||v.emailBlock)};
const NETD=()=>window.PGNET&&window.PGNET.on&&window.PGNET.client||null;
function build(id){
  el.dir=LD()==='ar'?'rtl':'ltr';
  const ac=(t,b)=>`<div class="dp-ac"><button class="dp-ach" data-x="ac"><em>${SV('chev',30,2.6)}</em><i class="ex">!</i><span>${t}</span></button><div class="dp-acb" hidden>${b}</div></div>`;
  el.innerHTML=`<div class="dp-wrap"><div class="dp-top"><button class="dp-hb dp-bk" data-x="back" aria-label="back">${SV('arrow',34,2)}</button><h2>${tD('title')}</h2>${headBtns()}</div>
  <div class="dp-white">
   <div class="dp-topup"><span>${tD('topup')}</span><b>${id}</b><button class="dp-cp" data-x="copy" aria-label="copy">${SV('copy',30,1.8)}</button></div>
   <button class="dp-types" data-x="types">${tD('types')}</button>
   <button class="dp-types" data-x="wd">${tD('w_btn')}</button>
   ${ac(tD('agent'),tD('agentb'))}${ac(tD('issues'),tD('issuesb'))}
  </div>
  <div class="dp-secs">${SECTIONS.map(section).join('')}
   <button class="dp-out" data-x="out">${tD('out')}</button>
  </div></div>
  <div class="dp-sheet" hidden><div class="dp-box"><button class="x" data-x="sheetx" aria-label="close">${SV('close',24,2.2)}</button>
   <div class="dp-lg2"></div>
   <div class="dp-bd">
   <div class="dp-bubble">${tD('transfer')}</div>
   <div class="dp-phone"><span class="dp-plbl"></span><b class="dp-tonum">-</b><button type="button" class="dp-cp" data-x="copyto" aria-label="copy">${SV('copy',30,1.8)}</button></div>
   <div class="dp-row"><div class="dp-lab b">${tD('amtl').replace('|','<br>')}</div><div class="dp-fw"><input class="dp-amt" type="number" inputmode="decimal" min="15" max="20000" value="15.00"></div></div>
   <div class="dp-q"><button data-v="50">50</button><button data-v="100">100</button><button data-v="200">200</button><button data-v="500">500</button></div>
   <div class="dp-row"><div class="dp-lab">${tD('fromlbl')}</div><div class="dp-fw"><input class="dp-from" type="tel" inputmode="numeric" maxlength="11" autocomplete="off"><small class="dp-cnt">0/11</small></div></div>
   <div class="dp-up"><div class="dp-uplab"><div class="t">${tD('shot')}</div><small>${tD('shotinfo')}</small></div>
    <label class="dp-file"><input class="dp-fileinp" type="file" accept=".jpg,.jpeg,.png,.pdf,image/*,application/pdf" hidden><span class="dp-ph">${SV('plus',40,1.4)}</span><img class="dp-prev" alt="" hidden><span class="dp-pdf" hidden>PDF</span></label></div>
   <div class="dp-vid" hidden></div>
   <div class="dp-err"></div><button class="dp-ok" data-x="ok">${tD('ok')}</button></div></div></div>
  <div class="dp-msg" hidden></div>`;
}
/* header lock button (account security page) with a red ! while the account is not protected */
const headBtns=()=>`<div class="dp-hbs">${mailBtn()}<button class="dp-hb dp-lk" data-x="lock" aria-label="security">${refIco('lock')}<b class="dp-lkb"${secOK()?' hidden':''}>!</b></button></div>`;
function paintLock(){const ok=secOK();document.querySelectorAll('.dp-lkb').forEach(b=>b.hidden=ok)}
function openLock(){try{sessionStorage.setItem('pg_sfrom',location.pathname.split('/').pop()||'deposit.html')}catch(_){}location.href='account-security.html'}
/* header envelope button (opens the notifications page) + unread counter */
const mailBtn=()=>`<button class="dp-hb dp-ml" data-x="mail" aria-label="mail">${SV('mail',34,1.8)}<b class="dp-badge" hidden>0</b></button>`;
async function loadUnread(root){
  const N=NETD(),b=$d('.dp-badge',root);if(!N||!b)return;
  try{const {count,error}=await N.from('pg_notifications').select('id',{count:'exact',head:true}).is('read_at',null);
    if(error)throw error;b.textContent=count>99?'99+':count;b.hidden=!count}catch(e){b.hidden=true}
}
function openMail(){try{sessionStorage.setItem('pg_nfrom',location.pathname.split('/').pop()||'deposit.html')}catch(_){}location.href='notifications.html'}
const DOTS='<span class="dp-dots"><i></i><i></i><i></i></span>';
const pendingReq=()=>MINE.find(r=>r.status==='pending')||null;
function msgBox(html){const m=$d('.dp-msg',el);m.innerHTML=html;m.hidden=false}
/* small card after a request was created: provider logo + text */
function showDone(pid){
  msgBox(`<div class="dp-mbox dp-done"><button class="x" data-x="msgx" aria-label="close">${SV('close',24,2.2)}</button><div class="dp-mlg">${logoHtml(pid)}</div><div class="dp-mtxt">${tD('done')}</div></div>`);
}
/* the "unpaid request" message: same details as the open request, no new request is started */
async function showPending(r){
  if(!ACC[r.provider])await loadAccounts();
  const p=PV[r.provider],mail=(window.PG_CONFIG&&window.PG_CONFIG.supportEmail)||'',cpy=v=>`<button type="button" class="dp-cp" data-x="copytxt" data-t="${String(v).replace(/"/g,'')}" aria-label="copy">${SV('copy',30,1.8)}</button>`;
  const lbl=((PLBL[LD()]||{})[r.provider]||tD('phone'))+':',num=r.to_number||'-';
  msgBox(`<div class="dp-mbox dp-pend"><div class="dp-mh"><span>${tD('msg')}</span><button class="x" data-x="msgx" aria-label="close">${SV('close',22,2.2)}</button></div>
   <div class="dp-mb"><p>${tD('unpaid')}</p><p class="am">${tD('topay')} <b>EGP ${Number(r.amount).toFixed(2)}</b></p><p>${tD('todo')}</p>
   <p><b>${tD('bank')}</b> ${p?p[0]:r.provider}</p><p class="cp"><b>${lbl}</b> <span class="ltr">${num}</span>${cpy(num)}</p>
   <p>${tD('nomoney')}</p>${mail?`<p class="cp"><span class="ltr">${mail}</span>${cpy(mail)}</p>`:''}</div>
   <button class="dp-mok" data-x="msgx">${tD('okb')}</button></div>`);
}
async function loadAccounts(){
  const N=NETD();if(!N)return;
  try{const {data,error}=await N.rpc('pg_current_deposit_numbers');if(error)throw error;ACC={};(data||[]).forEach(r=>ACC[r.provider]=r.number)}catch(e){}
  paintTo();
}
function paintTo(){const t=$d('.dp-tonum',el);if(t)t.textContent=ACC[curP]||'-'}
function resetSheet(){curFile=null;const f=$d('.dp-fileinp',el);if(f)f.value='';const pv=$d('.dp-prev',el),ph=$d('.dp-ph',el),pd=$d('.dp-pdf',el);if(pv){pv.hidden=true;pv.removeAttribute('src')}if(pd)pd.hidden=true;if(ph)ph.hidden=false;const fr=$d('.dp-from',el);if(fr)fr.value=''}
function openSheet(pid){
  curP=pid;curM=pid;resetSheet();
  $d('.dp-lg2',el).innerHTML=logoHtml(pid);
  $d('.dp-plbl',el).textContent=(PLBL[LD()]||{})[pid]||tD('phone');
  $d('.dp-amt',el).value='15.00';$$d('.dp-q button',el).forEach(b=>b.classList.remove('on'));$d('.dp-cnt',el).textContent='0/11';
  /* optional tutorial video: window.PG_CONFIG.depositVideos = { vf:'https://www.youtube.com/embed/XXXX', ... } */
  const v=window.PG_CONFIG&&window.PG_CONFIG.depositVideos&&window.PG_CONFIG.depositVideos[pid],vb=$d('.dp-vid',el);
  if(v&&/^https:\/\/www\.youtube(-nocookie)?\.com\/embed\//.test(v)){vb.innerHTML=`<iframe src="${v}${v.includes('?')?'&':'?'}rel=0&playsinline=1&modestbranding=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;vb.hidden=false}else{vb.innerHTML='';vb.hidden=true}
  $d('.dp-err',el).textContent='';$d('.dp-tonum',el).textContent='…';$d('.dp-sheet',el).hidden=false;$d('.dp-sheet',el).scrollTop=0;
  ACC={};loadAccounts(); /* fresh number on every open, fixed while the sheet stays open */
}
/* shrink the photo before upload (max 1400 px, JPEG) */
function shrink(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('image')),'image/jpeg',.82)};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('image'))};im.src=u})}
async function submitDeposit(){
  if(sending)return;
  const err=$d('.dp-err',el),btn=$d('.dp-ok',el),N=NETD();
  const v=Math.round(parseFloat($d('.dp-amt',el).value)*100)/100,from=$d('.dp-from',el).value.replace(/\s/g,'');
  if(!N){err.textContent=tD('offline');return}
  const pe=pendingReq();if(pe){$d('.dp-sheet',el).hidden=true;showPending(pe);return}
  if(!curP){err.textContent=tD('noprov');return}
  if(!(v>=15&&v<=20000)){err.textContent=tD('bad');return}
  if(!/^01\d{9}$/.test(from)){err.textContent=tD('frombad');return}
  if(!curFile){err.textContent=tD('noproof');return}
  const to=ACC[curP];if(!to){err.textContent=tD('noprov');return}
  err.textContent='';sending=true;btn.disabled=true;btn.innerHTML=DOTS;const t0=Date.now();
  let path='';
  try{
    const {data:u}=await N.auth.getUser();const uid=u&&u.user&&u.user.id;if(!uid)throw new Error('NOT_AUTHENTICATED');
    const isPdf=curFile.type==='application/pdf'||/\.pdf$/i.test(curFile.name);
    const blob=isPdf?curFile:await shrink(curFile);path=uid+'/'+Date.now()+(isPdf?'.pdf':'.jpg');
    const up=await N.storage.from('deposit-proofs').upload(path,blob,{contentType:isPdf?'application/pdf':'image/jpeg'});if(up.error)throw up.error;
    const r=await N.rpc('pg_submit_deposit',{p_provider:curP,p_amount:v,p_from_number:from,p_proof_path:path,p_to_number:to});
    if(r.error){await N.storage.from('deposit-proofs').remove([path]).catch(()=>{});throw r.error}
    await new Promise(ok=>setTimeout(ok,Math.max(0,700-(Date.now()-t0))));
    MINE.unshift({amount:v,provider:curP,to_number:to,status:'pending'});
    const doneP=curP;$d('.dp-sheet',el).hidden=true;showDone(doneP);loadMine();
  }catch(e){const m=String((e&&e.message)||e);err.textContent=/TOO_MANY_PENDING/.test(m)?tD('pend3'):tD('fail')+(m?': '+m:'')}
  finally{sending=false;btn.disabled=false;btn.textContent=tD('ok')}
}
/* only keeps the player's requests in MINE (to know if one is still pending); the list itself is shown on the notifications page */
async function loadMine(){
  const N=NETD();if(!N)return;
  try{
    const {data,error}=await N.from('pg_deposits').select('id,amount,provider,to_number,status,created_at').order('created_at',{ascending:false}).limit(10);
    if(error)throw error;MINE=data||[];
  }catch(e){}
}
function openDeposit(id){curId=id;ACC={};build(id);el.hidden=false;el.scrollTop=0;loadAccounts();loadMine();loadUnread(el)}
function toastD(m){const d=document.createElement('div');d.className='dp-toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
