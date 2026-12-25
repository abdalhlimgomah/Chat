/* Frozen account: greys out deposit / withdraw and blocks betting. The real block is in the database (013_account_freeze.sql).
   Loaded last (after the router) by index.html, deposit.html and withdraw.html. */
'use strict';
(function(){
  if(!ON.on)return;
  let frozen=false,asking=false,last=0,uid=null;
  const msg=()=>lang==='ar'?'لقد تم تجميد الحساب':'Your account has been frozen';
  const baseErr=showErr,baseAuto=openAuto,baseClick=ON.click;
  const css=document.createElement('style');
  css.textContent='html.pg-frozen .dp-tiles,html.pg-frozen .dp-types[data-x="types"],html.pg-frozen .dp-topup,html.pg-frozen .wd-pend,html.pg-frozen .wd-help{filter:grayscale(1);opacity:.4;pointer-events:none;user-select:none}'
    +'html.pg-frozen .dp-sheet,html.pg-frozen .dp-msg{display:none!important}';
  document.head.appendChild(css);
  function set(v){
    frozen=v;document.documentElement.classList.toggle('pg-frozen',v);
    if(!v)return;
    document.querySelectorAll('.dp-sheet,.dp-msg').forEach(e=>e.hidden=true);
    panels.forEach(p=>{if(p.auto||p.state==='queued'){p.auto=false;if(p.state==='queued')p.state='idle';p.refresh()}});
  }
  async function check(){
    if(asking||document.hidden)return;
    if(!ON.uid){uid=null;if(frozen)set(false);return}
    asking=true;last=Date.now();const id=ON.uid;
    try{const {data,error}=await NET.rpc('pg_my_freeze');if(!error&&id===ON.uid)set(data===true)}catch(e){}
    asking=false;
  }
  showErr=(m,kind)=>{if(/ACCOUNT_FROZEN/.test(m)){set(true);return baseErr(msg())}return baseErr(m,kind)};
  openAuto=P=>frozen?baseErr(msg()):baseAuto(P);
  ON.click=P=>{if(frozen&&!(P.state==='placed'&&S.phase==='fly'))return baseErr(msg());return baseClick(P)};   /* an accepted bet can still be cashed out */
  document.addEventListener('click',e=>{       /* keyboard activation of greyed buttons */
    if(frozen&&e.target.closest('.dp-tile,[data-x="wcancel"],[data-x="ok"]')){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  setInterval(()=>{if(ON.uid!==uid||Date.now()-last>5000){uid=ON.uid;check()}},500);
  addEventListener('pageshow',check);
})();
