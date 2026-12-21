/* Small helpers: DOM shortcuts and localStorage wrapper.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope.
   Original note: Account pages: login -> create account -> human check -> credentials -> auto login -> game */
'use strict';
const $a=(s,r=document)=>r.querySelector(s),$$a=(s,r=document)=>[...r.querySelectorAll(s)];
const storeA={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
