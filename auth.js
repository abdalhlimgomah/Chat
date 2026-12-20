/* Account pages: login -> create account -> human check -> credentials -> auto login -> game */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const TX={
 en:{login:'Log in',ph_user:'Email, ID, or username',ph_pass:'Password',forgot:'Forgot your password?',noacc:"Don't have an account?",create:'Create account',
  reg:'Registration',one:'One-click',country:'Country *',currency:'Currency *',bonus:'Bonus',promo:'Promo code (if you have one)',terms:'Terms and Conditions',privacy:'Privacy Policy',
  over18:"I am over 18 years of age and I confirm that I have read and agree to the company's terms and conditions and privacy policy.",register:'Register',
  robot:"Confirm you're not a robot",drag:'Drag the slider left or right to score a goal',success:'SUCCESS',ok:'Registration successful!',user:'Username:',pass:'Password:',copy:'Copy',share:'Share',next:'Next',
  copied:'Copied',wrong:'Wrong ID or password',logout:'Log out',as:'Logged in as',egypt:'Egypt',egp:'Egyptian pound (EGP)',bsports:'Bonus for sports',enter:'Enter your ID and password'},
 ar:{login:'تسجيل الدخول',ph_user:'البريد الإلكتروني أو المعرّف أو اسم المستخدم',ph_pass:'كلمة المرور',forgot:'هل نسيت كلمة المرور؟',noacc:'ليس لديك حساب؟',create:'إنشاء حساب',
  reg:'التسجيل',one:'بنقرة واحدة',country:'البلد *',currency:'العملة *',bonus:'المكافأة',promo:'الرمز الترويجي (إن وجد)',terms:'الشروط والأحكام',privacy:'سياسة الخصوصية',
  over18:'عمري أكثر من 18 عامًا وأؤكد أنني قرأت وأوافق على الشروط والأحكام وسياسة الخصوصية الخاصة بالشركة.',register:'تسجيل',
  robot:'أكّد أنك لست روبوتًا',drag:'اسحب المؤشر يمينًا أو يسارًا لتسجيل هدف',success:'SUCCESS',ok:'تم التسجيل بنجاح!',user:'اسم المستخدم:',pass:'كلمة المرور:',copy:'نسخ',share:'مشاركة',next:'التالي',
  copied:'تم النسخ',wrong:'المعرّف أو كلمة المرور غير صحيحة',logout:'تسجيل الخروج',as:'تم تسجيل الدخول باسم',egypt:'مصر',egp:'الجنيه المصري (EGP)',bsports:'مكافأة الرياضة',enter:'أدخل المعرّف وكلمة المرور'}
};
const L=()=>document.documentElement.lang==='ar'?'ar':'en';
const t=k=>TX[L()][k]||TX.en[k]||k;

/* ---------- icons ---------- */
const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="#8ea7bd" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01A1.7 1.7 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01A1.7 1.7 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.56 1.03z"/></svg>';
const ARW='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>';
const ARWB='<svg viewBox="0 0 24 24" fill="none" stroke="#5f84a3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4M10 5l-7 7 7 7"/></svg>';
const CHEV='<svg viewBox="0 0 22 14" fill="none" stroke="#5b83a6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l8 8 8-8"/></svg>';
const DOC='<svg viewBox="0 0 14 14" fill="#fff"><rect x="1" y="1.5" width="12" height="2" rx="1"/><rect x="1" y="6" width="12" height="2" rx="1"/><rect x="1" y="10.5" width="7" height="2" rx="1"/></svg>';
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const EYE='<svg viewBox="0 0 34 30" fill="#4d7aa0"><path d="M17 4C9.500 4 3.600 9.200 1 15c2.600 5.800 8.500 11 16 11s13.400-5.200 16-11C30.400 9.200 24.500 4 17 4zm0 17.500a6.500 6.500 0 1 1 0-13 6.500 6.500 0 0 1 0 13z"/><circle cx="17" cy="15" r="3.600"/></svg>';
const EYEOFF='<svg viewBox="0 0 34 30" fill="none" stroke="#4d7aa0" stroke-width="3" stroke-linecap="round"><path d="M17 5C9.500 5 3.600 10 1 15c2.600 5 8.500 10 16 10s13.400-5 16-10C30.400 10 24.500 5 17 5z"/><circle cx="17" cy="15" r="5"/><path d="M5 2l24 26"/></svg>';
const PHONE='<svg viewBox="0 0 26 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><rect x="3" y="2" width="20" height="30" rx="4"/><path d="M11 26h4"/></svg>';
const GOOG='<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.500c3.500 0 6.600 1.200 9.100 3.600l6.800-6.800C35.800 2.400 30.300 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.900 6.100C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M46.500 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.700c-.6 3-2.300 5.500-4.800 7.200l7.600 5.900c4.400-4.100 7-10.100 7-17.600z"/><path fill="#FBBC05" d="M10.500 28.700A14.500 14.500 0 0 1 9.500 24c0-1.600.3-3.200.9-4.700l-7.900-6.100A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg>';
const XLOGO='<svg viewBox="0 0 24 24" fill="#fff"><path d="M18.200 2.300h3.300l-7.200 8.300 8.500 11.200h-6.700l-5.200-6.800-6 6.800H1.600l7.700-8.800L1.200 2.300H8l4.700 6.200zm-1.200 17.500h1.800L7 4.200H5.100z"/></svg>';
const TG='<svg viewBox="0 0 24 24" fill="#fff"><path d="M21.500 3.400 2.800 10.600c-1.300.5-1.300 1.200-.2 1.500l4.800 1.500 1.800 5.600c.2.600.1.900.8.900.5 0 .8-.2 1.100-.5l2.300-2.200 4.800 3.500c.9.5 1.500.2 1.700-.8l3.100-14.700c.3-1.300-.5-1.900-1.500-1.500zM8.600 13.100l9.800-6.200c.5-.3.9-.1.5.2l-8.100 7.300-.3 3.300z"/></svg>';
const SHARE='<svg viewBox="0 0 34 34" fill="#4b79a1"><path d="M20 5l11 10-11 10v-6c-8 0-13 2-17 8 1-8 6-14 17-15z"/></svg>';
const COPYI='<svg viewBox="0 0 34 34" fill="#4b79a1"><rect x="10" y="3" width="20" height="23" rx="4"/><path d="M6 9a3 3 0 0 0-3 3v16a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3h-14a3 3 0 0 1-3-3z"/></svg>';
const ARR2='<svg viewBox="0 0 34 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4 5 10l8 6M5 10h24M21 4l8 6-8 6" transform="translate(0 0)"/></svg>';

/* ---------- login illustration (three balls) ---------- */
const ART='<svg class="lg-art" viewBox="0 0 576 640" preserveAspectRatio="xMidYMax slice"><defs>'+
'<radialGradient id="gR" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#f58a85"/><stop offset=".55" stop-color="#e2494b"/><stop offset="1" stop-color="#9e1f1f"/></radialGradient>'+
'<radialGradient id="gB" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#6fb2f1"/><stop offset=".6" stop-color="#2c86e3"/><stop offset="1" stop-color="#1160bd"/></radialGradient>'+
'<radialGradient id="gW" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e8eef8"/><stop offset="1" stop-color="#b9c6da"/></radialGradient>'+
'<linearGradient id="gS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5d4e6"/><stop offset="1" stop-color="#9fb4cc"/></linearGradient>'+
'<clipPath id="cB"><circle cx="520" cy="220" r="250"/></clipPath><clipPath id="cR"><circle cx="270" cy="312" r="160"/></clipPath></defs>'+
'<circle cx="270" cy="312" r="160" fill="url(#gR)"/><g clip-path="url(#cR)" fill="none" stroke="#f3b3ad" stroke-width="42" opacity=".75"><path d="M120 420C190 330 260 260 400 235"/><path d="M155 500C250 400 320 350 440 330"/></g>'+
'<circle cx="520" cy="220" r="250" fill="url(#gB)"/><g clip-path="url(#cB)" fill="none" stroke-linecap="butt"><path d="M290 20C330 170 430 250 640 270" stroke="#2a74c9" stroke-width="130" opacity=".0"/><path d="M300 40C345 175 430 235 640 255" stroke="url(#gS)" stroke-width="105"/><path d="M262 300C390 300 505 350 575 600" stroke="url(#gS)" stroke-width="100"/><path d="M300 40C345 175 430 235 640 255M262 300C390 300 505 350 575 600" stroke="#2c6fb8" stroke-width="3" opacity=".35" transform="translate(-52 -2)"/></g>'+
'<circle cx="350" cy="484" r="89" fill="url(#gW)"/><g fill="none" stroke="#9fb0c8" stroke-width="3" stroke-linecap="round"><path d="M300 420C330 460 330 520 305 555"/><path d="M400 415C375 455 378 520 402 555"/><path d="M306 440l24 6M312 468l22 2M314 496l22-2M312 523l22-8M392 440l-22 4M388 470l-20 0M386 498l-20-2M392 526l-20-6"/></g></svg>';

/* ---------- goal scene ---------- */
function sceneSVG(){
  let net='';for(let x=40;x<410;x+=18)net+='<path d="M'+x+' 66V222"/>';for(let y=78;y<222;y+=16)net+='<path d="M28 '+y+'H410"/>';
  let stands='';for(let i=0;i<7;i++)stands+='<rect x="0" y="'+(74+i*10)+'" width="440" height="4" fill="#fff" opacity="'+(0.05+i*0.015)+'"/>';
  const keeper='<g id="kp"><ellipse cx="0" cy="2" rx="22" ry="4" fill="#000" opacity=".18"/>'+
   '<path d="M-9 -34L-10 -6M9 -34L10 -6" stroke="#f2b790" stroke-width="8" stroke-linecap="round" fill="none"/>'+
   '<path d="M-9 -34l-1 20M9 -34l1 20" stroke="#fff" stroke-width="8.500" fill="none"/><path d="M-9.500 -33h-1M9.500 -33h1" stroke="#d93a3a" stroke-width="5" opacity="0"/>'+
   '<rect x="-12" y="-36" width="9" height="5" fill="#d93a3a"/><rect x="3" y="-36" width="9" height="5" fill="#d93a3a"/>'+
   '<ellipse cx="-10" cy="-4" rx="9" ry="4.500" fill="#111"/><ellipse cx="10" cy="-4" rx="9" ry="4.500" fill="#111"/>'+
   '<path d="M-17 -88l34 0 2 30h-38z" fill="#fff"/><rect x="-17" y="-62" width="34" height="6" fill="#111" opacity="0"/>'+
   '<path d="M-17 -88h34l1 8h-36z" fill="#d93a3a"/><path d="M-18 -72h36l1 7h-38z" fill="#d93a3a"/>'+
   '<path d="M-17.500 -62h35l2 28h-17l0-9-3 0 0 9h-17z" fill="#15161c"/>'+
   '<path d="M-17 -112h34l2 26h-38z" fill="#fff"/><path d="M-17 -112h34l.6 7h-35z" fill="#d93a3a"/><path d="M-18 -98h36l.5 7h-37z" fill="#d93a3a"/>'+
   '<path d="M-14 -108L-44 -124M14 -108L44 -124" stroke="#fff" stroke-width="10" stroke-linecap="round"/>'+
   '<path d="M-42 -123L-50 -133M42 -123L50 -133" stroke="#f2b790" stroke-width="7" stroke-linecap="round"/>'+
   '<circle cx="-52" cy="-138" r="8" fill="#e8ecf4" stroke="#9aa6b8" stroke-width="1.500"/><circle cx="52" cy="-138" r="8" fill="#e8ecf4" stroke="#9aa6b8" stroke-width="1.500"/>'+
   '<rect x="-4" y="-122" width="8" height="8" fill="#f2b790"/><circle cx="0" cy="-132" r="10" fill="#f2b790"/><path d="M-10.500 -134c0-9 21-9 21 0-4-4-17-4-21 0z" fill="#3a2a22"/></g>';
  return '<svg class="sc" viewBox="0 0 440 271" preserveAspectRatio="none"><defs>'+
   '<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b9cf5"/><stop offset="1" stop-color="#58b0fa"/></linearGradient>'+
   '<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6db93c"/><stop offset="1" stop-color="#4f9a29"/></linearGradient>'+
   '<linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e66a2"/><stop offset="1" stop-color="#1f4f88"/></linearGradient>'+
   '<radialGradient id="tg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6b7468"/><stop offset="1" stop-color="#2d3326"/></radialGradient>'+
   '<radialGradient id="bl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d4d4d4"/></radialGradient></defs>'+
   '<rect width="440" height="271" fill="url(#sk)"/>'+
   '<g fill="none" stroke="#fff" stroke-width="1.200" opacity=".35"><path d="M0 70V10h40v60M10 10V70M20 10v60M30 10v60M0 30h40M0 50h40"/><path d="M380 70V8h44v62M392 8v62M404 8v62M416 8v62M380 28h44M380 48h44"/></g>'+
   '<ellipse cx="170" cy="36" rx="20" ry="3.500" fill="#fff" opacity=".6"/><ellipse cx="184" cy="31" rx="12" ry="3" fill="#fff" opacity=".6"/>'+
   '<rect y="70" width="440" height="86" fill="url(#st)"/>'+stands+
   '<rect y="148" width="440" height="123" fill="url(#gr)"/>'+
   '<g fill="#fff" opacity=".07"><rect y="172" width="440" height="20"/><rect y="214" width="440" height="22"/></g>'+
   '<g stroke="#fff" fill="none" opacity=".18" stroke-width="1">'+net+'</g>'+
   '<path d="M27 232V64H410V232" stroke="#fff" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M27 64l-9 9M410 64l9 9" stroke="#fff" stroke-width="3" opacity=".7"/>'+
   '<path d="M40 221H398" stroke="#fff" stroke-width="2.500" opacity=".95"/><path d="M0 250H440" stroke="#fff" stroke-width="2" opacity=".35"/>'+
   '<circle id="tgt" cx="98" cy="187" r="37" fill="url(#tg)" opacity=".92"/><circle id="tgr" cx="98" cy="187" r="19" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>'+
   '<g id="kpw" transform="translate(343 238)">'+keeper+'</g>'+
   '<g id="ball" transform="translate(220 190)"><circle r="34" fill="url(#bl)"/><g fill="#1b1b1b"><path d="M0-12l11 8-4 13h-14l-4-13z"/><path d="M-12-30l9 6-3 8-12-4zM12-30l12 6-3 7-9 3zM-31-6l6-7 8 7-5 12-8-2zM31-6l-6-7-8 7 5 12 8-2zM-18 28l-2-9 12-3 5 8-5 9zM18 28l2-9-12-3-5 8 5 9z" opacity=".95"/></g><circle r="34" fill="none" stroke="#bbb" stroke-width="1.500"/></g></svg>';
}
const SUCCESS_SVG='<svg viewBox="0 0 440 271" style="width:100%;height:100%"><defs><radialGradient id="ry" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#5aa4e0"/><stop offset="1" stop-color="#2b6aa8"/></radialGradient></defs><rect width="440" height="271" fill="url(#ry)"/>'+
 '<g stroke="#fff" opacity=".12" stroke-width="14">'+[...Array(12)].map((_,i)=>'<path d="M220 150L'+(220+330*Math.cos(i*Math.PI/6))+' '+(150+330*Math.sin(i*Math.PI/6))+'"/>').join('')+'</g>'+
 '<circle cx="220" cy="82" r="60" fill="#fff"/><g fill="#2a2a2a"><path d="M220 58l22 16-8 25h-28l-8-25z"/><path d="M190 40l-4 18-18 4M250 40l4 18 18 4M168 100l14-6 10 18-12 12M272 100l-14-6-10 18 12 12" opacity=".9"/></g><circle cx="220" cy="82" r="60" fill="none" stroke="#e3e6ea" stroke-width="2"/>'+
 '<path d="M100 120h240l16 14-16 14H100l-16-14z" fill="#fff" opacity=".0"/>'+
 '<path d="M88 128H352V170H88z" fill="#fff"/><path d="M72 112H98V128H72zM342 112H368V128H342z" fill="#c8ccd2" opacity=".0"/><path d="M80 120L88 128V170H80Z" fill="#cfd5dc"/><path d="M360 120L352 128V170H360Z" fill="#cfd5dc"/>'+
 '<text id="sx" x="220" y="161" text-anchor="middle" font-family="Roboto,Arial,sans-serif" font-weight="900" font-size="40" fill="#2a6aa8" letter-spacing="1">SUCCESS</text>'+
 '<g opacity=".95"><rect x="60" y="40" width="14" height="7" fill="#fff" transform="rotate(25 60 40)"/><rect x="40" y="95" width="12" height="6" fill="#fff" transform="rotate(-30 40 95)"/><rect x="82" y="68" width="8" height="14" fill="#b8e04a" transform="rotate(20 82 68)"/><rect x="360" y="42" width="14" height="7" fill="#fff" transform="rotate(-20 360 42)"/><rect x="392" y="92" width="12" height="6" fill="#fff" transform="rotate(35 392 92)"/><rect x="330" y="76" width="8" height="14" fill="#b8e04a" transform="rotate(-25 330 76)"/><rect x="300" y="30" width="7" height="12" fill="#fff" transform="rotate(30 300 30)"/><rect x="132" y="28" width="7" height="12" fill="#b8e04a" transform="rotate(-20 132 28)"/><rect x="120" y="190" width="14" height="7" fill="#fff" transform="rotate(20 120 190)"/><rect x="320" y="196" width="12" height="7" fill="#b8e04a" transform="rotate(-30 320 196)"/></g></svg>';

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
  '<button class="forgot" data-t="forgot"></button>'+
  '<div class="soc"><span>'+GOOG+'</span><span class="x">'+XLOGO+'</span><span class="tg">'+TG+'</span></div>'+
  '<div class="noacc"><span data-t="noacc"></span><button data-a="toReg" data-t="create"></button></div></div></section>'+
 /* register */
 '<section class="pg rg" id="pReg"><div class="hd"><button class="bk" data-a="toLogin" aria-label="back">'+ARWB+'</button><b data-t="reg"></b><small data-t="one"></small></div>'+
  '<div class="card"><div class="fld"><label data-t="country"></label><span class="v" data-t="egypt"></span>'+CHEV+'</div><div class="fld"><label data-t="currency"></label><span class="v" data-t="egp"></span>'+CHEV+'</div><div class="fld"><label data-t="bonus"></label><span class="v" data-t="bsports"></span>'+CHEV+'</div><div class="fld pr"><input type="text" data-p="promo" spellcheck="false"></div></div>'+
  '<button class="lnk"><i>'+DOC+'</i><span data-t="terms"></span></button><button class="lnk"><i>'+DOC+'</i><span data-t="privacy"></span></button>'+
  '<div class="ck" id="aCk"><span class="bx">'+CHECK+'</span><span data-t="over18"></span></div>'+
  '<div class="dock"><button class="btn-green" id="aReg" data-t="register"></button></div>'+
  '<div class="shade" id="aShade"></div>'+
  '<div class="sheet" id="aSheet"><div class="ico"><i>'+CHECK+'</i></div><h2 data-t="ok"></h2>'+
   '<div class="info"><div><span data-t="user"></span><b id="sUser"></b></div><div><span data-t="pass"></span><b id="sPass"></b></div></div>'+
   '<div class="acts"><button id="aCopy">'+COPYI+'<span data-t="copy"></span></button><button id="aShare">'+SHARE+'<span data-t="share"></span></button></div>'+
   '<button class="btn-green" id="aNext" data-t="next"></button></div></section>'+
 /* human check */
 '<section class="pg vf" id="pVer"><div class="hd"><button class="bk" data-a="toReg" aria-label="back">'+ARWB+'</button><b data-t="reg"></b></div>'+
  '<div class="vt"><h3 data-t="robot"></h3><p data-t="drag"></p></div>'+
  '<div class="scene" id="aScene">'+sceneSVG()+'<div class="ok">'+SUCCESS_SVG+'</div></div>'+
  '<div class="trk" id="aTrk"><div class="ch l"></div><div class="ch r"></div><div class="hdl" id="aHdl">'+ARR2+'</div><div class="okc"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6aa22a"/><path d="M7 12.500l3.500 3.500L17 9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div></section>'+
 /* logged-in sheet */
 '<div class="acc" id="aAcc"><div class="sheet on" style="position:relative;transform:none;padding-top:'+'calc(var(--s)*40)'+'"><h2 style="padding-top:0;margin-top:0" data-t="as"></h2><div class="info"><div><span data-t="user"></span><b id="aMe"></b></div></div><button class="btn-green" id="aOut" data-t="logout" style="margin-top:calc(var(--s)*24)"></button></div></div>'+
 '<div class="toast" id="aToast"></div>'+
'</div>';
document.body.appendChild(root);

/* chevrons on the slider track */
(function(){
  const mk=(dir)=>{let s='<svg viewBox="0 0 200 45" preserveAspectRatio="none" style="width:100%;height:100%">';
    for(let i=0;i<7;i++){const x=dir<0?190-i*28:10+i*28,o=Math.max(.35,1-i*.1);
      s+='<path d="M'+(x+dir*-12)+' 2.500 '+(x+dir*12)+' 22.500 '+(x+dir*-12)+' 42.500" fill="none" stroke="#c9d5e2" stroke-width="9" stroke-linejoin="miter" opacity="'+o+'"/>'}
    return s+'</svg>'};
  $('#aTrk .ch.l').innerHTML=mk(-1);$('#aTrk .ch.r').innerHTML=mk(1);
})();

/* ---------- helpers ---------- */
let creds=null,busy=false;
function applyText(){
  $$('[data-t]',root).forEach(e=>e.textContent=t(e.dataset.t));
  $$('[data-p]',root).forEach(e=>e.placeholder=t(e.dataset.p));
  $('#sx',root)&&($('#sx').textContent='SUCCESS');
}
function show(id){$$('.pg',root).forEach(p=>p.classList.toggle('on',p.id===id));const pg=$('#'+id);if(pg)pg.scrollTop=0}
function toast(m){const e=$('#aToast');e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1600)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const acc=()=>store.get('pg_accounts',{});
const me=()=>store.get('pg_session',null);
function openAuth(page){
  applyText();root.classList.add('on');document.documentElement.style.overflow='hidden';
  if(page==='acc'){show('');$('#aMe').textContent=me();$('#aAcc').style.display='flex'}
  else{$('#aAcc').style.display='none';show(page||'pLogin')}
}
function closeAuth(){root.classList.remove('on');document.documentElement.style.overflow='';$('#aAcc').style.display='none'}
function openAccount(){ if(me()){ if(window.__deposit)window.__deposit.open(me()); else openAuth('acc'); } else {resetLogin();openAuth('pLogin')} }
function resetLogin(){$('#aUser').value='';$('#aPass').value='';$('#aPass').type='password';$('#aEye').innerHTML=EYE;$('#aErr').classList.remove('on')}

/* ---------- gear buttons ---------- */
(function(){
  const acct=$('.topbar .acct');
  if(acct){const b=document.createElement('button');b.className='acct gear';b.setAttribute('aria-label','Account');b.innerHTML=GEAR;acct.replaceWith(b);b.addEventListener('click',openAccount)}
  const db=$('.deskbal');
  if(db){const g=document.createElement('button');g.className='gear';g.setAttribute('aria-label','Account');g.innerHTML=GEAR;db.appendChild(g);g.addEventListener('click',openAccount)}
})();

/* ---------- navigation ---------- */
root.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||busy)return;
  const a=b.dataset.a;
  if(a==='close')closeAuth();
  else if(a==='toReg'){show('pReg')}
  else if(a==='toLogin'){resetLogin();show('pLogin')}
});
$('#aEye').onclick=()=>{const p=$('#aPass'),s=p.type==='password';p.type=s?'text':'password';$('#aEye').innerHTML=s?EYEOFF:EYE};
$('#aCk').onclick=()=>{$('#aCk').classList.toggle('on');$('#aCk').classList.remove('bad')};
$('#aReg').onclick=()=>{
  const ck=$('#aCk');
  if(!ck.classList.contains('on')){ck.classList.add('bad','shake');setTimeout(()=>ck.classList.remove('shake'),400);return}
  show('pVer');startVerify();
};

/* ---------- login ---------- */
function doLogin(id,pw,auto){
  const a=acc();
  if(auto&&!a[id])a[id]=pw,store.set('pg_accounts',a);
  if(a[id]!==undefined&&a[id]===pw){store.set('pg_session',id);if(window.__refreshBal)window.__refreshBal();closeAuth();return true}
  const er=$('#aErr');er.textContent=(!id||!pw)?t('enter'):t('wrong');er.classList.add('on');return false;
}
$('#aLogin').onclick=()=>{if(busy)return;doLogin($('#aUser').value.trim(),$('#aPass').value,false)};
[$('#aUser'),$('#aPass')].forEach(i=>{i.addEventListener('keydown',e=>{if(e.key==='Enter')$('#aLogin').click()});i.addEventListener('input',()=>$('#aErr').classList.remove('on'))});
$('#aOut').onclick=()=>{store.set('pg_session',null);if(window.__refreshBal)window.__refreshBal();resetLogin();show('pLogin');$('#aAcc').style.display='none'};

/* ---------- human check (score a goal) ---------- */
let V={x:.5,tx:98,drag:false,kx:343,kd:1,raf:0,done:false};
const BX0=70,BX1=370;                       // ball travel inside the goal
function startVerify(){
  V.done=false;V.x=.5;$('#aScene').classList.remove('done');$('#aTrk').classList.remove('done');
  pickTarget();place();cancelAnimationFrame(V.raf);V.raf=requestAnimationFrame(keeper);
}
function pickTarget(){const o=[90,120,150,290,320,350];V.tx=o[Math.floor(Math.random()*o.length)];
  const g=$('#tgt'),r=$('#tgr');g.setAttribute('cx',V.tx);r.setAttribute('cx',V.tx)}
function place(){
  const trk=$('#aTrk'),h=$('#aHdl'),max=trk.clientWidth-h.offsetWidth;
  h.style.left=(V.x*max)+'px';
  const bx=BX0+V.x*(BX1-BX0);$('#ball').setAttribute('transform','translate('+bx+' 190)rotate('+((V.x-.5)*720)+')');
}
function keeper(){
  if(!$('#pVer').classList.contains('on')){return}
  if(!V.done){V.kx+=V.kd*1.1;if(V.kx>385)V.kd=-1;if(V.kx<160)V.kd=1;$('#kpw').setAttribute('transform','translate('+V.kx+' 238)')}
  V.raf=requestAnimationFrame(keeper);
}
(function(){
  const trk=$('#aTrk'),h=$('#aHdl');let sx=0,s0=0;
  const down=e=>{if(V.done)return;V.drag=true;sx=e.clientX;s0=V.x;h.setPointerCapture&&h.setPointerCapture(e.pointerId);e.preventDefault()};
  const move=e=>{if(!V.drag)return;const max=trk.clientWidth-h.offsetWidth;V.x=Math.min(1,Math.max(0,s0+(e.clientX-sx)/max));place()};
  const up=()=>{if(!V.drag)return;V.drag=false;const bx=BX0+V.x*(BX1-BX0);
    if(Math.abs(bx-V.tx)<=20)win();else{ // miss: slide back to the middle and try a new spot
      const from=V.x,t0=performance.now();(function back(n){const k=Math.min(1,(n-t0)/280);V.x=from+(.5-from)*k;place();if(k<1)requestAnimationFrame(back);else pickTarget()})(t0)}};
  h.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  trk.addEventListener('pointerdown',e=>{if(e.target===h||h.contains(e.target)||V.done)return;const r=trk.getBoundingClientRect(),max=trk.clientWidth-h.offsetWidth;V.x=Math.min(1,Math.max(0,(e.clientX-r.left-h.offsetWidth/2)/max));place();up2()});
  function up2(){V.drag=true;up()}
  addEventListener('resize',place);
})();
function rnd(n,al){let s='',c=al||'0123456789';for(let i=0;i<n;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
async function win(){
  V.done=true;busy=true;
  $('#aScene').classList.add('done');$('#aTrk').classList.add('done');
  await sleep(1300);
  const a=acc();let id;do{id=String(1+Math.floor(Math.random()*9))+rnd(9)}while(a[id]);
  const pw=rnd(8,'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  creds={id,pw};$('#sUser').textContent=id;$('#sPass').textContent=pw;
  show('pReg');busy=false;
  await sleep(120);$('#aShade').classList.add('on');$('#aSheet').classList.add('on');
}
$('#aCopy').onclick=async()=>{const txt=creds.id+'\n'+creds.pw;try{await navigator.clipboard.writeText(txt)}catch(e){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove()}toast(t('copied'))};
$('#aShare').onclick=async()=>{const txt=creds.id+'\n'+creds.pw;if(navigator.share){try{await navigator.share({text:txt})}catch(e){}}else{$('#aCopy').click()}};

/* ---------- Next: fill the login page by itself and sign in ---------- */
async function typeInto(el,txt){el.focus&&0;for(const ch of txt){el.value+=ch;await sleep(55+Math.random()*40)}}
$('#aNext').onclick=async()=>{
  if(busy||!creds)return;busy=true;
  $('#aSheet').classList.remove('on');$('#aShade').classList.remove('on');
  await sleep(250);
  resetLogin();show('pLogin');
  await sleep(550);
  await typeInto($('#aUser'),creds.id);await sleep(280);
  await typeInto($('#aPass'),creds.pw);await sleep(450);
  const b=$('#aLogin');b.classList.add('press');await sleep(180);b.classList.remove('press');await sleep(120);
  busy=false;
  doLogin(creds.id,creds.pw,true);
  creds=null;$('#aCk').classList.remove('on');
};

addEventListener('storage',()=>{});
window.__auth={open:openAuth,close:closeAuth,session:me};
})();
