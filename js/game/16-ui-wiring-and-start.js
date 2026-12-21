/* Click handlers (data-act buttons, modals) and game start.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= UI wiring ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='terms'){$('#mTerms').hidden=false}
  else if(a==='history'){$('#mHist').hidden=false}
  else if(a==='topup'){if(loggedIn()&&window.__deposit)window.__deposit.open(window.__auth.session());else needLogin()}
  else if(a==='gologin'){$('#mLogin').hidden=true;if(window.__auth)window.__auth.open('pLogin')}
  else if(a==='lang'){lang=lang==='en'?'ar':'en';store.set('pg_lang_v2',lang);applyLang();resize()}
  else if(a==='close'){b.closest('.modal').hidden=true}
  else if(a==='errbtn'){const m=$('#mErr');m.hidden=true;if(m.dataset.kind==='funds'){if(loggedIn()&&window.__deposit)window.__deposit.open(window.__auth.session());else needLogin()}}
  else if(a==='autoplay'){openAuto(b._P)}
  else return;
});
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.hidden=true}));

if(document.fonts&&document.fonts.load){['400','500','700'].forEach(w=>document.fonts.load(w+' 16px Roboto'))}
addPanel();addPanel();
setBal(balance);applyLang();resize();
bootSeq();
if(ON.on)onInit();
if(location.hash==='#debug')window.__S=S;
requestAnimationFrame(n=>{S.last=n;frame(n)});
