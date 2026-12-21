/* Register page and e-mail check.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
const RE_MAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TEMP_MAIL=['mailinator.com','10minutemail.com','10minutemail.net','tempmail.com','temp-mail.org','temp-mail.io','guerrillamail.com','guerrillamail.net','sharklasers.com','yopmail.com','yopmail.fr','trashmail.com','getnada.com','nada.email','dispostable.com','maildrop.cc','throwawaymail.com','fakeinbox.com','mintemail.com','mohmal.com','tempail.com','emailondeck.com','moakt.com','mailnesia.com','spamgourmet.com','mytemp.email','tmpmail.org','burnermail.io','discard.email','tempinbox.com'];
function emailProblem(em){
  if(!RE_MAIL.test(em))return 'e_bademail';
  const d=em.split('@')[1],own=(window.PG_CONFIG&&window.PG_CONFIG.emailDomain)||'players.pgame.app';
  if(d===own)return 'e_bademail';
  if(TEMP_MAIL.some(x=>d===x||d.endsWith('.'+x)))return 'e_disposable';
  return '';
}
let regEmail='',mailAddr='';
$a('#aReg').onclick=()=>{
  const ck=$a('#aCk');
  const em=$a('#aEmail').value.trim().toLowerCase();
  if(window.PGNET&&window.PGNET.on){
    const bad=em?emailProblem(em):'';        /* the e-mail is optional, but if typed it must be valid */
    if(bad){const f=$a('#aEmail').parentNode;f.classList.add('shake');setTimeout(()=>f.classList.remove('shake'),400);toastA(tA(bad),3000);return}
  }
  regEmail=em;
  if(!ck.classList.contains('on')){ck.classList.add('bad','shake');setTimeout(()=>ck.classList.remove('shake'),400);return}
  show('pLoad');setTimeout(()=>{if($a('#pLoad').classList.contains('on')){show('pVer');startVerify()}},3000);
};
