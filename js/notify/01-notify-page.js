/* Notifications page (opened by the envelope button in the header of the deposit / withdraw pages; separate page notifications.html).
   Group: Notifications page (js/notify/). Loaded after the deposit group (re-uses its helpers, texts and styles).
   ONE list of messages, newest first: every deposit request and every withdrawal request of the player is shown as a notification
   (under review / approved / rejected / cancelled). The ones the admin just reviewed are highlighted as "new" (table pg_notifications, see
   supabase/010_notifications.sql). Opening the page marks them all as read, so the counter on the envelope goes back to zero. */
'use strict';
const nel=document.createElement('div');nel.className='dp';nel.id='nt';nel.hidden=true;document.body.appendChild(nel);
function nBuild(){
  nel.dir=LD()==='ar'?'rtl':'ltr';
  nel.innerHTML=`<div class="dp-wrap"><div class="dp-top"><button class="dp-hb dp-bk" data-x="back" aria-label="back">${SV('arrow',34,2)}</button><h2>${tD('n_title')}</h2><span class="dp-hb dp-ml" style="visibility:hidden"></span></div><div class="nt-list"></div></div>`;
}
const nText=(k,r)=>{const p=PV[r.provider];
  return tD(k).replace('{a}','EGP '+Number(r.amount||0).toFixed(2)).replace('{p}',p?p[0]:(r.provider||'')).replace('{n}',r.to_number||'')};
async function nLoad(){
  const N=NETD(),box=$d('.nt-list',nel);
  if(!N){box.innerHTML=`<div class="nt-empty">${tD('offline')}</div>`;return}
  const get=async(t,cols)=>{try{const {data,error}=await N.from(t).select(cols).order('created_at',{ascending:false}).limit(30);if(error)throw error;return data||[]}catch(e){return []}};
  try{
    const [dep,wd,nt]=await Promise.all([get('pg_deposits','id,amount,provider,status,created_at'),get('pg_withdrawals','id,amount,provider,to_number,status,created_at'),get('pg_notifications','id,kind,ref_id,read_at')]);
    const fresh=new Set(nt.filter(n=>!n.read_at).map(n=>n.kind+':'+n.ref_id));
    const items=[...dep.map(r=>({...r,t:'deposit'})),...wd.map(r=>({...r,t:'withdrawal'}))]
      .sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,40);
    box.innerHTML=items.length?items.map(r=>{const d=new Date(r.created_at),k='n_'+r.t+'_'+r.status,isNew=fresh.has(r.t+'_'+r.status+':'+r.id);
      return `<div class="nt-it${isNew?' new':''}"><div class="nt-h"><b>${tD(k)}${isNew?`<span class="nt-new">${tD('n_new')}</span>`:''}</b><small>${d.toLocaleDateString('en-GB')} ${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</small></div><p>${nText(k+'_b',r)}</p></div>`}).join('')
      :`<div class="nt-empty">${tD('n_none')}</div>`;
    if(nt.some(n=>!n.read_at))await N.rpc('pg_mark_notifications_read');   /* entering the page = read */
  }catch(e){box.innerHTML=`<div class="nt-empty">${tD('n_none')}</div>`}
}
nel.addEventListener('click',e=>{if(e.target.closest('[data-x=back]'))nel.hidden=true});
window.__notify={open:()=>{nBuild();nel.hidden=false;nel.scrollTop=0;nLoad()}};
