/* Click handler and window.__withdraw.
   Group: Withdraw page (js/withdraw/). */
'use strict';
/* a withdrawal method opens only after the profile was saved (security page > profile) */
function wPick(tl){if(tl.dataset.live!=='1'){toastD(tD('soonmsg'));return}if(wPending()){wInfo(tD('w_open'));return}wOpenSheet(tl.dataset.p)}
async function wHasProfile(){
  const db=window.secDb;
  try{
    const {data:{session}}=await db.auth.getSession();
    const {data,error}=await db.from('pg_player_profiles').select('user_id').eq('user_id',session.user.id).maybeSingle();
    if(error)throw error;return !!data;
  }catch(_){try{return !!JSON.parse(localStorage.getItem('pg_security_state')).profileDone}catch(e){return false}}
}
let wChecking=false;
async function wNeedProfile(next){
  if(wChecking)return;wChecking=true;
  const ok=await wHasProfile();wChecking=false;
  if(ok){next();return}
  const o=document.createElement('div');o.className='sec-overlay wd-pop';o.dir='rtl';
  o.innerHTML='<div class="sec-pop"><h4>انتباه</h4><p>لسحب الأموال، تحتاج أولاً إلى استكمال ملفك الشخصي</p><div class="row"><button type="button" data-a="no">إلغاء</button><button type="button" data-a="go">ذهاب</button></div></div>';
  o.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&b.dataset.a==='go')location.href='security-profile.html';if(b||e.target===o)o.remove()});
  document.body.appendChild(o);
}
wel.addEventListener('click',e=>{
  const tl=e.target.closest('.dp-tile');
  if(tl){wNeedProfile(()=>wPick(tl));return}
  if(e.target.classList.contains('dp-msg')){e.target.hidden=true;return}
  if(e.target.classList.contains('dp-sheet')){e.target.hidden=true;return}
  const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
  if(x==='wcancel')e.preventDefault();
  if(x==='back')wel.hidden=true;
  else if(x==='ac'){const bd=b.nextElementSibling;bd.hidden=!bd.hidden;b.parentElement.classList.toggle('open',!bd.hidden)}
  else if(x==='types')$d('.dp-secs',wel).scrollIntoView({behavior:'smooth'});
  else if(x==='reload'){wLoad();loadUnread(wel)}
  else if(x==='mail')openMail();
  else if(x==='lock')openLock();
  else if(x==='sheetx')$d('.dp-sheet',wel).hidden=true;
  else if(x==='msgx')$d('.dp-msg',wel).hidden=true;
  else if(x==='copy'){try{navigator.clipboard.writeText(String(wId))}catch(_){}toastD(tD('copied'))}
  else if(x==='wcancel')wCancel(b.dataset.id);
  else if(x==='ok')wSubmit();
});
wel.addEventListener('input',e=>{
  if(!e.target.classList.contains('wd-to'))return;
  e.target.value=e.target.value.replace(/\D/g,'').slice(0,11);$d('.dp-cnt',wel).textContent=e.target.value.length+'/11';
});
window.addEventListener('pageshow',()=>loadUnread(wel));
window.__withdraw={open:openWithdraw};
