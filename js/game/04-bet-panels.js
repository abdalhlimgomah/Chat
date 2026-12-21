/* Bet panels (up to 3): amounts, buttons, error dialog, toasts.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= bet panels ================= */
const panels=[];
const funds=P=>balance-panels.reduce((s,q)=>s+(q!==P&&q.state==='queued'?q.amount():0),0);
/* checked BEFORE the button reacts at all (any phase): not enough money -> message, nothing else happens */
function hasFunds(P){const b=P.amount();if(b<10||b>funds(P)){betErr(b);return false}return true}
/* error dialog (design measured from the original): kind 'funds' -> DEPOSIT button, otherwise OK */
function showErr(msg,kind){
  const m=$('#mErr');if(!m)return flash(msg);
  m.dataset.kind=kind||'';$('#errMsg').textContent=msg;$('#errBtn').textContent=t(kind==='funds'?'deposit':'err_ok');m.hidden=false}
function betErr(b){if(b<10)showErr(t('err_min'));else showErr(t('err_funds'),'funds')}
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
      if(b<10||b>balance){this.state='idle';this.auto=false;betErr(b);return false}
      this.bet=b;this.state='placed';setBal(balance-b);S.me=S.me||[];S.me.push({p:this,bet:b,status:'play'});return true},
    click(){
      if(this.loading)return;
      if(ON.on){ON.click(this);return}
      if(this.state==='placed'&&S.phase==='fly'){cashOut(this);return}
      if(this.state!=='idle'&&this.state!=='cashed'&&this.state!=='lost')return;
      if(!loggedIn()){needLogin();return}
      if(!hasFunds(this))return;
      if(S.phase==='wait'){if(this.place())addMsg('acc');renderBets(true)}else this.state='queued';
      this.load('bet',650);
    }
  };
  P.go.onclick=()=>P.click();
  P.ap.onclick=()=>{if(P.auto){P.auto=false;P.refresh()}else openAuto(P)};
  el.querySelectorAll('.qs button').forEach(b=>b.onclick=()=>{P.inp.value=b.dataset.v});
  el.querySelector('.clr').onclick=()=>{P.inp.value='';P.inp.focus()};
  P.inp.onblur=()=>{const v=P.amount();if(!(v>0))P.inp.value=20};   /* a value below 10 stays, so pressing the bet button explains the minimum */
  el.querySelector('.rm').onclick=()=>{if(P.state==='idle'||P.state==='cashed'||P.state==='lost'){panels.splice(panels.indexOf(P),1);el.remove();panels.forEach(p=>p.refresh());$('#addbet').hidden=panels.length>=3}};
  return P;
}
function addPanel(){if(panels.length>=3)return;const p=makePanel(panels.length);panels.push(p);$('#panels').appendChild(p.el);p.refresh();panels.forEach(q=>q.refresh());$('#addbet').hidden=panels.length>=3}
$('#addbet').onclick=addPanel;

function notify(txt){const box=$('#toasts');if(!box)return;const d=document.createElement('div');d.className='msg';d.textContent=txt;box.appendChild(d);
  while(box.children.length>2)box.firstChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),300)},2400)}
function flash(msg){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);background:#e5405a;color:#fff;padding:8px 16px;border-radius:8px;font-weight:700;z-index:99;transition:opacity .3s';document.body.appendChild(e)}
  e.textContent=msg;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,1800)}
