/* Icons, providers and page sections (layout copied from the reference screenshots).
   Group: Deposit page (js/deposit/). Files of this group are loaded by index.html in numeric order and share one scope.
   Logos: put the image of each company in assets/providers/<id>.png (or .svg). Until a file exists a plain text wordmark is shown.
   Only providers with live=1 work (they need a row in table pg_deposit_accounts); the others answer "not available yet". */
'use strict';
const ICO={
 refresh:'<path d="M19.5 12.5a7.5 7.5 0 1 1-2.4-5.5"/><path d="M19.8 3.5v4.6h-4.6"/>',
 arrow:'<path d="M3 12h17M13.5 5.5 20 12l-6.5 6.5"/>',
 copy:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 5.5v-.3A2.2 2.2 0 0 0 13.3 3H5.2A2.2 2.2 0 0 0 3 5.2v8.1a2.2 2.2 0 0 0 2.2 2.2h.3"/>',
 chev:'<path d="m5 8.5 7 7 7-7"/>',
 mail:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7.2 8.5 6.3 8.5-6.3"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>'};
const SV=(k,s=20,sw=2)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>`;
/* id -> [name, fast badge, live] */
const PV={
 vf:['Vodafone',1,1],insta:['Instapay',1,1],et:['Etisalat',0,1],og:['Orange Cash',0,1],
 airtm:['AIRTM',0,0],moneygo:['MoneyGo',0,0],astro:['Astropay',0,0],binance:['BinancePay',0,0],moneygousd:['MoneyGo USD',0,0],
 tpol:['Tether on POL',0,0],tton:['Tether on TON',0,0]};
/* sections in page order; ids in DOM order (the page is right-to-left, so the first id is the right-hand tile) */
const SECTIONS=[['sec_rec',['vf','insta','et','og']],['sec_bank',['insta']],['sec_wal',['airtm','moneygo','astro','binance','moneygousd']],['sec_mob',['vf','et','og']],['sec_cry',['tpol','tton']]];
const provOf=id=>PV[id]?[id,PV[id][0]]:null;
const PLBL={ar:{vf:'رقم فودافون كاش',et:'رقم اتصالات كاش',og:'رقم أورنج كاش',insta:'رقم الهاتف'},en:{vf:'Vodafone Cash number',et:'Etisalat Cash number',og:'Orange Cash number',insta:'Phone number'}};
/* text wordmarks shown until a logo file exists */
const WM={vf:'<b class="wm wm-vf">vodafone</b>',insta:'<b class="wm wm-insta">insta<i>pay</i></b>',et:'<b class="wm wm-et">e&amp;<small>etisalat and</small></b>',og:'<b class="wm wm-og"><i></i>orange <u>cash</u></b>',
 airtm:'<b class="wm wm-airtm">AIRTM</b>',moneygo:'<b class="wm wm-mg"><i></i>MONEYGO</b>',moneygousd:'<b class="wm wm-mg"><i></i>MONEYGO<small>USD ONLY</small></b>',astro:'<b class="wm wm-astro">AstroPay</b>',binance:'<b class="wm wm-bin">BINANCE <u>PAY</u></b>',
 tpol:'<b class="wm wm-tt"><i></i>USDT</b>',tton:'<b class="wm wm-tt"><i></i>USDT</b>'};
const logoHtml=id=>`<img class="plogo" src="assets/providers/${id}.png" data-id="${id}" data-try="png" alt="">`;
/* png missing -> try svg -> wordmark */
document.addEventListener('error',e=>{const im=e.target;if(!im||!im.classList||!im.classList.contains('plogo'))return;
  if(im.dataset.try==='png'){im.dataset.try='svg';im.src='assets/providers/'+im.dataset.id+'.svg';return}
  const s=document.createElement('span');s.className='wmwrap';s.innerHTML=WM[im.dataset.id]||'';im.replaceWith(s)},true);
const tile=id=>{const p=PV[id];return `<button class="dp-tile" data-p="${id}" data-live="${p[2]}">${p[1]?'<span class="rib">FAST</span>':''}<div class="lg">${logoHtml(id)}</div><div class="nm">${p[0]}</div></button>`};
const section=s=>`<section class="dp-sec"><h3>${tD(s[0])}</h3><div class="dp-tiles">${s[1].map(tile).join('')}</div></section>`;
