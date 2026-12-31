/* Just for you 말하기 활동의 공통 부분: 그림 맞추기, 소리, 마이크, 누르고 말하기, 기록, 막힌 말
   기록 dewb:qprog:solo:{폴더}
     i:활동:번호 {t, n:한 횟수, ok:이어서 잘한 횟수, due:다시 나올 날(숫자), z:제일 좋은 기록}
     y:활동 {t, d:날, ids:[오늘 할 것], i:몇 번째까지, r:[결과], e:끝냈으면 1}
     r:활동:번호 {t, v:[...]}  한 번 끝낼 때마다 한 줄(Brian 화면에서 본다)
     w:번호 {t, a:활동, x:막힌 말, q:무엇을 하다가, r:Brian 답, rt:답한 때}   ·   v:번호 {t, a:활동, q:질문, s:초}  보낸 목소리(소리는 /audio)
   마이크 소리는 보내기를 누른 것만 나간다. */
window.KIT=(function(){'use strict';
const API='https://dewb-talk.khbk0901.workers.dev',Q=new URLSearchParams(location.search),SID=(Q.get('s')||'').replace(/[^a-z0-9-]/g,''),APP=document.documentElement.dataset.app,KEY='dewb:qprog:solo:'+SID,SEEN='dewb:seen:solo:'+SID+':'+APP+':n';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC={back:'<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',play:'<svg class="i f" viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500z"/></svg>',me:'<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>'};
/* ───── 기록 ───── */
const pj=s=>{try{return JSON.parse(s)||{}}catch(e){return {}}},rd=()=>{try{return pj(localStorage.getItem(KEY))}catch(e){return {}}};let MEM=null;
const D=()=>MEM||rd();
function put(k,v){const d=D();v.t=Math.max(Date.now(),((d[k]||{}).t||0)+1);d[k]=v;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){MEM=d}return v}
const push=()=>{try{window.DEWBSync&&window.DEWBSync.push()}catch(e){}},day=t=>Math.floor(((t||Date.now())+9*3600000)/86400000),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,4);
const item=id=>D()['i:'+APP+':'+id];
/* 잘하면 1, 3, 7, 14, 30일 뒤, 못하면 다음 날 다시 */
function mark(id,ok,z,lower){const o=item(id)||{n:0,ok:0},n=ok?(o.ok||0)+1:0,GAP=[1,3,7,14,30];put('i:'+APP+':'+id,{n:(o.n||0)+1,ok:n,due:day()+(ok?GAP[Math.min(n,GAP.length-1)]:1),z:z==null?o.z:o.z==null?z:lower?Math.min(o.z,z):Math.max(o.z,z)})}
/* 오늘 할 것: 다시 볼 것 먼저, 나머지는 새것. 오늘 이미 짠 게 있으면 그대로 이어서 */
function today(ids,size,fresh){const y=D()['y:'+APP];if(y&&y.d===day()&&(y.ids||[]).every(i=>ids.includes(i))&&y.ids.length)return y;return plan(ids,size,fresh)}
function plan(ids,size,fresh){const t=day(),due=ids.filter(i=>item(i)&&(item(i).due||0)<=t).sort((a,b)=>item(a).due-item(b).due||item(a).t-item(b).t),nw=ids.filter(i=>!item(i)),L=due.slice(0,size-Math.min(fresh,nw.length));for(const i of nw)if(L.length<size)L.push(i);for(const i of due)if(L.length<size&&!L.includes(i))L.push(i);
  if(L.length<size)ids.filter(i=>!L.includes(i)).sort((a,b)=>item(a).t-item(b).t).forEach(i=>L.length<size&&L.push(i));return {d:t,ids:L,i:0,r:[]}}
const save=y=>put('y:'+APP,Object.assign({},y));
const finish=(y,v)=>{y.e=1;save(y);put('r:'+APP+':'+uid(),{v});push()};
/* ───── 막힌 말과 Brian 답 ───── */
const words=()=>Object.entries(D()).filter(([k,v])=>k.slice(0,2)==='w:'&&v.x).map(([k,v])=>Object.assign({k},v)).sort((a,b)=>b.t-a.t),mine=()=>words().filter(w=>w.a===APP);
const stuck=(q,ph)=>`<form class="stk" data-stk="${esc(q||'')}"><input maxlength="140" autocomplete="off" placeholder="${ph||'막힌 말이 있었으면 적어 주세요'}" aria-label="막힌 말"><button>보내기</button></form>`;
document.addEventListener('submit',e=>{const f=e.target.closest('[data-stk]');if(!f)return;e.preventDefault();const i=f.querySelector('input'),x=i.value.trim();if(!x)return;put('w:'+uid(),{a:APP,x,q:f.dataset.stk});push();i.value='';i.placeholder='보냈어요. Brian이 답해 줄게요';i.blur()});
const seenAt=()=>{try{return +localStorage.getItem(SEEN)||0}catch(e){return 0}},news=()=>mine().filter(w=>w.r&&(w.rt||0)>seenAt()).length;
function notes(){const e=document.createElement('div');e.className='notes';e.id='notes';const L=mine().filter(w=>w.r);e.innerHTML=`<button class="ib" data-kit="shut">${IC.back}닫기</button><h2>Brian의 답</h2><ul>${L.map(w=>`<li><p>${esc(w.x)}</p><b>${esc(w.r)}</b></li>`).join('')}</ul>`;$('app').appendChild(e);try{localStorage.setItem(SEEN,Date.now())}catch(e){}}
/* 첫 화면 위쪽: 왼쪽은 Just for you, 오른쪽은 답장이 있을 때만 */
const head=()=>{const n=news(),h=mine().some(w=>w.r);return `<div class="top"><a class="ib" href="../../${SID}/foryou.html">${IC.back}Just for you</a>${h?`<button class="ib" data-kit="notes">Brian의 답${n?`<span class="dot">${n}</span>`:''}</button>`:'<span></span>'}</div>`};
/* ───── 소리 ───── */
let C,au=new Audio(),W=0,H=0,V={};
const ac=()=>{try{C=C||new (window.AudioContext||window.webkitAudioContext)();if(C.state!=='running')C.resume();return C}catch(e){}};
const beep=(f,d,g,at,ty)=>{if(!ac())return;const t=C.currentTime+(at||0),o=C.createOscillator(),v=C.createGain();o.type=ty||'sine';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(C.destination);o.start(t);o.stop(t+d+.05)};
const bell=()=>{beep(2093,1.1,.12);beep(4186,.7,.05);beep(5274,.4,.03)},good=()=>{beep(880,.16,.1);beep(1320,.22,.08,.09)},bad=()=>beep(170,.16,.12,0,'triangle');
const say=(k,cb,rate)=>{au.pause();drop();au=new Audio(/^blob:/.test(k)?k:'a/'+k+'.mp3');au.preservesPitch=true;au.playbackRate=rate||1;let one=()=>{if(one){const f=cb;one=null;f&&f()}};au.onended=()=>one&&one();au.onerror=()=>one&&one();au.play().catch(()=>one&&setTimeout(()=>one&&one(),900));return au},hush=()=>au.pause();
/* ───── 마이크: 말하기 시작한 때와 끝난 때를 재고, 내 목소리를 다시 들려준다 ───── */
let M=null,NO=false;const TEST=()=>window.__kitLevel;
async function arm(){if(TEST()){M=M||{test:1,nf:-60};return true}if(NO||!navigator.mediaDevices||!window.MediaRecorder)return false;if(M&&M.st&&M.st.getAudioTracks().some(t=>t.readyState==='live'))return true;
  try{ac();const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}),src=C.createMediaStreamSource(st),an=C.createAnalyser();an.fftSize=1024;src.connect(an);M={st,src,an,b:new Float32Array(1024),nf:-60};return true}catch(e){NO=e&&e.name==='NotAllowedError'||e&&e.name==='NotFoundError';M=null;return false}}
function drop(){if(R)return;if(M&&M.st){M.st.getTracks().forEach(t=>t.stop());try{M.src.disconnect()}catch(e){}}M=null}
function db(){if(TEST())return TEST()();if(!M||!M.an||C.state!=='running')return null;M.an.getFloatTimeDomainData(M.b);let s=0;for(const x of M.b)s+=x*x;return 10*Math.log10(s/M.b.length+1e-10)}
let R=null;
/* rec()로 시작, end()가 {s:누른 시간, a:말 시작까지, b:말 끝까지, u:내 목소리 주소, blob} */
function rec(onlv){const r=R={t:performance.now(),a:null,b:null,c:[]};if(M&&M.st){try{r.m=new MediaRecorder(M.st,{audioBitsPerSecond:32000});r.m.ondataavailable=e=>e.data.size&&r.c.push(e.data);r.m.start()}catch(e){r.m=null}}
  let nf=-62,run=0,last=performance.now();r.iv=setInterval(()=>{const n=performance.now(),dt=(n-last)/1000;last=n;const x=db();if(x==null)return;nf=Math.min(-42,x<nf?x:nf+dt*3);const on=x>Math.max(nf+11,-52);if(on){run+=dt;if(run>=.05||r.a!=null){if(r.a==null)r.a=(n-r.t)/1000-run;r.b=(n-r.t)/1000}}else run=0;onlv&&onlv(Math.max(0,Math.min(1,(x+58)/38)))},20)}
function end(){const r=R;if(!r)return Promise.resolve(null);clearInterval(r.iv);const o={s:(performance.now()-r.t)/1000,a:r.a,b:r.b};R=null;return new Promise(z=>{if(!r.m||r.m.state==='inactive')return z(o);let ok=false;const f=()=>{if(ok)return;ok=true;if(r.c.length){o.blob=new Blob(r.c,{type:r.m.mimeType||r.c[0].type});o.u=URL.createObjectURL(o.blob)}z(o)};r.m.onstop=f;try{r.m.stop()}catch(e){f()}setTimeout(f,900)})}
/* 한 말을 글로 받고, 어색한 문장만 최대 셋 고쳐 온다. {t:한 말, f:[{o:한 말, x:고친 말, w:이유}]}   안 되면 null(고쳐 주기 없이 그대로 진행) */
const SRV=!!window.__kitSrv;      /* 서버에 /line/talk 을 올리면 true 로. 그 전에는 고쳐 주기 없이 진행하고 녹음도 보내지 않는다 */
async function polish(o,q,id,n){if(window.__kitTalk)return window.__kitTalk(APP,id,n);if(!SRV||!o||!o.blob||o.s<3)return null;const c=new AbortController(),tm=setTimeout(()=>c.abort(),25000);try{const r=await fetch(API+'/line/talk?sid='+SID+'&q='+encodeURIComponent(q),{method:'POST',headers:{'Content-Type':o.blob.type||'audio/webm'},body:o.blob,signal:c.signal});if(!r.ok)return null;const j=await r.json();return j&&j.t&&Array.isArray(j.f)?j:null}catch(e){return null}finally{clearTimeout(tm)}}
const wd=s=>String(s||'').toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean),said=(x,t)=>{const a=wd(x),b=wd(t);if(!a.length)return false;let p=Array(b.length+1).fill(0);for(const w of a){const q=[0];for(let i=0;i<b.length;i++)q.push(w===b[i]?p[i]+1:Math.max(p[i+1],q[i]));p=q}return p[b.length]/a.length>=.87};
const fixes=(j,past)=>{const L=j?j.f:[];return (past&&past.length?`<h2>고친 문장, 이번에는</h2><ul class="fx done">${past.map(f=>`<li class="${said(f.x,j&&j.t)?'yes':''}"><b>${esc(f.x)}</b><small>${said(f.x,j&&j.t)?'말했어요':'아직이에요'}</small></li>`).join('')}</ul>`:'')+(j?(L.length?`<h2>이렇게 말하면 더 자연스러워요</h2><ul class="fx">${L.map(f=>`<li><s>${esc(f.o)}</s><b>${esc(f.x)}</b><small>${esc(f.w)}</small></li>`).join('')}</ul>`:past&&past.length?'':'<h2>고칠 문장이 없어요</h2>')+`<details class="tx"><summary>내가 한 말 전부 보기</summary><p>${esc(j.t)}</p></details>`:'')},
keep=(j,q)=>{if(j&&j.f.length)put('f:'+uid(),{a:APP,q,f:j.f.map(f=>[f.o,f.x])})},busy=()=>ui(`<div class="panel"><div class="sheet bz"><span class="dots"><i></i><i></i><i></i></span><p>한 말을 글로 옮기고 있어요</p></div></div>`),pins=(f,x)=>f&&f.length||x?`<div class="pins">${(f||[]).map(f=>`<span>${esc(f.x)}</span>`).join('')}${x?`<span class="g">${esc(x)}</span>`:''}</div>`:'';
/* ───── 그림 ───── */
function frame(img,view){$('app').innerHTML=`<div class="sc" id="sc"><img src="img/${img}" alt=""><div id="on"></div></div><div class="dim" id="dim"></div><div id="ui"></div>`;V=view||{};fit()}
function look(view){V=view||{};fit()}
function fit(){const s=$('sc');if(!s)return;const A=$('app');W=A.clientWidth;H=A.clientHeight;const v=typeof V==='function'?V(W,H):V,w=Math.max(W,H*900/1950),h=w*1950/900,z=v.z||1,x=v.x??.5;let y=-(v.y||0)*h*z;y=Math.min(0,Math.max(H-h*z,y));const m=(w*z-W)/2,dx=-w/2+Math.max(-m,Math.min(m,(.5-x)*w*z));s.style.width=w+'px';s.style.height=h+'px';s.style.transform=`translate(${dx}px,${y}px) scale(${z})`;s.style.setProperty('--w',w+'px');K.onfit&&K.onfit(w,h,z,y)}
addEventListener('resize',fit);
const ui=h=>{$('ui').innerHTML=h;$('app').scrollTop=0;scrollTo(0,0)},top=(r,b)=>`<div class="top"><button class="ib" data-a="home">${IC.back}${b||'그만하기'}</button><span>${r||''}</span></div>`,fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
/* ───── 누르고 말하기 ───── */
let t0=0,cb=null,txt='',gate=null;const hold=(t,f,g)=>{cb=f;txt=t;gate=g||null;return `<button class="btn hold" data-h="1">${esc(t)}</button>`};
const down=b=>{if(t0)return;ac();if(gate&&gate(b)===false)return;au.pause();t0=performance.now();b.classList.add('on');b.textContent='말하는 중';rec()},up=async()=>{if(!t0)return;t0=0;const f=cb,b=document.querySelector('.hold');if(b){b.classList.remove('on');b.textContent=txt}const o=await end();if(o&&o.s>=.35&&f)f(o)};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-h]');if(b){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}down(b)}});for(const x of ['pointerup','pointercancel'])document.addEventListener(x,up);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.hold'))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||/INPUT/.test(e.target.tagName))return;const b=document.querySelector('[data-h],[data-a=talk]:not([disabled]),[data-a=stop]');if(!b)return;e.preventDefault();b.dataset.h?down(b):b.click()});document.addEventListener('keyup',e=>{if(e.code==='Space'&&t0){e.preventDefault();up()}});
/* ───── 눌러서 시작하고 눌러서 끝내기(길게 말하기) ───── */
let T1=0,iv=0;const start=async()=>{ac();au.pause();T1=performance.now();clearInterval(iv);iv=setInterval(()=>{const e=$('tm');if(!e)return clearInterval(iv);const s=(performance.now()-T1)/1000;e.textContent=fmt(s);if(s>=120){clearInterval(iv);const b=document.querySelector('[data-a=stop]');b&&b.click()}},200);const ok=await arm();if(T1)rec(ok?x=>{const e=$('lv');if(e)e.style.width=(x*100)+'%'}:null)},stop=async()=>{clearInterval(iv);const s=(performance.now()-T1)/1000;T1=0;const o=await end()||{};o.s=s;drop();return o},quit=()=>{clearInterval(iv);T1=0;t0=0;if(R){clearInterval(R.iv);try{R.m&&R.m.stop()}catch(e){}R=null}drop();au.pause()};
/* ───── 네 점에 맞춰 붙이기 ───── */
function quad(el,w,h,p){const [a,b,c,d]=p,[x0,y0]=a,[x1,y1]=b,[x3,y3]=c,[x2,y2]=d,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,q=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/q,k=(dx1*dy3-dx3*dy1)/q,A=x1-x0+g*x1,B=x3-x0+k*x3,E=y1-y0+g*y1,F=y3-y0+k*y3;el.style.cssText+=`;position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform-origin:0 0;transform:matrix3d(${A/w},${E/w},0,${g/w},${B/h},${F/h},0,${k/h},0,0,1,0,${x0},${y0},0,1)`}
/* ───── 시작 ───── */
async function boot(files,f){try{const st=await fetch('../students.json',{cache:'no-store'}).then(r=>r.json()),me=st[SID];if(!me||!me.a.includes(APP)){$('app').innerHTML='<p class="msg">아직 열리지 않은 화면이에요.</p>';return}
  const L=await Promise.all(files.map(x=>fetch(x,{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()})));try{localStorage.setItem('dewb:seen:solo:'+SID+':'+APP,Date.now())}catch(e){}f(...L,me);if(document.fonts)document.fonts.ready.then(fit);if(window.DEWBSync&&window.DEWBSync.ready)window.DEWBSync.ready.then(()=>K.onsync&&K.onsync())}
  catch(e){$('app').innerHTML='<p class="msg">불러오지 못했어요.<br>다시 열어 주세요.</p>'}}
const K={$,esc,IC,ac,beep,bell,good,bad,say,hush,frame,look,fit,ui,top,head,fmt,hold,start,stop,quit,quad,arm,drop,rec,end,polish,fixes,keep,busy,pins,said,boot,D,put,push,day,uid,item,mark,today,plan,save,finish,stuck,words,mine,SID,APP,get canHear(){return !!(M||TEST())},
  act(A){document.addEventListener('click',e=>{const k=e.target.closest('[data-kit]');if(k){k.dataset.kit==='notes'?notes():($('notes').remove(),A.home&&A.home());return}const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b.dataset.v,b)});document.addEventListener('visibilitychange',()=>{if(document.hidden){up();if(K.onhide)K.onhide()}})}};return K})();
