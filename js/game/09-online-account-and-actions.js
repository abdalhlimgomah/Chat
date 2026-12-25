/* Online mode (Supabase): login / register / password actions and bet / cash-out calls (window.PGNET).
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
/* auth errors -> short codes; auth.js shows them in the player's language */
function authCode(e){
  const m=errText(e)+' '+String((e&&(e.code||e.error_code))||'');
  if(/not confirmed|email_not_confirmed/i.test(m))return 'notconf';
  if(/invalid login credentials|invalid_credentials/i.test(m))return 'wrong';
  if(/already (been )?registered|already exists|user_already_exists|email_exists/i.test(m))return 'exists';
  if(/rate limit|over_email_send_rate_limit|over_request_rate_limit|too many|security purposes/i.test(m))return 'rate';
  if(/signups? (are )?(not allowed|disabled)|signup_disabled/i.test(m))return 'nosignup';
  if(/same_password|different from the old/i.test(m))return 'samepw';
  if(/password should be|weak_password|at least \d+ char/i.test(m))return 'weak';
  if(/email_address_invalid|invalid.*email|unable to validate email/i.test(m))return 'bademail';
  if(/otp_expired|expired|invalid.*(token|otp|link)|auth session missing|session_not_found/i.test(m))return 'expired';
  if(/database error/i.test(m))return 'dberr';
  if(/failed to fetch|network|load failed/i.test(m))return 'net';
  return 'other';
}
const fail=e=>({ok:false,code:authCode(e),msg:errText(e)});
const redirectUrl=()=>/^https?:$/.test(location.protocol)?location.origin+location.pathname:undefined;
const legacyEmail=id=>String(id).toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@'+((window.PG_CONFIG&&window.PG_CONFIG.emailDomain)||'players.pgame.app');
/* e-mail, ID or username -> the e-mail to sign in with (old accounts keep working) */
async function emailFor(ident){
  ident=String(ident||'').trim();
  if(ident.indexOf('@')>-1)return ident.toLowerCase();
  try{const {data,error}=await NET.rpc('pg_login_email',{p_ident:ident});if(!error&&data)return String(data)}catch(e){}
  return legacyEmail(ident);
}
async function onLogin(ident,pw){
  try{
    const email=await emailFor(ident);
    const r=await NET.auth.signInWithPassword({email,password:pw});
    if(r.error||!r.data||!r.data.session){console.warn('[plane] sign in failed:',r.error||'no session');const f=fail(r.error||'no session');f.email=email;return f}
    await onSession(r.data.session);return{ok:true};
  }catch(e){console.warn('[plane] auth error:',e);return fail(e)}
}
async function onRegister(id,pw,email){
  try{
    const real=!!email;                                   /* no e-mail typed: account without recovery (auto-confirmed by 006 SQL) */
    const mail=real?email:legacyEmail(id);
    const sg=await NET.auth.signUp({email:mail,password:pw,options:{data:{username:String(id)},emailRedirectTo:real?redirectUrl():undefined}});
    if(sg.error){console.warn('[plane] signUp failed:',sg.error);return fail(sg.error)}
    const u=sg.data&&sg.data.user;
    if(real&&u&&Array.isArray(u.identities)&&u.identities.length===0)return{ok:false,code:'exists'};   /* e-mail already taken */
    let ses=sg.data&&sg.data.session;
    if(!ses&&!real){const r=await NET.auth.signInWithPassword({email:mail,password:pw});if(r.error)return fail(r.error);ses=r.data&&r.data.session}
    if(ses){await onSession(ses);return{ok:true,session:true,email:real?email:''}}
    return{ok:true,session:false,email};                  /* waiting for the e-mail link */
  }catch(e){return fail(e)}
}
async function onResend(email){
  try{const {error}=await NET.auth.resend({type:'signup',email,options:{emailRedirectTo:redirectUrl()}});return error?fail(error):{ok:true}}
  catch(e){return fail(e)}
}
async function onForgot(ident){
  try{
    const email=await emailFor(ident);
    const dom='@'+((window.PG_CONFIG&&window.PG_CONFIG.emailDomain)||'players.pgame.app');
    if(email.slice(-dom.length)===dom)return{ok:false,code:'legacy'};   /* old account without a real e-mail */
    const {error}=await NET.auth.resetPasswordForEmail(email,{redirectTo:redirectUrl()});
    return error?fail(error):{ok:true};
  }catch(e){return fail(e)}
}
async function onNewPassword(pw){
  try{const {error}=await NET.auth.updateUser({password:pw});return error?fail(error):{ok:true}}
  catch(e){return fail(e)}
}
async function onPlace(P){
  const b=P.amount();
  if(b<10||b>balance){betErr(b);P.state='idle';P.auto=false;P.refresh();return false}
  P.loading='bet';P.refresh();
  const auto=(P.auto&&P.cfg.cash>=1.01)?P.cfg.cash:null;
  const {data,error}=await NET.rpc('pg_place_bet',{p_panel:panels.indexOf(P)+1,p_amount:b,p_auto:auto});
  P.loading=null;
  if(error){
    const m=errText(error);
    if(/ROUND_STARTED/.test(m))P.state='queued';
    else if(/ROOM_CHANGED/.test(m)){P.state='queued';pullSafe()}   /* balance moved to another room: bet goes in its next round */
    else{P.state='idle';if(/INSUFFICIENT/.test(m)){showErr(t('err_funds'),'funds');P.auto=false}else if(/NOT_AUTH/.test(m))needLogin();else showErr(m)}
    P.refresh();return false;
  }
  P.betId=data.bet_id;P.bet=b;P.state='placed';P._ac=0;setBal(+data.balance);
  S.me=S.me||[];S.me.push({p:P,bet:b,status:'play'});addMsg('acc');P.refresh();renderBets(true);return true;
}
async function onCash(P){
  P.loading='cash';P.refresh();
  const {data,error}=await NET.rpc('pg_cash_out',{p_bet:P.betId});
  P.loading=null;
  if(error){showErr(errText(error));P.refresh();return}
  setBal(+data.balance);
  const me=(S.me||[]).find(x=>x.p===P);
  if(data.status==='cashed'){if(me){me.status='win';me.coef=+data.mult;me.win=+data.win}P.state='cashed';addMsg('win',+data.win);if(P.auto)nextStake(P,true)}
  else{if(me)me.status='lose';P.state='lost';S.lost=true;if(P.auto)nextStake(P,false)}
  P.bet=0;P.refresh();renderBets(true);refreshHistory();
}
ON.click=function(P){
  if(P.state==='placed'&&S.phase==='fly'){onCash(P);return}
  if(P.state!=='idle'&&P.state!=='cashed'&&P.state!=='lost')return;
  if(!loggedIn()){needLogin();return}
  if(!hasFunds(P))return;
  if(S.phase==='wait')onPlace(P);else{P.state='queued';P.load('bet',650)}
};
async function onInit(){
  try{const {data}=await NET.auth.getSession();await onSession(data.session)}catch(e){}
  NET.auth.onAuthStateChange((ev,ses)=>{
    if(ev==='SIGNED_OUT')onSession(null);
    else if(ses&&ses.user&&ON.uid&&ses.user.id!==ON.uid)location.reload();   /* another account signed in from another tab of this browser */
  });
  await onPull();
  NET.channel('pg-rounds').on('postgres_changes',{event:'*',schema:'public',table:'pg_rounds'},pl=>{if(pl.new&&ON.room&&pl.new.room_id===ON.room.id)pullSafe()}).subscribe();   /* only my room: other rooms have their own rounds */
  setInterval(pollTick,100);setInterval(pollReal,1500);
}
window.PGNET={on:ON.on,client:NET,
  login:onLogin,register:onRegister,resend:onResend,forgot:onForgot,setPassword:onNewPassword,
  ready:async()=>{try{const {data}=await NET.auth.getSession();return data.session}catch(e){return null}},   /* waits until the link in the URL was processed */
  logout:async()=>{await NET.auth.signOut();await onSession(null)},
  topUp:async()=>{const {data,error}=await NET.rpc('pg_top_up');if(error)return{ok:false,msg:errText(error)};setBal(+data.balance);return{ok:true,balance:+data.balance}}};
