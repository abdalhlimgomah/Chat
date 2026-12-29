/* Security state: kept in localStorage only (demo game: nothing here touches Supabase or is checked for real).
   Group: Security pages (js/security/). Loaded after 01-icons-and-texts.js.
   Every "add" action in these pages is accepted as-is, with no validation, as specified by the project owner:
   it only has to look right and keep the checklist in sync. */
'use strict';
const SEC_KEY='pg_security_state';
function secDefault(){
  return {phone:null,question:null,twofa:false,emailBlock:false,loginAt:Date.now()};
}
function secGet(){
  try{const v=JSON.parse(localStorage.getItem(SEC_KEY));if(v&&typeof v==='object')return Object.assign(secDefault(),v)}catch(e){}
  const d=secDefault();secSet(d);return d;
}
function secSet(v){try{localStorage.setItem(SEC_KEY,JSON.stringify(v))}catch(e){}}
function secPatch(patch){const v=secGet();Object.assign(v,patch);secSet(v);return v}

/* first visit: remembers "now" as the login moment, used by the login-history page */
(function(){const v=secGet();if(!v.loginAt){secPatch({loginAt:Date.now()})}})();
