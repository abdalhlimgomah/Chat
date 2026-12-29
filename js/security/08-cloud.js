/* Saves the security data on the player's Supabase account (user_metadata.security) so every device shows the same. */
'use strict';
(function(){
const KEY='pg_security_state',KEYS=['phone','question','twofa','emailBlock'];
const C=window.PG_CONFIG;
const db=typeof NET!=='undefined'&&NET?NET:(C&&C.url&&window.supabase?window.supabase.createClient(C.url,C.anonKey,{auth:{persistSession:true,autoRefreshToken:true}}):null);
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
const pick=v=>({phone:v.phone||null,question:v.question||null,twofa:!!v.twofa,emailBlock:!!v.emailBlock});
const announce=()=>{document.dispatchEvent(new Event('sec:sync'));if(typeof paintLock==='function')paintLock()};
async function getUser(){const {data,error}=await db.auth.getUser();if(error)throw error;return data.user}
/* the answer is never stored as typed */
async function hide(patch,uid){
 if(!patch.question||!patch.question.a)return patch;
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid+'|'+patch.question.a.trim().toLowerCase()));
 return Object.assign({},patch,{question:{q:patch.question.q,h:[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}});
}
window.secPull=async function(){
 if(!db)return;
 try{
  const u=await getUser();if(!u)return;
  let local=read();
  if(local.uid&&local.uid!==u.id)local={loginAt:Date.now()}; /* another account used this phone */
  let cloud=u.user_metadata&&u.user_metadata.security;
  if(!cloud&&KEYS.some(k=>local[k])){ /* first run: upload what was added before */
   cloud=pick(await hide(local,u.id));
   const {error}=await db.auth.updateUser({data:{security:cloud}});if(error)throw error;
  }
  write(Object.assign({},local,pick(cloud||{}),{uid:u.id}));announce();
 }catch(e){console.warn('[security] sync failed',e)}
};
/* returns true only when the data was really saved */
window.secSave=async function(patch){
 let local=read();
 try{
  if(db){
   const u=await getUser();if(!u)throw new Error('NOT_AUTHENTICATED');
   const next=pick(Object.assign({},u.user_metadata&&u.user_metadata.security,await hide(patch,u.id)));
   const {error}=await db.auth.updateUser({data:{security:next}});if(error)throw error;
   if(local.uid&&local.uid!==u.id)local={loginAt:Date.now()};
   write(Object.assign({},local,next,{uid:u.id}));
  }else write(Object.assign(local,patch));
  announce();return true;
 }catch(e){
  console.warn('[security] save failed',e);
  if(typeof toastS==='function')toastS('لم يتم الحفظ، تأكد من الإنترنت وحاول مرة أخرى');
  return false;
 }
};
/* ---- devices: one row in user_sessions per sign-in ---- */
const T=()=>db.from('user_sessions'),now=()=>new Date().toISOString();
async function sid(){
 const {data}=await db.auth.getSession();if(!data.session)return null;
 const p=data.session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
 return JSON.parse(atob(p)).session_id;
}
function device(){const a=navigator.userAgent;return ['Android','iPhone','iPad','Windows','Mac','Linux'].find(n=>a.includes(n))||'جهاز آخر'}
/* approximate place from the IP address; the IP itself is not stored */
async function place(){
 try{
  const g=await (await fetch('https://get.geojs.io/v1/ip/geo.json',{signal:AbortSignal.timeout(4000)})).json();
  let country=g.country||null;try{if(g.country_code)country=new Intl.DisplayNames(['ar'],{type:'region'}).of(g.country_code)}catch(e){}
  return {city:g.city||g.region||null,country};
 }catch(e){return {city:null,country:null}}
}
let tracking=null;
window.secTrack=()=>tracking||(tracking=(async()=>{
 try{
  const id=db&&await sid();if(!id)return null;
  const {data:row,error}=await T().select('ended_at').eq('session_id',id).maybeSingle();if(error)throw error;
  if(!row){const r=await T().upsert(Object.assign({session_id:id,device:device()},await place()),{onConflict:'session_id',ignoreDuplicates:true});if(r.error)throw r.error}
  else if(row.ended_at){ /* ended from another device */
   await db.auth.signOut({scope:'local'});localStorage.setItem('pg_session','null');location.href='login.html';return null;
  }else await T().update({last_seen:now()}).eq('session_id',id);
  return id;
 }catch(e){console.warn('[security] session log failed',e);return null}
 finally{setTimeout(()=>tracking=null,0)}
})());
if(db){
 /* logging out ends this device only (the library default would end every device) */
 const out=db.auth.signOut.bind(db.auth);
 db.auth.signOut=async o=>{
  if(!o){try{const id=await sid();if(id)await T().update({ended_at:now()}).eq('session_id',id)}catch(e){}}
  return out(o||{scope:'local'});
 };
 db.auth.onAuthStateChange(ev=>{if(ev==='INITIAL_SESSION'||ev==='SIGNED_IN')setTimeout(()=>{window.secPull();window.secTrack()},0)});
}
window.secDb=db;
})();
