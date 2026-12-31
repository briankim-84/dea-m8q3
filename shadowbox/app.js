/* Shadowboxing — 주제 하나를 놓고 혼자 말해 보는 연습.
   학생: ?s=폴더   Brian 확인용: ?s=폴더&view=brian
   열어 줄 학생은 students.json에 한 줄, 주제 묶음은 packs/이름.json. 기록 형식은 core.js 맨 위에.
   마이크는 이 화면에서 소리 크기만 재고, 녹음하거나 보내지 않는다. */
(function(){
'use strict';
const API='https://dewb-talk.khbk0901.workers.dev';
const Q=new URLSearchParams(location.search),SID=(Q.get('s')||'').replace(/[^a-z0-9-]/g,''),BRIAN=Q.get('view')==='brian';
const KEY=BOX.key(SID),SEEN=BOX.seenKey(SID);
const $=i=>document.getElementById(i),pj=BOX.pj,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LEN={s:{n:'Short',r:[120,60]},r:{n:'Regular',r:[180,120,60]},l:{n:'Long',r:[240,180,120]}},THINK=60,REST=60,WORD=['','one','two','three','four'];
const mmss=s=>{s=Math.max(0,Math.ceil(s-1e-6));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const I={back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',list:'<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>',
  on:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10H4zM17 9a4 4 0 0 1 0 6M19.5 6.500a8 8 0 0 1 0 11"/></svg>',off:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10H4zM17 10l4 4M21 10l-4 4"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z"/></svg>'};
let NAME='',PACK={topics:[]},D={},tm;
const dev=(k,v)=>{try{if(v!==undefined)localStorage.setItem('dewb:seen:'+k,JSON.stringify(v));return JSON.parse(localStorage.getItem('dewb:seen:'+k))}catch(e){return null}};
const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,2100)};

/* ───── 기록 ───── */
const rd=()=>{try{return pj(localStorage.getItem(KEY))}catch(e){return {}}};
let MEM=null;
function put(k,v){D=MEM||rd();v.t=Math.max(Date.now(),((D[k]||{}).t||0)+1);D[k]=v;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){MEM=D}return v}
const push=()=>{try{window.DEWBSync&&window.DEWBSync.push()}catch(e){}};
const calc=()=>BOX.calc(D,PACK,Date.now());
const seen=()=>{try{return pj(localStorage.getItem(SEEN))}catch(e){return {}}},setSeen=o=>{try{localStorage.setItem(SEEN,JSON.stringify(Object.assign(seen(),o)))}catch(e){}};
const answered=()=>BOX.stuck(D).filter(s=>s.a),news=()=>answered().filter(s=>s.at>(+seen().a||0)).length;
const day=t=>new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',month:'short',day:'numeric'}).format(new Date(t));

/* ───── 소리 ───── */
let AC=null,OUT=null;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();OUT=AC.createGain();OUT.gain.value=.5;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination)}if(AC.state!=='running')AC.resume().catch(()=>{});return AC}
const muted=()=>dev('boxmute')===1;
const RIS=[[.56,1,1],[.561,.67,.9],[.92,1,.65],[.9217,1.8,.55],[1.19,2.67,.325],[1.7,1.67,.35],[2,1.46,.25],[2.74,1.33,.2],[3,1.33,.15],[3.76,1,.1],[4.07,1.33,.075]];
function ding(t){const a=AC;RIS.forEach(([r,g,d])=>{const o=a.createOscillator(),v=a.createGain();o.frequency.value=980*r;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*.05,t+.002);v.gain.exponentialRampToValueAtTime(.00008,t+2.3*d+.05);o.connect(v);v.connect(OUT);o.start(t);o.stop(t+2.4*d+.1)});burst(t,.012,5200,.16)}
let NB=null;function burst(t,d,f,g){const a=AC;if(!NB){NB=a.createBuffer(1,a.sampleRate*.3,a.sampleRate);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=a.createBufferSource(),b=a.createBiquadFilter(),v=a.createGain();s.buffer=NB;b.type='bandpass';b.frequency.value=f;b.Q.value=1.1;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(v);v.connect(OUT);s.start(t);s.stop(t+d+.02)}
const bell=n=>{if(muted()||!ac())return;for(let i=0;i<n;i++)ding(AC.currentTime+.03+i*.36)};
const clap=()=>{if(muted()||!ac())return;for(let i=0;i<3;i++){burst(AC.currentTime+.02+i*.17,.05,1900,1.1);burst(AC.currentTime+.02+i*.17,.03,900,.8)}};
const thud=()=>{if(muted()||!ac())return;const t=AC.currentTime,o=AC.createOscillator(),v=AC.createGain();o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(46,t+.13);v.gain.setValueAtTime(.9,t);v.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(v);v.connect(OUT);o.start(t);o.stop(t+.22);burst(t,.05,340,.7)};

/* ───── 마이크: 크기만 잰다 ───── */
const VAD=()=>({nf:-62,sm:-62,w:[0,0,0,0],wi:0,wt:0,on:false,raw:0,off:0,t:0,talk:0,pmax:0,run:0,lv:0,hit:0,pk:-90});
function hear(s,db,dt,count){                       /* db=지금 크기, dt=지난 초, count=말한 시간·침묵을 셀지 */
  s.sm+=(db-s.sm)*Math.min(1,dt*(db>s.sm?20:11));const m=s.sm;                     /* 순간순간 튀는 잡음은 고르게 */
  s.wt+=dt;if(s.wt>1.5){s.wt=0;s.wi=(s.wi+1)%4;s.w[s.wi]=m}else s.w[s.wi]=Math.min(s.w[s.wi],m);s.nf=Math.max(-75,Math.min(...s.w)+1);   /* 주변 소리(바닥) = 지난 6초 동안 제일 조용했던 크기 */
  const up=m>Math.max(s.nf+(s.on?6:9),-60);s.raw=up?s.raw+dt:0;s.hit=0;
  if(up&&(s.on||s.raw>=.06)){if(db>s.pk+5)s.hit=Math.min(1,(db-s.nf)/34);s.on=true;s.off=0}else if(s.on){s.off+=dt;if(s.off>=.26)s.on=false}
  s.pk+=(db-s.pk)*Math.min(1,dt*(db>s.pk?26:9));s.lv+=((up?Math.min(1,Math.max(0,(db-s.nf-4)/30)):0)-s.lv)*Math.min(1,dt*(up?18:6));
  if(!count){s.run=0;return s}
  s.t+=dt;if(s.on)s.talk+=dt;
  if(up&&s.on){s.pmax=Math.max(s.pmax,s.run);s.run=0}else s.run+=dt;
  return s}
let MIC=null;                                        /* {st,an,buf} 또는 {no:1} */
async function micOn(){
  if(MIC&&MIC.st&&MIC.st.getAudioTracks().some(t=>t.readyState==='live'))return MIC;
  try{if(!navigator.mediaDevices||!ac())throw 0;
    const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}}),a=ac(),src=a.createMediaStreamSource(st),hp=a.createBiquadFilter(),lp=a.createBiquadFilter(),an=a.createAnalyser();
    hp.type='highpass';hp.frequency.value=130;lp.type='lowpass';lp.frequency.value=4200;an.fftSize=1024;src.connect(hp);hp.connect(lp);lp.connect(an);MIC={st,an,src,buf:new Float32Array(1024)}}
  catch(e){MIC={no:1}}return MIC}
function micOff(){if(MIC&&MIC.st){MIC.st.getTracks().forEach(t=>t.stop());try{MIC.src.disconnect()}catch(e){}}MIC=null}
function level(){if(window.__boxLevel)return window.__boxLevel();if(!MIC||MIC.no||AC.state!=='running')return null;const b=MIC.buf;MIC.an.getFloatTimeDomainData(b);let s=0;for(let i=0;i<b.length;i++)s+=b[i]*b[i];return 10*Math.log10(s/b.length+1e-10)}
let WL=null;const wake=async on=>{try{if(on){if(!WL&&navigator.wakeLock)WL=await navigator.wakeLock.request('screen').then(w=>{w.addEventListener('release',()=>{WL=null});return w})}else if(WL){const w=WL;WL=null;await w.release()}}catch(e){}};

/* ───── 무대 ───── */
const RING='M450 1417A322 90 0 1 1 449.9 1417';
let S={v:'home'},FY=0;
function stage(){$('app').innerHTML=`<div id="stage"><div class="scene" id="scene"><div class="far" id="far"><img class="bgi" src="img/bg.webp" alt=""><svg class="floor" viewBox="0 0 900 1950" aria-hidden="true"><path class="gl" id="rgl" d="${RING}" pathLength="100"/><path class="rg" id="rg" d="${RING}" pathLength="100"/></svg><div class="bag" id="bag" data-a="swing"><img src="img/bag.webp" alt=""></div></div><img class="near" src="img/close.webp" alt=""><div class="cardtx" id="card"></div></div><div class="shade"></div><div class="shade r"></div></div><div id="ui"></div>`}
/* 첫 화면은 카드 아래쪽이 조작 칸에 걸리지 않게, 라운드는 샌드백 끈부터 바닥 금색 원까지 한눈에 들어오게 맞춘다 */
function fit(){const a=$('app'),sc=$('scene');if(!sc)return;const W=a.clientWidth,H=a.clientHeight,w=Math.max(W,H*900/1950),h=w*1950/900,p=a.querySelector('.panel'),ph=p?p.offsetHeight:200;let y;
  if(S.v==='round'){const z=Math.max(1,Math.min(1.31*W/w,(H-152)/(.5185*h))),yc=H-94-.3185*h*z;y=yc-.5005*h;sc.style.setProperty('--z',z.toFixed(3));const c=$('ck');if(c){c.style.top=(yc+.2725*h*z).toFixed(1)+'px';c.style.setProperty('--k',Math.min(1.25,h*z/1115).toFixed(3))}}
  else y=Math.min(0,Math.max(H-h,H-ph-16-.6649*h));
  sc.style.width=w+'px';sc.style.height=h+'px';sc.style.setProperty('--u',w/390);sc.style.transform=`translate(-50%,${y.toFixed(1)}px)`;sc.style.transition=S.v==='round'?'transform 1.25s cubic-bezier(.6,.02,.16,1)':'none'}
const cls=on=>$('app').classList.toggle('on-round',on);
function cardMain(T,stamp){const l=T.t.length>21;const v=voiceOf(T.id);
  $('card').innerHTML=`<div class="from">From Brian</div><h1 class="${l?'l':''}">${esc(T.t)}</h1><p class="q ${T.q.length>104?'l':''}">${esc(T.q)}</p>${v?`<button class="vo" data-a="voice">${I.play}<span>${mmss(v.s||1)}</span></button>`:''}${stamp?`<svg class="fin" viewBox="0 0 100 60" aria-label="Done"><rect x="3" y="3" width="94" height="54" rx="7" fill="none" stroke="#2E7D5B" stroke-width="4"/><text x="50" y="41" text-anchor="middle" font-family="Nanum Pen Script" font-size="38" fill="#2E7D5B">Done</text></svg>`:''}`}
const voiceOf=id=>{const v=D['v:'+id];return v&&v.s&&Date.now()-v.t<BOX.KEEP?v:null};
const ui=h=>{$('ui').className='';$('ui').innerHTML=h};
const top=(l,r)=>`<div class="top">${l||'<span></span>'}${r||'<span></span>'}</div>`;

/* ───── 첫 화면 ───── */
function home(){
  stopRun();S={v:'home',m:S.m||dev('boxlen')||'r'};D=MEM||rd();if($('pg').innerHTML){$('pg').innerHTML='';$('app').hidden=false}if(!$('scene'))stage();cls(false);
  const c=calc(),n=news(),past=c.done.length,back=`<a class="ib" href="../${SID}/foryou.html">${I.back}Just for you</a>`,R=past?`<button class="ib" data-a="past">${n?`<span class="dot">${n}</span>`:''}Past rounds${I.list}</button>`:'';
  let id=c.cur,doneNow=null;
  if(!id&&c.done.length){doneNow=c.done.slice().sort((a,b)=>D['d:'+b].t-D['d:'+a].t)[0];id=doneNow}
  S.id=id;S.redo=!!doneNow;
  if(!id){$('card').innerHTML=`<div class="from">From Brian</div><h1>Next one's coming</h1><p class="q">Brian is picking your first topic.</p>`;ui(top(back,R)+'<div class="panel"></div>');fit();return}
  const T=c.T[id],g=D['g:'+id],d=D['d:'+id];S.T=T;cardMain(T,!!doneNow);
  if(c.cur)setSeen({id:c.cur,t:Date.now()});
  const live=g&&g.r&&g.r.length&&LEN[g.m]&&g.r.length<LEN[g.m].r.length&&(+g.t)>(d?+d.t:0)&&Date.now()-g.t<12*3600000?g:null;S.live=live;
  const next=doneNow?(c.next?`Next topic opens ${c.at-Date.now()<9*3600000&&new Date(c.at+9*3600000).getUTCDate()===new Date(Date.now()+9*3600000).getUTCDate()?'today':'tomorrow'} at 8 a.m.`:'Brian is picking the next one.'):'';
  const seg=`<div class="seg" role="group" aria-label="Length">${Object.entries(LEN).map(([k,x])=>`<button data-m="${k}" class="${k===S.m?'on':''}" aria-pressed="${k===S.m}"><b>${x.n}</b><span>${x.r.map(s=>s/60).join(' · ')} min</span></button>`).join('')}</div>`;
  ui(top(back,R)+`<div class="panel">${live?`<div class="row"><button class="btn" data-a="cont">Round ${live.r.length+1} · ${mmss(LEN[live.m].r[live.r.length])}</button><button class="btn2" data-a="start">Start over</button></div>`:
    seg+`<div class="row"><button class="btn" data-a="start">${doneNow?'Go again':'Start'}</button>${doneNow||c.queue.length<1?'':'<button class="btn2" data-a="pass">Pass</button>'}</div>`}<p class="fine">${next||'Nothing is recorded. The mic only moves the bag.'}</p></div>`);
  fit()}

/* ───── 생각하는 1분 ───── */
async function begin(cont){
  if(S.busy)return;S.busy=1;stopVoice();ac();wake(1);const m=cont?S.live.m:S.m;if(!cont)dev('boxlen',m);
  await micOn();if(!$('scene'))return;
  S={v:'think',id:S.id,T:S.T,m,i:cont?S.live.r.length:0,r:cont?S.live.r.slice():[],left:THINK,nu:0,vad:VAD(),use:null};
  try{history.pushState({box:1},'')}catch(e){}if(cont)return round();
  $('card').innerHTML=`<div class="from">Think first</div><ul class="ang">${angles(S.T).map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`;
  ui(top(`<button class="ib" data-a="quit">${I.back}Back</button>`)+`<div class="panel"><div class="think"><b id="ck">1:00</b></div><div class="row" style="margin-top:0"><button class="btn" data-a="ready">I'm ready</button></div><p class="fine rl"><b>Round 1 · ${mmss(LEN[m].r[0])}</b>${rule(0)}</p></div>`);
  fit();run()}
const rule=(i,m)=>{const n=steps(S.T).length;return !i?`Answer ${WORD[n]||n} questions, one at a time. Tap Next when you\'re done with one.`:i===1&&cues()?'Same answers, but you only see the phrases.':'Same answers. Nothing on the screen.'};
const angles=T=>T.a&&T.a.length?T.a:['The first thing that comes to mind','A time it really happened','What you\'d tell a friend about it'];
const nudges=T=>(T.n&&T.n.length?T.n:[]).concat(PACK.generic||['Why?','Give me an example.','And then?']);

/* ───── 라운드 ───── */
function round(){
  const L=LEN[S.m].r;S.v='round';S.len=S.left=L[S.i];{const o=S.vad;S.vad=VAD();if(o)for(const k of ['nf','sm','w','wi','wt','pk'])S.vad[k]=o[k]}S.grace=1.3;S.warn=0;S.th=S.th||0;S.om=.28;S.paused=false;
  ui(top(`<button class="ib" data-a="pause">${I.pause}Pause</button>`,`<button class="ib" data-a="mute" aria-label="Sound">${muted()?I.off:I.on}</button>`)+
   `<div class="hud"><div class="tt">${esc(S.T.t)}</div><div class="rn">Round ${S.i+1} of ${L.length}</div></div><div class="clock" id="ck" role="timer">${mmss(S.left)}</div><div id="slip"></div>
    <div class="panel"><div class="row two" id="pb" style="margin:0"></div></div>`);
  S.cq=0;S.hp=null;S.open=false;paint(1);
  cls(true);fit();bell(1);run()}
const slip=x=>{$('slip').innerHTML=`<div class="nudge" role="status">${esc(x).split(/(?<=[.?!]) /).map(t=>`<span>${t}</span>`).join(' ')}</div>`};
/* 화면은 학생이 눌러야만 바뀐다. 시간이 가거나 말이 끊겼다고 저절로 바뀌지 않는다
   1라운드: 질문 + 표현 + 뜻   2라운드: 표현만   3라운드: 빈 화면
   Next = 다음 질문   I'm stuck = 지금 질문은 그대로 두고 도움만(1라운드 되묻기, 2라운드 질문 다시 보기, 3라운드 질문과 표현 꺼내 보기) */
const cues=()=>S.T.c&&S.T.c.length?S.T.c:null;
const steps=T=>[{q:T.q,c:T.m||[]}].concat((T.a||[]).map((q,i)=>({q,c:(T.c||[])[i]||[]})));
const extra=T=>(T.n||[]).map((q,i)=>({q,c:(T.nc||[])[i]||[],x:1}));
const all=()=>steps(S.T).concat(S.i?[]:extra(S.T)),help=()=>PACK.generic||['Give me an example.','What happened next?','How did that feel?'];
const hard=()=>S.i>1||S.i===1&&!cues();                     /* 빈 화면으로 하는 라운드 */
const li=(e,k)=>`<li><b>${esc(e.x)}</b>${k?`<span>${esc(e.k)}</span>`:''}</li>`;
function paint(fresh){
  const A=all(),n=steps(S.T).length,d=A[S.cq],R1=!S.i,box=$('slip'),H=S.hp;
  if(hard()){box.innerHTML=S.open?`<div class="cue" role="status"><i class="no">${S.cq+1} / ${n}</i><p>${esc(d.q)}</p>${d.c.length?`<ul>${d.c.map(e=>li(e)).join('')}</ul>`:''}</div>`:S.use?`<div class="use"><b>${esc(S.use)}</b></div>`:''}
  else box.innerHTML=`<div class="cue${fresh?'':' still'}${R1||H?'':' only'}" role="status"><i class="no">${d.x?'Extra':S.cq+1+' / '+n}</i>${R1||H?`<p>${esc(d.q)}</p>`:''}<ul>${S.use?`<li class="u"><b>${esc(S.use)}</b></li>`:''}${d.c.map(e=>li(e,R1)).join('')}</ul>${R1&&H?`<div class="hp"><p>${esc(H.q)}</p><ul>${H.c.map(e=>li(e,1)).join('')}</ul></div>`:''}</div>`;
  const last=S.cq>=A.length-1,core=S.cq===n-1&&A.length>n;
  $('pb').innerHTML=hard()?`<button class="btn2" data-a="nudge">${S.open?'Hide it':'I\'m stuck'}</button>${S.open?`<button class="btn" data-a="${S.cq>=n-1?'end':'step'}">${S.cq>=n-1?'End round':'Next'}</button>`:`<button class="btn2" data-a="end">End round</button>`}`
    :`<button class="btn2" data-a="nudge">${S.i&&H?'Hide it':'I\'m stuck'}</button><button class="btn" data-a="${last?'end':'step'}">${last?'End round':core?'One more':'Next'}</button>`}
function step(){if(S.v!=='round'||S.paused||S.cq>=all().length-1)return;S.cq++;S.hp=null;S.vad.run=0;paint(1)}
function nudge(){
  if(S.v!=='round'||S.paused)return;S.vad.run=0;
  if(hard())S.open=!S.open;
  else if(S.i)S.hp=S.hp?null:{};
  else{const G=help(),i=S.nu++%G.length;S.hp={q:G[i],c:(PACK.gc||[])[i]||[]}}
  paint(hard());const p=$('slip').querySelector('.hp');if(p)p.classList.add('in')}
function endRound(){
  const used=Math.round(S.len-S.left),v=S.vad,ok=MIC&&!MIC.no||window.__boxLevel;v.pmax=Math.max(v.pmax,v.run);
  S.r.push([used,ok&&v.t>3?+(v.talk/v.t).toFixed(2):null,ok&&v.t>3?+v.pmax.toFixed(1):null]);put('g:'+S.id,{m:S.m,r:S.r});bell(3);S.i++;S.use=null;
  if(S.i>=LEN[S.m].r.length)finish();else rest()}

/* ───── 도는 부분: 시계, 침묵, 샌드백 ───── */
let RAF=0,TK=0,PT=0;
function stopRun(){cancelAnimationFrame(RAF);clearInterval(TK);RAF=TK=0}
function run(){stopRun();PT=performance.now();TK=setInterval(tick,40);RAF=requestAnimationFrame(draw)}
function tick(){
  const n=performance.now(),dt=Math.min(1,(n-PT)/1000);PT=n;if(S.paused)return;
  const db=level();if(db!=null&&S.vad){const live=S.v==='round'&&S.grace<=0;hear(S.vad,db,dt,live)}
  if(S.v==='think'||S.v==='rest'){const a=Math.ceil(S.left);S.left-=dt;if(Math.ceil(S.left)!==a&&$('ck'))$('ck').textContent=mmss(S.left);
    if(S.left<=0){S.left=0;if(S.v==='think')round();else if(!S.rung){S.rung=1;bell(1);const b=$('go');if(b)b.focus({preventScroll:true})}}return}
  if(S.v!=='round')return;
  S.left-=dt;S.grace-=dt;const v=S.vad;
  if(S.left<=10&&!S.warn){S.warn=1;S.grace=.8;clap();$('ck').classList.add('low');if(!$('slip').innerHTML)slip('Ten seconds. Wrap it up.')}
  { const q=db!=null&&v.run>5&&S.left>13&&S.grace<=0,b=$('pb')&&$('pb').querySelector('[data-a=nudge]');if(b&&!!q!==b.classList.contains('hint'))b.classList.toggle('hint',!!q) }   /* 5초 조용하면 단추만 밝아진다 */
  if(v.hit)S.kick=Math.max(S.kick||0,v.hit);
  if(S.left<=0){S.left=0;endRound()}}
let DT=0;
function draw(n){RAF=requestAnimationFrame(draw);const dt=Math.min(.05,(n-(DT||n))/1000);DT=n;if(S.v!=='round')return;
  const ck=$('ck'),t=mmss(S.left);if(ck&&ck.textContent!==t)ck.textContent=t;
  const f=Math.max(0,S.left/S.len)*100;$('rg').style.strokeDasharray=$('rgl').style.strokeDasharray=f.toFixed(2)+' 200';
  if(!S.paused){if(S.kick){const dir=Math.abs(S.om)>.03?Math.sign(S.om):(Math.random()<.5?-1:1);S.om+=dir*(.05+.2*S.kick)*(Math.random()<.16?-1:1);S.kick=0}
    if(db0())S.om+=Math.sin(n/900)*.012*dt*60*.2;
    S.om+=(-7.2*S.th-.62*S.om)*dt;S.th+=S.om*dt;if(Math.abs(S.th)>.17){S.th=Math.sign(S.th)*.17;S.om*=-.3}}
  const lv=S.vad?S.vad.lv:0;$('bag').style.transform=`rotate(${(-S.th*180/Math.PI).toFixed(3)}deg) scale(${(1+lv*.006).toFixed(4)})`;$('rgl').style.opacity=(.18+lv*.75).toFixed(2)}
const db0=()=>!MIC||MIC.no;

/* ───── 쉬는 시간 ───── */
const bars=(r,g)=>r.map((x,i)=>`<div class="bar"><b>${mmss(x[0])}</b><div class="tr"><i class="${g&&i===r.length-1?'g':''}" style="width:${x[1]==null?100:Math.round(x[1]*100)}%"></i></div>${x[1]==null?'':`<p><span>Talking <b>${Math.round(x[1]*100)}%</b></span><span>Longest pause <b>${x[2]<1?'under 1 s':Math.round(x[2])+' s'}</b></span></p>`}</div>`).join('');
const mine=id=>BOX.stuck(D).filter(s=>s.id===id).reverse();
const stuckBox=()=>`<h2>What got stuck?<small>Brian will see this.</small></h2><form class="stk" id="sf"><input id="si" maxlength="120" autocomplete="off" placeholder="In English or Korean" aria-label="What got stuck?"><button type="submit">Add</button></form><div class="tags" id="tags">${tags()}</div>`;
const tags=()=>mine(S.id).filter(s=>s.t>=(S.t0||0)).map(s=>`<span>${esc(s.x)}<button data-rm="${s.k}" aria-label="Remove">×</button></span>`).join('');
const cornerH=(t,b)=>`<div class="corner"><img src="img/corner.webp" alt=""><div class="rest"><span>${t}</span>${b||''}</div></div>`;
function rest(){
  S.v='rest';S.left=REST;S.rung=0;S.paused=false;S.t0=S.t0||Date.now()-1000;const L=LEN[S.m].r,n=L[S.i],df=(L[S.i-1]-n)/60;
  const ph=answered().filter(s=>!s.c).slice(0,2).map(s=>({x:s.a,e:s.x,b:1})).concat(S.T.p||[]).slice(0,3);S.ph=ph;
  ui(top(`<button class="ib" data-a="quit">${I.back}Stop here</button>`)+cornerH('Rest',`<b id="ck">${mmss(REST)}</b>`)+
   `<div class="sheet"><div class="in">${bars(S.r.slice(-1))}${stuckBox()}${ph.length?`<h2>Use one in Round ${S.i+1}</h2>${ph.map((p,i)=>`<button class="ph" data-ph="${i}" aria-pressed="false">${p.b?'<em>From Brian</em>':''}<b>${esc(p.x)}</b><span>${esc(p.e)}</span></button>`).join('')}`:''}</div>
    <div class="ft"><p class="nx rl">${rule(S.i)}</p><button class="btn dk" style="width:100%" id="go" data-a="next">Round ${S.i+1} · ${mmss(n)}</button></div></div>`);cls(false);run()}
function finish(){
  stopRun();wake(0);micOff();const old=D['d:'+S.id];put('d:'+S.id,{t0:old&&old.t0||Date.now(),m:S.m,r:S.r});push();S.v='done';S.t0=S.t0||Date.now()-1000;const c=calc();
  ui(cornerH(`That's ${WORD[S.r.length]} rounds.`)+`<div class="sheet"><div class="in">${bars(S.r,1)}${stuckBox()}</div><div class="ft">${c.next?'<p class="nx">Next topic opens tomorrow at 8 a.m.</p>':''}<div class="row" style="margin:0"><button class="btn dk" data-a="home">Done</button></div></div></div>`);
  $('app').classList.add('full');cls(false)}

/* ───── 지난 라운드 ───── */
function past(){
  D=MEM||rd();const c=calc(),st=BOX.stuck(D),sn=+seen().a||0;let R=0,M=0;c.done.forEach(id=>D['d:'+id].r.forEach(x=>{R++;M+=x[0]}));
  $('app').hidden=true;$('pg').innerHTML=`<div class="page"><div class="note"><div class="holes">${[60,200,340,480,620].map(t=>`<i style="top:${t}px"></i>`).join('')}</div><button class="back" data-a="home">← Shadowboxing</button><h1><u>Past rounds</u></h1><p class="tot">${c.done.length} topic${c.done.length>1?'s':''}, ${R} round${R>1?'s':''}, ${Math.max(1,Math.round(M/60))} minute${M>=90?'s':''}</p>${c.done.map(id=>{const d=D['d:'+id],w=st.filter(s=>s.id===id);
    return `<section class="pr"><h3>${esc(c.T[id].t)}</h3><small>${day(d.t0||d.t)}</small>${bars(d.r,1)}${w.map(s=>`<div class="ans">${s.a&&s.at>sn?'<i class="nw">NEW</i>':''}${esc(s.x)}${s.a?`<b>${esc(s.a)}</b>`:''}</div>`).join('')}<button class="again" data-again="${id}">Go again</button></section>`}).join('')}</div></div>`;
  window.scrollTo(0,0);setSeen({a:Date.now()})}

/* ───── Brian 음성 ───── */
let PL=null,URLS={};
function stopVoice(){if(PL){try{PL.pause()}catch(e){}PL=null}}
async function playVoice(id,b){
  if(PL){stopVoice();return}const a=PL=new Audio(),k='box-'+id;b&&(b.style.opacity=.6);
  try{if(!URLS[k]){const r=await fetch(API+'/audio/get',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:SID,k})});if(!r.ok)throw 0;URLS[k]=URL.createObjectURL(await r.blob())}
    if(PL!==a)return;a.src=URLS[k];a.onended=()=>{if(PL===a)PL=null};await a.play()}catch(e){if(PL===a)PL=null;toast(BRIAN?'음성을 불러오지 못했어요.':'The voice message didn\'t load. Try again.')}finally{b&&(b.style.opacity='')}}

/* ───── 누르기 ───── */
const ACT={
  start(){begin(false)},cont(){begin(true)},ready(){if(S.v==='think')round()},next(){if(S.v==='rest')round()},home(){leave()},quit(){leave()},past(){past()},
  pass(){const id=S.id;put('s:'+id,{});push();home();toast('Okay. Here\'s another one.')},
  nudge(){nudge()},step(){step()},swing(){if(S.v==='round'&&!S.paused){S.om+=(S.th>=0?-1:1)*.75;thud()}},end(){if(S.v==='round'&&!S.paused)endRound()},
  mute(b){dev('boxmute',muted()?0:1);b.innerHTML=muted()?I.off:I.on},
  pause(){if(S.v!=='round'||S.paused)return;S.paused=true;const v=document.createElement('div');v.className='veil';v.id='veil';v.innerHTML='<h2>Paused</h2><button class="btn" data-a="resume">Resume</button><button class="btn2" data-a="again">Start this round again</button><button class="btn2" data-a="quit">Leave</button>';$('ui').appendChild(v);$('ui').classList.add('paused')},
  async resume(){const v=$('veil');if(!v)return;ac();wake(1);if(MIC&&!MIC.no)await micOn();v.remove();$('ui').classList.remove('paused');PT=performance.now();S.grace=.4;S.paused=false},
  again(){S.th=0;round()},voice(b){playVoice(S.id,b)}};
function leave(){if(history.state&&history.state.box)history.back();else shut()}
function shut(){stopRun();stopVoice();micOff();wake(0);$('app').classList.remove('full');home()}
function student(){
  document.addEventListener('click',e=>{const b=e.target.closest('button,[data-a]');if(!b)return;const d=b.dataset;
    if(d.a)ACT[d.a]&&ACT[d.a](b);else if(d.m){S.m=d.m;dev('boxlen',d.m);document.querySelectorAll('.seg button').forEach(x=>{const o=x.dataset.m===d.m;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)})}
    else if(d.rm){put('w:'+d.rm,{x:''});push();$('tags').innerHTML=tags()}
    else if(d.ph){const p=S.ph[+d.ph],on=S.use!==p.x;S.use=on?p.x:null;document.querySelectorAll('.ph').forEach(x=>{const o=on&&x===b;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)})}
    else if(d.again){const T=calc().T[d.again];$('pg').innerHTML='';$('app').hidden=false;home();S.id=d.again;S.T=T;S.live=null;cardMain(T);const p=document.querySelector('.panel .btn2');if(p)p.remove();const x=document.querySelector('.panel .btn');if(x){x.dataset.a='start';x.textContent='Go again'}fit()}});
  document.addEventListener('submit',e=>{e.preventDefault();const i=$('si'),x=i.value.trim();if(!x)return;let n=0;while(D['w:'+S.id+':'+n])n++;put('w:'+S.id+':'+n,{x});push();i.value='';$('tags').innerHTML=tags()});
  window.addEventListener('popstate',shut);window.addEventListener('resize',fit);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.v==='round')ACT.pause()}else if(/think|rest|round/.test(S.v))wake(1)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.v==='round')S.paused?ACT.resume():ACT.pause()})}

/* ═════ Brian 확인용 ═════ */
const SENT='box-sent:'+SID,fmt=ms=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms));
const ls=(k,v)=>{try{if(v)localStorage.setItem(k,JSON.stringify(v));return pj(localStorage.getItem(k))}catch(e){return {}}};
async function call(b){const r=await fetch(API+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;return r.json()}
async function send(o){const now=Date.now();for(const k in o)o[k].t=Math.max(now,((D[k]||{}).t||0)+1);const j=await call({op:'put',sid:SID,data:{[KEY]:JSON.stringify(o)}});if(!j||!j.ok)throw 0;Object.assign(D,o);ls(SENT,Object.assign(ls(SENT),o))}
let NEWT=null,MSG='',REC=null,MORE=0;
async function brian(){
  document.documentElement.lang='ko';$('app').hidden=true;
  try{D=pj(((await call({op:'get',sid:SID})).data||{})[KEY])}catch(e){return msg('기록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.')}
  const mineB=ls(SENT),lost={};for(const k in mineB)if(!D[k]||(+mineB[k].t||0)>(+D[k].t||0))lost[k]=mineB[k];if(Object.keys(lost).length){Object.assign(D,lost);call({op:'put',sid:SID,data:{[KEY]:JSON.stringify(lost)}}).catch(()=>{})}
  bdraw();
  $('pg').addEventListener('input',e=>{if(e.target.dataset.f)NEWT[e.target.dataset.f]=e.target.value});
  $('pg').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,id=d.id,act=async(o,t)=>{b.disabled=true;try{await send(o);MSG=t;bdraw()}catch(x){b.disabled=false;MSG='';toast('저장하지 못했어요. 다시 눌러 주세요.')}};
    if(d.b==='throw')return act({now:{id},['x:'+id]:{v:0}},'던졌어요. 학생 화면에 바로 보여요.');
    if(d.b==='up'){const L=BOX.calc(D,PACK).queue.filter(x=>x!==id);return act({q:{v:[id].concat(L)}},'맨 앞으로 옮겼어요.')}
    if(d.b==='off')return act({['x:'+id]:{v:1}},'뺐어요.');if(d.b==='back')return act({['x:'+id]:{v:0}},'되돌렸어요.');
    if(d.b==='auto')return act({auto:{v:BOX.calc(D,PACK).auto?0:1}},'');
    if(d.b==='cls'){const a=D['a:'+d.k]||{};return act({['a:'+d.k]:{x:a.x||'',c:a.c?0:1}},'')}
    if(d.b==='ans'){const x=b.closest('.it').querySelector('.an').value.trim();if(!x)return;const a=D['a:'+d.k]||{};return act({['a:'+d.k]:{x,c:a.c||0}},'보냈어요. 다음 라운드에서 써 볼 표현으로도 떠요.')}
    if(d.b==='more'){MORE=1;return bdraw()}
    if(d.b==='new'){NEWT=NEWT||{t:'',q:''};bdraw();const f=document.querySelector('[data-f=t]');f&&f.focus();return}
    if(d.b==='cancel'){NEWT=null;return bdraw()}
    if(d.b==='put'||d.b==='putn'){if(!NEWT.t.trim()||!NEWT.q.trim())return toast('제목과 질문을 적어 주세요.');const nid='b'+Date.now().toString(36),o={['m:'+nid]:{title:NEWT.t.trim(),q:NEWT.q.trim()}};
      if(d.b==='put')o.now={id:nid};else o.q={v:[nid].concat(BOX.calc(D,PACK).queue)};const keep=NEWT;NEWT=null;b.disabled=true;try{await send(o);MSG=d.b==='put'?'던졌어요. 학생 화면에 바로 보여요.':'다음 순서에 넣었어요.';bdraw()}catch(x){NEWT=keep;b.disabled=false;toast('저장하지 못했어요. 다시 눌러 주세요.')}return}
    if(d.b==='rec')return REC?REC.stop():recVoice(id);if(d.b==='play')return playVoice(id,b);if(d.b==='delv')return act({['v:'+id]:{s:0}},'음성을 뺐어요.')})}
async function recVoice(id){                              /* 60초까지. 예전 아이폰도 틀 수 있게 mp4 먼저 */
  try{if(!navigator.mediaDevices||!window.MediaRecorder)throw 'no';const st=await navigator.mediaDevices.getUserMedia({audio:true});let mr=null;
    for(const t of ['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm']){if(!MediaRecorder.isTypeSupported(t))continue;try{mr=new MediaRecorder(st,{audioBitsPerSecond:32000,mimeType:t});break}catch(e){}}if(!mr)mr=new MediaRecorder(st);
    const ch=[],t0=Date.now();mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};let tick=setInterval(()=>{const e=document.querySelector('.b.rec');if(e)e.textContent='■ 멈추고 보내기 · '+mmss((Date.now()-t0)/1000);if(Date.now()-t0>60000)REC&&REC.stop()},250);
    mr.onstop=async()=>{clearInterval(tick);st.getTracks().forEach(t=>t.stop());REC=null;const s=Math.round((Date.now()-t0)/1000),bl=new Blob(ch,{type:mr.mimeType||'audio/webm'}),mt=bl.type.split(';')[0]||'audio/webm';if(s<1||!bl.size){bdraw();return toast('너무 짧아요. 다시 녹음해 주세요.')}
      bdraw();toast('보내는 중…');try{const r=await fetch(API+'/audio/put?sid='+encodeURIComponent(SID)+'&k=box-'+id,{method:'POST',headers:{'Content-Type':mt},body:bl});if(!(await r.json()).ok)throw 0;await send({['v:'+id]:{s,m:mt}});if(URLS['box-'+id])URL.revokeObjectURL(URLS['box-'+id]);URLS['box-'+id]=URL.createObjectURL(bl);$('toast').hidden=true;MSG='음성을 붙였어요.';bdraw()}catch(e){toast('보내지 못했어요. 다시 녹음해 주세요.')}};
    REC=mr;mr.start();bdraw()}catch(e){toast(e==='no'?'이 화면에서는 녹음할 수 없어요. Safari나 Chrome으로 열어 주세요.':'마이크를 쓸 수 없어요. 마이크 사용을 허용해 주세요.')}}
const kbars=r=>r.map((x,i)=>`<div class="bar"><b>${mmss(x[0])}</b><div class="tr"><i class="${i===r.length-1?'g':''}" style="width:${x[1]==null?100:Math.round(x[1]*100)}%"></i></div><p>${x[1]==null?'<span>마이크 없이 함</span>':`<span>말한 시간 <b>${Math.round(x[1]*100)}%</b></span><span>제일 긴 침묵 <b>${x[2]<1?'1초 안쪽':Math.round(x[2])+'초'}</b></span>`}</p></div>`).join('');
function bdraw(){
  const c=BOX.calc(D,PACK),y=window.scrollY,st=BOX.stuck(D),T=c.T,tb=/\/teacher\//.test(document.referrer)?document.referrer:'../teacher/?tab=write';
  const id=c.cur||(c.done.length?c.done.slice().sort((a,b)=>D['d:'+b].t-D['d:'+a].t)[0]:null),g=id&&D['g:'+id],d=id&&D['d:'+id],v=id&&voiceOf(id);
  const stt=!id?'':c.cur?(g&&(!d||g.t>d.t)?`<span class="st">Round ${g.r.length}까지 함 · ${fmt(g.t)}</span>`:`<span class="st">아직 안 함${c.hand?` · ${fmt(D.now.t)}에 던짐`:''}</span>`):`<span class="st ok">끝냄 · ${fmt(d.t)}</span>`;
  const open=st.filter(s=>!s.a&&!s.c),old=st.filter(s=>s.a||s.c),Qs=c.queue,show=MORE?Qs:Qs.slice(0,5),off=Object.keys(D).filter(k=>k.slice(0,2)==='x:'&&D[k].v&&T[k.slice(2)]&&!D['d:'+k.slice(2)]).map(k=>k.slice(2));
  const wd=s=>`<div class="it"><div class="wd">${esc(s.x)}</div><p>${esc(T[s.id]?T[s.id].t:'')} · ${fmt(s.t)}</p>${s.a?`<p style="color:var(--navy);font-weight:700">→ ${esc(s.a)}</p>`:''}`;
  $('pg').innerHTML=`<div class="page"><div class="work"><a class="back" href="${esc(tb)}">← 진도 체크로</a><div class="eb">Brian 확인용 ✎</div><h1><u>${esc(NAME)} · Shadowboxing</u></h1><div class="cm" role="status">${esc(MSG)}</div>
  ${id?`<div class="now">${stt}<h3>${esc(T[id].t)}</h3><p>${esc(T[id].q)}</p>${c.cur?`<div class="acts"><button class="b ${REC?'rec':''}" data-b="rec" data-id="${id}">${REC?'■ 멈추고 보내기 · 0:00':v?'다시 녹음':'내 음성 붙이기'}</button>${v&&!REC?`<button class="b" data-b="play" data-id="${id}">▶ 들어 보기 · ${mmss(v.s)}</button><button class="b" data-b="delv" data-id="${id}">음성 빼기</button>`:''}</div>`:kbars(d.r)}</div>`:'<p class="none">아직 나간 주제가 없어요.</p>'}
  ${!c.cur&&c.next?`<p class="none" style="margin-top:8px">다음 주제 “${esc(T[c.next].t)}”는 ${fmt(c.at)}에 열려요.</p>`:!c.cur?'<p class="none" style="margin-top:8px">아래에서 다음 주제를 던져 주세요.</p>':''}
  <h2>막힌 말${open.length?`<small>${open.length}개</small>`:''}</h2>${open.map(s=>wd(s)+`<label class="fld"><input class="an" maxlength="160" placeholder="이럴 땐 이렇게 (영어로)" aria-label="답"></label><div class="acts"><button class="b p" data-b="ans" data-k="${s.k}">보내기</button><button class="b" data-b="cls" data-k="${s.k}">수업에서 다룸</button></div></div>`).join('')||'<p class="none">학생이 적은 막힌 말이 여기에 모여요.</p>'}
  ${old.length?`<details><summary>답한 말 ${old.length}개</summary>${old.map(s=>wd(s)+(s.c?`<div class="acts"><button class="b" data-b="cls" data-k="${s.k}">수업에서 다룸 ✓</button></div>`:'')+'</div>').join('')}</details>`:''}
  <h2>다음 주제<small>${Qs.length}개</small></h2><button class="sw" data-b="auto" aria-pressed="${c.auto}">끝낸 다음 날 오전 8시에 자동으로 열기<i></i></button>
  ${NEWT?`<div class="it" style="border:0"><label class="fld"><span>제목</span><input data-f="t" maxlength="60" value="${esc(NEWT.t)}" placeholder="This Year, as a Book"></label><label class="fld"><span>질문</span><textarea data-f="q" rows="3" maxlength="220" placeholder="If 2026 were a book, what would you call it? Tell me why.">${esc(NEWT.q)}</textarea></label><div class="acts"><button class="b p" data-b="put">지금 던지기</button><button class="b" data-b="putn">다음 순서에 넣기</button><button class="b" data-b="cancel">취소</button></div></div>`:'<div class="acts"><button class="b" data-b="new">+ 주제 직접 쓰기</button></div>'}
  <div style="margin-top:12px">${show.map(q=>`<div class="it"><h3>${esc(T[q].t)}</h3><p>${esc(T[q].q)}</p><div class="acts"><button class="b ${q===Qs[0]?'p':''}" data-b="throw" data-id="${q}">지금 던지기</button>${q===Qs[0]?'':`<button class="b" data-b="up" data-id="${q}">맨 앞으로</button>`}<button class="b" data-b="off" data-id="${q}">빼기</button></div></div>`).join('')}</div>${Qs.length>show.length?`<button class="b" style="width:100%" data-b="more">${Qs.length-show.length}개 더 보기</button>`:''}
  ${off.length?`<details><summary>뺀 주제 ${off.length}개</summary>${off.map(q=>`<div class="it"><h3>${esc(T[q].t)}</h3><div class="acts"><button class="b" data-b="back" data-id="${q}">되돌리기</button></div></div>`).join('')}</details>`:''}
  ${c.done.length?`<h2>끝낸 주제<small>${c.done.length}개</small></h2>${c.done.map(q=>`<div class="it"><h3>${esc(T[q].t)}</h3><p>${fmt(D['d:'+q].t)}</p>${kbars(D['d:'+q].r)}</div>`).join('')}`:''}</div></div>`;MSG='';window.scrollTo(0,y)}

/* ───── 시작 ───── */
const msg=t=>{$('app').hidden=true;$('pg').innerHTML=`<div class="msg">${t}</div>`};
(async()=>{
  if(!SID)return msg(BRIAN?'학생 정보가 없어요.':'Open this from your page. ✎');
  try{const st=window.__BOXDATA?window.__BOXDATA.students:await (await fetch('students.json?t='+Date.now())).json(),o=st[SID];if(!o)throw 0;NAME=o.n;PACK=window.__BOXDATA?window.__BOXDATA.pack:await (await fetch('packs/'+o.pack+'.json?t='+Date.now())).json()}catch(e){return msg(BRIAN?'이 학생에게는 아직 열려 있지 않아요.':'Not ready yet. See you soon! ✎')}
  if(BRIAN)return brian();
  try{if(window.DEWBSync)await window.DEWBSync.ready}catch(e){}
  student();home()})();
window.__BOX={hear,VAD,paint,get S(){return S},LEN};
})();
