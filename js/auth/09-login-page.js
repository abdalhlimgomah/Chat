/* Login page, sign-out.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- login ---------- */
function doLogin(id,pw,auto){
  if(window.PGNET&&window.PGNET.on){
    const er=$a('#aErr');
    if(!id||!pw){er.textContent=tA('enter');er.classList.add('on');return false}
    window.PGNET.login(id,pw).then(r=>{
      if(r.ok){pend=null;closeAuth();return}
      if(r.code==='notconf'&&r.email){showMail(r.email);return}
      er.textContent=errMsg(r);er.classList.add('on');
    });
    return false;
  }
  const a=acc();
  if(auto&&!a[id])a[id]=pw,storeA.set('pg_accounts',a);
  if(a[id]!==undefined&&a[id]===pw){storeA.set('pg_session',id);if(window.__refreshBal)window.__refreshBal();closeAuth();return true}
  const er=$a('#aErr');er.textContent=(!id||!pw)?tA('enter'):tA('wrong');er.classList.add('on');return false;
}
$a('#aLogin').onclick=()=>{if(busy)return;const id=$a('#aUser').value.trim(),pw=$a('#aPass').value;doLogin(id,pw,!!(pend&&pend.id===id&&pend.pw===pw))};
[$a('#aUser'),$a('#aPass')].forEach(i=>{i.addEventListener('keydown',e=>{if(e.key==='Enter')$a('#aLogin').click()});i.addEventListener('input',()=>$a('#aErr').classList.remove('on'))});
$a('#aOut').onclick=()=>{if(window.PGNET&&window.PGNET.on)window.PGNET.logout();storeA.set('pg_session',null);if(window.__refreshBal)window.__refreshBal();resetLogin();show('pLogin');$a('#aAcc').style.display='none'};
