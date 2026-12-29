/* Login history page: every device signed in to this account (table user_sessions). */
'use strict';
secRequireLogin();
$s('#icoEnd').innerHTML=SV('logout',22);
$s('#endIco').innerHTML=SV('logout',20);
const actBox=$s('#actList'),histBox=$s('#histList'),endRow=$s('#endRow');
const title=r=>{const p=[r.city,r.country].filter(Boolean).join(', ');return p?`${r.device} (${p})`:r.device};
function card(r,sub,x,ltr){
 const d=document.createElement('div');d.className='sec-sess';
 d.innerHTML=`<span class="ic"${ltr?' style="background:var(--sec-icon-bg);color:var(--sec-blue)"':''}>${SV(r.device==='Android'?'android':'phone',24)}</span><span class="body"><div class="t"></div><div class="s${ltr?' ltr':''}"></div></span>${x?`<span class="x">${SV('close',20,2.4)}</span>`:''}`;
 d.querySelector('.t').textContent=title(r);d.querySelector('.s').textContent=sub;
 return d;
}
async function load(){
 const me=await window.secTrack();
 const {data,error}=me?await window.secDb.from('user_sessions').select('*').order('created_at',{ascending:false}).limit(30):{error:true};
 if(error){actBox.textContent='';histBox.textContent='';toastS('تعذر تحميل السجل، تأكد من الإنترنت');return}
 const active=data.filter(r=>!r.ended_at).sort((a,b)=>(b.session_id===me)-(a.session_id===me));
 actBox.replaceChildren(...active.map(r=>{
  const cur=r.session_id===me,d=card(r,cur?'الجلسة الحالية':'آخر ظهور '+secFormatDate(new Date(r.last_seen)),true);
  if(!cur)d.querySelector('.x').onclick=()=>end(q=>q.eq('session_id',r.session_id));
  return d;
 }));
 histBox.replaceChildren(...data.map(r=>card(r,secFormatDate(new Date(r.created_at)),false,true)));
 const others=active.some(r=>r.session_id!==me);
 endRow.classList.toggle('disabled',!others);endRow.classList.toggle('clickable',others);
 endRow.onclick=others?async()=>{
  const r=await window.secDb.auth.signOut({scope:'others'});
  if(r.error){toastS('لم يتم إنهاء الجلسات، حاول مرة أخرى');return}
  end(q=>q.neq('session_id',me));
 }:null;
}
async function end(filter){
 const {error}=await filter(window.secDb.from('user_sessions').update({ended_at:new Date().toISOString()}).is('ended_at',null));
 if(error)toastS('لم يتم إنهاء الجلسة، حاول مرة أخرى');
 load();
}
load();
document.addEventListener('click',e=>{if(e.target.closest('[data-x=back]'))location.href='account-security.html'});
