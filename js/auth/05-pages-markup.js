/* HTML of all account pages (login, register, human check, success, account, forgot, e-mail, new password).
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- build DOM ---------- */
const root=document.createElement('div');root.id='auth';
root.innerHTML=
'<div class="wrap">'+
 /* login */
 '<section class="pg lg" id="pLogin"><div class="lg-in"><button class="bk" data-a="close" aria-label="back">'+ARW+'</button>'+ART+
  '<h1 data-t="login"></h1>'+
  '<div class="row r1"><div class="f"><input id="aUser" type="text" autocomplete="username" data-p="ph_user" spellcheck="false"></div><button class="ph" tabindex="-1" aria-hidden="true">'+PHONE+'</button></div>'+
  '<div class="row r2"><div class="f"><input id="aPass" type="password" autocomplete="current-password" data-p="ph_pass"><button class="eye" id="aEye" aria-label="show">'+EYE+'</button></div></div>'+
  '<button class="btn-blue" id="aLogin" data-t="login"></button><div class="err" id="aErr"></div>'+
  '<button class="forgot" data-a="toForgot" data-t="forgot"></button>'+
  '<div class="soc"><span>'+GOOG+'</span><span class="x">'+XLOGO+'</span><span class="tg">'+TG+'</span></div>'+
  '<div class="noacc"><span data-t="noacc"></span><button data-a="toReg" data-t="create"></button></div></div></section>'+
 /* register */
 '<section class="pg rg" id="pReg"><div class="hd"><button class="bk" data-a="toLogin" aria-label="back">'+ARWB+'</button><b data-t="reg"></b><small data-t="one"></small></div>'+
  '<div class="card"><div class="fld"><label data-t="country"></label><span class="v" data-t="egypt"></span>'+CHEV+'</div><div class="fld"><label data-t="currency"></label><span class="v" data-t="egp"></span>'+CHEV+'</div><div class="fld"><label data-t="bonus"></label><span class="v" data-t="bsports"></span>'+CHEV+'</div><div class="fld pr"><input id="aEmail" type="email" inputmode="email" autocomplete="email" dir="auto" data-p="ph_email" spellcheck="false"></div><div class="fld pr"><input type="text" data-p="promo" spellcheck="false"></div></div>'+
  '<button class="lnk"><i>'+DOC+'</i><span data-t="terms"></span></button><button class="lnk"><i>'+DOC+'</i><span data-t="privacy"></span></button>'+
  '<div class="ck" id="aCk"><span class="bx">'+CHECK+'</span><span data-t="over18"></span></div>'+
  '<div class="dock"><button class="btn-green" id="aReg" data-t="register"></button></div>'+
  '<div class="shade" id="aShade"></div>'+
  '<div class="sheet" id="aSheet"><div class="ico"><i>'+CHECK+'</i></div><h2 data-t="ok"></h2>'+
   '<div class="info"><div><span data-t="user"></span><b id="sUser"></b></div><div><span data-t="pass"></span><b id="sPass"></b></div><div id="sMailRow"><span data-t="em"></span><b id="sMail"></b></div></div>'+
   '<div class="acts"><button id="aCopy">'+COPYI+'<span data-t="copy"></span></button><button id="aShare">'+SHARE+'<span data-t="share"></span></button></div>'+
   '<button class="btn-green" id="aNext" data-t="next"></button></div></section>'+
 /* loading (3 s after Register) */
 '<section class="pg ld" id="pLoad"><div class="hd"><button class="bk" data-a="toReg" aria-label="back">'+ARWB+'</button><b data-t="reg"></b></div>'+
  '<div class="skel"><div class="sk-top"><i></i></div></div></section>'+
 /* human check */
 '<section class="pg vf" id="pVer"><div class="hd"><button class="bk" data-a="toReg" aria-label="back">'+ARWB+'</button><b data-t="reg"></b></div>'+
  '<div class="vt"><h3 data-t="robot"></h3><p data-t="drag"></p></div>'+
  '<div class="scene" id="aScene">'+sceneSVG()+'<div class="ok">'+SUCCESS_SVG+'</div><div class="lock"><b data-t="lk_t"></b><span data-t="lk_p"></span><em id="lkTime"></em></div></div>'+
  '<div class="trk" id="aTrk"><div class="hdl" id="aHdl">'+ARRLR+'</div><div class="okc"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6aa22a"/><path d="M7 12.500l3.500 3.500L17 9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div></section>'+
 /* forgot password */
 '<section class="pg sm" id="pForgot"><div class="hd"><button class="bk" data-a="toLogin" aria-label="back">'+ARWB+'</button><b data-t="fg_t"></b></div>'+
  '<div class="card"><p class="tx" data-t="fg_p"></p><div class="fld pr"><input id="fEmail" type="text" dir="auto" autocomplete="email" data-p="fg_ph" spellcheck="false"></div></div>'+
  '<button class="btn-blue" id="fSend" data-t="fg_btn"></button><div class="msg" id="fMsg"></div></section>'+
 /* check your email */
 '<section class="pg sm" id="pMail"><div class="hd"><button class="bk" data-a="toLogin" aria-label="back">'+ARWB+'</button><b data-t="ml_t"></b></div>'+
  '<div class="card mailc"><div class="mico">'+MAILI+'</div><p class="tx" data-t="ml_p"></p><p class="addr" id="mlAddr" dir="ltr"></p><p class="tx" data-t="ml_p2"></p></div>'+
  '<button class="btn-blue" id="mResend" data-t="ml_resend"></button><div class="msg" id="mMsg"></div><button class="forgot" data-a="toLogin" data-t="ml_login"></button></section>'+
 /* new password (opened from the e-mail link) */
 '<section class="pg sm" id="pNew"><div class="hd"><button class="bk" data-a="close" aria-label="close">'+ARWB+'</button><b data-t="np_t"></b></div>'+
  '<div class="card"><div class="fld pr"><input id="nPw1" type="password" autocomplete="new-password" data-p="np_ph1"></div><div class="fld pr"><input id="nPw2" type="password" autocomplete="new-password" data-p="np_ph2"></div></div>'+
  '<button class="btn-blue" id="nSave" data-t="np_btn"></button><div class="msg" id="nMsg"></div></section>'+
 /* logged-in sheet */
 '<div class="acc" id="aAcc"><div class="sheet on" style="position:relative;transform:none;padding-top:'+'calc(var(--s)*40)'+'"><h2 style="padding-top:0;margin-top:0" data-t="as"></h2><div class="info"><div><span data-t="user"></span><b id="aMe"></b></div></div><button class="btn-green" id="aOut" data-t="logout" style="margin-top:calc(var(--s)*24)"></button></div></div>'+
 '<div class="toast" id="aToast"></div>'+
'</div>';
document.body.appendChild(root);
/* the success sheet + shade live outside the scrolling pages, otherwise the hidden sheet can be scrolled into view */
{const w=root.querySelector('.wrap');w.appendChild(root.querySelector('.dock'));w.appendChild(root.querySelector('#aShade'));w.appendChild(root.querySelector('#aSheet'))}
