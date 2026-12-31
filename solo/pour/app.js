/* What Are You Pouring? — Lisa. 손님 한 명, 와인 여덟 병. 골라서 왜 그 병인지 말하고, 손님이 한 번 비틀고, 마지막은 내 이야기.
   다섯 번째 손님마다 통역 손님: 한국어로 온 부탁을 소믈리에에게 영어로 전하고, 병을 골라 준 다음, 내 이야기로 끝난다. */
(function(){'use strict';const {$,esc,beep,good,frame,look,ui,top,head,fmt,start,stop}=KIT;let P,BY={},Y,S={},XY,G,B;const LY=[39.5,61.9];
const bottles=()=>P.wines.map((w,i)=>{const p=XY[w[1]],r=+w[1][1];return `<div class="gl${S.w===i?' on':''}" id="g${i}" style="left:${p[0]*100}%;top:${p[1]*100}%"></div><span class="lb" style="--c:${w[2]};left:${p[0]*100}%;top:${LY[r]}%"></span><span class="tg${S.w===i?' on':''}" id="t${i}" style="left:${p[0]*100}%;top:${[44.6,68.1][r]}%">${esc(w[0])}</span><button class="bt" data-a="pick" data-v="${i}" aria-label="${esc(w[0])}" style="left:${p[0]*100}%;top:${p[1]*100}%"></button>`}).join('');
const put=v=>{frame('shelf.webp',v);const o=$('on');o.style.cssText='position:absolute;inset:0';o.innerHTML=bottles()},card=(t,h)=>`<div class="gc">${h?`<h1>${t}</h1>`:`<p>${esc(t)}</p>`}</div>`,wn=i=>P.wines[i][0];
function home(){KIT.quit();S={v:'home'};Y=KIT.today(P.days.map(d=>d.id),1,1);G=BY[Y.ids[0]];put({});ui(head()+card('What Are You Pouring?',1)+`<div class="panel"><button class="btn" data-a="go">${Y.e?'오늘 손님 한 번 더':G.tr?'오늘은 통역 손님':'오늘 손님 만나기'}</button></div>`)}
const btn=(t,x)=>`<div class="panel">${x||''}<button class="btn" data-a="talk" id="tb" ${t?'':'disabled'}>${t||'한 병 골라 주세요'}</button></div>`,cnt=()=>top(S.n+' / 3');
function step(n){S.n=n;S.w=null;if(!$('g0'))put({});lit();$('on').classList.toggle('off',n===3);$('on').classList.remove('lk');$('dim').style.background='';look({});
  if(n===3){S.v='me';look({z:1.5,y:.66,x:.62});$('dim').style.background='linear-gradient(180deg,rgba(9,16,30,.95) 0,rgba(9,16,30,.86) 20%,rgba(9,16,30,0) 44%,rgba(9,16,30,0) 72%,rgba(8,12,22,.86) 96%)';ui(cnt()+card(G.me)+btn('말하기 시작'))}
  else if(G.tr&&n===1){S.v='tell';ui(cnt()+card(G.tr)+btn('말하기 시작','<div class="ask">소믈리에에게 영어로 전해 주세요</div>'))}
  else{S.v='pick';if(!G.tr&&n===2){S.w=S.w1;lit()}ui(cnt()+card(G.tr||n===1?G.g:G.tw)+btn(!G.tr&&n===2?'말하기 시작':''))}}
const lit=()=>{for(let i=0;i<8;i++){$('g'+i).classList.toggle('on',i===S.w);$('t'+i).classList.toggle('on',i===S.w)}};
function pick(v){if(S.v!=='pick')return;S.w=+v;lit();beep(1244,.5,.07);beep(1865,.4,.04,.02);const b=$('tb');b.disabled=false;b.textContent=wn(S.w)+', 왜 이 병인지 말하기'}
const q=()=>S.n===3?G.me:G.tr?(S.n===1?G.tr:G.g):S.n===1?G.g:G.tw;
function talk(){S.sv=S.v;if(S.v==='pick'){if(S.w==null)return;S['w'+S.n]=S.w}const w=S.v==='pick'?S.w:null;S.v='talk';$('on').classList.add('lk');ui(cnt()+card(q())+`<div class="panel">${S.re?KIT.pins(S.f):w!=null?`<div class="pk">${esc(wn(w))}</div>`:''}<div class="tm" id="tm">0:00</div><div class="lv"><i id="lv"></i></div><button class="btn on" data-a="stop">다 말했어요</button></div>`);start()}
async function done(){if(S.v!=='talk')return;S.v='x';const n=S.n,re=S.re,o=await stop(),me=S;if(!re)S['t'+n]=o.s;if(o.u)B=o;KIT.busy();const j=await KIT.polish(o,q(),G.id,re?n+'r':n);if(me!==S||S.v!=='x')return;good();KIT.keep(j,q());if(!j){S.re=0;return go2()}S.v='fix';
  ui(cnt()+`<div class="panel"><div class="sheet">${KIT.fixes(j,re?S.f:null)}<div class="row">${j.f.length?'<button class="b2" data-a="redo">고친 문장으로 다시</button>':''}<button class="btn" data-a="go2">${n<3?'다음':'끝내기'}</button></div></div></div>`);S.f=j.f}
const go2=()=>{S.re=0;S.n<3?step(S.n+1):end()},redo=()=>{S.re=1;S.v=S.sv;talk()};
function end(){S.v='end';$('on').classList.add('off');const v=[G.id,...[1,2,3].map(i=>Math.round(S['t'+i])),wn(S.w1??S.w2)];if(!Y.e){KIT.mark(G.id,true);KIT.finish(Y,v)}else KIT.put('r:pour:'+KIT.uid(),{v});const R=G.tr?[[G.tr],[G.g,S.w2],[G.me]]:[[G.g,S.w1],[G.tw,S.w2!==S.w1?S.w2:null],[G.me]];
  ui(top('','처음으로')+`<div class="panel"><div class="sheet"><ul class="sum">${R.map((r,i)=>`<li><span>${esc(r[0])}${r[1]!=null?`<br><em style="font-style:normal;color:#A85F24">${esc(wn(r[1]))}</em>`:''}</span><b>${fmt(S['t'+(i+1)])}</b></li>`).join('')}</ul>${KIT.stuck(G.me)}<button class="btn" data-a="home">끝</button></div></div>`)}
KIT.act({home,go(){KIT.ac();S={};B=null;step(1)},pick,talk,stop:done,go2,redo});KIT.onsync=()=>{if(S.v==='home')home()};
KIT.boot(['pack.json','points.json'],(a,b)=>{P=a;XY=b;P.days.forEach(d=>BY[d.id]=d);home()});window.__A={get S(){return S},get Y(){return Y}}})();
