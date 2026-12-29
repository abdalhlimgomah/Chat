/* Notifications page (opened by the envelope button in the header of the deposit / withdraw pages; separate page notifications.html).
   Group: Notifications page (js/notify/). Loaded after the deposit group (re-uses its helpers, texts and styles).
   ONE list of messages, newest first: every deposit request and every withdrawal request of the player is shown as a notification
   (under review / approved / rejected / cancelled), plus system messages sent by the admin from the admin panel (kind admin_message,
   table pg_notifications, see supabase/010_notifications.sql + the admin project's 021_admin_messages.sql). The ones the admin just
   reviewed / sent are highlighted as "new". Opening the page marks them all as read, so the counter on the envelope goes back to zero. */
'use strict';
const nel=document.createElement('div');nel.className='dp';nel.id='nt';nel.hidden=true;document.body.appendChild(nel);
function nBuild(){
  nel.dir=LD()==='ar'?'rtl':'ltr';
  nel.innerHTML=`<div class="dp-wrap"><div class="dp-top"><button class="dp-hb dp-bk" data-x="back" aria-label="back">${SV('arrow',34,2)}</button><h2>${tD('n_title')}</h2><span class="dp-hb dp-ml" style="visibility:hidden"></span></div><div class="nt-list"></div></div>`;
}
const nEsc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nBody=(s)=>nEsc(s).replace(/\r?\n/g,'<br>');
const nText=(k,r)=>{const p=PV[r.provider];
  return tD(k).replace('{a}','EGP '+Number(r.amount||0).toFixed(2)).replace('{p}',p?p[0]:(r.provider||'')).replace('{n}',r.to_number||'')};
async function nLoad(){
  const N=NETD(),box=$d('.nt-list',nel);
  if(!N){box.innerHTML=`<div class="nt-empty">${tD('offline')}</div>`;return}
  const get=async(t,cols)=>{try{const {data,error}=await N.from(t).select(cols).order('created_at',{ascending:false}).limit(30);if(error)throw error;return data||[]}catch(e){return []}};
  const getAdmin=async()=>{try{const {data,error}=await N.from('pg_notifications').select('id,body,created_at,read_at').eq('kind','admin_message').order('created_at',{ascending:false}).limit(30);if(error)throw error;return data||[]}catch(e){return []}};
  try{
    const [dep,wd,nt,amsg]=await Promise.all([get('pg_deposits','id,amount,provider,status,created_at'),get('pg_withdrawals','id,amount,provider,to_number,status,created_at'),get('pg_notifications','id,kind,ref_id,read_at'),getAdmin()]);
    const fresh=new Set(nt.filter(n=>!n.read_at&&n.kind!=='admin_message').map(n=>n.kind+':'+n.ref_id));
    const items=[...dep.map(r=>({...r,t:'deposit'})),...wd.map(r=>({...r,t:'withdrawal'})),...amsg.map(n=>({t:'admin',id:n.id,body:n.body||'',created_at:n.created_at,unread:!n.read_at}))]
      .sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,40);
    const ar=LD()==='ar',today=new Date().toDateString(),yest=new Date(Date.now()-864e5).toDateString();
    const dayName=d=>d.toDateString()===today?(ar?'اليوم':'Today'):d.toDateString()===yest?(ar?'أمس':'Yesterday'):d.toLocaleDateString('en-GB');
    let last='';
    box.innerHTML=items.length?items.map(r=>{const d=new Date(r.created_at),day=dayName(d),head=day!==last?`<div class="nt-day">${last=day}</div>`:'';
      let title,body,isNew;
      if(r.t==='admin'){title=tD('n_admin_message');body=nBody(r.body);isNew=r.unread}
      else{const k='n_'+r.t+'_'+r.status;title=tD(k);body=nText(k+'_b',r);isNew=fresh.has(r.t+'_'+r.status+':'+r.id)}
      return `${head}<div class="nt-it${isNew?' new':''}"><div class="nt-h"><b>${title}</b><small>${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</small></div><p>${body}</p></div>`}).join('')
      :`<div class="nt-empty">${tD('n_none')}</div>`;
    if(nt.some(n=>!n.read_at)||amsg.some(n=>!n.read_at))await N.rpc('pg_mark_notifications_read');   /* entering the page = read */
  }catch(e){box.innerHTML=`<div class="nt-empty">${tD('n_none')}</div>`}
}
nel.addEventListener('click',e=>{if(e.target.closest('[data-x=back]'))nel.hidden=true});
window.__notify={open:()=>{nBuild();nel.hidden=false;nel.scrollTop=0;nLoad()}};
