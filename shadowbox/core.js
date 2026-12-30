/* Shadowboxing 공통 계산: 지금 걸려 있는 주제, 다음에 열릴 시각, 남은 순서. 학생 화면·Brian 화면·허브 배지·진도 화면이 같이 쓴다.
   기록은 dewb:qprog:box:폴더 (항목별로 t가 나중인 쪽이 남는 기존 병합 규칙 그대로)
     학생  d:주제 {t,t0,m,r:[[초,말한 비율,제일 긴 침묵],…]} 끝낸 기록 · g:주제 {t,m,r} 하다 만 기록 · s:주제 {t} 넘긴 주제 · w:주제:번호 {t,x} 막힌 말
     Brian now {t,id} 직접 던진 주제 · q {t,v:[…]} 순서 · x:주제 {t,v} 뺀 주제 · m:주제 {t,…} 직접 쓴 주제 · v:주제 {t,s,m} 음성 · a:주제:번호 {t,x,c} 막힌 말 답 · auto {t,v} */
(function(){
var DAY=86400000,H9=9*3600000,KEEP=29*DAY;
function pj(v){try{var o=JSON.parse(v);return o&&typeof o==='object'?o:{}}catch(e){return {}}}
function next8(t){return (Math.floor((t+H9)/DAY)+1)*DAY-H9+8*3600000}          /* 한국 시각으로 다음 날 오전 8시 */
function topics(D,pack){var o={},L=[];(pack.topics||[]).forEach(function(x){o[x.id]=x;L.push(x.id)});
  Object.keys(D).forEach(function(k){if(k.slice(0,2)!=='m:'||!D[k]||D[k].del)return;var id=k.slice(2),m=D[k];o[id]={id:id,t:m.title||'',q:m.q||'',a:m.a||[],n:m.n||[],p:m.p||[],own:1};if(L.indexOf(id)<0)L.unshift(id)});return {o:o,L:L}}
function calc(D,pack,now){
  now=now||Date.now();var T=topics(D,pack),t=function(k){return D[k]?+D[k].t||0:0},off=function(id){return !!(D['x:'+id]&&D['x:'+id].v)},last=0;
  Object.keys(D).forEach(function(k){if(k.slice(0,2)==='d:')last=Math.max(last,+D[k].t0||+D[k].t||0)});
  var q=(D.q&&D.q.v)||[],qt=t('q'),L=q.filter(function(id){return T.o[id]}).concat(T.L.filter(function(id){return q.indexOf(id)<0}));
  L=L.filter(function(id){return !t('d:'+id)&&!off(id)});
  /* 학생이 넘긴 주제는 뒤로(그 뒤에 Brian이 순서를 다시 정했으면 그 순서대로) */
  var ps=L.filter(function(id){return t('s:'+id)>qt}).sort(function(a,b){return t('s:'+a)-t('s:'+b)});L=L.filter(function(id){return ps.indexOf(id)<0}).concat(ps);
  var n=D.now&&D.now.id,thrown=n&&T.o[n]&&t('now')>t('d:'+n)&&t('now')>t('s:'+n)&&!off(n)?n:null,auto=!(D.auto&&D.auto.v===0),cur=null,at=0,nx=null;
  if(thrown)cur=thrown;else if(auto&&L.length){at=last?next8(last):0;if(now>=at)cur=L[0];else nx=L[0]}
  return {T:T.o,cur:cur,hand:!!thrown,next:nx,at:at,auto:auto,last:last,queue:L.filter(function(id){return id!==cur}),done:Object.keys(D).filter(function(k){return k.slice(0,2)==='d:'&&T.o[k.slice(2)]}).map(function(k){return k.slice(2)}).sort(function(a,b){return (D['d:'+b].t0||t('d:'+b))-(D['d:'+a].t0||t('d:'+a))})}}
function stuck(D){return Object.keys(D).filter(function(k){return k.slice(0,2)==='w:'&&D[k]&&D[k].x}).map(function(k){var a=D['a:'+k.slice(2)]||{};return {k:k.slice(2),id:k.split(':')[1],x:D[k].x,t:+D[k].t||0,a:a.x||'',c:!!a.c,at:+a.t||0}}).sort(function(a,b){return b.t-a.t})}
/* 허브 배지: 새 주제가 걸렸거나 Brian이 막힌 말에 답을 적었을 때 */
function fresh(D,pack,seen,now){var c=calc(D,pack,now);if(c.cur&&!D['g:'+c.cur]&&(seen.id!==c.cur||(c.hand&&(+seen.t||0)<(+D.now.t||0))))return true;return stuck(D).some(function(s){return s.a&&s.at>(+seen.a||0)})}
window.BOX={pj:pj,calc:calc,stuck:stuck,fresh:fresh,next8:next8,KEEP:KEEP,key:function(s){return 'dewb:qprog:box:'+s},seenKey:function(s){return 'dewb:seen:box:'+s}};
/* 허브·Just for you에서: <script src="../shadowbox/core.js" data-s="폴더"></script>, 표시할 버튼에는 data-box */
var me=document.currentScript,sid=me&&me.getAttribute('data-s');if(!sid)return;
var base=me.src.replace(/core\.js.*$/,'');
function mark(on){document.querySelectorAll('a.todo[data-box]').forEach(function(a){var b=a.querySelector('.badge');if(on&&!b){a.classList.add('fresh2');a.querySelector('.t').insertAdjacentHTML('afterend','<span class="badge">NEW</span>')}if(!on&&b){a.classList.remove('fresh2');b.remove()}})}
var P=null;async function run(){try{if(!P){var r=await fetch(base+'students.json?t='+Date.now()),st=(await r.json())[sid];if(!st)return;P=await (await fetch(base+'packs/'+st.pack+'.json?t='+Date.now())).json()}
  mark(fresh(pj(localStorage.getItem('dewb:qprog:box:'+sid)),P,pj(localStorage.getItem('dewb:seen:box:'+sid))))}catch(e){}}
run();if(window.DEWBSync)window.DEWBSync.ready.then(run);window.addEventListener('pageshow',function(e){if(e.persisted)run()});
})();
