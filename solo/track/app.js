/* Off the Blocks — June. 연구 얘기에서 동사가 먼저 튀어나오게. 하루 여섯 동사로 세 바퀴.
   1바퀴 동사: 한국어와 뒤에 오는 말을 보고 초록불에 동사부터   2바퀴 문장: 한국어 문장을 보고 통째로   3바퀴 질문: 질문을 듣고 끝나자마자 대답 */
(function(){'use strict';
const {$,esc,IC,beep,good,bad,say,frame,look,ui,top,head,hold,arm,drop,item,quad}=KIT,DAY=6,FRESH=4,QN=2;let P,BY={},PT,Y,S={},tm=0;
const V0=(W,H)=>({z:1.25,y:H/W<2?.205:.165}),V1=(W,H)=>({z:1.5,y:H/W<2?.226:.206});
const L=()=>BY[S.ids[S.k]],size=t=>t.length>34?' s':t.length>22?' m':'';
function scene(v,bd,lt){clearTimeout(tm);if(!$('bd')){frame('track.webp',v);$('on').innerHTML='<div class="rush" id="rush"><i></i></div><div id="bd"></div><div id="lt"></div>'}look(v);board(bd);$('lt').innerHTML=lt===undefined?'':light(lt)}
KIT.onfit=(w,h)=>{const b=$('bd');if(b){b.style.cssText='';quad(b,560,284,PT.map(p=>[p[0]*w,p[1]*h]))}};
const board=h=>{$('bd').innerHTML=h},light=n=>`<div class="lt ${n>3?'g':'r'}" role="img" aria-label="${n>3?'초록불':'빨간불'}">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div>`,rush=on=>$('rush')&&$('rush').classList.toggle('on',on);
const gun=()=>{const a=KIT.ac();if(!a)return;const t=a.currentTime,b=a.createBuffer(1,a.sampleRate*.35,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,5);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=2600;g.gain.value=.5;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);beep(150,.18,.25)};
const lap=()=>`<div class="lap" aria-label="지금 ${S.lap}바퀴">${['1바퀴 동사','2바퀴 문장','3바퀴 질문'].map((x,i)=>`<b class="${i+1===S.lap?'on':i+1<S.lap?'ok':''}">${x}</b>`).join('')}</div>`,cnt=()=>top(`${S.k+1} / ${S.ids.length}`)+lap();
const gap=x=>{const v=x.v.find(v=>new RegExp('\\b'+root(v),'i').test(x.s))||x.v[0];return x.s.replace(new RegExp('\\b'+root(v)+'\\w*(?: out)?','i'),'<u></u>')},IR={hold:'h[oe]ld',draw:'dr[ae]w',have:'ha[dsv]',make:'ma[dk]e',take:'t[ao]o?k',lose:'los',run:'r[au]n',do:'did|does|do',put:'put',give:'g[ia]ve',keep:'ke?ep','drop out':'dropp?',submit:'submit',stabilize:'stabiliz',analyze:'analyz',conduct:'conduct'},root=v=>IR[v]||v.replace(/e$/,'');
/* ───── 첫 화면 ───── */
const past=()=>Object.entries(KIT.D()).filter(([k])=>k.startsWith('r:track:')).map(([k,v])=>v).sort((a,b)=>b.t-a.t);
function home(){KIT.quit();clearTimeout(tm);S={v:'home'};Y=KIT.today(P.verbs.map(x=>x.id),DAY,FRESH);const r=past()[0];$('app').innerHTML='';scene(V0,`<h1>Off the Blocks</h1><div class="p">${Y.e?`오늘 평균 ${r.v[1].toFixed(1)}초`:r?`지난번 평균 ${r.v[1].toFixed(1)}초`:'동사부터 튀어나오게'}</div>`);
  ui(head()+`<div class="panel"><button class="btn" data-a="go">${Y.e?'한 번 더 달리기':Y.i?`${Y.i+1}바퀴부터 이어서`:'오늘의 동사 '+Y.ids.length+'개'}</button></div>`)}
function go(){KIT.ac();if(Y.e)Y={d:Y.d,ids:Y.ids,i:0,r:[]};KIT.save(Y);begin(Y.i+1)}
function begin(n){S={v:'lap',lap:n,k:0,ids:n<3?Y.ids.slice():Y.ids.slice(0,QN).length?pickQ():[],r:[],re:{}};arm();run()}
const pickQ=()=>{const R=Y.r[0]||[];return Y.ids.map((id,i)=>[id,(R[i]||[])[0]||0]).sort((a,b)=>b[1]-a[1]).slice(0,QN).map(x=>x[0])};        /* 1바퀴에서 제일 늦게 나온 동사로 질문 */
/* ───── 한 번 달리기 ───── */
function run(){const x=L(),n=S.lap;S.v='set';S.g=0;S.o=null;arm();rush(false);
  scene(V1,n===1?`<div class="k">${esc(x.ko)}</div><div class="e${size(x.n+'        ')}"><u></u> ${esc(x.n)}</div>`:n===2?`<div class="k">${esc(x.sk)}</div><div class="e${size(x.s)}">${gap(x).replace(/^(.*)$/,'$1')}</div>`:`<div class="e${size(x.q)}" style="color:#F4EAD6">${esc(x.q)}</div><div class="k" style="margin-top:12px;color:var(--led)">${esc(x.v[0])} ${esc(x.n)}</div>`,0);
  ui(cnt()+`<div class="panel" id="pn">${hold(n===3?'질문이 끝나면 누르고 대답하기':'초록불에 누르고 말하기',said,gate)}</div>`);
  if(n===3)tm=setTimeout(()=>{$('lt').innerHTML=light(1);say('q-'+x.id,()=>{if(S.v!=='set')return;arm();tm=setTimeout(green,220)})},500);
  else{const st=[350,850,1350+Math.random()*900];tm=setTimeout(()=>{lit(1);tm=setTimeout(()=>{lit(2);tm=setTimeout(()=>{lit(3);tm=setTimeout(green,500+Math.random()*900)},500)},500)},st[0])}}
const lit=n=>{if(S.v==='set'){$('lt').innerHTML=light(n);beep(420,.09,.07)}};
function green(){if(S.v!=='set')return;S.v='go';S.g=performance.now();$('lt').innerHTML=light(4);gun()}
function gate(b){if(S.v==='go'){S.st=(performance.now()-S.g)/1000;rush(true);return true}bad();clearTimeout(tm);b.textContent='부정 출발';setTimeout(()=>{if(S.v==='set'||S.v==='foul')run()},900);S.v='foul';return false}
function said(o){rush(false);const x=L(),n=S.lap,t=S.st+(o.a||0);S.v='said';S.t=t;$('lt').innerHTML='';
  if(n===1){board(`<div class="k">${esc(x.ko)}</div><div class="e${size(x.v.join(' / ')+' '+x.n)}"><em>${x.v.map(esc).join(' / ')}</em> ${esc(x.n)}</div>`);say('v-'+x.id);$('pn').innerHTML=`<div class="sheet"><div class="big2">${t.toFixed(2)}<small>초</small></div><div class="row"><button class="b2" data-a="no">다른 말이 나왔어요</button><button class="btn" data-a="yes">맞았어요</button></div></div>`}
  else if(n===2){board(`<div class="k">${esc(x.sk)}</div><div class="e${size(x.s)}">${esc(x.s)}</div>`);say('s-'+x.id);S.r.push([x.id,t]);$('pn').innerHTML=`<div class="sheet"><div class="big2">${t.toFixed(2)}<small>초</small></div>${o.u?`<div class="row"><button class="b2" data-a="hear" data-v="s-${x.id}">원래 문장</button><button class="b2" data-a="hear" data-v="${o.u}">내 목소리</button></div>`:''}<div class="row"><button class="b2" data-a="redo">한 번 더</button><button class="btn" data-a="next">다음</button></div></div>`}
  else{const len=o.a!=null?o.b-o.a:o.s;S.r.push([x.id,t,len]);$('pn').innerHTML=`<div class="sheet"><div class="big2">${t.toFixed(2)}<small>초</small></div><p class="tip">${Math.max(1,Math.round(len))}초 동안 대답했어요. 이렇게도 말해요.</p><button class="md" data-a="hear" data-v="a-${x.id}">${IC.play}<span>${esc(x.a)}</span></button><div class="row"><button class="b2" data-a="redo">한 번 더</button><button class="btn" data-a="next">${S.k+1<S.ids.length?'다음 질문':'끝'}</button></div></div>`}}
function judge(ok){const x=L(),re=S.re[x.id];if(!re){S.r.push([x.id,S.t,ok?1:0]);KIT.mark(x.id,ok&&S.t<=1.5,+S.t.toFixed(2),true);if(!ok||S.t>2.2){S.re[x.id]=1;S.ids.push(x.id)}}next()}
function next(){S.k++;if(S.k<S.ids.length)return run();const n=S.lap;Y.r[n-1]=n===1?Y.ids.map(id=>S.r.find(r=>r[0]===id).slice(1)):S.r.map(r=>[+r[1].toFixed(2)]);Y.i=n;if(n<3){KIT.save(Y);mid()}else{const a=Y.r[0],m=a.reduce((s,r)=>s+r[0],0)/a.length,q=Y.r[2].reduce((s,r)=>s+r[0],0)/Y.r[2].length;KIT.finish(Y,[a.length,+m.toFixed(2),a.filter(r=>r[1]).length,+q.toFixed(2)]);res()}}
function mid(){const n=S.lap,a=Y.r[n-1],m=a.reduce((s,r)=>s+r[0],0)/a.length;S.v='mid';drop();scene(V0,`<div class="k">${n}바퀴 평균</div><div class="big">${m.toFixed(1)}<small>초</small></div>`);good();ui(top('')+`<div class="panel"><p class="fine" style="margin:0 0 12px;font-size:16px">${n===1?'이번엔 같은 동사로 문장을 통째로 말해요.':'이제 질문을 듣고 대답해요.'}</p><button class="btn" data-a="lap">${n+1}바퀴 시작</button></div>`)}
function res(){S.v='res';drop();const a=Y.r[0],mx=Math.max(3,...a.map(r=>r[0]));scene(V0,`<div class="k">동사가 나온 평균 시간</div><div class="big">${(a.reduce((s,r)=>s+r[0],0)/a.length).toFixed(1)}<small>초</small></div>`);good();
  ui(top('','처음으로')+`<div class="panel"><div class="sheet" style="max-height:58vh"><ul class="lane">${Y.ids.map((id,i)=>{const x=BY[id],r=a[i];return `<li><span>${esc(x.v[0]+' '+x.n)}</span>${r[1]?`<b>${r[0].toFixed(1)}<small>초</small></b>`:'<b class="no">내일 다시</b>'}<div class="tr"><i style="width:${Math.max(6,100-Math.min(1,r[0]/mx)*88)}%"></i></div></li>`}).join('')}</ul>${KIT.stuck('Off the Blocks')}<button class="btn" data-a="home">끝</button></div></div>`)}
KIT.act({home,go,lap(){begin(S.lap+1)},yes(){judge(true)},no(){judge(false)},next,redo(){S.r.pop();run()},hear(v){say(v)}});
KIT.onhide=()=>{if(S.v==='set'||S.v==='go'){clearTimeout(tm);KIT.hush();run()}};KIT.onsync=()=>{if(S.v==='home')home()};
KIT.boot(['pack.json','points.json'],(d,q)=>{P=d;PT=[q.b0,q.b1,q.b2,q.b3];P.verbs.forEach(x=>BY[x.id]=x);home()});window.__A={get S(){return S},get Y(){return Y},get P(){return P},gap};
})();
