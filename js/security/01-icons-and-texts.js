/* Security pages: icons, Arabic texts, small helpers.
   Group: Security pages (js/security/). Loaded first; every security-*.html / login-history.html page shares this scope.
   Pages are Arabic-only (dir="rtl"), matching the reference screenshots. They reuse the .dp / .dp-top / .dp-white
   shell from css/deposit/deposit.css (same header, same page background) so they look like one product. */
'use strict';
const $s=(sel,r=document)=>r.querySelector(sel),$$s=(sel,r=document)=>[...r.querySelectorAll(sel)];

/* ---------- session (read-only: these pages never log a player in, only check) ---------- */
function secSession(){try{const v=localStorage.getItem('pg_session');return v==null?null:JSON.parse(v)}catch(e){return null}}
function secRequireLogin(){if(!secSession())location.href='login.html'}

/* ---------- toast (same look as the deposit page's) ---------- */
function toastS(m){const d=document.createElement('div');d.className='dp-toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}

/* ---------- icon set (viewBox 0 0 24 24; "currentColor" = icon color, var(--cut)/var(--cut2) = the circle's own
   background, used to punch simple cut-out highlights so flat icons read clearly at small sizes) ---------- */
const SECICO={
 back:'<path d="M3 12h17M13.5 5.5 20 12l-6.5 6.5"/>',
 chevL:'<path d="M14 5l-6 7 6 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
 chevD:'<path d="m5 8.5 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
 close:'<path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2.3" fill="currentColor"/><rect x="9.2" y="4.2" width="5.6" height="1.6" rx=".8" fill="var(--cut)"/><circle cx="12" cy="19" r="1.3" fill="var(--cut)"/>',
 key:'<circle cx="8.2" cy="12" r="4.6" fill="currentColor"/><circle cx="8.2" cy="12" r="1.8" fill="var(--cut)"/><rect x="12" y="11" width="10" height="2.1" rx="1" fill="currentColor"/><rect x="17.3" y="13.1" width="2.1" height="3.3" rx="1" fill="currentColor"/><rect x="20.3" y="13.1" width="1.8" height="2.4" rx="1" fill="currentColor"/>',
 shield:'<path d="M12 2.3 19.3 5.1V11c0 5-3 8.4-7.3 9.7C8.4 19.4 5.4 16 5.4 11V5.1Z" fill="currentColor"/><path d="M8.8 12.2l2.1 2.1 4.3-4.6" stroke="var(--cut)" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 person:'<circle cx="12" cy="8.1" r="3.7" fill="currentColor"/><path d="M4.3 20.2c0-4.1 3.4-6.5 7.7-6.5s7.7 2.4 7.7 6.5Z" fill="currentColor"/>',
 mail:'<rect x="2.3" y="5.3" width="19.4" height="13.4" rx="2.1" fill="currentColor"/><path d="M3 6.6 12 13.1l9-6.5" stroke="var(--cut)" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 lock:'<rect x="5" y="10.4" width="14" height="10.2" rx="2.2" fill="currentColor"/><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round"/><circle cx="12" cy="15.2" r="1.5" fill="var(--cut)"/>',
 verified:'<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.1 12.4l2.6 2.6 5.2-5.6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 android:'<path d="M7.7 9a4.3 4.3 0 0 1 8.6 0Z" fill="currentColor"/><path d="M9.3 5.7 8 3.9M14.7 5.7 16 3.9" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><rect x="6.8" y="9" width="10.4" height="9.4" rx="1.8" fill="currentColor"/><path d="M6.8 10.6v5.2M17.2 10.6v5.2" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round"/><rect x="8.8" y="18.6" width="1.9" height="2.9" rx=".9" fill="currentColor"/><rect x="13.3" y="18.6" width="1.9" height="2.9" rx=".9" fill="currentColor"/><circle cx="9.6" cy="7.1" r=".85" fill="var(--cut2)"/><circle cx="14.4" cy="7.1" r=".85" fill="var(--cut2)"/>',
 logout:'<path d="M9 3H5.5A1.5 1.5 0 0 0 4 4.5v15A1.5 1.5 0 0 0 5.5 21H9" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.5 16.2 19 12l-4.5-4.2M19 12H9" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 google:'G',
 qr:'<rect x="3.2" y="3.2" width="6.6" height="6.6" rx="1" fill="currentColor"/><rect x="14.2" y="3.2" width="6.6" height="6.6" rx="1" fill="currentColor"/><rect x="3.2" y="14.2" width="6.6" height="6.6" rx="1" fill="currentColor"/><rect x="14.4" y="14.4" width="2.8" height="2.8" fill="currentColor"/><rect x="18.4" y="14.4" width="2.4" height="2.4" fill="currentColor"/><rect x="14.4" y="18.4" width="2.4" height="2.4" fill="currentColor"/><rect x="17.8" y="17.8" width="3" height="3" fill="currentColor"/>',
 question:'?',
 check:'<path d="M4.5 12.2 9 17 19.5 6.5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 excl:'<circle cx="12" cy="12" r="12" fill="none"/><rect x="10.6" y="5" width="2.8" height="9" rx="1.4" fill="currentColor"/><circle cx="12" cy="17.3" r="1.6" fill="currentColor"/>'
};
const SV=(k,s=24,sw=2)=>typeof REFICO!=='undefined'&&REFICO[k]&&!(k==='logout'&&s===20)?refIco(k):SECICO[k]==='G'?'<b style="font-family:Roboto,Arial,sans-serif">G</b>':SECICO[k]==='?'?'<b style="font-family:Roboto,Arial,sans-serif">؟</b>':`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${SECICO[k]}</svg>`;

/* ---------- texts (Arabic, matching the screenshots word for word) ---------- */
const TXS={
 back:'رجوع',
 /* main security page */
 title:'إعدادات الأمان',
 unprot:'الملف الشخصي غير محمي',
 unprot_s:'عناصر الأمان الرئيسية ناقصة',
 checklist:'قائمة التحقق من الأمان',
 boost:'عزز أمانك',
 row_phone:'رقم الهاتف',
 row_phone_bad:'غير مرتبط',
 row_phone_ok:'تم ربط الرقم',
 row_pass:'تغيير كلمة المرور (كل 90 يوم)',
 row_pass_ok:'تم تغيير كلمة المرور اليوم',
 row_q:'سؤال الأمان',
 row_q_bad:'لم يتم تحديدها',
 row_q_ok:'تم تحديدها',
 row_2fa:'المصادقة الثنائية',
 row_2fa_bad:'معطلة',
 row_2fa_ok:'مفعّلة',
 row_profile:'الملف الشخصي',
 row_profile_bad:'لم يتم ملؤها',
 row_profile_ok:'تم ملء الملف الشخصي',
 row_mail:'منع تسجيل الدخول عبر البريد الإلكتروني',
 row_mail_bad:'تم تعطيل الحظر',
 row_mail_ok:'تم تفعيل الحظر',
 /* attention popup */
 att_t:'انتباه',
 att_p:'لتعديل هذه المعلومات تحتاج إلى تنشيط رقم هاتفك',
 att_link:'ربط',
 att_cancel:'إلغاء',
 /* phone page */
 phone_t:'اربط رقم هاتفك',
 phone_hint:'سيتم إرسال رسالة قصيرة تحتوي رمز التفعيل إلى هاتفك',
 phone_cc:'رمز',
 phone_ph:'رقم التليفون',
 phone_btn:'ربط',
 phone_done:'تم إضافة الرقم',
 /* security question page */
 q_t:'سؤال الأمان',
 q_pick:'حدد السؤال',
 q_ans:'الإجابة على سؤالك',
 q_save:'حفظ',
 q_done:'تم إضافة سؤال الأمان',
 q_opts:['ما اسم أول مدرسة التحقت بها؟','ما اسم والدتك قبل الزواج؟','ما هي مدينة ميلادك؟','ما اسم حيوانك الأليف الأول؟'],
 /* 2FA page */
 tfa_t:'المصادقة الثنائية',
 tfa_hint:'احمِ حسابك. أدخل الكود من Google Authenticator أو امسح رمز الاستجابة السريعة',
 tfa_open:'افتح Google Authenticator',
 tfa_qr:'إظهار رمز الإستجابة السريعة',
 tfa_ph:'كود Google Authenticator',
 tfa_confirm:'أكد',
 tfa_done:'تم تفعيل المصادقة الثنائية',
 /* login history page */
 lh_t:'سجل تسجيل الدخول',
 lh_active:'الجلسات النشطة',
 lh_current:'الجلسة الحالية',
 lh_endall:'إنهاء جميع الجلسات',
 lh_endall_s:'إنهاء جميع الجلسات باستثناء الجلسة الحالية',
 lh_log:'السجل',
 lh_device:'Android (Al Fayyum, مصر)',
 mailsent:'تم التحديث'
};

/* ---------- date, formatted the way the reference screenshot shows it: "(ص) 08:21 27.12.2026" ---------- */
function secFormatDate(d){
  const dd=String(d.getDate()).padStart(2,'0'),mm=String(d.getMonth()+1).padStart(2,'0'),yy=d.getFullYear();
  let h=d.getHours();const ap=h<12?'ص':'م';h=h%12;if(h===0)h=12;
  const hh=String(h).padStart(2,'0'),mi=String(d.getMinutes()).padStart(2,'0');
  return `(${ap}) ${hh}:${mi} ${dd}.${mm}.${yy}`;
}
