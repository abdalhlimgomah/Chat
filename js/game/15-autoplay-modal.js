/* Auto play dialog and the clear (x) buttons of inputs.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= autoplay modal ================= */
let apP=null;
function openAuto(P){
  apP=P;const c=P.cfg;
  $('#apBase').value=P.inp.value||c.base;$('#apMax').value=c.max||'';$('#apCash').value=c.cash||'';
  $$('input[name=apw]').forEach(r=>r.checked=r.value===c.win);$$('input[name=apl]').forEach(r=>r.checked=r.value===c.lose);
  $('#mAuto').hidden=false;
}
$('#apPlace').onclick=()=>{
  const P=apP;if(!P)return;
  if(!loggedIn()){$('#mAuto').hidden=true;needLogin();return}
  const base=r2(parseFloat($('#apBase').value)||0),max=r2(parseFloat($('#apMax').value)||0),cash=r2(parseFloat($('#apCash').value)||0);
  if(base<10||base>34464.03){showErr(t('fl_base'));return}
  if($('#apCash').value!==''&&cash<1.01){showErr(t('fl_auto'));return}
  P.cfg={base,max,cash,win:$('input[name=apw]:checked').value,lose:$('input[name=apl]:checked').value};
  P.inp.value=base;P.auto=true;$('#mAuto').hidden=true;P.refresh();
  if(P.state==='idle'||P.state==='cashed'||P.state==='lost')P.click();
};
document.addEventListener('click',e=>{const c=e.target.closest('[data-clr]');if(c){const i=$('#'+c.dataset.clr);i.value='';i.focus()}});
