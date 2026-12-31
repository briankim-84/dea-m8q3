/* Heavy Lifting — 질문마다 한 번씩 말로 답하면 글자로 바뀌어 판에 붙는다. 다 모이면 문장을 고쳐 주고, 고친 문장을 보고 한 번, 안 보고 한 번 말하며 들어 올린다.
   학생: ?s=폴더   수업(Brian 화면 공유): ?s=폴더&view=brian
   열어 줄 학생과 묶음은 students.json, 틀·배운 말은 묶음이름.json.
   기록 dewb:qprog:lift:{폴더}  →  s:번호 {t, f:틀, p:[토막], k:무게, w:단어 수, n:든 횟수}   지우면 p:[]   ·   o:날짜 {t, v:그날 든 무게}   ·   l:날짜 {t, v:학생이 혼자 든 횟수} */
(function(){
'use strict';
const API='https://dewb-talk.khbk0901.workers.dev',Q=new URLSearchParams(location.search),SID=(Q.get('s')||'').replace(/[^a-z0-9-]/g,''),BRIAN=Q.get('view')==='brian';
const KEY='dewb:qprog:lift:'+SID,SENT='lift-sent:'+SID,$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pj=s=>{try{return JSON.parse(s)||{}}catch(e){return {}}},ls=(k,v)=>{try{if(v!==undefined)localStorage.setItem(k,JSON.stringify(v));return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const N=6,UNIT=5;                                    /* 판 6개, 단어 하나 5kg */
const I={back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',list:'<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  on:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10H4zM17 9a4 4 0 0 1 0 6M19.5 6.500a8 8 0 0 1 0 11"/></svg>',off:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10H4zM17 10l4 4M21 10l-4 4"/></svg>'};
let D={},PK={frames:[],link:[],adj:[]},NAME='',S={ph:'pick',f:0,p:Array(N).fill(''),q:null,w:[],i:0,n:0,y:0,v:0,id:null,hold:false,foc:0},WIDE=null,tm;   /* p 말한 것, q 고친 것, w 이유.  ph: pick 고르기 → ask 말하기×6 → fix 고치는 중 → read 보고 → mem 안 보고 → done */
const words=x=>(String(x).match(/[A-Za-z0-9][\w'’.:,-]*/g)||[]).length;
const learned=x=>{const t=' '+String(x).toLowerCase().replace(/’/g,"'")+' ';return PK.link.filter(l=>l[2]&&new RegExp(l[2],'i').test(t)).map(l=>l[0]).concat(PK.adj.filter(a=>new RegExp('\\b'+a[0]+'\\b','i').test(t)).map(a=>a[0]))};
const now=()=>S.q||S.p,all=()=>now().map(x=>x.trim()).filter(Boolean).join(' ');
function weigh(p){let k=0,w=0;const whole=learned(p.join(' '));p.forEach(x=>{const n=words(x);w+=n;k+=n*UNIT});return {k,w,g:whole}}
const kst=t=>new Date((t||Date.now())+9*3600000).toISOString().slice(0,10);

/* ───── 기록 ───── */
const rd=()=>{try{return pj(localStorage.getItem(KEY))}catch(e){return {}}};
async function call(b){const r=await fetch(API+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;return r.json()}
let FAIL=false;
function put(k,v){v.t=Math.max(Date.now(),((D[k]||{}).t||0)+1);D[k]=v;
  if(BRIAN){const o={[k]:v},m=pj(localStorage.getItem(SENT));m[k]=v;ls(SENT,m);call({op:'put',sid:SID,data:{[KEY]:JSON.stringify(o)}}).then(()=>{FAIL=false}).catch(()=>{if(!FAIL)toast('저장이 안 됐어요. 이 화면에는 남아 있고, 다시 열면 보내요.');FAIL=true})}
  else{try{const n=Object.assign(rd(),{[k]:v});localStorage.setItem(KEY,JSON.stringify(n))}catch(e){}try{window.DEWBSync&&window.DEWBSync.push()}catch(e){}}}
const mine=()=>Object.keys(D).filter(k=>k.startsWith('s:')&&D[k].p&&D[k].p.length).map(k=>Object.assign({key:k},D[k])).sort((a,b)=>+b.key.slice(2).split('.')[0]- +a.key.slice(2).split('.')[0]);
const todayKg=()=>(D['o:'+kst()]||{}).v||0,best=()=>mine().reduce((m,x)=>x.key===S.id?m:Math.max(m,x.k||0),0);


/* ───── 소리 ───── */
let AC=null,OUT=null,NB=null;
const muted=()=>ls('dewb:seen:liftmute')===1;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();OUT=AC.createGain();OUT.gain.value=.55;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}if(AC.state!=='running')AC.resume().catch(()=>{});return AC}
function burst(t,d,f,g,q){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),v=AC.createGain();s.buffer=NB;b.type='bandpass';b.frequency.value=f;b.Q.value=q||1;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(v);v.connect(OUT);s.start(t);s.stop(t+d+.02)}
function tone(t,f,g,d,ty){const o=AC.createOscillator(),v=AC.createGain();o.type=ty||'sine';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.003);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(OUT);o.start(t);o.stop(t+d+.05)}
const snd=(k,g)=>{if(muted()||!ac())return;const t=AC.currentTime+.005;
  if(k==='tap'){burst(t,.04,2400,.35,2);tone(t,420,.12,.07)}
  if(k==='clank'){const a=g||1;burst(t,.05,3100,.7*a,1.2);[[523,.16,.34],[1187,.12,.26],[1941,.08,.2],[2893,.05,.14]].forEach(([f,v,d])=>tone(t,f,v*a,d));tone(t,82,.55*a,.16)}
  if(k==='lamp'){tone(t,1318,.16,.5);tone(t+.07,1975,.14,.7)}
  if(k==='win'){[784,988,1175,1568].forEach((f,i)=>tone(t+i*.09,f,.15,.55))}};

/* ───── 마이크: 말하고 있는지만 본다(학생 화면). 수업에서는 쓰지 않는다 ───── */
let MIC=null,NF=-60,VT=0;
async function micOn(){if(BRIAN||MIC||window.__liftLevel)return;MIC={no:1};try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}),a=ac(),src=a.createMediaStreamSource(st),an=a.createAnalyser();an.fftSize=1024;src.connect(an);MIC={st,an,buf:new Float32Array(1024)}}catch(e){}}
function micOff(){if(MIC&&MIC.st)MIC.st.getTracks().forEach(t=>t.stop());MIC=null}
function voice(dt){let db=null;if(window.__liftLevel)db=window.__liftLevel();else if(MIC&&MIC.an&&AC.state==='running'){MIC.an.getFloatTimeDomainData(MIC.buf);let s=0;for(const x of MIC.buf)s+=x*x;db=10*Math.log10(s/MIC.buf.length+1e-10)}if(db==null)return true;NF=Math.min(-38,db<NF?db:NF+dt*2.5);if(db>Math.max(NF+9,-56))VT=.75;else VT-=dt;return VT>0}

/* 녹음, 받아 적기, 고치기: Worker에 /line 이 생기면 쓴다(아직 없음) */
async function recStart(){const st=await navigator.mediaDevices.getUserMedia({audio:true}),r=new MediaRecorder(st),c=[];r.ondataavailable=e=>c.push(e.data);r.start();return ()=>new Promise(z=>{r.onstop=()=>{st.getTracks().forEach(t=>t.stop());z(new Blob(c,{type:r.mimeType}))};r.stop()})}
async function hearIt(stop){const b=await stop();const r=await fetch(API+'/line/hear?sid='+SID,{method:'POST',body:b});if(!r.ok)throw 0;return (await r.json()).text}
async function fixIt(p){const r=await fetch(API+'/line/fix',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:SID,p})});if(!r.ok)throw 0;return (await r.json()).p}

/* ───── 장면 ───── */
const G={tall:{ar:900/1950,img:'stack',pl:'plate',x:.1556,w:.6889,bot:.8118,pitch:.0661,cab:.036,face:[4.84,13.2,66.7],fs:19,base:390,up:.2},
         wide:{ar:1920/1080,img:'wide',pl:'platew',x:.3068,w:.3865,bot:.838,pitch:.0764,cab:.095,face:[2.3,14.5,70.3],fs:25,base:1280,up:.17,bl:[.0273,.144,.2461,.6],br:[.7543,.144,.9719,.6]}};
const g=()=>G[WIDE?'wide':'tall'];
const toast=t=>{let e=$('toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';e.setAttribute('role','status');$('app').appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,/→/.test(t)?5200:2600)};
function build(){const a=$('app');a.className=WIDE?'wide':'tall';const q=g();
  a.innerHTML=`${WIDE?'':'<div class="blur"></div>'}<div class="col" id="col"><div class="scene" id="sc"><img class="bg" src="img/${q.img}.webp" alt=""><div class="cable" id="cb"></div><div class="stk" id="stk">${Array.from({length:N},(_,i)=>`<div class="pl" data-i="${i}" style="bottom:${((N-1-i)*100/N).toFixed(3)}%;height:${(100/N).toFixed(3)}%;z-index:${N-i}"><img src="img/${q.pl}.webp" alt=""><div class="fc" style="left:${q.face[0]}%;right:${q.face[0]}%;bottom:${q.face[1]}%;height:${q.face[2]}%"></div></div>`).join('')}</div>${WIDE?'<div class="bd l" id="bl"></div><div class="bd r" id="br"></div>':''}</div><div class="dark"></div><div id="ui"></div></div>`;
  draw()}
function fit(){const W0=$('app').clientWidth,H=$('app').clientHeight,w0=W0>=1000&&W0/H>=1.45;if(w0!==WIDE){WIDE=w0;build();return}
  const W=WIDE?W0:Math.min(W0,Math.max(320,Math.round((S.typing?1e4:H)*.62)),560);$('col').style.width=W+'px';$('app').classList.toggle('ty',!!S.typing);
  const q=g(),sc=$('sc'),w=WIDE?W:Math.max(W,(S.typing?0:H)*q.ar),h=w/q.ar,p=document.querySelector('.panel'),ph=p?p.offsetHeight:140,u=w/q.base;
  let y=Math.min(0,Math.max(H-h,H-ph-(WIDE?14:12)-(q.bot+.012)*h));
  if(S.typing){const t=(q.bot-q.pitch*(N-S.foc))*h;y=Math.min(0,H-ph-8-(q.bot+.006)*h);if(t+y<112)y=112-t}      /* 자판이 올라오면 적는 판이 보이게 */sc.style.width=w+'px';sc.style.height=h+'px';sc.style.setProperty('--u',u.toFixed(4));sc.style.setProperty('--fs',(q.fs*u).toFixed(2)+'px');sc.style.transform=`translate(-50%,${y.toFixed(1)}px)`;
  const st=$('stk'),sh=q.pitch*N*h;st.style.left=q.x*100+'%';st.style.width=q.w*100+'%';st.style.height=sh+'px';st.style.top=(q.bot*h-sh)+'px';
  const hud=document.querySelector('.hud'),top=q.bot*h-sh+y;let hb=0;
  if(hud){hud.style.setProperty('--hf',S.typing?'27px':Math.round(Math.max(40,Math.min(WIDE?78:72,(top-(WIDE?60:118))*.62)))+'px');hud.style.setProperty('--u',u.toFixed(3));hb=hud.offsetTop+hud.offsetHeight}
  S.up=Math.max(14,Math.min(q.up*h*.62,top-hb-8));S.cab0=Math.max(q.cab*h,-y);S.stTop=q.bot*h-sh;
  if(WIDE)[['bl',q.bl],['br',q.br]].forEach(([i,b])=>{const e=$(i),pad=12*u;e.style.left=b[0]*w+pad+'px';e.style.top=b[1]*h+pad+'px';e.style.width=(b[2]-b[0])*w-2*pad+'px';e.style.height=(b[3]-b[1])*h-1.6*pad+'px'});
  move()}
function move(){const st=$('stk');if(!st)return;const d=S.y*S.up;st.querySelectorAll('.pl').forEach(e=>{const on=(S.ph==='read'||S.ph==='mem'||S.y>0)&&!!now()[+e.dataset.i];e.style.transform=on&&d?`translateY(${(-d).toFixed(1)}px)`:''});
  const t=S.stTop-d-(WIDE?2:4),c=$('cb');c.style.top=S.cab0+'px';c.style.height=Math.max(0,t-S.cab0+6)+'px'}

/* ───── 그리기 ───── */
const F=()=>PK.frames[S.f],cue=i=>F().c[i]||['','',''],head=i=>cue(i)[1].replace(/\s*~$/,'');
const size=(e,x)=>{const n=Math.max(1,String(x||'').length),max=WIDE?31:23,c=e.parentNode,two=n>max*(WIDE?1.3:1.38);e.style.setProperty('--k',two&&e.tagName!=='INPUT'?(WIDE?.66:.7):n>max?Math.max(.58,max/n).toFixed(3):1);if(!c)return;c.classList.toggle('two',two);if(e.tagName==='INPUT'){let w=c.querySelector('.wr');if(two){if(!w){w=document.createElement('span');w.className='wr';c.appendChild(w)}w.textContent=e.value}else if(w)w.remove()}};
/* 고친 문장에서 달라진 낱말만 표시 */
const bare=x=>x.toLowerCase().replace(/[^a-z0-9']/g,'');
function marked(a,b){const A=a.split(/\s+/),W=b.split(/\s+/),L=Array.from({length:A.length+1},()=>Array(W.length+1).fill(0));for(let i=A.length-1;i>=0;i--)for(let j=W.length-1;j>=0;j--)L[i][j]=bare(A[i])===bare(W[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  let i=0,j=0,o=[],cut=false;while(j<W.length){if(i<A.length&&bare(A[i])===bare(W[j])){o.push(cut?`<em>${esc(W[j])}</em>`:esc(W[j]));cut=false;i++;j++}else if(i<A.length&&L[i+1][j]>=L[i][j+1]){i++;cut=true}else{o.push(`<em>${esc(W[j])}</em>`);cut=false;j++}}return o.join(' ')}
const diff=i=>S.q&&S.p[i]&&S.q[i]&&S.p[i].trim()!==S.q[i];
function plates(){document.querySelectorAll('.pl').forEach(e=>{const i=+e.dataset.i,c=e.querySelector('.fc'),mem=S.ph==='mem',x=now()[i]||'',on=S.ph!=='pick'&&(S.ph==='ask'?i<=S.i:!!x);e.classList.toggle('hid',!on);e.classList.toggle('au',on&&!mem&&S.ph!=='ask'&&!!diff(i));e.classList.toggle('q',on&&mem);
    if(!on)c.innerHTML='';
    else if(S.ph==='ask'&&i===S.i){if(S.typing||WIDE){if(c.firstChild&&c.firstChild.tagName==='INPUT')return;const v=x||head(i)+' ';c.innerHTML=`<input data-i="${i}" maxlength="70" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(cue(i)[0])}" value="${esc(v)}">`;size(c.firstChild,v)}
      else{c.innerHTML=`<div class="tx ${S.st||'wait'}">${S.st==='rec'?'<i class="wv"><b></b><b></b><b></b><b></b><b></b></i>':S.st==='hear'?'<i class="dt"><b></b><b></b><b></b></i>':esc(cue(i)[1])}</div>`;size(c.firstChild,'')}}
    else{const t=mem?cue(i)[0]:x;c.innerHTML=`<div class="tx" ${mem?`data-peek="${i}"`:diff(i)&&S.ph!=='ask'?`data-why="${i}"`:S.ph==='ask'?`data-re="${i}"`:''}><span>${mem||!S.q?esc(t):marked(S.p[i],t)}</span></div>`;size(c.firstChild,t)}});move()}
function hud(pop){const a=weigh(now()),b=best(),rec=S.ph==='done'&&a.k>b&&b>0,q=(t,p)=>`<div class="qq${pop==='q'?' in':''}">${t}</div>${p?`<p>${p}</p>`:''}`,ch=S.q&&S.q.some((x,i)=>diff(i));
  $('hud').innerHTML=S.ph==='pick'?q('무슨 얘기 할까요?'):S.ph==='ask'?q(esc(cue(S.i)[0])):S.ph==='fix'?q('문장을 다듬고 있어요'):S.ph==='read'?!S.q&&!SRV?q('보면서 한 번에 말해 보세요'):q(ch?'이렇게 말하면 자연스러워요':'고칠 데가 없어요',ch?'노란 판을 누르면 이유가 나와요':'그대로 한 번에 말해 보세요'):S.ph==='mem'?q('이제 안 보고 한 번','막히면 판을 눌러요'):`<div class="kg pop">${a.k}<small>kg</small></div><p>${a.w}단어 한 문장${rec?' <b>새 기록</b>':''}</p>`}
const words4=()=>cue(S.i)[2]==='l'?PK.link:PK.adj;
function panel(){const p=$('pn');if(!p)return;const us=learned(all());
  const lift=`<button class="btn hold" id="go">${I.up}${BRIAN?'들어 올리기<small>Space</small>':'누르고 말하기'}</button>`,cut=S.i>2?`<button class="lk" data-a="cut">여기까지</button>`:'',tip=(t)=>`<div class="chips">${words4().map(l=>`<${t} data-w="${esc(l[0])}">${esc(l[0])}<small>${esc(l[1])}</small></${t}>`).join('')}</div>`;
  p.innerHTML=S.ph==='pick'?`<div class="tp">${PK.frames.map((f,i)=>`<button data-f="${i}">${esc(f.n)}</button>`).join('')}</div>`:
    S.ph==='ask'?(WIDE?`<div class="row"><button class="btn" data-a="put">얹기<small>Enter</small></button>${S.i>2?'<button class="btn2" data-a="cut">여기까지</button>':''}</div>`:S.typing?tip('button'):!SRV?`${tip('span')}<div class="row"><button class="btn" data-a="write">적기</button></div>${cut?`<div class="lks">${cut}</div>`:''}`:`${tip('span')}<button class="btn hold" id="sp" ${S.st==='hear'?'disabled':''}>${S.st==='rec'?'말하는 중':'누르고 말하기'}</button><div class="lks"><button class="lk" data-a="write">직접 적기</button>${cut}</div>`):
    S.ph==='fix'?'':S.ph==='read'||S.ph==='mem'?`<div class="row">${lift}</div>`:
    `<div class="row"><button class="btn" data-a="next">다른 얘기</button><button class="btn2" data-a="again">안 보고 한 번 더</button></div>`}
function boards(nw){if(!WIDE)return;const L=mine(),us=learned(all()),W=words4();
  $('bl').innerHTML=`<h2><span>${esc(NAME)}의 문장</span>${todayKg()?`<b>오늘 ${todayKg().toLocaleString()} kg</b>`:''}</h2><div class="ls">${L.length?L.map(x=>`<div class="it">${slip(x,nw)}${x.key===S.id?`<button class="rm" data-rm="${x.key}" aria-label="이 문장 지우기">지우기</button>`:''}</div>`).join(''):'<p class="none">다 만든 문장이 여기에 붙어요.</p>'}</div>`;
  $('br').innerHTML=S.ph==='ask'?`<div class="tabs"><span>${W===PK.link?'잇는 말':'꾸미는 말'}</span></div><div class="wd ${W===PK.adj?'two':''}">${W.map(l=>`<button data-w="${esc(l[0])}" class="${us.includes(l[0])?'us':''}">${esc(l[0])}<small>${esc(l[1])}</small></button>`).join('')}</div>`:''}
const slip=(x,nw)=>`<button class="slip${x.key===S.id?' now':''}${x.key===nw?' new':''}" data-load="${x.key}"><p>${esc(x.p.join(' '))}</p><small>${x.k} kg<span>${x.w}단어</span></small></button>`;
function draw(nw){
  $('ui').innerHTML=`<div class="top"><a class="ib" href="${BRIAN?'../teacher/':`../${SID}/foryou.html`}">${I.back}${BRIAN?'진도 체크':'Heavy Lifting'}</a><span style="display:flex"><button class="ib" data-a="mute" aria-label="소리">${muted()?I.off:I.on}</button>${WIDE?'':`<button class="ib" data-a="list">내 문장 ${mine().length||''}${I.list}</button>`}</span></div><div class="hud" id="hud"></div><div class="panel" id="pn"></div>`;
  plates();hud('q');panel();boards(nw);fit()}

/* ───── 들기 ───── */
let RAF=0,PT=0;
const T=()=>Math.max(2.2,Math.min(13,weigh(now()).w*.36+.7));       /* 다 말할 만큼의 시간 */
function down(){if(S.hold||(S.ph!=='read'&&S.ph!=='mem'))return;const a=document.activeElement;if(a&&a.tagName==='INPUT')a.blur();ac();micOn();S.typing=false;S.hold=true;S.top=false;VT=.9;const b=$('go');if(b)b.classList.add('dn');plates();if(!RAF){PT=performance.now();RAF=requestAnimationFrame(loop)}}
function up(){if(!S.hold)return;S.hold=false;const b=$('go');if(b)b.classList.remove('dn')}
function loop(n){const dt=Math.min(.05,(n-PT)/1000);PT=n;RAF=0;
  if(S.hold){const v=voice(dt);if(!S.top){S.y+=v?dt/T():-dt/4;S.y=Math.max(0,S.y);if(S.y>=1){S.y=1;S.top=true;rep()}}S.v=0}
  else if(S.y>0){S.v+=dt*(S.top?5:9);S.y-=S.v*dt;if(S.y<=0){S.y=0;snd('clank',S.top?.7:1);S.v=0;land()}}
  const sh=S.hold&&!S.top?Math.sin(n/38)*S.y*.0032:0;move();if(sh)$('stk').style.transform=`translateX(${(sh*400).toFixed(2)}px)`;else $('stk').style.transform='';
  if(S.hold||S.y>0)RAF=requestAnimationFrame(loop)}
function rep(){                                       /* 끝까지 올렸다 */
  const a=weigh(now()),k='o:'+kst(),h='l:'+kst();S.n++;put(k,{v:todayKg()+a.k});if(!BRIAN)put(h,{v:((D[h]||{}).v||0)+1});snd('lamp');
  if(S.ph==='mem'){const b=best(),old=S.id&&D[S.id];S.id=S.id||'s:'+Date.now()+'.'+Math.random().toString(36).slice(2,5);put(S.id,{f:F().id,p:now().filter(Boolean),o:S.p.map(x=>x.trim()).filter(Boolean),k:a.k,w:a.w,n:((old&&old.n)||0)+S.n});S.n=0;S.fin=true;if(a.k>b)setTimeout(()=>snd('win'),160)}}
function land(){const up=S.top;S.top=false;
  if(S.fin){S.fin=false;S.ph='done';micOff();draw(S.id)}
  else if(up&&S.ph==='read'){S.ph='mem';draw()}
  else{plates();panel();fit()}}
function ask(i){S.i=S.foc=i;S.ph='ask';S.q=null;S.st='';S.typing=WR&&!WIDE;draw();const e=document.querySelector(`.pl[data-i="${i}"]`);if(i){e.classList.add('nw');snd('tap')}if(WIDE||WR)focus(i)}
const more=()=>{const i=S.p.findIndex(x=>!x.trim());i<0?polish():ask(i)};
/* 말로 답하기: 누르는 동안 녹음 → 글자로 */
let REC=null;
const SRV=!!(window.__liftHear||window.__liftSrv);      /* 서버에 /line/hear, /line/fix 를 올리면 true 로. 그 전에는 처음부터 적어서 하고, 고쳐 주기는 없다 */
let WR=!SRV;      /* 마이크나 받아 적기가 안 되면 끝까지 적어서 한다 */
async function talk(){if(S.ph!=='ask'||S.st||WIDE)return;ac();S.st='rec';S.t0=performance.now();plates();const b=$('sp');if(b){b.classList.add('dn');b.textContent='말하는 중'}if(!window.__liftHear)REC=await recStart().catch(()=>{S.st='';WR=true;ACT.write();toast('마이크를 쓸 수 없어요. 직접 적어 주세요.')})}
async function heard(){if(S.st!=='rec')return;const s=(performance.now()-S.t0)/1000,i=S.i;if(s<.4){S.st='';plates();panel();return}S.st='hear';plates();panel();let t='';
  try{t=await (window.__liftHear?window.__liftHear(F().id,i):hearIt(REC))}catch(e){WR=true}if(S.ph!=='ask'||S.i!==i)return;S.st='';if(WR){ACT.write();toast('지금은 받아 적기가 안 돼요. 직접 적어 주세요.');return}t=String(t||'').trim().replace(/[.!?]+$/,'');if(!t){plates();panel();toast('잘 못 들었어요. 한 번 더 말해 주세요.');return}
  S.p[i]=t;S.id=null;const e=document.querySelector(`.pl[data-i="${i}"] .fc`);e.innerHTML=`<div class="tx"><span>${esc(t)}</span></div>`;size(e.firstChild,t);snd('clank',.6);setTimeout(()=>{if(S.ph==='ask'&&S.i===i&&!S.st&&!S.typing)more()},900)}
function submit(){const e=document.querySelector('.pl input');if(!e)return;const v=e.value.trim();if(words(v)<=words(head(S.i))){const p=e.closest('.pl');p.classList.remove('no');void p.offsetWidth;p.classList.add('no');focus(S.i);return}
  S.p[S.i]=v;S.id=null;snd('clank',.6);S.typing=false;e.blur();more()}
/* 다 모이면 한 번에 고친다. 토막 수와 순서는 그대로 */
async function polish(){S.ph='fix';S.typing=false;S.st='';if(SRV)draw();const p=S.p.map(x=>x.trim()).filter(Boolean);if(!SRV){S.q=null;S.w=[];S.ph='read';draw();snd('lamp');return}let r=null;try{r=await (window.__liftFix?window.__liftFix(F().id,p):fixIt(p))}catch(e){}
  if(S.ph!=='fix')return;S.q=p.map((x,i)=>r&&r[i]&&r[i].x||x);S.w=p.map((x,i)=>r&&r[i]&&r[i].w||'');if(!r)toast('지금은 문장을 못 고쳤어요. 말한 그대로 할게요.');S.ph='read';draw();snd('lamp')}

/* ───── 누르기 ───── */
function clear(){S.p=Array(N).fill('');S.q=null;S.w=[];S.st='';S.i=S.foc=0;S.n=0;S.y=0;S.id=null;S.top=false;S.typing=false}
const ACT={mute(b){ls('dewb:seen:liftmute',muted()?0:1);b.innerHTML=muted()?I.off:I.on},
  next(){clear();S.ph='pick';draw()},again(){S.ph='mem';draw()},put(){submit()},write(){S.typing=true;plates();panel();focus(S.i)},cut(){S.p[S.i]='';polish()},
  home(){clear();S.ph='pick';draw()},
  list(){const L=mine(),e=document.createElement('div');e.className='sheet';e.id='sheet';e.innerHTML=`<div class="in"><button class="back" data-a="shut">← Heavy Lifting</button><h1><u>내 문장</u></h1>${L.length?`<ul>${L.map(x=>`<li>${slip(x)}<button class="rm" data-rm="${x.key}">지우기</button></li>`).join('')}</ul>`:'<p class="none">다 만든 문장이 여기에 붙어요.</p>'}</div>`;$('app').appendChild(e)},
  shut(){const e=$('sheet');if(e)e.remove()}};
const focus=i=>{const e=document.querySelector(`.pl input[data-i="${i}"]`);if(e){e.focus({preventScroll:true});e.setSelectionRange(e.value.length,e.value.length)}};
function load(k){const x=D[k];if(!x)return;clear();S.p=x.p.concat(Array(N).fill('')).slice(0,N);S.q=x.p.slice();S.p=(x.o||x.p).concat(Array(N).fill('')).slice(0,N);S.i=x.p.length-1;S.id=k;const f=PK.frames.findIndex(f=>f.id===x.f);if(f>=0)S.f=f;S.ph='done';ACT.shut();draw()}
function insert(w){const e=document.querySelector('.pl input');if(!e)return;const t=w.split(' ~')[0],v=e.value.trimEnd();e.value=(v?v+' ':'')+t+' ';e.dispatchEvent(new Event('input',{bubbles:true}));focus(S.i)}
function wire(){const a=$('app');
  a.addEventListener('pointerdown',e=>{if(e.target.closest('#go')&&e.button===0){e.preventDefault();try{e.target.closest('#go').setPointerCapture(e.pointerId)}catch(x){}down()}else if(e.target.closest('#sp')&&e.button===0){e.preventDefault();try{e.target.closest('#sp').setPointerCapture(e.pointerId)}catch(x){}talk()}else if(e.target.closest('.wd button,.chips button'))e.preventDefault()});
  for(const v of ['pointerup','pointercancel','lostpointercapture'])a.addEventListener(v,()=>{up();heard()});window.addEventListener('blur',()=>{up();heard()});a.addEventListener('contextmenu',e=>{if(e.target.closest('#go,#sp'))e.preventDefault()});
  a.addEventListener('click',e=>{const b=e.target.closest('button,[data-peek],[data-why],[data-re]');if(!b)return;const d=b.dataset;
    if(d.a)ACT[d.a](b);else if(d.f){S.f=+d.f;ask(0)}else if(d.why!==undefined&&S.ph!=='mem'){const i=+d.why;toast(`${S.p[i]} → ${S.q[i]}\n${S.w[i]||''}`)}else if(d.re!==undefined&&S.ph==='ask'&&!S.st){S.p[+d.re]='';ask(+d.re)}else if(d.w)insert(d.w);else if(d.load)load(d.load);
    else if(d.rm){const sh=!!$('sheet');put(d.rm,{p:[]});if(S.id===d.rm){clear();S.ph='pick'}ACT.shut();draw();if(sh)ACT.list()}
    else if(d.peek!==undefined&&S.ph==='mem'&&!S.hold){const i=+d.peek,x=now()[i];b.textContent=x;size(b,x);setTimeout(()=>{if(b.isConnected&&S.ph==='mem'){b.textContent=cue(i)[0];size(b,cue(i)[0])}},1600)}});
  a.addEventListener('input',e=>{const i=e.target.dataset.i;if(i===undefined)return;S.p[i]=e.target.value;size(e.target,e.target.value);const pl=e.target.closest('.pl'),au=!!learned(S.p[i]).length;if(au&&!pl.classList.contains('au'))snd('lamp');pl.classList.toggle('au',au);
    const us=learned(all());document.querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('us',us.includes(b.dataset.w)))});
  a.addEventListener('focusin',e=>{if(e.target.dataset.i===undefined)return;S.foc=+e.target.dataset.i;if(!WIDE){if(!S.typing){S.typing=true;panel()}fit()}});
  a.addEventListener('focusout',e=>{if(e.target.dataset.i===undefined||WIDE)return;setTimeout(()=>{if(S.ph==='ask'&&(!document.activeElement||document.activeElement.dataset.i===undefined)){S.typing=false;plates();panel();fit()}},60)});
  a.addEventListener('keydown',e=>{if(e.target.dataset&&e.target.dataset.i!==undefined&&e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}});
  document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.target.tagName==='INPUT'||$('sheet'))return;if(e.target.closest&&e.target.closest('button,a')&&e.target.id!=='go')return;e.preventDefault();if(e.repeat)return;S.ph==='ask'?talk():down()});
  document.addEventListener('keyup',e=>{if(e.code==='Space'){if(S.hold||S.st)e.preventDefault();up();heard()}});
  window.addEventListener('resize',fit);document.addEventListener('visibilitychange',()=>{if(document.hidden){up();micOff()}})}

/* ───── 시작 ───── */
const msg=t=>{$('app').innerHTML=`<p class="msg">${t}</p>`};
(async()=>{let who,late='';
  try{const st=await fetch('students.json',{cache:'no-store'}).then(r=>r.json());who=st[SID];if(who)PK=await fetch(who.pack+'.json',{cache:'no-store'}).then(r=>r.json())}catch(e){return msg('불러오지 못했어요. 다시 열어 주세요.')}
  if(!who)return msg('아직 열리지 않은 화면이에요.');NAME=who.n;
  if(BRIAN){try{D=pj(((await call({op:'get',sid:SID})).data||{})[KEY])}catch(e){late='기록을 불러오지 못했어요. 새로 적는 건 됩니다.'}
    const m=pj(localStorage.getItem(SENT)),lost={};for(const k in m)if(!D[k]||(+m[k].t||0)>(+D[k].t||0))lost[k]=m[k];if(Object.keys(lost).length){Object.assign(D,lost);call({op:'put',sid:SID,data:{[KEY]:JSON.stringify(lost)}}).catch(()=>{})}}
  else D=rd();
  if(!BRIAN){try{localStorage.setItem('dewb:seen:lift:'+SID,Date.now())}catch(e){}}
  wire();fit();if(late)toast(late);if(document.fonts)document.fonts.ready.then(fit);
  if(!BRIAN)window.addEventListener('storage',e=>{if(e.key===KEY){D=rd();boards()}});window.__LIFT={S,get D(){return D},down,up,fit,mine,weigh}})();
})();
