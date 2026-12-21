/* Click handler and window.__withdraw.
   Group: Withdraw page (js/withdraw/). */
'use strict';
wel.addEventListener('click',e=>{
  const tl=e.target.closest('.dp-tile');
  if(tl){if(tl.dataset.live!=='1'){toastD(tD('soonmsg'));return}if(wPending()){wInfo(tD('w_open'));return}wOpenSheet(tl.dataset.p);return}
  if(e.target.classList.contains('dp-msg')){e.target.hidden=true;return}
  if(e.target.classList.contains('dp-sheet')){e.target.hidden=true;return}
  const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
  if(x==='wcancel')e.preventDefault();
  if(x==='back')wel.hidden=true;
  else if(x==='ac'){const bd=b.nextElementSibling;bd.hidden=!bd.hidden;b.parentElement.classList.toggle('open',!bd.hidden)}
  else if(x==='types')$d('.dp-secs',wel).scrollIntoView({behavior:'smooth'});
  else if(x==='reload'){wLoad();loadUnread(wel)}
  else if(x==='mail')openMail();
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
