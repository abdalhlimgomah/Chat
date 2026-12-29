/* "أكمل الملف الشخصي" page (security-profile.html).
   Saves the player's profile in Supabase table pg_player_profiles (one row per player, RLS: own row only).
   Group: Security pages (js/security/). Loaded last on this page (after 08-cloud.js which exposes window.secDb). */
'use strict';
secRequireLogin();

const PF_KEY='pg_profile_data';
const PF_KEYS=['family_name','first_name','other_family_name','birth_calendar','birth_date','region','city','address',
 'doc_type','doc_serial','doc_number','issue_date','issue_authority','tax_id'];
const PF_DOCS=['رخصة القيادة','بطاقة الهوية الشخصية','جواز سفر المواطنين','جواز سفر المواطنين الأجانب','بطاقة التسجيل الوطنية للمواطنين الأجانب'];
const PF_CALS=[['gregorian','ميلادي'],['hijri','هجري']];
/* Egyptian governorates + their cities (the city list unlocks after picking the region) */
const PF_REGIONS={
 'القاهرة':['مدينة نصر','المعادي','حلوان','الشروق','التجمع الخامس','شبرا','الزمالك','مصر الجديدة','المقطم','عابدين'],
 'الجيزة':['الجيزة','6 أكتوبر','الشيخ زايد','الحوامدية','البدرشين','العياط','أطفيح','الصف','كرداسة','أبو النمرس'],
 'الإسكندرية':['الإسكندرية','برج العرب','العامرية','المنتزه','سيدي جابر','العجمي'],
 'الدقهلية':['المنصورة','ميت غمر','دكرنس','أجا','منية النصر','السنبلاوين','شربين','بلقاس'],
 'البحر الأحمر':['الغردقة','سفاجا','مرسى علم','رأس غارب','القصير','الشلاتين'],
 'البحيرة':['دمنهور','كفر الدوار','رشيد','إدكو','أبو حمص','الدلنجات','إيتاي البارود','حوش عيسى'],
 'الفيوم':['الفيوم','سنورس','إطسا','طامية','أبشواي','يوسف الصديق'],
 'الغربية':['طنطا','المحلة الكبرى','كفر الزيات','زفتى','السنطة','قطور','بسيون','سمنود'],
 'الإسماعيلية':['الإسماعيلية','فايد','القنطرة شرق','القنطرة غرب','التل الكبير','أبو صوير'],
 'المنوفية':['شبين الكوم','منوف','أشمون','قويسنا','بركة السبع','تلا','الشهداء','سرس الليان'],
 'المنيا':['المنيا','ملوي','بني مزار','سمالوط','مطاي','أبوقرقاص','مغاغة','دير مواس'],
 'القليوبية':['بنها','شبرا الخيمة','القناطر الخيرية','قليوب','الخانكة','كفر شكر','طوخ','شبين القناطر'],
 'الوادي الجديد':['الخارجة','الداخلة','الفرافرة','باريس','بلاط'],
 'السويس':['السويس','الأربعين','فيصل','عتاقة','الجناين'],
 'أسوان':['أسوان','كوم أمبو','إدفو','دراو','نصر النوبة','أبو سمبل'],
 'أسيوط':['أسيوط','ديروط','منفلوط','القوصية','أبنوب','أبو تيج','ساحل سليم','البداري'],
 'بني سويف':['بني سويف','الواسطى','ناصر','إهناسيا','ببا','الفشن','سمسطا'],
 'بورسعيد':['بورسعيد','بورفؤاد','الضواحي','المناصرة'],
 'دمياط':['دمياط','دمياط الجديدة','رأس البر','فارسكور','كفر سعد','الزرقا','عزبة البرج'],
 'الشرقية':['الزقازيق','العاشر من رمضان','بلبيس','منيا القمح','أبو حماد','فاقوس','ديرب نجم','الحسينية'],
 'جنوب سيناء':['شرم الشيخ','الطور','دهب','نويبع','رأس سدر','سانت كاترين'],
 'كفر الشيخ':['كفر الشيخ','دسوق','فوه','مطوبس','سيدي سالم','قلين','بيلا','الحامول'],
 'مطروح':['مرسى مطروح','الحمام','العلمين','الضبعة','سيدي براني','السلوم','النجيلة'],
 'الأقصر':['الأقصر','إسنا','أرمنت','الطود','القرنة','البياضية'],
 'قنا':['قنا','نجع حمادي','قوص','دشنا','قفط','نقادة','أبو تشت','فرشوط'],
 'شمال سيناء':['العريش','بئر العبد','الشيخ زويد','رفح','الحسنة','نخل'],
 'سوهاج':['سوهاج','أخميم','جرجا','طهطا','المراغة','المنشاة','ساقلته','دار السلام']
};
const PF_MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const PF_TITLES={birth_calendar:'تاريخ الميلاد',region:'حدد المنطقة',city:'حدد المدينة',doc_type:'حدد نوع الوثيقة',issue_date:'حدد تاريخ الإصدار'};

/* ---------- state ---------- */
const pf={family_name:'',first_name:'',other_family_name:'',birth_calendar:'',birth_date:'',region:'',city:'',address:'',
 doc_type:'',doc_serial:'',doc_number:'',issue_date:'',issue_authority:'',tax_id:''};
let saving=false,sheetKind=null,dateSel={d:1,m:1,y:new Date().getFullYear()};

/* ---------- date helpers ---------- */
function isoToDMY(iso){const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||''));return m?`${m[3]}/${m[2]}/${m[1]}`:''}
function parseDMY(s){
 const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s||'').trim());if(!m)return '';
 const d=+m[1],mo=+m[2],y=+m[3];if(y<1300||y>2100)return '';
 const dt=new Date(Date.UTC(y,mo-1,d));
 if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return '';
 return `${String(y).padStart(4,'0')}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
const toLatin=v=>String(v||'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
function formatDMYInput(v){const d=toLatin(v).replace(/\D/g,'').slice(0,8);let o=d.slice(0,2);if(d.length>2)o+='/'+d.slice(2,4);if(d.length>4)o+='/'+d.slice(4,8);return o}
function daysInMonth(y,m){return new Date(y,m,0).getDate()}

/* ---------- painting ---------- */
const PF_ROWS={
 birth_calendar:{btn:$s('#rowBirthCal'),val:$s('#valBirthCal')},
 region:{btn:$s('#rowRegion'),val:$s('#valRegion')},
 city:{btn:$s('#rowCity'),val:$s('#valCity')},
 doc_type:{btn:$s('#rowDocType'),val:$s('#valDocType')},
 issue_date:{btn:$s('#rowIssueDate'),val:$s('#valIssueDate')}
};
const PF_INPUTS={pfFamily:'family_name',pfFirst:'first_name',pfOther:'other_family_name',pfBirthDate:'birth_date',
 pfAddress:'address',pfDocSerial:'doc_serial',pfDocNumber:'doc_number',pfIssueAuthority:'issue_authority',pfTaxId:'tax_id'};
['chevBirthCal','chevRegion','chevCity','chevDocType','chevIssueDate'].forEach(id=>{$s('#'+id).innerHTML=SV('chevD',20,2.2)});

function paintInputs(){Object.keys(PF_INPUTS).forEach(id=>{$s('#'+id).value=pf[PF_INPUTS[id]]})}
function paintSelects(){
 const cal=(PF_CALS.find(x=>x[0]===pf.birth_calendar)||[])[1]||'';
 PF_ROWS.birth_calendar.val.textContent=cal||'تاريخ الميلاد';PF_ROWS.birth_calendar.btn.classList.toggle('has',!!cal);
 PF_ROWS.region.val.textContent=pf.region||'المنطقة';PF_ROWS.region.btn.classList.toggle('has',!!pf.region);
 PF_ROWS.city.btn.disabled=!pf.region;
 PF_ROWS.city.val.textContent=pf.city||'المدينة';PF_ROWS.city.btn.classList.toggle('has',!!pf.city);
 PF_ROWS.doc_type.val.textContent=pf.doc_type||'نوع الوثيقة';PF_ROWS.doc_type.btn.classList.toggle('has',!!pf.doc_type);
 const issued=isoToDMY(pf.issue_date);
 PF_ROWS.issue_date.val.textContent=issued||'تاريخ الإصدار';PF_ROWS.issue_date.btn.classList.toggle('has',!!issued);
}
function isReady(){
 return !!(pf.family_name.trim()&&pf.first_name.trim()&&pf.birth_calendar&&parseDMY(pf.birth_date)&&
  pf.region&&pf.city&&pf.doc_type); /* everything below the document type is optional */
}
function missingField(){
 const need=[['اسم العائلة',pf.family_name.trim()],['الاسم',pf.first_name.trim()],['نوع التقويم',pf.birth_calendar],
  ['تاريخ الميلاد (يوم/شهر/سنة)',parseDMY(pf.birth_date)],['المنطقة',pf.region],['المدينة',pf.city],
  ['نوع الوثيقة',pf.doc_type]];
 return (need.find(x=>!x[1])||[])[0];
}
function syncReady(){$s('#pfSave').classList.toggle('ready',isReady())}

/* ---------- inputs ---------- */
Object.keys(PF_INPUTS).forEach(id=>{
 if(id==='pfBirthDate')return;
 const el=$s('#'+id),k=PF_INPUTS[id];
 el.addEventListener('input',()=>{pf[k]=el.value;syncReady()});
});
$s('#pfBirthDate').addEventListener('input',e=>{
 e.target.value=formatDMYInput(e.target.value);pf.birth_date=e.target.value;syncReady();
});

/* ---------- bottom sheet ---------- */
const overlay=$s('#pfOverlay'),sheetTitle=$s('#pfSheetTitle'),sheetBody=$s('#pfSheetBody');

function sheetOptions(kind){
 if(kind==='birth_calendar')return PF_CALS.map(([v,l])=>[v,l]);
 if(kind==='region')return Object.keys(PF_REGIONS).map(r=>[r,r]);
 if(kind==='city')return (PF_REGIONS[pf.region]||[]).map(c=>[c,c]);
 if(kind==='doc_type')return PF_DOCS.map(d=>[d,d]);
 return [];
}
function openSheet(kind){
 sheetKind=kind;
 sheetTitle.textContent=PF_TITLES[kind]||'';
 sheetBody.innerHTML='';
 if(kind==='issue_date')renderDateSheet();
 else{
  const cur=kind==='birth_calendar'?pf.birth_calendar:kind==='doc_type'?pf.doc_type:kind==='region'?pf.region:pf.city;
  sheetBody.innerHTML=sheetOptions(kind).map(([val,label])=>
   `<button type="button" class="pf-opt${val===cur?' sel':''}" data-val="${String(val).replace(/"/g,'&quot;')}">${label}</button>`).join('')
   +'<div class="pf-sheet-end"></div>';
 }
 overlay.hidden=false;sheetBody.scrollTop=0;
}
function closeSheet(){overlay.hidden=true;sheetKind=null}
function pickOption(val){
 if(sheetKind==='birth_calendar')pf.birth_calendar=val;
 else if(sheetKind==='region'){if(pf.region!==val){pf.region=val;pf.city=''}}
 else if(sheetKind==='city')pf.city=val;
 else if(sheetKind==='doc_type')pf.doc_type=val;
 closeSheet();paintSelects();syncReady();
}
function renderDateSheet(){
 const now=new Date();
 const m0=/^(\d{4})-(\d{2})-(\d{2})$/.exec(pf.issue_date||'');
 const y=m0?+m0[1]:now.getFullYear(),mo=m0?+m0[2]:now.getMonth()+1;
 const days=daysInMonth(y,mo);
 const d=m0?Math.min(+m0[3],days):now.getDate();
 dateSel={d,m:mo,y};
 const opt=(v,l,sel)=>`<option value="${v}"${v===sel?' selected':''}>${l}</option>`;
 const years=[];for(let yy=now.getFullYear();yy>=now.getFullYear()-70;yy--)years.push(yy);
 if(!years.includes(y))years.unshift(y);
 sheetBody.innerHTML=`<div class="pf-datepick">
   <label class="pf-dcol"><span>اليوم</span><select id="pfDay">${Array.from({length:days},(_,i)=>opt(i+1,i+1,d)).join('')}</select></label>
   <label class="pf-dcol"><span>الشهر</span><select id="pfMonth">${PF_MONTHS.map((nm,i)=>opt(i+1,nm,mo)).join('')}</select></label>
   <label class="pf-dcol"><span>السنة</span><select id="pfYear">${years.map(v=>opt(v,v,y)).join('')}</select></label>
  </div>
  <div class="pf-date-actions"><button type="button" class="pf-sheet-ok" id="pfDateOk">تأكيد</button></div>`;
}
function syncDays(){
 const days=daysInMonth(dateSel.y,dateSel.m),sel=$s('#pfDay');if(!sel)return;
 if(dateSel.d>days)dateSel.d=days;
 sel.innerHTML=Array.from({length:days},(_,i)=>`<option value="${i+1}"${i+1===dateSel.d?' selected':''}>${i+1}</option>`).join('');
}
function confirmDate(){
 const dd=Math.min(dateSel.d,daysInMonth(dateSel.y,dateSel.m));
 pf.issue_date=`${String(dateSel.y).padStart(4,'0')}-${String(dateSel.m).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
 closeSheet();paintSelects();syncReady();
}
sheetBody.addEventListener('change',e=>{
 if(e.target.id==='pfDay')dateSel.d=+e.target.value;
 else if(e.target.id==='pfMonth'){dateSel.m=+e.target.value;syncDays()}
 else if(e.target.id==='pfYear'){dateSel.y=+e.target.value;syncDays()}
});

/* ---------- global clicks ---------- */
document.addEventListener('click',e=>{
 if(e.target.closest('[data-x=back]')){location.href='security.html';return}
 if(e.target===overlay){closeSheet();return}
 const sel=e.target.closest('.pf-select[data-sheet]');
 if(sel){if(!sel.disabled)openSheet(sel.dataset.sheet);return}
 const opt=e.target.closest('.pf-opt');
 if(opt&&sheetKind){pickOption(opt.dataset.val);return}
 if(e.target.id==='pfDateOk'){confirmDate();return}
 if(e.target.id==='pfSave'){saveProfile();return}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)closeSheet()});

/* ---------- cloud (Supabase table pg_player_profiles) ---------- */
async function currentUser(){
 const db=window.secDb;if(!db)return null;
 try{const {data,error}=await db.auth.getUser();if(error)return null;return data.user}catch(e){return null}
}
function applyRow(row){
 PF_KEYS.forEach(k=>{pf[k]=typeof row[k]==='string'?row[k]:''});
 pf.birth_date=isoToDMY(row.birth_date);
 pf.issue_date=row.issue_date?String(row.issue_date).slice(0,10):'';
 paintInputs();paintSelects();syncReady();
}
function cacheGet(key){try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&typeof c==='object')return c}catch(e){}return null}
function cacheSet(key){try{localStorage.setItem(key,JSON.stringify(pf))}catch(e){}}

async function loadProfile(){
 paintInputs();paintSelects();syncReady();
 const u=await currentUser(),db=window.secDb;
 const key=PF_KEY+(u?':'+u.id:'');
 if(u){
  const cached=cacheGet(key);
  if(cached){PF_KEYS.forEach(k=>{if(typeof cached[k]==='string')pf[k]=cached[k]});paintInputs();paintSelects();}
 }
 if(!u||!db)return;
 try{
  const {data,error}=await db.from('pg_player_profiles').select('*').eq('user_id',u.id).maybeSingle();
  if(error){console.warn('[profile] load failed',error);return}
  if(data){applyRow(data);secPatch({profileDone:true});cacheSet(key)}
  else secPatch({profileDone:false});
 }catch(e){console.warn('[profile] load failed',e)}
}

async function saveProfile(){
 if(saving)return;
 if(!isReady()){toastS('أكمل خانة: '+missingField());return}
 saving=true;const btn=$s('#pfSave');btn.disabled=true;
 let ok=false;
 try{
  const u=await currentUser();
  if(!u){toastS('انتهت الجلسة، سجّل الدخول من جديد');setTimeout(()=>location.href='login.html',1100);return}
  const row={
   user_id:u.id,
   family_name:pf.family_name.trim(),first_name:pf.first_name.trim(),other_family_name:pf.other_family_name.trim()||null,
   birth_calendar:pf.birth_calendar,birth_date:parseDMY(pf.birth_date),
   region:pf.region,city:pf.city,address:pf.address.trim()||null,
   doc_type:pf.doc_type,doc_serial:pf.doc_serial.trim()||null,doc_number:pf.doc_number.trim()||null,
   issue_date:pf.issue_date||null,issue_authority:pf.issue_authority.trim()||null,tax_id:pf.tax_id.trim()||null
  };
  if(window.secDb){
   const {error}=await window.secDb.from('pg_player_profiles').upsert(row,{onConflict:'user_id'});
   if(error)throw error;
  }
  cacheSet(PF_KEY+':'+u.id);
  secPatch({profileDone:true});
  ok=true;
 }catch(err){
  console.warn('[profile] save failed',err);
  const code=String((err&&err.code)||'');
  toastS(code==='PGRST205'||code==='42P01'?'لم يتم الحفظ: جدول الملف الشخصي غير موجود (شغّل 020_player_profiles.sql)':'لم يتم الحفظ'+(code?' (رمز '+code+')':'، تأكد من الإنترنت وحاول مرة أخرى'));
 }
 if(ok){
  toastS('تم حفظ الملف الشخصي');
  setTimeout(()=>location.href='security.html',900);
 }else{saving=false;btn.disabled=false}
}

loadProfile();
