/* Security settings page (security.html): fills in the checklist from secGet() and wires every row.
   Group: Security pages (js/security/). Loaded last on this page. */
'use strict';
secRequireLogin();

function dotIco(ok){return `<span class="sec-dot ${ok?'ok':'bad'}">${SV(ok?'check':'excl',14,2.6)}</span>`}

function paint(){
 const st=secGet();
 /* one added protection is enough to count as protected; the password (+1) is always there */
 const added=[st.phone,st.question,st.twofa,st.emailBlock].filter(Boolean).length,ok=added>0;
 $s('#ttIco').innerHTML=refIco('alert');
 $s('#ttIco').style.color=ok?'var(--sec-green)':'var(--sec-red)';
 $s('#ttT').textContent=ok?'الملف الشخصي محمي':'الملف الشخصي غير محمي';
 $s('#ttS').textContent=ok?'تمت إضافة وسيلة حماية لحسابك':'عناصر الأمان الرئيسية ناقصة';
 $s('#secPill').textContent='6/'+(added+1);
 $s('#secFill').style.width=(added+1)/6*100+'%';

 $s('#icoPhone').innerHTML=SV('phone',24);
 $s('#subPhone').innerHTML=dotIco(!!st.phone)+'<span>'+(st.phone?TXS.row_phone_ok:TXS.row_phone_bad)+'</span>';
 $s('#chevPhone').innerHTML=SV('chevL',16,2.2);

 $s('#icoPass').innerHTML=SV('key',24);
 $s('#subPass').innerHTML=dotIco(true)+'<span>'+TXS.row_pass_ok+'</span>';
 $s('#chevPass').innerHTML=SV('chevL',16,2.2);

 $s('#icoQ').innerHTML=SV('question',24);
 $s('#subQ').innerHTML=dotIco(!!st.question)+'<span>'+(st.question?TXS.row_q_ok:TXS.row_q_bad)+'</span>';
 $s('#chevQ').innerHTML=SV('chevL',16,2.2);

 $s('#ico2fa').innerHTML=SV('shield',24);
 $s('#sub2fa').innerHTML=dotIco(!!st.twofa)+'<span>'+(st.twofa?TXS.row_2fa_ok:TXS.row_2fa_bad)+'</span>';
 $s('#chev2fa').innerHTML=SV('chevL',16,2.2);

 const pDone=!!st.profileDone;
 $s('#icoProfile').innerHTML=SV('person',24);
 $s('#subProfile').innerHTML=dotIco(pDone)+'<span>'+(pDone?TXS.row_profile_ok:TXS.row_profile_bad)+'</span>';
 $s('#chevProfile').innerHTML=SV('chevL',16,2.2);

 $s('#icoMail').innerHTML=SV('mail',24);
 $s('#subMail').innerHTML=dotIco(!!st.emailBlock)+'<span>'+(st.emailBlock?TXS.row_mail_ok:TXS.row_mail_bad)+'</span>';
 $s('#mailToggle').classList.toggle('on',!!st.emailBlock);
}
paint();
document.addEventListener('sec:sync',paint);

/* the profile row follows the real row in pg_player_profiles (table created by supabase/020_player_profiles.sql) */
async function checkProfile(){
 try{
  const db=window.secDb;if(!db)return;
  const {data:{user},error:ue}=await db.auth.getUser();if(ue||!user)return;
  const {data,error}=await db.from('pg_player_profiles').select('user_id').eq('user_id',user.id).maybeSingle();
  if(error){console.warn('[security] profile check failed',error);return}
  const done=!!data;
  if(!!secGet().profileDone!==done){secPatch({profileDone:done});paint()}
 }catch(e){console.warn('[security] profile check failed',e)}
}
checkProfile();

function openAtt(){$s('#attOverlay').hidden=false}
function closeAtt(){$s('#attOverlay').hidden=true}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-x]');
 if(b){
  const x=b.dataset.x;
  if(x==='back'){location.href='account-security.html';return}
  if(x==='att-link'){closeAtt();location.href='security-phone.html';return}
  if(x==='att-cancel'){closeAtt();return}
 }
 if(e.target.id==='mailToggle'||e.target.closest('#mailToggle')){
  const st=secGet(),on=!st.emailBlock;secSave({emailBlock:on}).then(ok=>{if(ok){paint();toastS(on?TXS.row_mail_ok:TXS.row_mail_bad)}});
  return;
 }
 const row=e.target.closest('.sec-row[data-row]');
 if(!row)return;
 const r=row.dataset.row;
 if(r==='phone'){location.href='security-phone.html';return}
 if(r==='question'){location.href='security-question.html';return}
 if(r==='2fa'){location.href='security-2fa.html';return}
 if(r==='profile'){location.href='security-profile.html';return}
 if(r==='pass'){const st=secGet();if(!st.phone)openAtt();return}
});
