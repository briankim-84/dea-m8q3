/* DEWB Lab kit — shared engine for the 20 prototypes.
   No server calls. Everything is saved on this device only (localStorage keys start with "lab:"). */
(function(){
'use strict';
var K=window.K={}, qs=new URLSearchParams(location.search);
K.qs=qs; K.test=qs.has('test');
K.T=function(ms){return K.test?Math.min(ms,25):ms};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
K.seed=qs.has('seed')?(+qs.get('seed')||1):((Date.now()^Math.floor(Math.random()*1e9))>>>0);
K.rng=mulberry(K.seed);
K.rngFrom=function(n){return mulberry(n)};
K.rand=function(n){return Math.floor(K.rng()*n)};
K.shuffle=function(a,r){a=a.slice();r=r||K.rng;for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
K.pick=function(a,n){return K.shuffle(a).slice(0,n)};
K.store={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del:function(k){try{localStorage.removeItem(k)}catch(e){}}};
K.now=function(){return qs.has('now')?+qs.get('now'):Date.now()};
K.day=function(t){return new Date((t==null?K.now():t)+9*3600e3).toISOString().slice(0,10)}; /* date in Korea time */
K.esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
K.el=function(tag,attrs){var e=document.createElement(tag),k,v,i,c;if(attrs)for(k in attrs){v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='text')e.textContent=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
  for(i=2;i<arguments.length;i++){c=arguments[i];if(c==null||c===false)continue;if(Array.isArray(c))c.forEach(function(x){if(x!=null&&x!==false)e.append(x)});else e.append(c)}return e};
K.reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

var ICON={back:'<path d="M15 5l-7 7 7 7"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',
 sound:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke-width="1.5"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a8 8 0 010 11"/>',
 mute:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke-width="1.5"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
 play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke-width="1.5"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>',
 stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
 check:'<path d="M4.5 12.5l5 5L19.5 7"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
 redo:'<path d="M4 12a8 8 0 108-8H7"/><path d="M10 1L7 4l3 3"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',left:'<path d="M19 12H5M11 6l-6 6 6 6"/>',right:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-1.8.8-3 2-4 .2 1.6 1 2.4 2 2.6C10.400 9.500 10.800 6 12 3z" fill="currentColor" stroke-width="1.2"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',save:'<path d="M7 4h10v16l-5-3.500L7 20z"/>'};
K.icon=function(n,cls){return '<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICON[n]||'')+'</svg>'};

/* ---------- sound ---------- */
var AC=window.AudioContext||window.webkitAudioContext, ctx=null;
K.muted=!!K.store.get('lab:mute',false);
K.ac=function(){if(!ctx&&AC){try{ctx=new AC()}catch(e){ctx=null}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} /* iPhone: keep sound on even when the silent switch is on */}if(ctx&&ctx.state==='suspended'){try{var p=ctx.resume();if(p&&p.catch)p.catch(function(){})}catch(e){}}return ctx};
function tone(f,at,d,type,vol,f2){var c=ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.12,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+0.03)}
var SFX={tap:function(){tone(520,0,.05,'triangle',.07)},ok:function(){tone(660,0,.11,'sine',.12);tone(990,.085,.16,'sine',.12)},no:function(){tone(190,0,.2,'sawtooth',.06,120)},
 flip:function(){tone(300,0,.06,'triangle',.06,520)},tick:function(){tone(1200,0,.03,'square',.03)},pop:function(){tone(420,0,.09,'sine',.1,760)},
 combo:function(n){n=Math.min(n||1,6);for(var i=0;i<3;i++)tone(520*Math.pow(1.122,n+i*2),i*.06,.12,'sine',.1)},
 win:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*.11,.28,'sine',.12)})},stamp:function(){tone(110,0,.16,'sine',.25,60)},lose:function(){tone(330,0,.2,'sine',.09,220);tone(220,.18,.32,'sine',.09,160)}};
K.sfx=function(n,a){if(K.muted||!K.ac())return;try{(SFX[n]||SFX.tap)(a)}catch(e){}};
K.buzz=function(ms){try{if(navigator.vibrate&&!K.muted)navigator.vibrate(ms||12)}catch(e){}};

/* voice clips: audio/<name>.mp3 holds many clips, window.LAB_AUDIO[name][id] = [start, length] in seconds */
var bufs={}, cur=null, curRes=null, tok=0;
K.loadAudio=function(name){if(!bufs[name])bufs[name]=fetch('audio/'+name+'.mp3').then(function(r){if(!r.ok)throw new Error('audio');return r.arrayBuffer()}).then(function(b){return new Promise(function(ok,no){var c=K.ac();if(!c)return no(new Error('noctx'));c.decodeAudioData(b,ok,no)})}).catch(function(){return null});return bufs[name]};
K.stopAudio=function(){tok++;if(cur){try{cur.onended=null;cur.stop()}catch(e){}cur=null}try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}if(curRes){var r=curRes;curRes=null;r(false)}};
K.clip=function(name,id){return ((window.LAB_AUDIO||{})[name]||{})[id]||null};
K.play=function(name,id,opt){opt=opt||{};K.stopAudio();var my=++tok,e=K.clip(name,id);
  return new Promise(function(res){
    function fallback(){if(opt.text&&window.speechSynthesis&&!K.test){try{var u=new SpeechSynthesisUtterance(opt.text);u.lang='en-US';u.rate=opt.rate||1;curRes=res;u.onend=u.onerror=function(){if(curRes===res){curRes=null;res(true)}};speechSynthesis.speak(u);return}catch(x){}}res(false)}
    if(!e)return fallback();
    K.loadAudio(name).then(function(buf){if(my!==tok)return res(false);if(!buf)return fallback();
      var c=K.ac(),s=c.createBufferSource();s.buffer=buf;s.playbackRate.value=(opt.rate||1)*(K.test?6:1);s.connect(c.destination);curRes=res;cur=s;
      s.onended=function(){if(cur===s)cur=null;if(curRes===res){curRes=null;res(true)}};
      try{s.start(0,Math.max(0,e[0]),e[1])}catch(x){cur=null;curRes=null;res(false)}})});
};
K.clipBuffer=function(name,id){var e=K.clip(name,id);return K.loadAudio(name).then(function(buf){if(!buf||!e)return null;var sr=buf.sampleRate,a=Math.floor(e[0]*sr),n=Math.floor(e[1]*sr);return {sr:sr,data:buf.getChannelData(0).subarray(a,Math.min(buf.length,a+n))}})};

/* microphone (only the two speaking prototypes ask for it) */
K.mic={stream:null,
  open:function(){var me=this;if(me.stream)return Promise.resolve(me.stream);if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject(new Error('nomic'));
    return navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){me.stream=s;return s})},
  meter:function(){var c=K.ac(),src=c.createMediaStreamSource(this.stream),an=c.createAnalyser();an.fftSize=1024;src.connect(an);var b=new Float32Array(an.fftSize);
    return {level:function(){an.getFloatTimeDomainData(b);var s=0;for(var i=0;i<b.length;i++)s+=b[i]*b[i];return Math.sqrt(s/b.length)},stop:function(){try{src.disconnect()}catch(e){}}}},
  rec:function(){var chunks=[],mr=new MediaRecorder(this.stream);mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};mr.start();
    return {stop:function(){return new Promise(function(res){mr.onstop=function(){var blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});blob.arrayBuffer().then(function(ab){K.ac().decodeAudioData(ab,function(buf){res({blob:blob,buf:buf})},function(){res({blob:blob,buf:null})})}).catch(function(){res({blob:blob,buf:null})})};try{mr.stop()}catch(e){res({blob:null,buf:null})}})}}},
  close:function(){if(this.stream){this.stream.getTracks().forEach(function(t){t.stop()});this.stream=null}}};

/* ---------- small UI helpers ---------- */
K.toast=function(text,ms){var old=document.querySelector('.toast');if(old)old.remove();var t=K.el('div',{class:'toast',role:'status',text:text});document.body.append(t);setTimeout(function(){t.remove()},ms||1800);return t};
K.confetti=function(){if(K.reduced||K.test)return;var c=K.el('canvas',{class:'confetti'}),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,cols=['#EBCB62','#C9A432','#FFFEF8','#D2472F','#7FB9F0'],ps=[],i,t0=performance.now();
  for(i=0;i<90;i++)ps.push({x:W/2+(Math.random()-.5)*120,y:H*.32,vx:(Math.random()-.5)*9,vy:-Math.random()*11-3,w:5+Math.random()*6,h:8+Math.random()*8,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});
  document.body.append(c);(function f(t){var dt=t-t0;x.clearRect(0,0,W,H);ps.forEach(function(p){p.vy+=.32;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-dt/1900);x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});if(dt<1900)requestAnimationFrame(f);else c.remove()})(t0)};
K.listenBtn=function(play,cls){var b=K.el('button',{class:'listen '+(cls||''),type:'button','aria-label':'Listen',html:K.icon('play')});b.go=function(){b.classList.add('on');return Promise.resolve(play()).then(function(r){b.classList.remove('on');return r})};b.addEventListener('click',function(){b.go()});return b};
/* tap-to-build line used by the sentence prototypes */
K.assemble=function(g,host,o){var ans=[],bank=K.shuffle(o.bank.map(function(t,i){return {t:t,i:i}})),tries=0,lock=false,line=K.el('div',{class:'asm-line'}),tray=K.el('div',{class:'asm-tray'});host.append(line,tray);
  function draw(){line.innerHTML='';tray.innerHTML='';
    ans.forEach(function(c,k){line.append(K.el('button',{class:'ch in',type:'button','data-t':c.t,text:c.t,onclick:function(){if(lock)return;ans.splice(k,1);K.sfx('tap');draw()}}))});
    if(!ans.length)line.append(K.el('span',{class:'asm-ph',text:o.placeholder||'아래 조각을 순서대로 누르세요'}));
    bank.forEach(function(c){var used=ans.indexOf(c)>=0;tray.append(K.el('button',{class:'ch'+(used?' used':''),type:'button','data-t':c.t,disabled:used,text:c.t,onclick:function(){if(lock||used||ans.length>=o.target.length)return;ans.push(c);K.sfx('tap');draw();if(ans.length===o.target.length)check()}}))})}
  function check(){lock=true;var bad=-1,k;for(k=0;k<o.target.length;k++)if(ans[k].t!==o.target[k]){bad=k;break}
    if(bad<0){line.classList.add('ok');K.sfx('ok');K.buzz(12);o.onDone(tries===0,tries);return}
    tries++;K.sfx('no');K.buzz(30);var kids=line.querySelectorAll('.ch');for(k=bad;k<kids.length;k++)kids[k].classList.add('no');
    g.after(750,function(){ans=ans.slice(0,bad);lock=false;draw()})}
  draw();return {tries:function(){return tries}}};
K.fmtTime=function(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)};
K.log=function(entry){var a=K.store.get('lab:log',[]);a.push(entry);if(a.length>400)a=a.slice(-400);K.store.set('lab:log',a)};
K.LEVELS=['기초','중급','고급'];

/* ---------- game shell: intro → play → result ---------- */
K.game=function(cfg){
  document.body.classList.add('lab');document.title=cfg.name+' · DEWB Lab';
  if(!document.getElementById('lab-rough'))document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lab-rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></svg>');
  var levels=cfg.levels===false?null:(cfg.levels||K.LEVELS), lvKey='lab:lv:'+cfg.id, level=levels?Math.min(levels.length-1,Math.max(0,K.store.get(lvKey,cfg.defLevel||0)|0)):0;
  if(qs.has('lv')&&levels)level=Math.min(levels.length-1,Math.max(0,+qs.get('lv')||0));
  var sndBtn=K.el('button',{class:'ib',type:'button',onclick:function(){K.muted=!K.muted;K.store.set('lab:mute',K.muted);drawSnd();K.sfx('tap')}});
  function drawSnd(){sndBtn.innerHTML=K.icon(K.muted?'mute':'sound');sndBtn.setAttribute('aria-label',K.muted?'Sound effects off':'Sound effects on');sndBtn.setAttribute('aria-pressed',String(!K.muted))}
  var quitBtn=K.el('button',{class:'ib quit',type:'button','aria-label':'Stop and go back to the start',hidden:true,html:K.icon('close'),onclick:function(){quit()}});
  var barI=K.el('i'), rightEl=K.el('div',{class:'r'}), hud=K.el('div',{class:'hud',hidden:true},K.el('div',{class:'bar'},barI),rightEl);
  var main=K.el('main',{class:'main'}), app=K.el('div',{class:'app'},
    K.el('header',{class:'top'},K.el('a',{class:'ib',href:'index.html','aria-label':'Back to Lab',html:K.icon('back')}),K.el('h1',{text:cfg.name}),sndBtn,quitBtn),hud,main);
  document.body.append(app);drawSnd();
  var g=null;
  function cleanup(){if(!g)return;g.alive=false;g._t.forEach(clearTimeout);g._i.forEach(clearInterval);g._r.forEach(cancelAnimationFrame);g._c.forEach(function(f){try{f()}catch(e){}});K.stopAudio();g=null;window.__g=null}
  function intro(){cleanup();hud.hidden=true;quitBtn.hidden=true;main.innerHTML='';main.className='main';
    var best=K.store.get('lab:best:'+cfg.id+':'+level,null);
    var seg=levels&&levels.length>1?K.el('div',{class:'seg',role:'group','aria-label':'Level'},levels.map(function(n,i){return K.el('button',{type:'button','aria-pressed':String(i===level),text:n,onclick:function(){level=i;K.store.set(lvKey,i);K.sfx('tap');intro()}})})):null;
    var sheet=K.el('section',{class:'sheet ruled intro'},K.el('div',{class:'holes',html:'<i></i><i></i><i></i>'}),K.el('div',{class:'tab',text:'LAB '+('0'+cfg.no).slice(-2)}),
      K.el('h2',{text:cfg.name}),K.el('p',{class:'ko',text:cfg.ko}),
      K.el('ul',{class:'how'},(typeof cfg.how==='function'?cfg.how(level):cfg.how).map(function(t){return K.el('li',{text:t})})),seg,
      K.el('button',{class:'btn gold wide start',type:'button',text:cfg.startLabel||'Start',onclick:function(){K.ac();K.sfx('pop');start()}}),
      K.el('p',{class:'best',text:best!=null?('내 최고 기록 '+best):''}));
    main.append(sheet);if(cfg.onIntro)cfg.onIntro(sheet,level)}
  function start(){cleanup();main.innerHTML='';hud.hidden=cfg.hud===false;quitBtn.hidden=false;barI.style.width='0%';rightEl.textContent='';
    var stage=K.el('div',{class:'stage'}),foot=K.el('div',{class:'foot'});main.append(stage,foot);
    g={cfg:cfg,level:level,stage:stage,foot:foot,alive:true,t0:Date.now(),_t:[],_i:[],_r:[],_c:[],peek:null,
      after:function(ms,fn){var me=this,id=setTimeout(function(){if(me.alive)fn()},K.T(ms));this._t.push(id);return id},
      wait:function(ms){var me=this;return new Promise(function(res){me.after(ms,res)})},
      every:function(ms,fn){var me=this,id=setInterval(function(){if(me.alive)fn()},ms);this._i.push(id);return id},
      raf:function(fn){var me=this,id=requestAnimationFrame(function(t){if(me.alive)fn(t)});this._r.push(id);return id},
      onCleanup:function(fn){this._c.push(fn)},
      progress:function(i,n){barI.style.width=(n?Math.round(100*i/n):0)+'%'},
      right:function(t){rightEl.textContent=t==null?'':t},
      say:function(id,opt){return K.play(cfg.audio,id,opt)},
      note:function(ok,html){var n=K.el('div',{class:'note '+(ok===true?'ok':ok===false?'no':''),role:'status',html:html});this.foot.prepend(n);return n},
      next:function(label){var me=this;return new Promise(function(res){var b=K.el('button',{class:'btn gold wide next',type:'button',text:label||'Next',onclick:function(){if(!me.alive)return;K.sfx('tap');me.foot.innerHTML='';res()}});me.foot.append(b);if(!K.test)try{b.focus({preventScroll:true})}catch(e){}})},
      done:function(r){finish(r)}};
    window.__g=g;K.loadAudio&&cfg.audio&&K.loadAudio(cfg.audio);
    try{cfg.start(g)}catch(e){console.error(e);throw e}
    main.className='main '+stage.className.replace(/\bstage\b/,'')}
  function quit(){K.sfx('tap');intro()}
  function finish(r){var secs=Math.round((Date.now()-g.t0)/1000),lv=g.level;cleanup();hud.hidden=true;quitBtn.hidden=true;main.innerHTML='';main.className='main';
    var pct=Math.max(0,Math.min(1,r.pct==null?(r.max?r.score/r.max:0):r.pct)),word=pct>=.95?'PERFECT':pct>=.8?'GREAT':pct>=.6?'GOOD':pct>=.3?'KEEP GOING':'TRY AGAIN';
    var bestKey='lab:best:'+cfg.id+':'+lv,prev=K.store.get(bestKey,null),bestVal=r.best!=null?r.best:(r.max?r.score+' / '+r.max:String(r.score));
    var better=prev==null||(r.bestNum!=null?(r.bestNum>(K.store.get(bestKey+':n',-1e9))):pct>=(K.store.get(bestKey+':p',-1)));
    if(better){K.store.set(bestKey,bestVal);K.store.set(bestKey+':p',pct);if(r.bestNum!=null)K.store.set(bestKey+':n',r.bestNum)}
    var xp=Math.round(10+20*pct);K.store.set('lab:xp',(K.store.get('lab:xp',0)|0)+xp);
    K.log({id:cfg.id,no:cfg.no,name:cfg.name,level:levels?levels[lv]:'',score:r.max?r.score+' / '+r.max:String(r.score)+(r.unit||''),pct:Math.round(pct*100),secs:secs,xp:xp,t:K.now(),miss:(r.rows||[]).filter(function(x){return x.ok===false}).map(function(x){return x.t}).slice(0,12)});
    var rows=(r.rows||[]);
    var sheet=K.el('section',{class:'sheet result','data-pct':Math.round(pct*100)},
      K.el('div',{class:'stamp'+(pct>=.8?' gold':''),html:K.esc(word)+'<small>'+(pct>=.8?'참 잘했어요':pct>=.6?'좋아요':'한 번 더')+'</small>'}),
      K.el('p',{class:'rl',text:cfg.name+(levels&&levels.length>1?' · '+levels[lv]:'')}),
      K.el('div',{class:'score',html:(r.max?K.esc(r.score)+'<small>/ '+K.esc(r.max)+'</small>':K.esc(r.score)+(r.unit?'<small>'+K.esc(r.unit)+'</small>':''))}),
      K.el('div',{class:'stats'},(r.stats||[]).concat([[K.fmtTime(secs),'걸린 시간'],['+'+xp+' XP','이번 판']]).map(function(s){return K.el('div',null,K.el('b',{text:s[0]}),K.el('span',{text:s[1]}))})),
      r.extra||null,
      rows.length?K.el('div',{class:'rows'},K.el('h3',{text:r.rowsTitle||'다시 볼 것'}),rows.map(function(x){return K.el('div',{class:'row '+(x.ok===false?'no':x.ok===true?'ok':'')},K.el('span',{class:'m',html:x.ok===false?K.icon('x'):x.ok===true?K.icon('check'):''}),K.el('div',null,K.el('div',{html:x.html||K.esc(x.t)}),x.s?K.el('small',{text:x.s}):null))})):null,
      K.el('div',{class:'btns'},K.el('button',{class:'btn gold again',type:'button',text:'Play again',onclick:function(){K.ac();K.sfx('pop');start()}}),K.el('a',{class:'btn line',href:'index.html',text:'Back to Lab'})),
      K.el('a',{class:'tlink',href:'teacher.html',text:'선생님 화면에서 이 기록 보기'}));
    main.append(sheet);window.scrollTo(0,0);
    setTimeout(function(){K.sfx('stamp');K.buzz(20)},K.T(330));if(pct>=.8)setTimeout(function(){K.sfx('win');K.confetti()},K.T(520))}
  K._intro=intro;K._start=start;
  intro();if(qs.has('auto'))start();
};
})();
