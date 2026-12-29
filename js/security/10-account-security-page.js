/* account-security.html: opened by the lock icon on the deposit / withdraw header. */
'use strict';
secRequireLogin();
function paint(){
 const s=secGet(),ok=!!(s.phone||s.question||s.twofa||s.emailBlock);
 $s('#icoSec').innerHTML=refIco('lock');
 $s('#icoHist').innerHTML=refIco('verified');
 $s('#subSec').innerHTML=`<span class="sec-dot ${ok?'ok':'bad'}">${SV(ok?'check':'excl',14,2.6)}</span><span>${ok?'الملف الشخصي محمي':'الملف الشخصي غير محمي'}</span>`;
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-x=back]')){let f='';try{f=sessionStorage.getItem('pg_sfrom')}catch(_){}location.href=f==='withdraw.html'?f:'deposit.html';return}
 const r=e.target.closest('[data-go]');if(r)location.href=r.dataset.go;
});
document.addEventListener('sec:sync',paint);
window.addEventListener('pageshow',paint);
paint();
