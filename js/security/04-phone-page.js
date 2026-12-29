/* Phone linking page (security-phone.html): accepts any number, no verification - matches the project owner's spec. */
'use strict';
secRequireLogin();
$s('#ccChev').innerHTML=SV('chevD',14,2.2);
const phoneIn=$s('#phoneInput'),phoneBtn=$s('#phoneBtn');

phoneIn.addEventListener('input',()=>{
 phoneIn.value=phoneIn.value.replace(/[^\d]/g,'').slice(0,11);
 phoneBtn.classList.toggle('ready',phoneIn.value.length>0);
});

document.addEventListener('click',e=>{
 if(e.target.closest('[data-x=back]')){location.href='security.html';return}
 if(e.target===phoneBtn){
  if(!phoneIn.value){return}
  secSave({phone:phoneIn.value}).then(ok=>{if(ok){toastS(TXS.phone_done);setTimeout(()=>location.href='security.html',900)}});
 }
});

function fill(){const p=secGet().phone;if(p&&!phoneIn.value)phoneIn.value=p}
fill();document.addEventListener('sec:sync',fill);
