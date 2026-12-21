/* Small helpers: DOM shortcuts, random numbers, localStorage wrapper, number rounding.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
/* ================= helpers ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
             set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const r2=v=>Math.round(v*100)/100;
const num=v=>String(r2(v));
