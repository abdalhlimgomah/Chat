/* Texts (English / Arabic) of the account pages.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
const TXA={
 en:{login:'Log in',ph_user:'Email, ID, or username',ph_pass:'Password',forgot:'Forgot your password?',noacc:"Don't have an account?",create:'Create account',
  reg:'Registration',one:'One-click',country:'Country *',currency:'Currency *',bonus:'Bonus',promo:'Promo code (if you have one)',terms:'Terms and Conditions',privacy:'Privacy Policy',
  over18:"I am over 18 years of age and I confirm that I have read and agree to the company's terms and conditions and privacy policy.",register:'Register',
  robot:"Confirm you're not a robot",drag:'Drag the slider left or right to score a goal',success:'SUCCESS',ok:'Registration successful!',user:'Username:',pass:'Password:',copy:'Copy',share:'Share',next:'Next',
  copied:'Copied',wrong:'Wrong ID or password',logout:'Log out',as:'Logged in as',egypt:'Egypt',egp:'Egyptian pound (EGP)',bsports:'Bonus for sports',enter:'Enter your ID and password'},
 ar:{login:'تسجيل الدخول',ph_user:'البريد الإلكتروني أو المعرّف أو اسم المستخدم',ph_pass:'كلمة المرور',forgot:'هل نسيت كلمة المرور؟',noacc:'ليس لديك حساب؟',create:'إنشاء حساب',
  reg:'التسجيل',one:'بنقرة واحدة',country:'البلد *',currency:'العملة *',bonus:'المكافأة',promo:'الرمز الترويجي (إن وجد)',terms:'الشروط والأحكام',privacy:'سياسة الخصوصية',
  over18:'عمري أكثر من 18 عامًا وأؤكد أنني قرأت وأوافق على الشروط والأحكام وسياسة الخصوصية الخاصة بالشركة.',register:'تسجيل',
  robot:'أكد أنك لست روبوتًا',drag:'اسحب شريط التمرير إلى اليسار أو اليمين لتسجيل هدف',success:'SUCCESS',ok:'تم التسجيل بنجاح!',user:'اسم المستخدم:',pass:'كلمة المرور:',copy:'نسخ',share:'مشاركة',next:'التالي',
  copied:'تم النسخ',wrong:'المعرّف أو كلمة المرور غير صحيحة',logout:'تسجيل الخروج',as:'تم تسجيل الدخول باسم',egypt:'مصر',egp:'الجنيه المصري (EGP)',bsports:'مكافأة الرياضة',enter:'أدخل المعرّف وكلمة المرور'}
};
Object.assign(TXA.en,{lk_t:'Please wait',lk_p:'Too many wrong attempts. Try again in',ph_email:'Email (optional)',em:'Email:',
 e_wrong:'Wrong email/ID or password',e_exists:'This email is already registered. Log in or reset your password.',e_rate:'Too many attempts. Please wait a few minutes and try again.',
 e_nosignup:'Registration is currently closed.',e_weak:'Password must be at least 6 characters.',e_notconf:'Please activate your email first (check your inbox).',
 e_expired:'This link is invalid or has expired. Request a new one.',e_net:'No connection. Check your internet and try again.',e_other:'Something went wrong. Try again.',
 e_samepw:'The new password must be different from the old one.',e_bademail:'Enter a valid email address.',e_disposable:'Temporary emails are not allowed. Use your real email.',
 e_legacy:'This account was created without an email, so it cannot be recovered by email. Contact support.',
 fg_t:'Forgot password',fg_p:'Enter the email of your account (or your ID / username) and we will send you a link to set a new password.',fg_ph:'Email, ID or username',fg_btn:'Send reset link',
 fg_sent:'If the account exists, a reset link was sent to its email. Check Inbox and Spam.',fg_need:'Enter your email or ID first.',fg_off:'Password recovery works only when the game is connected to the server.',
 ml_t:'Check your email',ml_p:'We sent an activation link to:',ml_p2:'Open the link to activate your account, then log in. Check the Spam folder too.',ml_resend:'Resend email',ml_sent:'Email sent again.',ml_login:'Back to log in',
 np_t:'New password',np_ph1:'New password',np_ph2:'Confirm new password',np_btn:'Save password',np_ok:'Password changed successfully',np_mismatch:'Passwords do not match',confirmed:'Email confirmed. Welcome!'});
Object.assign(TXA.ar,{lk_t:'يرجى الانتظار',lk_p:'محاولات خاطئة كثيرة. حاول مرة أخرى بعد',ph_email:'البريد الإلكتروني (اختياري)',em:'البريد الإلكتروني:',
 e_wrong:'البريد/المعرّف أو كلمة المرور غير صحيحة',e_exists:'هذا البريد مسجّل بالفعل. سجّل الدخول أو استعد كلمة المرور.',e_rate:'محاولات كثيرة. انتظر دقائق ثم حاول مرة أخرى.',
 e_nosignup:'التسجيل مغلق حاليًا.',e_weak:'كلمة المرور يجب ألا تقل عن 6 أحرف.',e_notconf:'فعّل بريدك الإلكتروني أولًا (راجع صندوق الوارد).',
 e_expired:'الرابط غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.',e_net:'لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى.',e_other:'حدث خطأ. حاول مرة أخرى.',
 e_samepw:'كلمة المرور الجديدة يجب أن تختلف عن القديمة.',e_bademail:'أدخل بريدًا إلكترونيًا صحيحًا.',e_disposable:'البريد المؤقت غير مسموح. استخدم بريدك الحقيقي.',
 e_legacy:'هذا الحساب أُنشئ بدون بريد إلكتروني لذلك لا يمكن استعادته بالبريد. تواصل مع الدعم.',
 fg_t:'نسيت كلمة المرور',fg_p:'أدخل البريد الإلكتروني لحسابك (أو رقم الحساب / اسم المستخدم) وسنرسل لك رابطًا لتعيين كلمة مرور جديدة.',fg_ph:'البريد أو المعرّف أو اسم المستخدم',fg_btn:'إرسال رابط الاستعادة',
 fg_sent:'إذا كان الحساب موجودًا فقد أُرسل رابط الاستعادة إلى بريده. راجع الوارد والرسائل غير المرغوبة (Spam).',fg_need:'أدخل بريدك أو المعرّف أولًا.',fg_off:'استعادة كلمة المرور تعمل فقط عند الاتصال بالخادم.',
 ml_t:'تحقق من بريدك',ml_p:'أرسلنا رابط التفعيل إلى:',ml_p2:'افتح الرابط لتفعيل حسابك ثم سجّل الدخول. تفقّد مجلد Spam أيضًا.',ml_resend:'إعادة إرسال الرسالة',ml_sent:'تم إرسال الرسالة مرة أخرى.',ml_login:'العودة لتسجيل الدخول',
 np_t:'كلمة مرور جديدة',np_ph1:'كلمة المرور الجديدة',np_ph2:'تأكيد كلمة المرور',np_btn:'حفظ كلمة المرور',np_ok:'تم تغيير كلمة المرور بنجاح',np_mismatch:'كلمتا المرور غير متطابقتين',confirmed:'تم تفعيل البريد. أهلًا بك!'});
const LA=()=>document.documentElement.lang==='ar'?'ar':'en';
const tA=k=>TXA[LA()][k]||TXA.en[k]||k;
