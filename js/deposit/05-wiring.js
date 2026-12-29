/* Click handler and window.__deposit.
   Group: Deposit page (js/deposit/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
el.addEventListener('click',e=>{
  const q=e.target.closest('.dp-q button');if(q){$d('.dp-amt',el).value=q.dataset.v;$$d('.dp-q button',el).forEach(b=>b.classList.toggle('on',b===q));return}
  const tl=e.target.closest('.dp-tile');if(tl){if(tl.dataset.live!=='1'){toastD(tD('soonmsg'));return}const pe=pendingReq();if(pe){showPending(pe);return}openSheet(tl.dataset.p);return}
  if(e.target.classList.contains('dp-msg')){e.target.hidden=true;return}
  if(e.target.classList.contains('dp-sheet')){e.target.hidden=true;return}
  const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
  if(x==='back')el.hidden=true;
  else if(x==='ac'){const bd=b.nextElementSibling;bd.hidden=!bd.hidden;b.parentElement.classList.toggle('open',!bd.hidden)}
  else if(x==='mail')openMail();
  else if(x==='wd')location.href='withdraw.html';
  else if(x==='lock')openLock();
  else if(x==='types')$d('.dp-secs',el).scrollIntoView({behavior:'smooth'});
  else if(x==='reload'){b.classList.add('spin');Promise.all([loadAccounts(),loadMine(),loadUnread(el)]).finally(()=>setTimeout(()=>b.classList.remove('spin'),500))}
  else if(x==='msgx')$d('.dp-msg',el).hidden=true;
  else if(x==='copytxt'){try{navigator.clipboard.writeText(b.dataset.t)}catch(_){}toastD(tD('copyn'))}
  else if(x==='sheetx')$d('.dp-sheet',el).hidden=true;
  else if(x==='copy'){try{navigator.clipboard.writeText(String(curId))}catch(_){}toastD(tD('copied'))}
  else if(x==='copyto'){try{navigator.clipboard.writeText(String(ACC[curP]||''))}catch(_){}toastD(tD('copyn'))}
  else if(x==='out'){if(window.PGNET&&window.PGNET.on)window.PGNET.logout();try{localStorage.setItem('pg_session','null')}catch(_){}if(window.__refreshBal)window.__refreshBal();el.hidden=true;if(window.__auth)window.__auth.open('pLogin')}
  else if(x==='ok')submitDeposit();
});
el.addEventListener('input',e=>{
  if(!e.target.classList.contains('dp-from'))return;
  e.target.value=e.target.value.replace(/\D/g,'').slice(0,11);$d('.dp-cnt',el).textContent=e.target.value.length+'/11';
});
el.addEventListener('change',e=>{
  if(!e.target.classList.contains('dp-fileinp'))return;
  const f=e.target.files&&e.target.files[0];if(!f)return;
  const pdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name),img=/^image\//.test(f.type);
  if(!pdf&&!img){$d('.dp-err',el).textContent=tD('noproof');e.target.value='';return}
  if(f.size>20*1024*1024){$d('.dp-err',el).textContent=tD('big');e.target.value='';return}
  curFile=f;const pv=$d('.dp-prev',el),pd=$d('.dp-pdf',el);
  if(pdf){pv.hidden=true;pd.hidden=false}else{pv.src=URL.createObjectURL(f);pv.hidden=false;pd.hidden=true}
  $d('.dp-ph',el).hidden=true;$d('.dp-err',el).textContent='';
});
window.addEventListener('pageshow',()=>{loadUnread(el);paintLock()});
window.__deposit={open:openDeposit};
