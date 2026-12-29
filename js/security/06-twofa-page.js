/* 2FA page (security-2fa.html): the two "open app / show QR" rows are decorative only, exactly as specified -
   no click handler at all. Entering a code just accepts it and marks the row done in-page (no redirect). */
'use strict';
secRequireLogin();
$s('#icoG').innerHTML=SV('google',18);
$s('#icoQR').innerHTML=SV('qr',20);
$s('#tfaDone').innerHTML=SV('check',14,2.6);

const tfaIn=$s('#tfaCode'),tfaBtn=$s('#tfaBtn');
if(secGet().twofa){tfaIn.value='••••••';$s('#tfaDone').classList.add('on')}

tfaIn.addEventListener('input',()=>{tfaBtn.classList.toggle('ready',tfaIn.value.trim().length>0)});

document.addEventListener('click',e=>{
 if(e.target.closest('[data-x=back]')){location.href='security.html';return}
 if(e.target===tfaBtn){
  if(!tfaBtn.classList.contains('ready'))return;
  secSave({twofa:true}).then(ok=>{if(ok){$s('#tfaDone').classList.add('on');toastS(TXS.tfa_done)}});
 }
 /* rows with data-deco="1" (open app / show QR): intentionally do nothing, not even a toast */
});
document.addEventListener('sec:sync',()=>{if(secGet().twofa){tfaIn.value='••••••';$s('#tfaDone').classList.add('on')}});
