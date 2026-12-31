/* Speaking Test Room — 토익스피킹 11문제를 실제 시간 그대로 말해 보는 방.
   학생: ?s=폴더   Brian 확인용: ?s=폴더&view=brian   열어 줄 학생은 students.json (from = 오늘의 11번이 시작하는 날)
   문제는 test.json, 읽어 주는 소리는 a/. 답은 본인 기기에 두었다가 '보내기'를 눌렀을 때만 서버로 간다.
   기록 dewb:qprog:test:{폴더} → r:번호 {t, m:q11|part|full, s:세트, p:파트, q:질문, a:{문제:[쓴 초, 말한 초, 음성 1/0]}, c:[스스로 확인], h:[어려웠던 문제]} · f:번호 {t, x:Brian 한마디}
   음성 이름 test-{번호}-{문제} (서버에 30일) */
(function(){
'use strict';
const API='https://dewb-talk.khbk0901.workers.dev',Q=new URLSearchParams(location.search),SID=(Q.get('s')||'').replace(/[^a-z0-9-]/g,''),BRIAN=Q.get('view')==='brian';
const KEY='dewb:qprog:test:'+SID,CUR='dewb:seen:test:cur:'+SID,SEEN='dewb:seen:test:'+SID,$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pj=s=>{try{return JSON.parse(s)||{}}catch(e){return {}}},ls=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else if(v!==undefined)localStorage.setItem(k,JSON.stringify(v));return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const mm=s=>{s=Math.max(0,Math.ceil(s-1e-6));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},KEEP=29*86400000,X=+window.__testX||1;
const I={back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',list:'<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>',stop:'<svg viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',ear:'<svg viewBox="0 0 48 48"><path d="M8 27v-3a16 16 0 0 1 32 0v3M8 27h5v11h-3a3 3 0 0 1-3-3v-7zM40 27h-5v11h3a3 3 0 0 0 3-3v-7z"/></svg>'};
const PART={1:{n:'Q1–2',t:'Read a text aloud',q:[1,2]},3:{n:'Q3–4',t:'Describe a picture',q:[3,4]},5:{n:'Q5–7',t:'Respond to questions',q:[5,6,7]},8:{n:'Q8–10',t:'Use the information',q:[8,9,10]},11:{n:'Q11',t:'Express an opinion',q:[11]}},ORDER=[1,3,5,8,11],pOf=n=>n<3?1:n<5?3:n<8?5:n<11?8:11;
const PREP=n=>n<5||n===11?45:3,SPEAK=n=>[0,45,45,30,30,15,15,30,15,15,30,60][n];
const CHECK=['처음 5초 안에 입장을 말했다','이유가 두 개 나왔다','예시 하나를 끝까지 말했다','마지막 문장을 다 끝냈다'],CSHORT=['5초 안에 입장','이유 두 개','예시 하나','마지막 문장'];
let D={},T=null,WHO=null,S={v:'home',m:'q11',p:1},tm;
const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,2600)};
const kst=t=>new Date((t||Date.now())+9*3600000).toISOString().slice(0,10),dn=s=>Math.round(Date.parse(s+'T00:00:00Z')/86400000);
const qToday=()=>{const n=T.q11.length;return (((dn(kst())-dn(WHO.from)+(S.sk||0))%n)+n)%n};
const when=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(t));

/* ───── 기록 ───── */
const rd=()=>{try{return pj(localStorage.getItem(KEY))}catch(e){return {}}};
function put(k,v){D=rd();v.t=Math.max(Date.now(),((D[k]||{}).t||0)+1);D[k]=v;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}try{window.DEWBSync&&window.DEWBSync.push()}catch(e){}}
const runs=()=>Object.keys(D).filter(k=>k.startsWith('r:')&&D[k].a).map(k=>Object.assign({id:k.slice(2)},D[k])).sort((a,b)=>b.t-a.t),fb=id=>(D['f:'+id]||{}).x?D['f:'+id]:null;
const news=()=>{const at=+ls(SEEN)||0;return runs().filter(r=>fb(r.id)&&fb(r.id).t>at).length};
/* 답 음성은 이 기기의 IndexedDB에 둔다(휴대폰이 꺼지거나 새로 열려도 답이 남게) */
let DBP=null;const mem={};
const db=()=>DBP||(DBP=new Promise((y,n)=>{const r=indexedDB.open('dewb-test',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)}));
async function keep(k,b){mem[k]=b;try{const d=await db();await new Promise((y,n)=>{const t=d.transaction('a','readwrite');t.objectStore('a').put(b,k);t.oncomplete=y;t.onerror=()=>n(t.error)})}catch(e){}}
async function get(k){if(mem[k])return mem[k];try{const d=await db();return await new Promise(y=>{const r=d.transaction('a').objectStore('a').get(k);r.onsuccess=()=>y(r.result||null);r.onerror=()=>y(null)})}catch(e){return null}}
async function sweep(){try{const d=await db(),t=d.transaction('a','readwrite'),o=t.objectStore('a'),r=o.getAllKeys(),live=runs().map(x=>x.id).concat((ls(CUR)||{}).id||[]);r.onsuccess=()=>r.result.forEach(k=>{const id=String(k).split('/')[0];if(!live.includes(id)||parseInt(id,36)<Date.now()-KEEP)o.delete(k)})}catch(e){}}

/* ───── 소리 ───── */
let AC=null,PLR=null;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state!=='running')AC.resume().catch(()=>{});return AC}
function beep(n){if(!ac())return;for(let i=0;i<n;i++){const t=AC.currentTime+.02+i*.26,o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.01);g.gain.setValueAtTime(.22,t+.15);g.gain.linearRampToValueAtTime(0,t+.2);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.22)}}
const SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function unlock(){ac();if(!PLR){PLR=new Audio();PLR.preload='auto'}PLR.src=SIL;const p=PLR.play();if(p)p.catch(()=>{})}
let VO=0;const hush=()=>{VO++;if(PLR){try{PLR.pause()}catch(e){}}};
function voice(k){const me=++VO;return new Promise(y=>{const a=PLR||(PLR=new Audio());let done=false,w=null;const end=()=>{if(done)return;done=true;clearInterval(w);if(a.onended===end)a.onended=null;if(a.onerror===end)a.onerror=null;y(me===VO)};a.onended=end;a.onerror=end;a.src='a/'+k+'.mp3';const p=a.play();if(p)p.catch(end);const t0=Date.now();w=setInterval(()=>{if(me!==VO||Date.now()-t0>45000)end()},200)})}
/* 마이크 + 말한 시간 재기 */
let ST=null,REC=null,AN=null,BUF=null,H=null;
async function micOn(){if(ST&&ST.getAudioTracks().some(t=>t.readyState==='live'))return ST;ST=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});return ST}
function micOff(){if(ST){ST.getTracks().forEach(t=>t.stop());ST=null}AN=null}
function meter(){const a=ac();if(!a||!ST)return;const s=a.createMediaStreamSource(ST);AN=a.createAnalyser();AN.fftSize=1024;s.connect(AN);BUF=new Float32Array(1024);H={nf:-55,on:false,off:0,talk:0,lv:0,w:[0,0,0,0],wi:0,wt:0,sm:-60}}
function hear(dt){if(window.__testLevel){H=H||{talk:0,lv:0};const v=window.__testLevel();H.lv=v;if(v>.2)H.talk+=dt;return}if(!AN||!H)return;if(AC.state!=='running'){H.no=(H.no||0)+dt;return}AN.getFloatTimeDomainData(BUF);let s=0;for(const x of BUF)s+=x*x;const d=10*Math.log10(s/BUF.length+1e-10);H.sm+=(d-H.sm)*Math.min(1,dt*(d>H.sm?20:11));const m=H.sm;H.wt+=dt;if(H.wt>1.5){H.wt=0;H.wi=(H.wi+1)%4;H.w[H.wi]=m}else H.w[H.wi]=Math.min(H.w[H.wi],m);H.nf=Math.max(-75,Math.min(...H.w)+1);const up=m>Math.max(H.nf+(H.on?6:9),-58);if(up){H.on=true;H.off=0}else if(H.on&&(H.off+=dt)>.3)H.on=false;if(H.on)H.talk+=dt;H.lv+=((up?Math.min(1,Math.max(0,(d-H.nf-4)/30)):0)-H.lv)*Math.min(1,dt*(up?18:6))}
const MIME=()=>{const M=window.MediaRecorder;if(!M)return null;for(const t of ['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm'])if(M.isTypeSupported&&M.isTypeSupported(t))return t;return ''};
function recStart(){const t=MIME();if(t===null||!ST)return false;try{const c=[],r=new MediaRecorder(ST,Object.assign({audioBitsPerSecond:40000},t?{mimeType:t}:{}));r.ondataavailable=e=>{if(e.data&&e.data.size)c.push(e.data)};REC={r,c,p:new Promise(y=>{r.onstop=()=>y(c.length?new Blob(c,{type:(r.mimeType||t||'audio/mp4').split(';')[0]}):null)})};r.start(1000);return true}catch(e){REC=null;return false}}
async function recStop(drop){const x=REC;REC=null;if(!x)return null;try{if(x.r.state!=='inactive')x.r.stop()}catch(e){}const b=await Promise.race([x.p,new Promise(y=>setTimeout(()=>y(null),2500))]);return drop?null:b}
let WL=null;const wake=async on=>{try{if(on){if(!WL&&navigator.wakeLock){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}else if(WL){const w=WL;WL=null;await w.release()}}catch(e){}};

/* ───── 화면 틀 ───── */
function stage(){$('app').innerHTML='<div class="back0"></div><div class="col" id="col"><div class="scene still" id="sc"><img src="img/booth.webp" alt=""><div class="mon" id="mon"></div></div><div class="dark"></div><div id="ui"></div></div>'}
function fit(){const a=$('app'),sc=$('sc');if(!sc||a.hidden)return;const W0=a.clientWidth,H0=a.clientHeight,W=Math.min(W0,Math.max(320,Math.round(H0*.64)),620);$('col').style.width=W+'px';$('col').classList.toggle('t',S.v!=='home');
  const z=S.v==='home'?1:1.19,w=Math.max(W*z,H0*900/1950),h=w*1950/900,p=document.querySelector('.panel'),ph=p?p.offsetHeight:0,mt=.2224*h,mb=.4782*h;let y=S.v==='home'?Math.min(0,Math.max(56-.205*h,H0-ph-22-mb)):Math.min(0,52-mt+Math.max(0,H0-196-.7095*h-52+mt)*.42);
  if(S.v==='result'){const s=document.querySelector('.sheet');y=Math.min(0,Math.max(H0-h,((s?s.offsetTop:H0*.34)+34)/2-(mt+mb)/2))}
  sc.style.width=w+'px';sc.style.height=h+'px';sc.style.setProperty('--u',(w/390).toFixed(4));sc.style.transform=`translate(-50%,${y.toFixed(1)}px)`;shrink()}
function shrink(){const m=$('mon'),t=m&&m.querySelector('.tx');if(!m)return;let f=S.v==='home'?15.5:15;m.style.setProperty('--mf',f);if(t)while(f>9.5&&(t.scrollHeight>t.clientHeight+1)){f-=.4;m.style.setProperty('--mf',f)}}
const mon=(h,c)=>{const m=$('mon');m.className='mon'+(c?' '+c:'');m.innerHTML=h;shrink()},ui=h=>{$('ui').innerHTML=h;fit()},top=(l,r)=>`<div class="top">${l||'<span></span>'}${r||'<span></span>'}</div>`;
const lab=(a,b)=>`<div class="lab"><span>${a}</span><span>${b||''}</span></div>`,say11=q=>`<p>${esc(q)}</p><p class="s">Give reasons or examples to support your opinion.</p>`;

/* ───── 첫 화면 ───── */
function home(){
  stop();D=rd();$('pap').hidden=true;$('app').hidden=false;S={v:'home',m:S.m||'q11',p:S.p||1,sk:S.sk||0};if(!$('sc'))stage();const n=runs().length,nw=news(),c=ls(CUR),un=c&&c.a&&Object.keys(c.a).length?c:null,full=un&&un.i<un.list.length;
  if(S.m==='q11')mon(lab('Question 11','오늘의 질문')+`<div class="tx">${say11(T.q11[qToday()])}</div>`);
  else if(S.m==='part')mon(`<div class="parts">${ORDER.map(p=>`<button data-p="${p}" class="${S.p===p?'on':''}" aria-pressed="${S.p===p}"><b>${PART[p].n}</b>${PART[p].t}</button>`).join('')}</div>`);
  else mon(lab('Question 1–11','13분쯤')+'<div class="tx"><p>열한 문제가 실제 시험 시간 그대로 이어져요.</p><p class="s">중간에 멈출 수 없으니 조용한 곳에서 이어폰을 끼고 시작하세요. 메모할 종이도 준비하고요.</p></div>');
  ui(top(`<a class="ib" href="../${SID}/foryou.html">${I.back}Just for you</a>`,n?`<button class="ib" data-a="past">${nw?`<i>${nw}</i>`:''}지난 답${I.list}</button>`:'')+
    `<div class="panel">${un?`<button class="note" data-a="resume">${full?`Question ${un.list[un.i]}부터 이어서 하기`:'아직 안 보낸 답이 있어요'}<span>${full?'이어서':'보기'}</span></button>`:''}<div class="seg" role="group" aria-label="연습 종류">${[['q11','오늘의 Q11'],['part','파트 하나'],['full','실전 11문제']].map(([k,t])=>`<button data-m="${k}" class="${S.m===k?'on':''}" aria-pressed="${S.m===k}">${t}</button>`).join('')}</div><button class="btn" data-a="start">시작하기</button><p class="fine">${S.m==='q11'?'준비 45초, 말하기 60초 <button data-a="other" style="margin-left:10px;color:var(--gold-l);font-weight:700;min-height:30px">다른 질문</button>':S.m==='part'?(S.p===8?'읽기 45초, 말하기 15초·15초·30초':S.p===5?'말하기 15초·15초·30초':`준비 45초, 말하기 ${SPEAK(PART[S.p].q[0])}초`):''}</p></div>`);
  $('sc').classList.add('still')}

/* ───── 시험 진행 ───── */
let RUN=0;const alive=n=>n===RUN&&S.v==='test';
function stop(){RUN++;hush();if(REC)recStop(true);micOff();wake(0);clearInterval(S.tk);S.tk=0}
async function begin(c){
  if(S.busy)return;S.busy=1;unlock();
  let mic=true;try{await micOn();micOff()}catch(e){mic=false}
  if(!mic&&!S.nomic){S.busy=0;const v=document.createElement('div');v.className='veil';v.id='veil';v.innerHTML='<h2>마이크가 꺼져 있어요</h2><p>주소창 왼쪽 아이콘에서 마이크를 허용하면 답이 녹음돼요.</p><button class="btn" data-a="retry">다시 시도</button><button class="btn2" data-a="nomic">녹음 없이 하기</button><button class="btn2" data-a="shutveil">닫기</button>';$('ui').appendChild(v);S.want=c||null;return}
  if(!c){const m=S.m,st=m==='full'?'a':'b';c={id:Date.now().toString(36),m,s:m==='q11'?'':st,p:m==='part'?S.p:0,q:m==='q11'?T.q11[qToday()]:'',n:m==='q11'?qToday():-1,list:m==='q11'?[11]:m==='part'?PART[S.p].q.slice():[1,2,3,4,5,6,7,8,9,10,11],i:0,a:{}};if(m==='part'&&S.p===11){c.s='a';c.q=T.sets.a.say}}
  ls(CUR,c);const o=S;S={v:'test',m:o.m,p:o.p,sk:o.sk,c,nomic:!mic};try{history.pushState({test:1},'')}catch(e){}wake(1);$('sc').classList.remove('still');flow(++RUN)}
const strict=()=>S.c.m==='full';
function qMon(n){const c=S.c,s=T.sets[c.s||'a'];const L=lab(`Question ${n}`,c.m==='full'?`${n} / 11`:PART[pOf(n)].t);
  if(n<3)return mon(L+`<div class="tx"><p>${esc(s.read[n-1])}</p></div>`);
  if(n<5){const p=s.pic[n-3];return mon(`<img src="img/${p.f}.webp" alt="Question ${n} picture"><small>Photo: ${esc(p.c)}</small>`,'pic')}
  if(n<8)return mon(L+`<div class="tx"><p class="s">${esc(s.talk.s)}</p><p>${S.showq===false?'':esc(s.talk.q[n-5])}</p></div>`);
  if(n<11){const x=s.info;return mon(`<div class="tx"><h3>${esc(x.t)}</h3><p class="de">${esc(x.d)}</p><table>${x.r.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div>`)}
  mon(L+`<div class="tx">${say11(c.q||s.say)}</div>`)}
const bar=(t,sp)=>top(`<button class="ib" data-a="quit">${I.back}그만하기</button>`,`<span class="ib">${S.c.m==='full'?`${S.n} / 11`:`Question ${S.n}`}</span>`)+`<div class="panel ${sp?'sp':''}"><div class="ph"><span class="l">${sp?'<i></i>':''}${t}</span><b id="ck"></b></div><div class="bar"><i id="br"></i></div>${sp?`<div class="lv" id="lv" aria-hidden="true">${'<i></i>'.repeat(15)}</div>${strict()?'':'<button class="btn2" data-a="done">다 말했어요</button>'}`:strict()?'':`<button class="btn" data-a="skip">${t==='Reading'?'다 읽었어요':'바로 말하기'}</button>`}</div>`;
function count(sec,run,tick){return new Promise(y=>{const t0=performance.now();S.skip=false;let last=t0,bl=0;const f=()=>{if(!alive(run)){clearInterval(S.tk);return y(-1)}const n=performance.now(),el=(n-t0)/1000*X,dt=(n-last)/1000*X;last=n;const left=Math.max(0,sec-el),c=$('ck'),b=$('br');if(c)c.textContent=mm(left);if(b)b.style.transform=`scaleX(${(left/sec).toFixed(4)})`;if(tick)tick(dt,left);if(left<=0||S.skip){clearInterval(S.tk);y(Math.min(sec,el))}};S.tk=setInterval(f,50);f()})}
async function listen(k,run,label){if(!alive(run))return;ui(top(`<button class="ib" data-a="quit">${I.back}그만하기</button>`,`<span class="ib">${S.c.m==='full'&&S.n?`${S.n} / 11`:''}</span>`)+`<div class="panel"><div class="lst">${I.ear}<span>${label||'Listen'}</span></div>${strict()?'':'<button class="btn" data-a="skip">넘어가기</button>'}</div>`);S.skip=false;const v=voice(k);await Promise.race([v,new Promise(y=>{const w=setInterval(()=>{if(S.skip||!alive(run)){clearInterval(w);hush();y()}},120);v.then(()=>clearInterval(w))})])}
const wait=ms=>new Promise(y=>setTimeout(y,ms/X));
async function flow(run){
  const c=S.c;
  while(alive(run)&&c.i<c.list.length){
    const n=c.list[c.i],p=pOf(n),st=c.s||'a',first=n===PART[p].q[0]||c.i===0||S.re;S.n=n;
    if(first&&c.m!=='q11'&&!S.re){S.n=n;mon(lab(PART[p].n,PART[p].t)+`<div class="tx"><p>${esc(T.dir[p])}</p></div>`);await listen('d'+p,run,'Directions');if(!alive(run))return}
    if(p===5&&(n===5||S.re)){S.showq=false;qMon(n);await listen(st+'-talk0',run,'');S.showq=true}
    if(p===8&&(n===8||S.re)){qMon(n);ui(bar('Reading'));const r=await count(45,run);if(r<0)return;await listen(st+'-info0',run,'');}
    S.re=false;if(!alive(run))return;
    qMon(n);
    if(p===5)await listen(`${st}-talk${n-4}`,run,'');
    if(p===8){await listen(`${st}-info${n-7}`,run,'');if(n===10&&alive(run)&&!S.skip){await wait(700);await listen(`${st}-info3`,run,'Question 10은 두 번 들려줘요')}}
    if(p===11)await listen(c.m==='q11'?'q'+String(c.n).padStart(2,'0'):'a-say',run,'');
    if(!alive(run))return;
    /* 준비 */
    const pr=PREP(n);ui(bar('Preparation'));let op=null;const open=()=>{if(op||S.nomic)return;op=micOn().catch(()=>null)};if(pr<5)open();
    const r=await count(pr,run,(d,left)=>{if(left<2.5)open()});if(r<0)return;open();if(op)await Promise.race([op,wait(1800)]);if(!alive(run))return micOff();
    /* 말하기: 삐 소리는 답 녹음에 안 들어가게 먼저 */
    beep(1);await wait(330);if(!alive(run))return micOff();const has=ST&&recStart();if(ST)meter();else if(window.__testLevel)H=null;if(!ST&&!window.__testLevel)H=null;
    ui(bar('Speaking',1));const L=[...document.querySelectorAll('#lv i')],used=await count(SPEAK(n),run,dt=>{hear(dt);const v=H?H.lv:0,t=performance.now()/90;L.forEach((e,i)=>{const k=1-Math.abs(i-7)/9;e.style.transform=`scaleY(${Math.max(.08,v*k*(.6+.4*Math.sin(t+i*1.7))).toFixed(3)})`})});
    if(used<0){return}const talk=H&&!(H.no>used*.3)?Math.min(used,H.talk):null;beep(2);const b=has?await recStop():null;micOff();if(!alive(run))return;
    if(b)await keep(c.id+'/'+n,b);c.a[n]=[Math.round(used*10)/10,talk==null?null:Math.round(talk*10)/10,b?1:0];c.i++;ls(CUR,c);if(c.i<c.list.length){ui(top(`<button class="ib" data-a="quit">${I.back}그만하기</button>`)+'<div class="panel"></div>');await wait(900)}}
  if(alive(run))result()}

/* ───── 결과 ───── */
const NAME=c=>c.m==='q11'?'Question 11':c.m==='full'?'실전 11문제':`${PART[c.p]?PART[c.p].n:''} ${PART[c.p]?PART[c.p].t:''}`;
const row=(c,n,x,pb)=>`<div class="q">${pb}<div class="t">Q${n}<small>${PART[pOf(n)].t}</small></div><div class="m"><div class="tr"><i style="width:${x[1]==null?0:Math.min(100,Math.round(x[1]/SPEAK(n)*100))}%"></i></div>${x[1]==null?mm(x[0]):`${mm(x[1])} / ${mm(SPEAK(n))}`}</div>`;
const pbtn=(id,n,has,srv)=>`<button class="pb" data-pl="${id}/${n}" ${srv?'data-srv="1"':''} ${has?'':'disabled'} aria-label="Question ${n} 듣기">${I.play}</button>`;
function result(){
  clearInterval(S.tk);wake(0);const c=S.c||ls(CUR);if(!c)return home();S.v='result';S.c=c;c.c=c.c||[0,0,0,0];c.h=c.h||[];const ns=Object.keys(c.a).map(Number).sort((a,b)=>a-b);if(!ns.length)return leave();
  if(ns.length===1&&ns[0]===11){const x=c.a[11];mon(`<div class="big"><span>Question 11</span><b>${mm(x[1]==null?x[0]:x[1])}</b><span>${x[1]==null?'동안 말했어요':'60초 중에 말한 시간'}</span></div>`);
    ui(top(`<button class="ib" data-a="later">${I.back}나중에 보내기</button>`)+`<div class="sheet"><div class="in"><div class="pl">${pbtn(c.id,11,x[2])}<div class="tr"><i id="pr" style="width:0"></i></div><b>${mm(x[0])}</b></div><h2>스스로 확인</h2>${CHECK.map((t,i)=>`<button class="ck" data-c="${i}" aria-pressed="${!!c.c[i]}"><i>${I.ok}</i>${t}</button>`).join('')}</div><div class="ft"><button class="btn dk" data-a="send">Brian에게 보내기</button><button class="btn2" style="box-shadow:none;color:#6B6248;margin-top:4px" data-a="redo">같은 질문 한 번 더</button></div></div>`)}
  else{mon('');ui(top(`<button class="ib" data-a="later">${I.back}나중에 보내기</button>`)+`<div class="sheet tall"><div class="in"><h2>${esc(NAME(c))}<small>막대는 말한 시간이에요.</small></h2>${ns.map(n=>row(c,n,c.a[n],pbtn(c.id,n,c.a[n][2]))+`<button class="hd" data-h="${n}" aria-pressed="${c.h.includes(n)}">어려움</button></div>`).join('')}</div><div class="ft"><button class="btn dk" data-a="send">Brian에게 보내기</button></div></div>`)}}
async function send(b){const c=S.c;b.disabled=true;b.textContent='보내는 중…';stopPlay();
  try{for(const n of Object.keys(c.a)){if(c.a[n][2]!==1)continue;const bl=await get(c.id+'/'+n);if(!bl){c.a[n][2]=0;continue}const r=await fetch(`${API}/audio/put?sid=${encodeURIComponent(SID)}&k=${encodeURIComponent('test-'+c.id+'-'+n)}`,{method:'POST',headers:{'Content-Type':(bl.type||'audio/mp4').split(';')[0]},body:bl});if(!r.ok)throw 0;c.a[n][2]=2;ls(CUR,c)}}
  catch(e){b.disabled=false;b.textContent='Brian에게 보내기';return toast('보내지 못했어요. 답은 이 휴대폰에 그대로 있어요.')}
  const a={};for(const n in c.a)a[n]=[c.a[n][0],c.a[n][1],c.a[n][2]===2?1:0];put('r:'+c.id,{m:c.m,s:c.s,p:c.p,q:c.q,a,c:c.m==='q11'||c.p===11?c.c:[],h:c.h});ls(CUR,null);toast('Brian에게 보냈어요.');leave()}

/* ───── 듣기 ───── */
let PA=null,PB=null;const URLS={};
function stopPlay(){if(PA){try{PA.pause()}catch(e){}PA=null}if(PB){PB.innerHTML=I.play;PB=null}const p=$('pr');if(p)p.style.width=0}
async function playAns(b){const same=PB===b;stopPlay();if(same)return;const k=b.dataset.pl,a=PA=new Audio();PB=b;b.innerHTML=I.stop;try{if(!URLS[k]){let bl=b.dataset.srv&&BRIAN?null:await get(k);if(!bl){const r=await fetch(API+'/audio/get',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:SID,k:'test-'+k.replace('/','-')})});if(!r.ok)throw 0;bl=await r.blob()}URLS[k]=URL.createObjectURL(bl)}if(PA!==a)return;a.src=URLS[k];a.onended=()=>{if(PA===a)stopPlay()};a.ontimeupdate=()=>{const p=$('pr');if(p&&S.c&&S.c.a[11])p.style.width=Math.min(100,a.currentTime/S.c.a[11][0]*100)+'%'};await a.play()}catch(e){if(PA===a){stopPlay();toast('소리를 불러오지 못했어요.')}}}

/* ───── 지난 답 · Brian 확인용 ───── */
const qText=(r,n)=>{const s=T.sets[r.s||'a'];return n===11?(r.q||s.say):n<3?s.read[n-1]:n<5?'사진: '+{market:'과일 가게',platform:'승강장',barista:'커피 만드는 사람',truck:'트럭과 지게차'}[s.pic[n-3].f]:n<8?s.talk.q[n-5]:s.info.q[n-8]};
function runCard(r){const old=Date.now()-parseInt(r.id,36)>KEEP,f=fb(r.id),ns=Object.keys(r.a).map(Number).sort((a,b)=>a-b),isN=BRIAN&&!f;
  return `<section class="run" data-id="${r.id}"><div class="hd0"><div>${esc(NAME(r))}${isN?'<i class="new" style="font-style:normal">NEW</i>':''}</div><span>${when(parseInt(r.id,36))}</span></div>${ns.length===1?`<p class="qt">${esc(qText(r,ns[0]))}</p>`:''}${f&&!BRIAN?`<div class="fb"><small>Brian</small>${esc(f.x)}</div>`:''}${ns.map(n=>row(r,n,r.a[n],pbtn(r.id,n,r.a[n][2]&&!old,1))+((r.h||[]).includes(n)?'<span class="hd" style="display:grid;place-items:center" aria-pressed="true">어려움</span>':'<span></span>')+'</div>'+(BRIAN&&ns.length>1?`<p class="qt">${esc(qText(r,n))}</p>`:'')).join('')}${(r.c||[]).length?`<div class="cs">${CSHORT.map((t,i)=>`<span class="${r.c[i]?'':'x'}">${r.c[i]?'✓':'✕'} ${t}</span>`).join('')}</div>`:''}${old?'<p class="no">음성은 30일 동안만 들을 수 있어요.</p>':''}${BRIAN?`<form><textarea rows="1" maxlength="600" placeholder="한마디 (학생 화면에 보여요)">${f?esc(f.x):''}</textarea><button type="submit">${f?'고치기':'보내기'}</button></form>`:''}</section>`}
function paper(t,back,body){$('app').hidden=true;const p=$('pap');p.hidden=false;p.innerHTML=`<div class="pap"><div class="pg">${back}<h1><u>${t}</u></h1>${body}</div></div>`;scrollTo(0,0)}
function past(){D=rd();paper('지난 답','<button class="bk" data-a="home">← Speaking Test Room</button>',runs().map(runCard).join('')||'<p>아직 보낸 답이 없어요.</p>');ls(SEEN,Date.now())}
async function call(b){const r=await fetch(API+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;return r.json()}
async function brian(){document.documentElement.lang='ko';try{D=pj(((await call({op:'get',sid:SID})).data||{})[KEY])}catch(e){$('app').innerHTML='<p class="msg">기록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</p>';return}
  /* 문제별로 말한 시간: 어디서 막히는지 한눈에 */
  const R=runs(),sum={};R.forEach(r=>{for(const n in r.a)if(r.a[n][1]!=null)(sum[pOf(+n)]=sum[pOf(+n)]||[]).push(r.a[n][1]/SPEAK(+n))});const ps=ORDER.filter(p=>sum[p]);
  paper(esc(WHO.n)+' · Speaking Test Room','<a class="bk" href="../teacher/?tab=write">← 진도 체크</a>',(ps.length>1?`<section class="run"><div class="hd0"><div>파트별로 말한 시간</div><span>주어진 시간 중에</span></div>${ps.map(p=>{const v=Math.round(sum[p].reduce((a,b)=>a+b,0)/sum[p].length*100);return `<div class="q" style="grid-template-columns:64px minmax(0,1fr) 44px"><div class="t">${PART[p].n}</div><div class="tr"><i style="width:${Math.min(100,v)}%"></i></div><div style="text-align:right;font-weight:700">${v}%</div></div>`}).join('')}</section>`:'')+(R.map(runCard).join('')||'<p>아직 온 답이 없어요.</p>'))}

/* ───── 누르기 ───── */
function leave(){if(history.state&&history.state.test)history.back();else home()}
const ACT={start(){begin()},retry(){const v=$('veil');if(v)v.remove();begin(S.want)},nomic(){const v=$('veil');if(v)v.remove();S.nomic=1;begin(S.want)},shutveil(){const v=$('veil');if(v)v.remove()},skip(){S.skip=true},done(){S.skip=true},home(){stopPlay();home()},past(){past()},quit(){if(S.c&&S.c.i>0&&S.c.m!=='q11'){stop();S.v='test';result()}else{ls(CUR,null);leave()}},later(){stopPlay();leave()},send(b){send(b)},other(){S.sk=(S.sk||0)+1;home()},
  resume(){const c=ls(CUR);if(!c)return home();if(c.i<c.list.length){S.re=1;begin(c)}else{S.c=c;S.v='test';$('sc').classList.remove('still');try{history.pushState({test:1},'')}catch(e){}result()}},
  redo(){const c=S.c;stopPlay();const n=Object.assign({},c,{id:Date.now().toString(36),i:0,a:{},c:[0,0,0,0]});S.busy=0;S.v='home';const h=history.state&&history.state.test;if(h)S.nopush=1;begin(n)},cont(){const v=$('veil');if(v)v.remove();S.busy=0;unlock();S.v='test';wake(1);S.re=1;flow(++RUN)}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.a)ACT[d.a]&&ACT[d.a](b);else if(d.m){S.m=d.m;home()}else if(d.p){S.p=+d.p;home()}else if(d.pl)playAns(b);
  else if(d.c){const i=+d.c;S.c.c[i]=S.c.c[i]?0:1;b.setAttribute('aria-pressed',!!S.c.c[i]);ls(CUR,S.c)}
  else if(d.h){const n=+d.h,h=S.c.h,k=h.indexOf(n);k<0?h.push(n):h.splice(k,1);b.setAttribute('aria-pressed',k<0);ls(CUR,S.c)}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,id=f.closest('.run').dataset.id,x=f.querySelector('textarea').value.trim(),b=f.querySelector('button');if(!x)return;b.disabled=true;const v={t:Math.max(Date.now(),((D['f:'+id]||{}).t||0)+1),x};try{const j=await call({op:'put',sid:SID,data:{[KEY]:JSON.stringify({['f:'+id]:v})}});if(!j.ok)throw 0;D['f:'+id]=v;b.textContent='고치기';const n=f.closest('.run').querySelector('.new');if(n)n.remove();toast('보냈어요. 학생 화면에 보여요.')}catch(x){toast('저장하지 못했어요. 다시 눌러 주세요.')}b.disabled=false});
window.addEventListener('popstate',()=>{stopPlay();stop();home()});window.addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden||S.v!=='test')return;stop();S.v='test';const v=document.createElement('div');v.className='veil';v.id='veil';v.innerHTML=`<h2>멈췄어요</h2><p>화면을 벗어나서 이 문제는 처음부터 다시 해요.</p><button class="btn" data-a="cont">Question ${S.n}부터 이어서</button><button class="btn2" data-a="quit">그만하기</button>`;const o=$('veil');if(o)o.remove();$('ui').appendChild(v)});

/* ───── 시작 ───── */
(async()=>{try{const st=await fetch('students.json',{cache:'no-store'}).then(r=>r.json());WHO=st[SID];if(WHO)T=await fetch('test.json',{cache:'no-store'}).then(r=>r.json())}catch(e){$('app').innerHTML='<p class="msg">불러오지 못했어요. 다시 열어 주세요.</p>';return}
  if(!WHO){$('app').innerHTML='<p class="msg">아직 열리지 않은 화면이에요.</p>';return}
  if(BRIAN)return brian();home();sweep();if(document.fonts)document.fonts.ready.then(fit);window.__TEST={get S(){return S},rd,runs,stop};
  if(window.DEWBSync&&window.DEWBSync.ready)window.DEWBSync.ready.then(()=>{if(S.v==='home'&&!$('app').hidden)home()})})();
})();
