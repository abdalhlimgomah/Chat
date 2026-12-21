/* Landing of the activation / reset e-mail links and window.__auth.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- coming back from an e-mail link (activation / password reset) ---------- */
function bigToast(m){const d=document.createElement('div');d.className='pg-gtoast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),3600)}
(function landing(){
  const U=window.__PG_URL||{h:'',s:''},hp=new URLSearchParams(String(U.h||'').replace(/^#/,'')),qp=new URLSearchParams(String(U.s||''));
  const type=hp.get('type')||qp.get('type'),err=hp.get('error_description')||qp.get('error_description')||qp.get('error_code');
  if(!(hp.get('access_token')||err)||!window.PGNET||!window.PGNET.on)return;
  const afterBoot=fn=>{let n=0;(function w(){if(!document.getElementById('boot')||n++>60)fn();else setTimeout(w,200)})()};
  window.PGNET.ready().then(sess=>{
    try{history.replaceState(null,'',location.pathname)}catch(e){}      /* the link has been used: clean the address bar */
    afterBoot(()=>{
      if(err||(type==='recovery'&&!sess)){resetLogin();openAuth('pLogin');const er=$a('#aErr');er.textContent=tA('e_expired');er.classList.add('on');return}
      if(type==='recovery'){$a('#nMsg').className='msg';openAuth('pNew');return}
      if(sess)bigToast(tA('confirmed'));
    });
  });
})();
addEventListener('storage',()=>{});
window.__auth={open:openAuth,close:closeAuth,session:me};
