/* History panel (past rounds list).
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= history ================= */
const EMPTY=`<div class="empty"><svg viewBox="0 0 110 90" width="110" height="90" fill="none" stroke="#565b88" stroke-width="3.4" stroke-linecap="round"><rect x="13.5" y="9.5" width="63" height="74" rx="5"/><path d="M32 33.5h26M32 46.5h26M32 59.5h26"/><circle cx="68" cy="52" r="22.5"/><path d="M84 68.5l17 14.5"/></svg><div>${'%s'}</div></div>`;
function renderHistory(){
  const p2=n=>String(n).padStart(2,'0');
  const rows=(mob)=>roundHistory.map(h=>{const d=new Date(h.ts);
    const date=`${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()}`,time=`${p2(d.getHours())}:${p2(d.getMinutes())}`;
    const cr=h.crash==null?'…':h.crash.toFixed(2)+'x';
    return `<div class="hrow ${h.win>0?'w':''}"><div>${date}</div><div>${time}</div>${mob?'':`<div>${h.round}</div>`}<div>${num(h.bet)} EGP</div><div>${h.odds?h.odds.toFixed(2)+'x':'x0'}</div><div>${num(h.win)} EGP</div><div>${cr}</div></div>`}).join('');
  const html=m=>roundHistory.length?rows(m):EMPTY.replace('%s',t('nohist'));
  $('#hbody').innerHTML=html(false);$('#hbodyM').innerHTML=html(true);
}
