/* Deposit page (after login): account card, payment methods with provider logos, amount sheet.
   Demo game: adds play balance only. Provider logos are original, fictional marks. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TX={
 en:{title:'Deposit',acc:'Account ID',bal:'Balance',note:'Demo game: this only adds play balance. No real payment is made.',rec:'Recommended',more:'Other methods',
  pick:'Choose a payment provider',amount:'Amount',range:'Min 15 – Max 20,000 EGP',ok:'Confirm deposit',bad:'Enter an amount between 15 and 20000',out:'Log out',copied:'Copied',
  fast:'FAST',min:'from',instant:'Instant',secure:'Secure & private',support:'24/7 support',sel:'Selected provider',noprov:'Select a provider first',total:'You will receive'},
 ar:{title:'الإيداع',acc:'رقم الحساب',bal:'الرصيد',note:'لعبة تجريبية: هذا يضيف رصيد لعب فقط ولا تتم أي عملية دفع حقيقية.',rec:'موصى به',more:'طرق أخرى',
  pick:'اختر مزوّد الدفع',amount:'المبلغ',range:'الحد الأدنى 15 – الأقصى 20,000 ج.م',ok:'تأكيد الإيداع',bad:'أدخل مبلغًا بين 15 و20000',out:'تسجيل الخروج',copied:'تم النسخ',
  fast:'سريع',min:'من',instant:'فوري',secure:'آمن وخاص',support:'دعم على مدار الساعة',sel:'المزوّد المختار',noprov:'اختر مزوّدًا أولًا',total:'ستحصل على'}};
const L=()=>document.documentElement.lang==='ar'?'ar':'en',t=k=>TX[L()][k];
const SV=(p,s=26)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={
 wallet:'<rect x="7" y="13" width="34" height="24" rx="4"/><path d="M7 20h34M32 29h5"/>',
 phone:'<rect x="14" y="5" width="20" height="38" rx="4"/><path d="M21 37h6"/>',
 bolt:'<path d="M27 5 11 27h12l-2 16 16-22H25z"/>',
 card:'<rect x="5" y="11" width="38" height="26" rx="4"/><path d="M5 19h38M11 30h8"/>',
 bank:'<path d="M6 19 24 8l18 11zM10 22v14M19 22v14M29 22v14M38 22v14M6 40h36"/>',
 ticket:'<path d="M6 15h36v7a3 3 0 0 0 0 6v7H6v-7a3 3 0 0 0 0-6z"/><path d="M30 15v20" stroke-dasharray="3 4"/>'};
const NAMES={en:{wallet:'Mobile wallet',phone:'Phone balance',bolt:'Instant transfer',card:'Bank card',bank:'Bank transfer',ticket:'Voucher'},
 ar:{wallet:'محفظة إلكترونية',phone:'رصيد الهاتف',bolt:'تحويل فوري',card:'بطاقة بنكية',bank:'تحويل بنكي',ticket:'قسيمة'}};
const SUB={en:{wallet:'Mobile cash apps',phone:'Pay from your line',bolt:'Instant bank apps',card:'Debit / credit',bank:'Local banks',ticket:'Pay at a store'},
 ar:{wallet:'تطبيقات الكاش',phone:'ادفع من خطك',bolt:'تطبيقات بنكية فورية',card:'خصم / ائتمان',bank:'بنوك محلية',ticket:'ادفع من متجر'}};
/* original fictional provider marks: [id,name,color1,color2,shape] */
const PROV={
 wallet:[['vf','Vodafone Cash','VC'],['og','Orange Cash','OC'],['et','Etisalat Cash','EC'],['we','WE Pay','WP']],
 bolt:[['insta','InstaPay','IP'],['fawry','Fawry Pay','FP'],['meeza','Meeza','MZ']],
 phone:[['vfl','Vodafone','VF'],['ogl','Orange','OR'],['etl','Etisalat','ET'],['wel','WE','WE']],
 card:[['visa','Visa','VI'],['mc','Mastercard','MC'],['meezac','Meeza Card','MZ']],
 bank:[['nbe','National Bank of Egypt','NBE'],['cib','CIB','CIB'],['misr','Banque Misr','BM'],['qnb','QNB','QNB']],
 ticket:[['fawryv','Fawry','FW'],['aman','Aman','AM']]};
const logo=(p,sz=44)=>`<span class="dp-logo" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*(p[2].length>2?.27:.34))}px">${p[2]}</span>`;
const M1=[['wallet',1],['bolt',1],['phone',0],['card',0]],M2=[['bank',0],['ticket',0]];
const tile=m=>{const id=m[0],pv=PROV[id];
 return `<button class="dp-tile" data-m="${id}">${m[1]?`<span class="fast">${t('fast')}</span>`:''}
  <div class="ic">${SV(I[id],30)}</div><div class="lb">${NAMES[L()][id]}</div><div class="sb">${SUB[L()][id]}</div>
  <div class="mini">${pv.slice(0,3).map(p=>logo(p,24)).join('')}${pv.length>3?`<em>+${pv.length-3}</em>`:''}</div></button>`};
const el=document.createElement('div');el.className='dp';el.hidden=true;document.body.appendChild(el);
let curId='',curM='',curP='';
const bal=()=>{try{return JSON.parse(localStorage.getItem('pg_bal'))||0}catch(e){return 0}};
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
function build(id){
  el.dir=L()==='ar'?'rtl':'ltr';
  el.innerHTML=`<div class="dp-top"><button class="dp-back" data-x="back" aria-label="back">${L()==='ar'?'&rarr;':'&larr;'}</button><h2>${t('title')}</h2><span></span></div>
  <div class="dp-body">
   <div class="dp-acc"><div class="dp-id"><small>${t('acc')}</small><b>${id}</b></div>
     <button class="dp-copy" data-x="copy" aria-label="copy"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg></button>
     <div class="dp-bal"><small>${t('bal')}</small><b>${fmt(bal())} <i>EGP</i></b></div></div>
   <div class="dp-note"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>${t('note')}</span></div>
   <div class="dp-sec"><h4>${t('rec')}</h4><div class="dp-grid">${M1.map(tile).join('')}</div></div>
   <div class="dp-sec"><h4>${t('more')}</h4><div class="dp-grid">${M2.map(tile).join('')}</div></div>
   <div class="dp-trust"><span>${SV('<path d="M24 5 8 11v11c0 10 7 17 16 21 9-4 16-11 16-21V11z"/><path d="m17 24 5 5 9-10"/>',18)}${t('secure')}</span><span>${SV('<path d="M27 5 11 27h12l-2 16 16-22H25z"/>',18)}${t('instant')}</span><span>${SV('<circle cx="24" cy="24" r="17"/><path d="M24 14v10l7 4"/>',18)}${t('support')}</span></div>
   <button class="dp-out" data-x="out">${t('out')}</button>
  </div>
  <div class="dp-sheet" hidden><div class="dp-box"><div class="dp-grab"></div><button class="x" data-x="sheetx">&times;</button>
   <div class="dp-sh"></div>
   <div class="dp-ptitle">${t('pick')}</div><div class="dp-prov"></div>
   <label class="dp-l"><span>${t('amount')}</span><div class="dp-inp"><input type="number" inputmode="decimal" min="15" max="20000" value="100"><i>EGP</i></div></label>
   <div class="dp-range">${t('range')}</div>
   <div class="dp-q"><button data-v="50">50</button><button data-v="100">100</button><button data-v="200">200</button><button data-v="500">500</button></div>
   <div class="dp-err"></div><button class="dp-ok" data-x="ok">${t('ok')}</button></div></div>`;
}
function openSheet(m){
  curM=m;curP=PROV[m][0][0];
  const s=$('.dp-sheet',el);
  $('.dp-sh',el).innerHTML=`<span class="sic">${SV(I[m],26)}</span><div><b>${NAMES[L()][m]}</b><small>${SUB[L()][m]}</small></div>`;
  $('.dp-prov',el).dataset.n=PROV[m].length;$('.dp-prov',el).innerHTML=PROV[m].map(p=>`<button class="dp-p${p[0]===curP?' on':''}" data-p="${p[0]}">${logo(p,46)}<span>${p[1]}</span></button>`).join('');
  $('.dp-err',el).textContent='';s.hidden=false;
}
function open(id){curId=id;build(id);el.hidden=false;el.scrollTop=0}
function toast(m){const d=document.createElement('div');d.className='dp-toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
el.addEventListener('click',e=>{
  const q=e.target.closest('.dp-q button');if(q){$('.dp-inp input',el).value=q.dataset.v;$$('.dp-q button',el).forEach(b=>b.classList.toggle('on',b===q));return}
  const pr=e.target.closest('.dp-p');if(pr){curP=pr.dataset.p;$$('.dp-p',el).forEach(b=>b.classList.toggle('on',b===pr));return}
  const tl=e.target.closest('.dp-tile');if(tl){openSheet(tl.dataset.m);return}
  if(e.target.classList.contains('dp-sheet')){e.target.hidden=true;return}
  const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
  if(x==='back')el.hidden=true;
  else if(x==='sheetx')$('.dp-sheet',el).hidden=true;
  else if(x==='copy'){try{navigator.clipboard.writeText(String(curId))}catch(_){}toast(t('copied'))}
  else if(x==='out'){try{localStorage.setItem('pg_session','null')}catch(_){}if(window.__refreshBal)window.__refreshBal();el.hidden=true;if(window.__auth)window.__auth.open('pLogin')}
  else if(x==='ok'){const v=Math.round(parseFloat($('.dp-inp input',el).value)*100)/100;
    if(!curP){$('.dp-err',el).textContent=t('noprov');return}
    if(!(v>=15&&v<=20000)){$('.dp-err',el).textContent=t('bad');return}
    if(window.__addBal)window.__addBal(v);el.hidden=true;toast('+'+fmt(v)+' EGP')}
});
window.__deposit={open};
})();
