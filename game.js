(()=>{
'use strict';
/* ================= helpers ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
             set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const r2=v=>Math.round(v*100)/100;
const num=v=>String(r2(v));

/* ================= i18n ================= */
const T={
 en:{ap_t:'AUTOPLAY',ap_base:'Base bet',ap_max:'Max. stake amount',ap_cash:'Auto cashout (\u2265 1.01)',ap_win:'IF YOU WIN',ap_lose:'IF YOU LOSE',ap_back:'Back to base stake',ap_dbl:'Double your stake',ap_place:'PLACE AUTOBET',ap_phamt:'Enter amount',ap_phodds:'Enter odds',fl_base:'Base bet: 10 - 34464.03 EGP',fl_auto:'Auto cashout must be at least 1.01',nbets:'Number of bets',tbets:'Total bets',twin:'Total winnings',user:'USERNAME',odds:'ODDS',bet:'BET',win:'WIN',
  history:'History',history_u:'HISTORY',terms:'T&C',date:'DATE',time:'TIME',round:'ROUND ID',crash:'CRASH',addbet:'ADD BET',
  place:'PLACE A BET',accb:'BET ACCEPTED',acc:'Bet accepted!',won:'You have won: ',wonsfx:' EGP',lose:'Better luck next time!',nextround:'(on the next round)',thisround:'(for this round)',cancel:'CANCEL',cancelsub:'(waiting for the next round)',cash:'COLLECT',
  ap_on:'ENABLE AUTOPLAY',ap_off:'DISABLE AUTOPLAY',autocash:'Auto cash out at',nohist:"You haven't placed any bets yet",
  next:'NEXT ROUND',flew:'FLEW AWAY!',terms_t:'How to play',nofunds:'Insufficient balance',needlogin:'You must log in to place a bet',login_btn:'Log in',cur:'EGP',
  terms_b:'<ol><li>Place a bet. The initial stake is determined before the start of a game.</li><li>The maximum stake is 34464.03 EGP and the minimum stake is 10 EGP.</li><li>As soon as each round begins, the odds start to increase until a crash occurs.</li><li>If you manage to press "Take winnings" before the crash, then your stake will be multiplied by the stated odds.</li><li>The crash occurs at random, but the longer you stay in the game, the higher the odds and the more you win.</li><li>If you have not taken your winnings by the time the crash happens, the game will end and your stake will be lost.</li><li>All you need to succeed is a stable internet connection (wired, Wi-Fi or LTE).</li><li><b>Two or three simultaneous bets.</b> Use additional panels to place two or three bets simultaneously. Each panel operates independently, allowing you to apply different strategies within the same round</li></ol><h4>Autobet</h4><ol><li>In "Autobet" mode, you need to fill in the required fields, "Base bet", "Maximum stake amount", and "Auto cashout".<p>The "Base bet" is the amount you want to bet.</p><p>The "Maximum stake amount" is the maximum amount that can be wagered while using the "Double stake" feature.</p><p>Auto cashout is designed to automatically cash out your winnings. This feature is triggered if a Crash occurs after the odds you choose have been reached. Example: if auto cashout is set at 1.10, you need to reach odds of 1.11. If the Crash occurs at the odds you have set, your bet will be settled as a loss.</p></li><li>If an automatic cashout is triggered before the crash, your stake will be multiplied by the odds specified in your "Auto cashout" settings.</li><li>If an automatic cashout is not triggered before the crash, the game will end and your stake will be lost.</li></ol><p class="claim">This is an offline demo game. All balances are fake play-money; no real money is involved.</p>'}
 ,ar:{"nbets": "عدد الرهانات", "tbets": "إجمالي الرهانات", "twin": "إجمالي الأرباح", "user": "اسم المستخدم", "odds": "المضاعف", "bet": "الرهان", "win": "الربح", "history": "السجل", "history_u": "السجل", "terms": "الأحكام و الشروط", "date": "التاريخ", "time": "الوقت", "round": "رقم الجولة", "crash": "الانفجار", "addbet": "إضافة رهان", "place": "وضع الرهان", "accb": "تم وضع الرهان", "acc": "تم قبول الرهان!", "won": "لقد فزت: EGP ", "wonsfx": "", "lose": "حظًا أوفر في المرة القادمة!", "nextround": "(على الجولة التالية)", "thisround": "(لهذه الجولة)", "cancel": "إلغاء", "cancelsub": "(بانتظار الجولة القادمة)", "cash": "اسحب", "ap_on": "تمكين التشغيل التلقائي", "ap_off": "تعطيل التشغيل التلقائي", "autocash": "السحب التلقائي عند", "nohist": "لم تضع أي رهانات بعد", "next": "الجولة القادمة", "flew": "طارت بعيدًا!", "terms_t": "كيفية اللعب", "nofunds": "الرصيد غير كافٍ", "needlogin": "يجب تسجيل الدخول لوضع الرهان", "login_btn": "تسجيل الدخول", "cur": "EGP", "ap_t": "التشغيل التلقائي", "ap_base": "الرهان الأساسي", "ap_max": "الحد الأقصى للرهان", "ap_cash": "السحب التلقائي (≥ 1.01)", "ap_win": "إذا ربحت", "ap_lose": "إذا خسرت", "ap_back": "العودة للرهان الأساسي", "ap_dbl": "ضاعف رهانك", "ap_place": "وضع رهان تلقائي", "ap_phamt": "أدخل المبلغ", "ap_phodds": "أدخل المضاعف", "fl_base": "الرهان الأساسي: 10 - 34464.03 EGP", "fl_auto": "يجب ألا يقل السحب التلقائي عن 1.01", "terms_b": "<ol><li>ضع رهانًا. يتم تحديد مبلغ الرهان الأولي قبل بدء اللعبة.</li><li>الحد الأقصى للرهان هو 34464.03 EGP والحد الأدنى هو 10 EGP.</li><li>بمجرد بدء كل جولة، يبدأ المضاعف في الارتفاع حتى يحدث الانفجار.</li><li>إذا تمكنت من الضغط على \"اسحب\" قبل الانفجار، يتم ضرب رهانك في المضاعف المعروض.</li><li>يحدث الانفجار بشكل عشوائي، ولكن كلما بقيت أطول في اللعبة، ارتفع المضاعف وزادت أرباحك.</li><li>إذا لم تسحب أرباحك قبل حدوث الانفجار، تنتهي اللعبة ويخسر رهانك.</li><li>كل ما تحتاجه للنجاح هو اتصال إنترنت مستقر (سلكي أو Wi-Fi أو LTE).</li><li><b>رهانان أو ثلاثة رهانات في وقت واحد.</b> استخدم لوحات الرهان الإضافية لوضع رهانين أو ثلاثة في نفس الوقت. تعمل كل لوحة بشكل مستقل، مما يتيح لك تطبيق استراتيجيات مختلفة في نفس الجولة.</li></ol><h4>الرهان التلقائي</h4><ol><li>في وضع \"الرهان التلقائي\"، عليك تعبئة الحقول المطلوبة: \"الرهان الأساسي\" و\"الحد الأقصى للرهان\" و\"السحب التلقائي\".<p>\"الرهان الأساسي\" هو المبلغ الذي تريد المراهنة به.</p><p>\"الحد الأقصى للرهان\" هو أقصى مبلغ يمكن المراهنة به عند استخدام ميزة \"ضاعف رهانك\".</p><p>السحب التلقائي مصمم لسحب أرباحك تلقائيًا. يتم تفعيله إذا حدث الانفجار بعد وصول المضاعف الذي اخترته. مثال: إذا كان السحب التلقائي عند 1.10، فعليك الوصول إلى مضاعف 1.11. إذا حدث الانفجار عند المضاعف الذي حددته، فسيتم احتساب رهانك كخسارة.</p></li><li>إذا تم تفعيل السحب التلقائي قبل الانفجار، يتم ضرب رهانك في المضاعف المحدد في إعدادات \"السحب التلقائي\".</li><li>إذا لم يتم تفعيل السحب التلقائي قبل الانفجار، تنتهي اللعبة ويخسر رهانك.</li></ol><p class=\"claim\">هذه لعبة تجريبية بدون اتصال. جميع الأرصدة وهمية ولا توجد أموال حقيقية.</p>"}
};
let lang=store.get('pg_lang_v2','en');if(!T[lang])lang='en';
const t=k=>T[lang][k]||k;
const money=v=>num(v)+' EGP';
function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir='ltr';document.documentElement.classList.toggle('ar',lang==='ar');
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$$('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
  $$('.langbtn').forEach(e=>e.textContent=lang==='ar'?'AR':'EN');
  $('#termsBody').innerHTML=t('terms_b');
  panels.forEach(p=>p.refresh());renderHistory();renderBets(true);
}

/* ================= state ================= */
let balance=store.get('pg_bal',1000); if(!(balance>=0))balance=1000;
const S={phase:'wait',t:0,waitT:0,WAIT:7,crashAt:2,mult:1,last:performance.now(),mt:0,crashT:0,round:ri(100000,900000),bots:[],pending:[]};
let history=store.get('pg_hist',[]);
const loggedIn=()=>{try{const s=JSON.parse(localStorage.getItem('pg_session'));return s!=null&&s!==''}catch(e){return false}};
function setBal(v){balance=Math.max(0,r2(v));store.set('pg_bal',balance);$$('.balval').forEach(e=>e.textContent=num(loggedIn()?balance:0))}
function needLogin(){$('#mLogin').hidden=false}

const genCrash=()=>{const r=Math.random();return Math.min(31,Math.max(1,Math.floor((0.96/(1-r))*100)/100))};
const multAt=s=>1+0.03*s+0.03*s*s;
const timeAt=m=>{const a=0.03,b=0.03,c=1-m;return(-b+Math.sqrt(b*b-4*a*c))/(2*a)};

/* ================= bet panels ================= */
const panels=[];
function makePanel(id){
  const el=document.createElement('div');el.className='bp';
  el.innerHTML=`<button class="rm" title="x">×</button>
  <div class="in"><input type="number" inputmode="decimal" min="10" step="1" value="20"><button class="clr" tabindex="-1">×</button></div>
  <button class="ap"></button>
  <div class="qs">${[10,50,100,400,1000,5000].map(v=>`<button data-v="${v}">${v}</button>`).join('')}</div>
  <button class="go"></button>`;
  const P={id,el,state:'idle',bet:0,auto:false,
    inp:el.querySelector('.in input'),go:el.querySelector('.go'),ap:el.querySelector('.ap'),cfg:{base:20,max:0,cash:0,win:'base',lose:'base'},
    amount(){return Math.min(34464.03,Math.max(0,r2(parseFloat(this.inp.value)||0)))},
    refresh(){
      const g=this.go;g.className='go';g.disabled=false;
      const main=(a,b)=>{g.innerHTML=a+(b?`<small>${b}</small>`:'')};
      if(this.loading){g.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';g.classList.add(this.loading==='cash'?'ldcash':'ld');g.disabled=true}
      else if(this.state==='placed'&&S.phase==='fly'){main(t('cash'));g.classList.add('cash')}
      else if(this.state==='placed'||this.state==='queued'){main(t('accb'));g.classList.add('acc');g.disabled=true}
      else main(t('place'),S.phase==='wait'?'':t('nextround'));
      this.ap.textContent=this.auto?t('ap_off'):t('ap_on');this.ap.classList.toggle('on',this.auto);
      el.classList.toggle('apon',this.auto);
      const lock=this.state==='placed'||this.state==='queued';el.classList.toggle('lock',lock);
      this.inp.disabled=lock;el.querySelectorAll('.qs button,.clr').forEach(b=>b.disabled=lock);
      el.querySelector('.rm').hidden=panels.length<2||lock;
    },
    load(kind,ms){this.loading=kind;this.refresh();clearTimeout(this._lt);this._lt=setTimeout(()=>{this.loading=null;this.refresh()},ms)},
    place(){ // take money now (wait phase)
      if(!loggedIn()){this.state='idle';this.auto=false;needLogin();return false}
      const b=this.amount();
      if(b<10||b>balance){this.state='idle';this.auto=false;flash(t('nofunds'));return false}
      this.bet=b;this.state='placed';setBal(balance-b);S.me=S.me||[];S.me.push({p:this,bet:b,status:'play'});return true},
    click(){
      if(this.loading)return;
      if(this.state==='placed'&&S.phase==='fly'){cashOut(this);return}
      if(this.state!=='idle'&&this.state!=='cashed'&&this.state!=='lost')return;
      if(!loggedIn()){needLogin();return}
      const b=this.amount();if(b<10||b>balance){flash(t('nofunds'));return}
      if(S.phase==='wait'){if(this.place())addMsg('acc');renderBets(true)}else this.state='queued';
      this.load('bet',650);
    }
  };
  P.go.onclick=()=>P.click();
  P.ap.onclick=()=>{if(P.auto){P.auto=false;P.refresh()}else openAuto(P)};
  el.querySelectorAll('.qs button').forEach(b=>b.onclick=()=>{P.inp.value=b.dataset.v});
  el.querySelector('.clr').onclick=()=>{P.inp.value='';P.inp.focus()};
  P.inp.onblur=()=>{const v=P.amount();P.inp.value=v>=10?v:20};
  el.querySelector('.rm').onclick=()=>{if(P.state==='idle'||P.state==='cashed'||P.state==='lost'){panels.splice(panels.indexOf(P),1);el.remove();panels.forEach(p=>p.refresh());$('#addbet').hidden=panels.length>=3}};
  return P;
}
function addPanel(){if(panels.length>=3)return;const p=makePanel(panels.length);panels.push(p);$('#panels').appendChild(p.el);p.refresh();panels.forEach(q=>q.refresh());$('#addbet').hidden=panels.length>=3}
$('#addbet').onclick=addPanel;

function notify(txt){const box=$('#toasts');if(!box)return;const d=document.createElement('div');d.className='msg';d.textContent=txt;box.appendChild(d);
  while(box.children.length>2)box.firstChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),300)},2400)}
function flash(msg){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);background:#e5405a;color:#fff;padding:8px 16px;border-radius:8px;font-weight:700;z-index:99;transition:opacity .3s';document.body.appendChild(e)}
  e.textContent=msg;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,1800)}

/* ================= round flow ================= */
function startWait(){
  S.phase='wait';S.waitT=0;S.mult=1;S.t=0;S.crashT=0;S.round++;S.me=[];S.crashAt=genCrash();if(S.lost)addMsg('lose');S.lost=false;
  panels.forEach(p=>{
    if(p.state==='cashed'||p.state==='lost')p.state='idle';
    if(p.state==='queued'||(p.auto&&p.state==='idle')){p.state='idle';p.place()}
    p.bet=p.state==='placed'?p.bet:0;
  });
  genBots();if(panels.some(p=>p.state==='placed'))addMsg('acc');panels.forEach(p=>p.refresh());renderBets(true);
}
function startFly(){S.phase='fly';S.t=0;panels.forEach(p=>p.refresh())}
function crash(){
  S.phase='crash';S.crashT=0;S.mult=S.crashAt;
  S.bots.forEach(b=>{if(b.status==='play')b.status='lose'});
  panels.forEach(p=>{
    if(p.state==='placed'){
      pushHist({bet:p.bet,odds:0,win:0,crash:S.crashAt});
      S.lost=true;const m=(S.me||[]).find(m=>m.p===p);if(m)m.status='lose';p.state='lost';p.bet=0;if(p.auto)nextStake(p,false);
    }
  });
  S.pending.forEach(h=>h.crash=S.crashAt);S.pending=[];store.set('pg_hist',history);renderHistory();
  panels.forEach(p=>p.refresh());renderBets(true);
  setTimeout(startWait,2800);
}
function nextStake(p,won){
  const c=p.cfg,rule=won?c.win:c.lose,cur=parseFloat(p.inp.value)||c.base;
  let n=rule==='double'?cur*2:c.base;
  if(c.max>0)n=Math.min(n,Math.max(c.max,c.base));
  p.inp.value=r2(Math.min(34464.03,Math.max(10,n)));
}
function cashOut(p,at){
  if(S.phase!=='fly'||p.state!=='placed')return;
  const m=at||S.mult,win=r2(p.bet*m);setBal(balance+win);
  const h=pushHist({bet:p.bet,odds:m,win,crash:null});S.pending.push(h);
  const me=(S.me||[]).find(x=>x.p===p);if(me){me.status='win';me.coef=m;me.win=win}
  p.state='cashed';p.bet=0;if(p.auto)nextStake(p,true);p.load('cash',600);addMsg('win',win);renderBets(true);
}
function pushHist(o){const d=new Date();
  const h=Object.assign({ts:d.getTime(),round:S.round},o);history.unshift(h);history=history.slice(0,60);store.set('pg_hist',history);renderHistory();return h}

/* ================= history ================= */
const EMPTY=`<div class="empty"><svg viewBox="0 0 110 90" width="110" height="90" fill="none" stroke="#565b88" stroke-width="3.4" stroke-linecap="round"><rect x="13.5" y="9.5" width="63" height="74" rx="5"/><path d="M32 33.5h26M32 46.5h26M32 59.5h26"/><circle cx="68" cy="52" r="22.5"/><path d="M84 68.5l17 14.5"/></svg><div>${'%s'}</div></div>`;
function renderHistory(){
  const p2=n=>String(n).padStart(2,'0');
  const rows=(mob)=>history.map(h=>{const d=new Date(h.ts);
    const date=`${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()}`,time=`${p2(d.getHours())}:${p2(d.getMinutes())}`;
    const cr=h.crash==null?'…':h.crash.toFixed(2)+'x';
    return `<div class="hrow ${h.win>0?'w':''}"><div>${date}</div><div>${time}</div>${mob?'':`<div>${h.round}</div>`}<div>${num(h.bet)} EGP</div><div>${h.odds?h.odds.toFixed(2)+'x':'x0'}</div><div>${num(h.win)} EGP</div><div>${cr}</div></div>`}).join('');
  const html=m=>history.length?rows(m):EMPTY.replace('%s',t('nohist'));
  $('#hbody').innerHTML=html(false);$('#hbodyM').innerHTML=html(true);
}

/* ================= fake players ================= */
function genBots(){
  const n=ri(780,1120),list=[];
  const base=[10,10,20,20,25,30,50,50,100,100,150,200,250,300,300,300,400,500];
  for(let i=0;i<n;i++){
    let bet=Math.random()<.45?base[ri(0,base.length-1)]:Math.exp(rnd(Math.log(12),Math.log(560)));
    if(Math.random()<.004)bet=rnd(700,1700);
    const r=Math.random(),tg=r<.4?rnd(1.1,2):r<.75?rnd(2,5):r<.95?rnd(5,15):rnd(15,50);
    list.push({d:String(ri(0,99)).padStart(2,'0'),bet:r2(bet),target:Math.floor(tg*100)/100,status:'play',at:S.WAIT*.98*Math.pow(Math.random(),1/2.2)});
  }
  list.sort((a,b)=>b.bet-a.bet);S.bots=list;
}
function botTick(){for(const b of S.bots)if(b.status==='play'&&S.mult>=b.target&&b.target<S.crashAt){b.status='win';b.win=r2(b.bet*b.target)}}
const MY_ID=(()=>{let id=store.get('uid',null);if(!id){id='17487'+String(ri(0,99999)).padStart(5,'0');store.set('uid',id)}return id})();
let lastR=0;
function renderBets(force){
  const now=performance.now();if(!force&&now-lastR<220)return;lastR=now;
  const vis=S.phase==='wait'?S.bots.filter(b=>b.at<=S.waitT):S.bots;
  const mine=(S.me||[]).map(m=>({d:String(S.round%100).padStart(2,'0'),me:1,bet:m.bet,status:m.status,target:m.coef,win:m.win}));
  const rows=mine.concat(vis);
  let tb=0,tw=0;for(const r of rows){tb+=r.bet;if(r.status==='win')tw+=r.win}
  $('#sN').textContent=rows.length;$('#sB').textContent=money(tb);$('#sW').textContent=money(tw);
  $('#blist').innerHTML=rows.slice(0,30).map(r=>{const w=r.status==='win';
    return `<div class="trow ${r.me?'me':''} ${w?'w':r.status==='lose'?'l':''}"><div><bdi dir="ltr">${r.me?MY_ID:'*******'+r.d}</bdi></div><div class="o">${w?'x'+r.target.toFixed(2):'x0'}</div><div>${money(r.bet)}</div><div>${w?money(r.win):money(0)}</div></div>`}).join('');
}


/* ================= loaders (startup + reconnect) ================= */
let LOCK=true,booting=true;
const WIFI='<svg viewBox="0 0 64 64" fill="none" stroke="#bfe0ff" stroke-width="4.5" stroke-linecap="round"><path d="M6 24c15-13 37-13 52 0"/><path d="M15 34c10-9 24-9 34 0"/><path d="M24 44c5-4.500 11-4.500 16 0"/><circle cx="32" cy="53" r="2.600" fill="#bfe0ff" stroke="none"/></svg>';
const connHTML=()=>'<div class="conn"><div class="ring">'+WIFI+'</div><div>'+(lang==='ar'?'\u062c\u0627\u0631\u064d \u0627\u0644\u0627\u062a\u0635\u0627\u0644...':'Connecting...')+'</div></div>';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function chipDraw(p){
  const NS='http://www.w3.org/2000/svg',svg=$('#chipSvg'),C=80,n=16,span=360/n,gap=5.5;let s='';
  const pt=(r,a)=>[(C+r*Math.sin(a*Math.PI/180)).toFixed(2),(C-r*Math.cos(a*Math.PI/180)).toFixed(2)];
  const lit=Math.ceil(p/100*n);
  for(let i=0;i<n;i++){
    const a0=i*span+gap/2,a1=(i+1)*span-gap/2,o0=pt(76,a0),o1=pt(76,a1),i1=pt(63,a1),i0=pt(63,a0);
    s+='<path d="M'+o0+' A76 76 0 0 1 '+o1+' L'+i1+' A63 63 0 0 0 '+i0+' Z" fill="'+(i<lit?'#bfe0ff':'none')+'" stroke="#bfe0ff" stroke-width="2.600" stroke-linejoin="round"/>';
  }
  s+='<circle cx="80" cy="80" r="53" fill="none" stroke="#bfe0ff" stroke-width="3.500" stroke-dasharray="11 7.500"/><circle cx="80" cy="80" r="44" fill="none" stroke="#bfe0ff" stroke-width="2.600"/>';
  svg.innerHTML=s;$('#chipPct').textContent=Math.round(p)+'%';
}
async function bootSeq(){
  const B=$('#boot'),d=$('.b-dots'),ch=$('.b-chip'),cn=$('#bootConn');
  await sleep(400);
  d.hidden=false;await sleep(1000);d.hidden=true;
  ch.hidden=false;chipDraw(10);
  const steps=[10,10,24,41,41,58,73,73,89,100];
  for(const p of steps){chipDraw(p);await sleep(150+Math.random()*130)}
  await sleep(150);ch.hidden=true;
  cn.innerHTML=connHTML();cn.hidden=false;await sleep(1300);
  B.classList.add('out');
  LOCK=false;booting=false;S.last=performance.now();startWait();
  setTimeout(()=>B.remove(),500);
}
let lagTimer=0,netBad=false;
function lagHide(){const L=$('#lag');if(!L||netBad||navigator.onLine===false)return;L.classList.remove('on');LOCK=false;S.last=performance.now()}
function showLag(ms){
  if(booting)return;
  const L=$('#lag');if(!L)return;
  LOCK=true;if(!L.classList.contains('on')){L.innerHTML=connHTML();L.classList.add('on')}
  clearTimeout(lagTimer);
  if(ms)lagTimer=setTimeout(function end(){if(netBad||navigator.onLine===false){lagTimer=setTimeout(end,400);return}lagHide()},ms);
}
addEventListener('offline',()=>showLag(600));
addEventListener('online',()=>showLag(900));
if(navigator.connection&&navigator.connection.addEventListener)navigator.connection.addEventListener('change',()=>{const c=navigator.connection;if(c.effectiveType==='slow-2g'||c.effectiveType==='2g'||c.downlink===0){netBad=true;showLag(700)}else if(netBad){netBad=false;showLag(900)}});
/* real connection check: tiny request every 2.5s; failure or slow answer => Connecting... */
(function netWatch(){
  if(!/^https?:$/.test(location.protocol))return;
  let slowHits=0;
  async function ping(){
    if(booting||document.hidden)return;
    const t0=performance.now(),ac=new AbortController(),to=setTimeout(()=>ac.abort(),3500);
    let ok=false;
    try{const r=await fetch('style.css?_='+Date.now(),{method:'HEAD',cache:'no-store',signal:ac.signal});ok=r.ok}catch(e){ok=false}
    clearTimeout(to);
    const slow=!ok||performance.now()-t0>1800;
    slowHits=slow?slowHits+1:0;
    if(slowHits>=1&&slow){if(!netBad){netBad=true;showLag(0)}}
    else if(netBad&&!slow){netBad=false;showLag(900)}
  }
  setInterval(ping,2500);
})();
window.__lag=showLag;
window.__addBal=v=>{setBal(balance+v)};
window.__refreshBal=()=>{balance=store.get('pg_bal',balance);setBal(balance)};
['pageshow','focus','visibilitychange','storage'].forEach(ev=>addEventListener(ev,()=>window.__refreshBal()));
window.__net=function(bad){netBad=!!bad;bad?showLag(0):showLag(700)};

/* ================= canvas ================= */
/* Measured from the original at a 955x321 stage (K=1). Everything scales by K. */
const cv=$('#c'),ctx=cv.getContext('2d');let W=0,H=0,dpr=1,K=1,KX=1,PL=0,PR=0,PB=0,MOB=false,LDX=0,LDY=0,CPXc=.45;
const tB=document.createElement('canvas');
const PROF={"t": [-106, -107, -108, -109, -110, -110, -110, -110, -110, -111, -112, -112, -112, -112, -112, -113, -113, -113, -113, -112, -112, -112, -112, -112, -112, -111, -111, -110, -110, -109, -109, -108, -106, -105, -103, -102, -101, -100, -99, -98, -97, -96, -95, -94, -94, -93, -93, -92, -92, -92, -92, -92, -92, -92, -93, -94, -94, -94, -95, -96, -97, -97, -98, -99, -100, -101, -102, -103, -104, -105, -106, -106, -106, -106, -106, -107, -107, -107, -108, -109, -109, -110, -110, -111, -111, -112, -112, -112, -112, -112, -112, -112, -112, -112, -112, -112, -112, -112, -111, -110, -110, -110, -109, -108, -107, -106, -105, -104, -103, -102, -100, -99, -98, -96, -95, -94, -93, -93, -92, -92, -92, -91, -90, -90, -89, -88, -88, -87, -87, -86, -86, -85, -84, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, -92, -93, -94, -94, -94, -94, -94, -94, -94, -94, -94, -94, -94, -94, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, -84, -84, -84, -84, -84, -84, -84, -84, -83, -83, -82, -82, -81, -80, -79, -78, -78, -77, -77, -76, -76, -75, -75, -75, -76, -76, -76, -77, -77, -78, -78, -79, -79, -81, -82, -84, -85, -87, -88, -89, -90, -92, -93, -93, -94, -94, -94, -94, -94, -94, -94, -94, -93, -92, -90, -88, -87, -86, -85, -85, -85, -84, -84, -83, -83, -82, -82, -81, -80, -79, -78, -78, -78, -77, -77, -76, -75, -75, -75, -75, -74, -74, -74, -74, -75, -75, -76, -77, -78, -80, -81, -82, -83, -84, -85, -85, -85, -85, -85, -86, -86, -86, -86, -86, -86, -86, -86, -86, -86, -87, -87, -87, -88, -89, -90, -92, -93, -95, -96, -98, -100, -102, -103, -105, -107, -108, -109, -109, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -110, -109, -108, -107, -106, -104, -102, -100, -98, -96, -94, -92, -89, -87, -85, -83, -81, -78, -75, -72, -70, -68, -67, -65, -63, -62, -61, -60, -60, -61, -61, -62, -62, -63, -65, -66, -68, -69, -70, -71, -73, -75, -77, -78, -79, -80, -82, -83, -84, -86, -87, -89, -91, -92, -93, -93, -94, -94, -95, -96, -97, -99, -100], "b": [-16, -17, -17, -18, -19, -20, -21, -23, -24, -25, -26, -27, -28, -29, -30, -31, -32, -33, -35, -36, -37, -38, -39, -40, -40, -41, -42, -43, -44, -45, -45, -46, -47, -47, -48, -48, -48, -49, -49, -49, -50, -51, -51, -51, -51, -51, -51, -52, -52, -51, -51, -52, -52, -52, -52, -52, -51, -50, -50, -49, -48, -48, -48, -48, -47, -46, -45, -44, -44, -43, -43, -42, -41, -41, -40, -40, -40, -40, -40, -40, -40, -39, -39, -39, -39, -39, -39, -40, -40, -40, -40, -40, -41, -41, -41, -42, -43, -44, -45, -46, -47, -47, -48, -48, -48, -49, -50, -51, -51, -52, -53, -55, -56, -58, -60, -61, -62, -63, -64, -64, -65, -66, -67, -68, -70, -71, -72, -74, -75, -77, -78, -79, -80, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, -88, -88, -88, -88, -88, -88, -88, -88, -88, -88, -89, -90, -90, -90, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, 999, -80, -79, -79, -77, -75, -72, -69, -67, -64, -62, -60, -57, -55, -52, -50, -49, -48, -47, -46, -44, -42, -41, -39, -38, -36, -35, -34, -33, -32, -31, -30, -29, -28, -28, -27, -26, -25, -24, -24, -23, -22, -22, -21, -20, -20, -19, -18, -17, -17, -16, -16, -16, -15, -14, -13, -12, -12, -12, -11, -10, -10, -9, -9, -9, -9, -9, -8, -7, -7, -6, -6, -5, -5, -4, -4, -4, -4, -4, -4, -4, -4, -4, -4, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -3, -4, -4, -4, -3, -3, -3, -3, -3, -2, -2, -2, -2, -2, -2, -2, -2, -2, -3, -3, -4, -4, -3, -3, -2, -2, -2, -2, -2, -2, -2, -2, -2, -2, -3, -3, -4, -4, -4, -4, -5, -5, -6, -7, -7, -8, -8, -9, -11, -13, -15, -16, -16, -16, -16, -16, -17, -18, -18, -19, -20, -20, -20, -21, -22, -23, -24, -25, -25, -26, -26, -26, -26, -27, -27, -27, -27, -28, -28, -28, -28, -28, -28, -28, -28, -28, -28, -28, -27, -27, -26, -26, -26, -25, -25, -24, -22, -21, -19, -18, -17, -17, -16, -16, -16, -15, -15, -15, -15, -16]};const TILE=478;
function buildB(){
  const k=K*dpr,w=Math.ceil(TILE*k),h=Math.ceil(60*k);tB.width=w;tB.height=h;
  const c=tB.getContext('2d');c.setTransform(k,0,0,k,0,0);c.fillStyle=MOB?'rgb(37,42,86)':'rgb(41,47,97)';
  let u=0;
  while(u<TILE){
    if(PROF.t[u]===999){u++;continue}
    let v=u;while(v<TILE&&PROF.t[v]!==999)v++;
    c.beginPath();c.moveTo(u,60+PROF.t[u]/2);
    for(let i=u;i<v;i++)c.lineTo(i+.5,60+PROF.t[i]/2);
    for(let i=v-1;i>=u;i--)c.lineTo(i+.5,60+PROF.b[i]/2+1);
    c.closePath();c.fill();u=v;
  }
}
function resize(){
  const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;
  cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  MOB=innerWidth<=900;
  if(MOB){ /* phone: stage is 678x270 design units (measured from the original phone screenshot) */
    K=W/678;PL=32*K;PR=W;PB=226*K;KX=K;LDX=483*K;LDY=151*K;CPXc=.40;
  }else{
    K=Math.max(.45,Math.min(1,W/955,H/321));PL=50*K;PR=W-29*K;PB=H-32*K;KX=K;LDX=MAXDX*KX;LDY=SLOPE*MAXDX*K;CPXc=CPX;
  }
  buildB();
}
addEventListener('resize',()=>{resize();renderBets(true);panels.forEach(p=>p.refresh())});
const IM={};['plane','crash','shine','mountains_a'].forEach(k=>{const i=new Image();i.src='assets/'+k+'.png';IM[k]=i});
const ok=i=>i&&i.complete&&i.naturalWidth>0;
const FW=8000/48,FH=110,CW=200;
const sc=()=>(MOB?.62:.74)*K;
/* flight model measured from the original video:
   the line's end point climbs a straight diagonal (dy = .275*dx) at 81px/s starting at dx=44,
   and the drawn curve is a quadratic bezier from the start with its control point on the baseline at .45*dx */
const X0=44,VX=81,SLOPE=.275,CPX=.45,MAXDX=819,TILT=-.43,POFF=[32,-27];
function curveAt(s){
  const f=Math.min(1,(X0+VX*Math.max(0,s))/MAXDX),DX=f*LDX,DY=f*LDY;
  return {DX,DY,x:PL+DX,y:PB-DY,sat:f>=1};
}
function bez(c,t){const u=1-t;return {x:PL+2*u*t*CPXc*c.DX+t*t*c.DX,y:PB-t*t*c.DY}}
function planePos(){
  const tt=S.phase==='crash'?timeAt(S.crashAt):S.t,c=curveAt(tt),now=performance.now()/1000;
  const bob=c.sat&&S.phase==='fly'?Math.sin(now*1.6)*3*K:0;
  return {x:c.x,y:c.y,c,px:c.x+(MOB?34*K:POFF[0]*KX),py:c.y+(MOB?-24*K:POFF[1]*K)+bob,ang:TILT};
}
function drawBgMob(){
  ctx.fillStyle='#181b3a';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.1)';
  for(const y of [30,69,108.5,147.5,186.5])for(let x=PL;x<W;x+=7*K)ctx.fillRect(x,y*K-1*K,4*K,2*K);
  ctx.fillStyle='#9698b0';
  const gp=37*K,go=(S.mt*39.8*K)%gp;
  for(let y=10*K+go-gp;y<PB-6*K;y+=gp){if(y<4*K)continue;ctx.beginPath();ctx.arc(20*K,y,4*K,0,7);ctx.fill()}
  const sp=132*K,off=(S.mt*132*K)%sp;
  for(let x=PL+113*K-off;x<W+sp;x+=sp){if(x>PL+8*K&&x<W+4*K){ctx.beginPath();ctx.arc(x,PB+8*K,4*K,0,7);ctx.fill()}}
}
function drawBg(){
  if(MOB)return drawBgMob();
  ctx.fillStyle='#181b3a';ctx.fillRect(0,0,W,H);
  // dotted grid + axis dots
  const gy=[231,184,138,92,45].map(d=>PB-d*K);
  ctx.fillStyle='rgba(200,205,255,.03)';
  for(const y of gy)for(let x=PL;x<PR;x+=3*K)ctx.fillRect(x,y-.5,2*K,1.5);
  ctx.fillStyle='rgb(40,46,98)';
  {const gp=46*K,go=(S.mt*49.5*K)%gp;for(let y=PB-gp+go;y>8*K;y-=gp){ctx.beginPath();ctx.arc(42*K,y,2.4*K,0,7);ctx.fill()}}
  const sp=113.4*KX,off=(S.mt*113.4*KX)%sp;
  for(let x=PL+32*K-off;x<PR+sp;x+=sp){if(x>PL-2){ctx.beginPath();ctx.arc(x,PB+7*K,2.2*K,0,7);ctx.fill()}}
}
function drawMountains(){
  ctx.save();ctx.beginPath();ctx.rect(PL,0,PR-PL,PB+.5*K);ctx.clip();
  const im=IM.mountains_a;
  if(ok(im)){
    const tw=TILE*K,th=339*.693*K,top=PB-136*K,off=((S.mt*32*K)%tw);
    ctx.globalAlpha=MOB?.55:1;for(let x=PL+(80-478)*K-off;x<PR;x+=tw)if(x+tw>PL)ctx.drawImage(im,x,top,tw+1,th);ctx.globalAlpha=1;
  }
  const fw=TILE*K,fo=(S.mt*70*K)%fw,h=(MOB?84:60)*K;
  for(let x=PL+2*K-fo-fw;x<PR;x+=fw)ctx.drawImage(tB,0,0,tB.width,tB.height,x,PB-h,fw+1.5,h);
  ctx.restore();
}

/* stage messages: stacked, each fades in, holds, fades out on its own (measured from the original) */
const GREEN='#92d63c',WIN_SHOW=1.6,LOSE_SHOW=1.6,MFIN=.3,MFOUT=.7,MSLIDE=14,MPITCH=77,MCY=132;
S.msgs=[];
function addMsg(kind,amt){if(kind==='acc')S.msgs.forEach(m=>{if(m.kind==='acc'&&m.out<0)m.out=0});S.msgs.push({kind,amt,age:0,out:-1,a:0,y:null,hold:kind==='win'?WIN_SHOW:kind==='lose'?LOSE_SHOW:null})}
function msgText(m){return m.kind==='win'?t('won')+num(m.amt)+t('wonsfx'):m.kind==='lose'?t('lose'):t('acc')}
function updMsgs(dt){
  if(S.phase!=='wait')S.msgs.forEach(m=>{if(m.kind==='acc'&&m.out<0)m.out=0});
  for(const m of S.msgs){
    m.age+=dt;
    if(m.out>=0)m.out+=dt;else if(m.hold!=null&&m.age>=MFIN+m.hold)m.out=0;
    const fin=Math.min(1,m.age/MFIN),fout=m.out>=0?Math.max(0,1-m.out/MFOUT):1;
    m.a=fin*fin*(3-2*fin)*fout;
  }
  S.msgs=S.msgs.filter(m=>m.out<MFOUT);
  const n=S.msgs.length;
  S.msgs.forEach((m,i)=>{const ty=MCY+(i-(n-1)/2)*MPITCH;if(m.y==null)m.y=ty;else m.y+=(ty-m.y)*(1-Math.exp(-MSLIDE*dt))});
}
function drawMsg(){
  for(const m of S.msgs){
    if(m.a<=0)continue;
    const col=m.kind==='lose'?'#e2581f':GREEN;
    let x,y,w,h,f;
    if(MOB){w=356*K;h=52*K;x=68*K;y=m.y*K-h/2;f=22*K}
    else{w=357*K;h=52*K;x=PL+.33*(PR-PL)-w/2;y=H*.49+(m.y-MCY)*K-h/2;f=22*K}
    ctx.save();ctx.globalAlpha=m.a;
    ctx.fillStyle='rgba(8,11,36,.82)';ctx.strokeStyle='rgba(60,66,120,.45)';ctx.lineWidth=Math.max(1,1.2*K);
    ctx.beginPath();ctx.roundRect(x,y,w,h,9*K);ctx.fill();ctx.stroke();
    ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=lang==='ar'?'rtl':'ltr';
    ctx.font='500 '+f+'px Roboto,"Segoe UI",Tahoma,Arial,sans-serif';ctx.fillText(msgText(m),x+w/2,y+h/2+1*K);
    ctx.restore();
  }
}
function drawShine(x,y,s){
  const fade=MOB?Math.max(0,Math.min(1,(3-S.mult)/1.5)):1;if(fade<=0)return;
  const r=88*K,g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,196,60,.62)');g.addColorStop(.45,'rgba(255,170,40,.26)');g.addColorStop(1,'rgba(255,150,30,0)');
  ctx.save();ctx.globalAlpha=fade;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();
}
function drawPlane(x,y,ang){
  const s=sc();drawShine(x,y,s);const im=IM.plane;if(!ok(im))return;
  const fi=Math.floor((performance.now()%3000)/3000*48)%48;
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(im,fi*FW,0,FW,FH,-FW*s/2,-FH*s/2,FW*s,FH*s);ctx.restore();
}
function drawCrash(x,y){const im=IM.crash;if(!ok(im))return;const s=1*K,fi=Math.min(24,Math.floor(S.crashT*30));ctx.drawImage(im,fi*CW,0,CW,200,x-CW*s/2-8*K,y-128*s,CW*s,200*s)}
function drawTimer(){
  const w=S.waitT,left=5.5-w;if(left<=0)return;
  const Kt=MOB?K*1.113:K,R=119.5*Kt,cx=MOB?W-66*K:W-86*K,cy=MOB?PB-41*K:PB-58*K,rad=Math.PI/180;
  let p=0,pulse=0;
  for(let n=0;n<5;n++){const u=Math.min(1,Math.max(0,(w-(n+.7))/.5));p+=u*u*(3-2*u);if(u>0&&u<1)pulse=Math.sin(Math.PI*u)}
  ctx.save();ctx.lineCap='round';
  const dash=(deg,col,al,lw,hl)=>{if(al<=0)return;const a=deg*rad;ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=lw*Kt;ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a)*(R-hl*Kt),cy+Math.sin(a)*(R-hl*Kt));ctx.lineTo(cx+Math.cos(a)*(R+hl*Kt),cy+Math.sin(a)*(R+hl*Kt));ctx.stroke()};
  for(let k=0;k<5;k++){const q=k+p;dash(-74-30*q,'#fff',Math.min(1,(4.4-q)/.4),6,3)}
  dash(-44-30*p,'#f06514',Math.min(1,p/.3),8,6);
  ctx.globalAlpha=1;
  const ba=170.8*rad;ctx.fillStyle='#fff';ctx.beginPath();
  ctx.arc(cx+Math.cos(ba)*96.4*Kt,cy+Math.sin(ba)*96.4*Kt-7*Kt*pulse,8*Kt,0,7);ctx.fill();
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='700 '+57*Kt+'px Roboto,system-ui,sans-serif';
  ctx.fillText(String(Math.ceil(left)),cx+1*K,MOB?PB-21*K:PB-39*K);ctx.restore();
}
/* game logic runs on real elapsed time, so it keeps going when the tab is in the background */
function simStep(){
  const now=performance.now();
  if(LOCK){S.last=now;return}
  let el=Math.min(120,Math.max(0,(now-S.last)/1000));S.last=now;
  while(el>0){
    const dt=Math.min(.05,el);el-=dt;
    if(S.phase==='wait'){S.waitT+=dt;if(S.waitT>=S.WAIT)startFly()}
    else if(S.phase==='fly'){
      S.t+=dt;S.mt+=dt;S.mult=multAt(S.t);
      for(const p of panels){if(p.state==='placed'&&p.auto){const a=p.cfg.cash;if(a>=1.01&&S.mult>=a)cashOut(p,a)}}
      botTick();if(S.mult>=S.crashAt)crash();
      if(S.phase==='fly'&&!document.hidden)panels.forEach(p=>{if(p.state==='placed')p.refresh()});
    }else if(S.phase==='crash')S.crashT+=dt;
    updMsgs(dt);
  }
  if(document.hidden)return;
  panels.forEach(p=>{if(p.state==='placed'&&S.phase==='fly')p.refresh()});
}
setInterval(simStep,250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){simStep();renderBets(true);panels.forEach(p=>p.refresh())}});
function frame(now){
  if(LOCK){S.last=performance.now();requestAnimationFrame(frame);return}
  simStep();
  drawBg();
  const live=S.phase!=='wait'&&!(S.phase==='fly'&&S.t<0),p=live?planePos():null;
  let sy=PB;
  if(live){
    const N=60,pts=[];for(let i=0;i<=N;i++)pts.push(bez(p.c,i/N));
    ctx.save();ctx.beginPath();ctx.rect(PL,0,PR-PL,H);ctx.clip();
    ctx.beginPath();ctx.moveTo(pts[0].x,sy);pts.forEach(q=>ctx.lineTo(q.x,q.y));ctx.lineTo(p.x,sy);ctx.closePath();
    if(MOB){ctx.restore();}else{
    const fg=ctx.createLinearGradient(0,PB-LDY,0,sy);fg.addColorStop(0,'rgba(214,104,40,.78)');fg.addColorStop(1,'rgba(242,106,29,0)');ctx.fillStyle=fg;ctx.fill();
    ctx.restore();}
  }
  drawMountains();
  if(live){
    const N=60,pts=[];for(let i=0;i<=N;i++)pts.push(bez(p.c,i/N));
    if(MOB){ctx.fillStyle='#414666';ctx.fillRect(31*K,7*K,2*K,PB-7*K);ctx.fillStyle='#454867';ctx.fillRect(PL,PB-1*K,W-PL,2*K)}else{ctx.fillStyle='rgba(55,60,90,1)';ctx.fillRect(PL,PB,PR-PL,1)}
    ctx.save();ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));
    const lg=ctx.createLinearGradient(PL,0,PL+LDX,0);lg.addColorStop(0,'#cdb40f');lg.addColorStop(.62,'#c28c1e');lg.addColorStop(.66,'#dc8c00');lg.addColorStop(1,'#cd7000');
    ctx.strokeStyle=lg;ctx.lineWidth=4.8*K;ctx.lineCap='round';ctx.lineJoin='round';if(!MOB){ctx.shadowColor='rgba(255,160,30,.35)';ctx.shadowBlur=14*K}ctx.stroke();ctx.restore();
    if(S.phase==='fly')drawPlane(p.px,p.py,p.ang);
    else{drawCrash(p.x,p.y);ctx.fillStyle='#dd8805';ctx.beginPath();ctx.arc(p.x,p.y,5.8*K,0,7);ctx.fill()}
    ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.fillStyle=MOB?'#fbfcfc':'#d2d5e7';
    ctx.font='700 '+(MOB?66:63)*K+'px Roboto,system-ui,sans-serif';ctx.fillText(S.mult.toFixed(2)+'x',MOB?W-33*K:W-65*K,MOB?PB-11*K:PB-21*K);
  }else drawTimer();
  drawMsg();
  if(S.phase!=='crash')renderBets();
  requestAnimationFrame(frame);
}

/* ================= autoplay modal ================= */
let apP=null;
function openAuto(P){
  apP=P;const c=P.cfg;
  $('#apBase').value=P.inp.value||c.base;$('#apMax').value=c.max||'';$('#apCash').value=c.cash||'';
  $$('input[name=apw]').forEach(r=>r.checked=r.value===c.win);$$('input[name=apl]').forEach(r=>r.checked=r.value===c.lose);
  $('#mAuto').hidden=false;
}
$('#apPlace').onclick=()=>{
  const P=apP;if(!P)return;
  if(!loggedIn()){$('#mAuto').hidden=true;needLogin();return}
  const base=r2(parseFloat($('#apBase').value)||0),max=r2(parseFloat($('#apMax').value)||0),cash=r2(parseFloat($('#apCash').value)||0);
  if(base<10||base>34464.03){flash(t('fl_base'));return}
  if($('#apCash').value!==''&&cash<1.01){flash(t('fl_auto'));return}
  P.cfg={base,max,cash,win:$('input[name=apw]:checked').value,lose:$('input[name=apl]:checked').value};
  P.inp.value=base;P.auto=true;$('#mAuto').hidden=true;P.refresh();
  if(P.state==='idle'||P.state==='cashed'||P.state==='lost')P.click();
};
document.addEventListener('click',e=>{const c=e.target.closest('[data-clr]');if(c){const i=$('#'+c.dataset.clr);i.value='';i.focus()}});

/* ================= UI wiring ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='terms'){$('#mTerms').hidden=false}
  else if(a==='history'){$('#mHist').hidden=false}
  else if(a==='topup'){if(loggedIn()&&window.__deposit)window.__deposit.open(window.__auth.session());else needLogin()}
  else if(a==='gologin'){$('#mLogin').hidden=true;if(window.__auth)window.__auth.open('pLogin')}
  else if(a==='lang'){lang=lang==='en'?'ar':'en';store.set('pg_lang_v2',lang);applyLang();resize()}
  else if(a==='close'){b.closest('.modal').hidden=true}
  else if(a==='autoplay'){openAuto(b._P)}
  else return;
});
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.hidden=true}));

if(document.fonts&&document.fonts.load){['400','500','700'].forEach(w=>document.fonts.load(w+' 16px Roboto'))}
addPanel();addPanel();
setBal(balance);applyLang();resize();
bootSeq();
if(location.hash==='#debug')window.__S=S;
requestAnimationFrame(n=>{S.last=n;frame(n)});
})();
