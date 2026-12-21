/* Page router: makes login / register / forgot password / deposit real separate pages.
   Group: Page router (js/router/). Loaded last by every page (index.html, login.html, register.html, forgot.html, deposit.html, withdraw.html, notifications.html).
   The page decides what it is with <body data-page="...">; no data-page means the game page (index.html). */
'use strict';
(function(){
  const PAGE=document.body.dataset.page||'game';
  const A=window.__auth,D=window.__deposit;
  const authOpen=A.open;                                   /* the original overlay opener (account pages) */
  const FILE={pLogin:'login.html',pReg:'register.html',pForgot:'forgot.html'};     /* account page -> html file */
  const START={login:'pLogin',register:'pReg',forgot:'pForgot'};                    /* html file -> first account page */
  let leaving=false;
  const go=url=>{if(leaving)return;leaving=true;location.href=url};                /* first navigation wins */
  const session=()=>A.session();

  if(PAGE==='game'){
    /* game page: every request to open an account page / the deposit page becomes a navigation */
    A.open=p=>{if(FILE[p])go(FILE[p]);else authOpen(p)};
    D.open=()=>go('deposit.html');
    document.addEventListener('click',e=>{                 /* the gear buttons (phone + desktop) */
      if(!e.target.closest('.gear'))return;
      e.preventDefault();e.stopPropagation();go(session()?'deposit.html':'login.html');
    },true);
    return;
  }

  /* any other page: the game underneath is only the engine (balance, online login); the page itself is the overlay */
  A.open=p=>{if(FILE[p]&&FILE[p]!==location.pathname.split('/').pop())go(FILE[p]);else authOpen(p)};
  if(PAGE==='deposit'){
    if(!session()){go('login.html');return}
    D.open(session());
    const dp=document.querySelector('.dp');
    new MutationObserver(()=>{if(dp.hidden)go('index.html')}).observe(dp,{attributes:true,attributeFilter:['hidden']});
    return;
  }
  if(PAGE==='notify'){
    if(!session()){go('login.html');return}
    window.__notify.open();
    const nt=document.getElementById('nt');
    new MutationObserver(()=>{if(nt.hidden){let f='deposit.html';try{f=sessionStorage.getItem('pg_nfrom')||f}catch(_){}go(f)}}).observe(nt,{attributes:true,attributeFilter:['hidden']});
    return;
  }
  if(PAGE==='withdraw'){
    if(!session()){go('login.html');return}
    window.__withdraw.open(session());
    const wd=document.getElementById('wd');
    new MutationObserver(()=>{if(wd.hidden)go('deposit.html')}).observe(wd,{attributes:true,attributeFilter:['hidden']});
    return;
  }
  const root=document.getElementById('auth');
  authOpen(START[PAGE]||'pLogin');
  root.addEventListener('click',e=>{                       /* links between account pages become navigations */
    const b=e.target.closest('[data-a]');if(!b)return;
    if(typeof busy!=='undefined'&&busy)return;
    const to={toReg:'register.html',toLogin:'login.html',toForgot:'forgot.html',close:'index.html'}[b.dataset.a];
    if(!to)return;
    e.stopImmediatePropagation();go(to);
  },true);
  new MutationObserver(()=>{if(!root.classList.contains('on'))go('index.html')}).observe(root,{attributes:true,attributeFilter:['class']});
})();
