/* Page element, state and balance reader.
   Group: Deposit page (js/deposit/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';
const el=document.createElement('div');el.className='dp';el.hidden=true;document.body.appendChild(el);
let curId='',curM='',curP='',curFile=null,ACC={},MINE=[],sending=false;
const bal=()=>{try{return JSON.parse(localStorage.getItem('pg_bal'))||0}catch(e){return 0}};
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
