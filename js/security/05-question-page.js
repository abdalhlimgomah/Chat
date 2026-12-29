/* Security question page (security-question.html): accepts any question/answer, no verification. */
'use strict';
secRequireLogin();
$s('#qChev').innerHTML=SV('chevD',14,2.2);
const qSel=$s('#qSelect'),qAns=$s('#qAnswer'),qBtn=$s('#qBtn');
TXS.q_opts.forEach(o=>{const op=document.createElement('option');op.textContent=o;qSel.appendChild(op)});

function syncReady(){qBtn.classList.toggle('ready',!!qSel.value&&qAns.value.trim().length>0)}
qSel.addEventListener('change',syncReady);
qAns.addEventListener('input',syncReady);

document.addEventListener('click',e=>{
 if(e.target.closest('[data-x=back]')){location.href='security.html';return}
 if(e.target===qBtn){
  if(!qBtn.classList.contains('ready'))return;
  secSave({question:{q:qSel.value,a:qAns.value}}).then(ok=>{if(ok){toastS(TXS.q_done);setTimeout(()=>location.href='security.html',900)}});
 }
});

function fill(){const s=secGet().question;if(s&&!qSel.value){qSel.value=s.q;qAns.placeholder='تم حفظ الإجابة — اكتب إجابة جديدة للتغيير'}}
fill();document.addEventListener('sec:sync',fill);
