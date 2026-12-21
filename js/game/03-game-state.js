/* Game state: balance, round object, history, online (Supabase) switch, growth curve of the multiplier.
   Group: Game (js/game/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ================= state ================= */
let balance=store.get('pg_bal',1000); if(!(balance>=0))balance=1000;
const S={phase:'wait',t:0,waitT:0,WAIT:7,crashAt:2,mult:1,last:performance.now(),mt:0,crashT:0,round:ri(100000,900000),bots:[],pending:[]};
let roundHistory=store.get('pg_hist',[]);
/* ---- online mode (Supabase). Empty config => the game runs fully offline as before ---- */
const NET=(window.PG_CONFIG&&window.PG_CONFIG.url&&window.PG_CONFIG.anonKey&&window.supabase)
  ?window.supabase.createClient(window.PG_CONFIG.url,window.PG_CONFIG.anonKey,{auth:{persistSession:true,autoRefreshToken:true}}):null;
const ON={on:!!NET,uid:null,name:'',off:0,round:null,cfg:null,curId:0,crashDone:0,err:'',loginErr:'',t0:Date.now()};
const loggedIn=()=>{if(ON.on)return !!ON.uid;try{const s=JSON.parse(localStorage.getItem('pg_session'));return s!=null&&s!==''}catch(e){return false}};
function setBal(v){balance=Math.max(0,r2(v));store.set('pg_bal',balance);$$('.balval').forEach(e=>e.textContent=num(loggedIn()?balance:0))}
function needLogin(){$('#mLogin').hidden=false}

const genCrash=()=>{const r=Math.random();return Math.min(31,Math.max(1,Math.floor((0.96/(1-r))*100)/100))};
let GA=0.03,GB=0.03;                       /* growth: multiplier = 1 + GA*s + GB*s^2 ; online mode overwrites them from the server config */
const MAX_MULT=31;                          /* hard ceiling of the game */
const multAt=s=>Math.min(MAX_MULT,1+GA*s+GB*s*s);
const timeAt=m=>{const a=GB,b=GA,c=1-Math.min(MAX_MULT,m);return(-b+Math.sqrt(b*b-4*a*c))/(2*a)};
