/* 새해 인사 카드 — 2027년 1월 1일부터 3일까지(한국 시간) 허브를 열면 뜬다. dewb-app.js가 부른다.
   Brian 목소리: 학생마다 따로 녹음한 것(/audio 폴더, ny2027)이 있으면 그것, 없으면 모두에게 한 것(brian-demo, ny2027-all). 둘 다 없으면 글만.
   녹음은 newyear/ 화면에서. */
(function(){
  'use strict';
  var API='https://dewb-talk.khbk0901.workers.dev',ROOT=(document.currentScript&&document.currentScript.src||'').replace(/card\.js.*$/,''),SID=window.DEWBSync&&window.DEWBSync.sid;
  var note=document.querySelector('.note'),anchor=note&&(note.querySelector('.sub')||note.querySelector('h1'));if(!SID||!anchor||document.getElementById('dewb-ny'))return;
  var name=(document.title.split('·')[0]||'').trim(),calm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),SEENK='dewb:seen:ny:2027',seen=false;try{seen=localStorage.getItem(SEENK)==='1'}catch(e){}
  var mk=function(t,c,s){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e},mm=function(s){s=Math.max(1,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  var st=mk('style');st.textContent=
   '#dewb-ny{display:flex;align-items:center;gap:12px;width:100%;margin:14px 0 4px;padding:10px 14px 10px 10px;border-radius:14px;border:0;cursor:pointer;text-align:left;background:#14234A;box-shadow:0 6px 16px rgba(26,46,76,.24),inset 0 0 0 1.5px rgba(233,200,103,.7);color:#fff;font-family:inherit;line-height:1.4}'
  +'#dewb-ny img{flex:none;width:58px;height:58px;border-radius:9px;object-fit:cover;object-position:62% 82%}#dewb-ny b{display:block;font-family:"Nanum Pen Script",cursive;font-weight:400;font-size:26px;line-height:1.05;color:#FFE4A0}#dewb-ny span{display:block;font-size:13px;color:#E9E3D2;margin-top:2px}#dewb-ny i{margin-left:auto;font-style:normal;font-size:20px;color:#E9C867}'
  +'#ny-card{position:fixed;inset:0;z-index:9998;background:#0A1230;color:#F4EEDF;overflow:hidden;transition:opacity .45s;outline:none;font-family:Pretendard,-apple-system,sans-serif}'
  +'#ny-card .bk{position:absolute;inset:-40px;filter:blur(26px) brightness(.7);background-size:cover;background-position:50% 80%}#ny-card .cl{position:absolute;left:50%;top:0;bottom:0;transform:translateX(-50%);overflow:hidden;background:#050B1C}'
  +'#ny-card .sc{position:absolute;left:50%;bottom:0;transform:translateX(-50%)}#ny-card .sc img,#ny-card canvas{position:absolute;left:0;top:0;width:100%;height:100%}'
  +'#ny-card .sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(8,14,38,.55) 0,rgba(8,14,38,0) 30%,rgba(8,14,38,0) 80%,rgba(8,14,38,.75) 96%)}'
  +'#ny-card h2{position:absolute;left:12px;right:12px;top:calc(9% + env(safe-area-inset-top));margin:0;text-align:center;font:400 clamp(44px,13.5vw,62px)/1 "Nanum Pen Script",cursive;color:#FFF3CF;text-shadow:0 3px 20px rgba(0,0,0,.7)}#ny-card .cl.w h2{font-size:62px}'
  +'#ny-card p{margin:0 0 8px;text-align:center;font:400 27px/1.22 "Nanum Pen Script",cursive;color:#FBF5E6;text-shadow:0 2px 14px rgba(0,0,0,.85)}'
  +'#ny-card .rd{position:absolute;border:0;background:none;padding:0;cursor:pointer;border-radius:16px}#ny-card .wv{position:absolute;width:0;height:0}#ny-card .wv i{position:absolute;left:-70px;top:-70px;width:140px;height:140px;border-radius:50%;border:2px solid rgba(255,226,150,.95);opacity:0}#ny-card.on .wv i{animation:nyw 1.8s ease-out infinite}#ny-card .wv i+i{animation-delay:.6s!important}#ny-card .wv i+i+i{animation-delay:1.2s!important}@keyframes nyw{0%{transform:scale(.35);opacity:.95}100%{transform:scale(1.9);opacity:0}}'
  +'#ny-card .ft{position:absolute;left:0;right:0;bottom:0;padding:0 18px calc(18px + env(safe-area-inset-bottom));display:grid;gap:10px}#ny-card .ft button{min-height:58px;border:0;border-radius:14px;font:800 17px/1.3 Pretendard,sans-serif;cursor:pointer}#ny-card .nyp{display:flex;align-items:center;justify-content:center;gap:10px;background:#F4EEDF;color:#1A2E4C;box-shadow:0 3px 0 #B9AE93}#ny-card .nyp svg{width:17px;height:17px;fill:currentColor}#ny-card .nyg{background:rgba(10,18,48,.6);color:#F4EEDF;box-shadow:inset 0 0 0 1.5px rgba(244,238,223,.45)}#ny-card .nyg.m{background:#F4EEDF;color:#1A2E4C;box-shadow:0 3px 0 #B9AE93}'
  +'#ny-card [hidden]{display:none!important}'
  +'@media(prefers-reduced-motion:reduce){#ny-card *{animation:none!important}}';document.head.appendChild(st);

  /* 목소리: 허브를 연 동안 한 번만 받아 둔다 */
  var VOICE=null,VP=null;
  function voice(){if(!VP)VP=(async function(){for(var q of [[SID,'ny2027'],['brian-demo','ny2027-all']])try{var r=await fetch(API+'/audio/get',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:q[0],k:q[1]})});if(!r.ok)continue;var b=await r.blob();if(b.size<900)continue;var a=new Audio();a.preload='auto';a.src=URL.createObjectURL(b);var s=await new Promise(function(y){var d=0;a.onloadedmetadata=function(){if(isFinite(a.duration))return y(a.duration);a.ondurationchange=function(){if(isFinite(a.duration)&&!d){d=1;a.currentTime=0;y(a.duration)}};a.currentTime=1e7};a.onerror=function(){y(0)};setTimeout(function(){y(0)},4000)});VOICE={a:a,s:s};return VOICE}catch(e){}return null})();return VP}

  /* 제목 아래 줄: 누르면 다시 */
  var box=mk('button');box.type='button';box.id='dewb-ny';var im=mk('img');im.src=ROOT+'ny.webp';im.alt='';var w=mk('div');w.appendChild(mk('b','','Happy New Year'+(name?', '+name:'')+'!'));var sub=mk('span','','A card from Brian');w.appendChild(sub);box.appendChild(im);box.appendChild(w);box.appendChild(mk('i','','›'));anchor.parentNode.insertBefore(box,anchor.nextSibling);box.onclick=card;
  voice().then(function(v){if(v)sub.textContent='A message from Brian'+(v.s?' · '+mm(v.s):'')});

  var PLAY='<svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z"/></svg>',PAUSE='<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  function card(){
    if(document.getElementById('ny-card'))return;var c=mk('div');c.id='ny-card';c.tabIndex=-1;c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','New Year card from Brian');
    c.innerHTML='<div class="bk" style="background-image:url('+ROOT+'ny.webp)"></div><div class="cl"><div class="sc"><img src="'+ROOT+'ny.webp" alt=""><canvas></canvas><div class="wv"><i></i><i></i><i></i></div><button class="rd" type="button" aria-label="Play Brian\'s message" hidden></button></div><div class="sh"></div><h2></h2><div class="ft"><p hidden></p><button class="nyp" type="button" hidden></button><button class="nyg m" type="button">Open my note →</button></div></div>';
    var q=function(s){return c.querySelector(s)};q('h2').innerHTML='Happy New Year,<br>';q('h2').appendChild(document.createTextNode((name||'')+'!'));if(!name)q('h2').textContent='Happy New Year!';var p=q('p');p.innerHTML='Thank you for a great 2026.<br>Let’s make 2027 even better.<br>— Brian';
    document.body.appendChild(c);var root=document.documentElement,prev=root.style.overflow;root.style.overflow='hidden';
    var h0=0,S={w:0,h:0},dim=1,cv=q('canvas'),cx=cv.getContext('2d');
    function fit(){var W0=innerWidth,H=innerHeight,W=Math.min(W0,Math.round(H*.62));if(W0<700)W=W0;var cl=q('.cl');cl.style.width=W+'px';cl.classList.toggle('w',W0>=700);var h=Math.max(H,W*1950/900),w=h*900/1950,sc=q('.sc');sc.style.width=w+'px';sc.style.height=h+'px';var ft=q('.ft').offsetHeight,up=Math.max(0,Math.round(ft+(p.hidden?14:30)-h*.118));sc.style.bottom=up+'px';h0=up;S={w:w,h:h,cut:h-H+up,x0:(w-W)/2,W:W,H:H};var r=Math.min(2,devicePixelRatio||1);cv.width=w*r;cv.height=h*r;cx.setTransform(r,0,0,r,0,0);
      var rd=q('.rd');rd.style.cssText='left:'+.352*w+'px;top:'+.7*h+'px;width:'+.49*w+'px;height:'+.15*h+'px';var wv=q('.wv');wv.style.left=.505*w+'px';wv.style.top=.784*h+'px'}
    fit();addEventListener('resize',fit);
    /* 불꽃: 하늘 쪽에서만 터지고 건물에 닿기 전에 사그라든다 */
    var COL=[['#FFC24D','#FFE9A8'],['#FF7657','#FFC4AE'],['#7FA9FF','#D5E3FF'],['#FFD874','#FFF6D8'],['#6FD8B2','#D6FFEF'],['#F08BC0','#FFD9EC']],P=[],R=[],last=0,next=0,n=0,raf=0,busy=false;
    function burst(x,y,s){var k=COL[n++%COL.length],will=n%3===1,m=Math.round((busy?1.25:1)*(will?120:104)),i;for(i=0;i<m;i++){var a=Math.random()*6.283,u=Math.pow(Math.random(),.42),v=s*(will?1.05:1)*(i%5?u:1);P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(will?s*.12:0),l:1,d:(will?.36:.52)+Math.random()*.22,c:k[Math.random()<.3?1:0],r:.9+Math.random()*.9,g2:will?46:24})}P.push({x:x,y:y,l:1,d:5,r:s*.5,g:1})}
    function rocket(){var x=S.x0+S.W*(.16+Math.random()*.68),ty=S.cut+S.H*(.25+Math.random()*.17);R.push({x:x,y:S.h*.62,ty:ty,x1:x+(Math.random()-.5)*26,t:0})}
    function loop(t){raf=requestAnimationFrame(loop);var dt=Math.min(.04,(t-(last||t))/1000);last=t;
      cx.globalCompositeOperation='destination-out';cx.globalAlpha=1;cx.fillStyle='rgba(0,0,0,'+(1-Math.pow(.012,dt)).toFixed(4)+')';cx.fillRect(0,0,S.w,S.h);        /* 지나간 자리가 천천히 사라져 꼬리가 된다 */
      if(t>next){rocket();if(Math.random()<.45)setTimeout(rocket,180);next=t+(busy?620:1050)+Math.random()*700}
      cx.globalCompositeOperation='source-over';cv.style.opacity=dim;cx.lineCap='round';
      R=R.filter(function(o){o.t+=dt/.8;var e=1-Math.pow(1-Math.min(1,o.t),2.2),y=o.y+(o.ty-o.y)*e,x=o.x+(o.x1-o.x)*e;if(o.t>=1){burst(x,o.ty,S.W*(.5+Math.random()*.26));return false}cx.globalAlpha=.8*(1-o.t*.6);cx.strokeStyle='#FFE2A0';cx.lineWidth=1.8;cx.beginPath();cx.moveTo(o.px||x,o.py||y);cx.lineTo(x,y);cx.stroke();o.px=x;o.py=y;return true});
      P=P.filter(function(o){o.l-=o.d*dt;if(o.l<=0)return false;if(o.g){var gr=cx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);gr.addColorStop(0,'rgba(255,240,205,'+(.16*o.l).toFixed(3)+')');gr.addColorStop(1,'rgba(255,240,205,0)');cx.globalAlpha=1;cx.fillStyle=gr;cx.fillRect(o.x-o.r,o.y-o.r,o.r*2,o.r*2);return true}var f=Math.pow(.1,dt),x=o.x,y=o.y;o.vx*=f;o.vy=o.vy*f+o.g2*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;var a=o.l>.4?.95:o.l/.4*.95;if(o.l<.45&&Math.random()<.3)a*=.15;cx.globalAlpha=a;cx.strokeStyle=o.l>.9?'#FFF7E2':o.c;cx.lineWidth=o.r*1.5*(.55+.45*o.l);cx.beginPath();cx.moveTo(x,y);cx.lineTo(o.x,o.y);cx.stroke();return true});cx.globalAlpha=1}
    function still(){[[.3,.27,.36],[.72,.2,.26],[.66,.35,.3]].forEach(function(b){var x=S.x0+S.W*b[0],y=S.cut+S.H*b[1],i,j,k=COL[n++%6];for(i=0;i<30;i++)for(j=2;j<7;j++){var a=i/30*6.283,r=S.W*b[2]*.55*j/7;cx.globalAlpha=.35+j*.09;cx.fillStyle=k[j%2];cx.beginPath();cx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r+j*j*.3,.7+j*.26,0,7);cx.fill()}});cx.globalAlpha=1}
    if(calm)still();else{setTimeout(function(){rocket();setTimeout(rocket,260);setTimeout(rocket,560)},250);raf=requestAnimationFrame(loop)}
    /* 목소리 */
    var pl=q('.nyp'),go=q('.nyg'),rd=q('.rd');
    function face(){if(!VOICE)return;var on=!VOICE.a.paused;pl.innerHTML=(on?PAUSE:PLAY);pl.appendChild(document.createTextNode(on?'Playing':'Brian’s message'+(VOICE.s?' '+mm(VOICE.s):'')));c.classList.toggle('on',on);busy=on}
    function toggle(){if(!VOICE)return;var a=VOICE.a;if(a.paused){if(a.ended||a.currentTime>=(VOICE.s||1e9)-.05)a.currentTime=0;var x=a.play();if(x)x.catch(function(){})}else a.pause()}
    pl.onclick=rd.onclick=toggle;var shown=false;
    voice().then(function(v){if(!c.isConnected||shown)return;shown=true;if(v){p.hidden=true;pl.hidden=rd.hidden=false;go.classList.remove('m');dim=1;fit();v.a.onplay=v.a.onpause=v.a.onended=face;face()}else{p.hidden=false;fit()}});setTimeout(function(){if(!shown&&!VOICE){p.hidden=false;fit()}},2600);
    function close(){document.removeEventListener('keydown',key);removeEventListener('resize',fit);cancelAnimationFrame(raf);if(VOICE)VOICE.a.pause();try{localStorage.setItem(SEENK,'1')}catch(e){}root.style.overflow=prev;c.style.opacity='0';setTimeout(function(){c.remove()},460)}
    function key(e){if(e.key==='Escape')close()}
    go.onclick=close;document.addEventListener('keydown',key);try{c.focus({preventScroll:true})}catch(e){}
  }
  if(!seen)card();
})();
