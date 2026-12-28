/*! DEWB 진도 백업 — dewb-sync.js v2 (2026-12)
 *  브라우저(localStorage)에만 있던 학습 기록(dewb:*)을 서버(dewb-talk /sync)에 백업하고,
 *  기기 저장소가 지워졌을 때 서버에서 다시 불러온다.
 *  - 학생 구분: ?s=폴더 / 허브 경로 / 마지막으로 본 폴더(dewb:sid)
 *  - 병합 규칙은 서버와 동일(DEWB_MERGE) — 항상 "더 많이 진행한 쪽"을 남긴다.
 *  v2: 학생별 접속 기록(30분 넘게 쉬었다 오면 새 접속 1회)과 허브 버튼 사용 횟수(dewb:log:폴더),
 *      실전 대화 기록(dewb:livelog:폴더)을 함께 남긴다. 퀴즈 기록(dewb:wq:폴더)은 weekly에서 남긴다.
 */
/* 아이폰: Games 화면은 소리를 '재생'으로 알려 두는데, 이 설정은 탭에 남아서 그대로 두면 다른 화면의 마이크(녹음)가 막힌다.
 * Games가 아닌 화면은 열릴 때, 그리고 뒤로 가기로 돌아올 때 기본값으로 돌려 둔다. (2026-12-28) */
(function(){
  function reset(){ try{ var a=navigator.audioSession; if(a && a.type!=='auto' && !/\/play\/(index\.html)?$/.test(location.pathname)) a.type='auto'; }catch(e){} }
  reset(); try{ window.addEventListener('pageshow', reset); }catch(e){}
})();
(function(){
  'use strict';
  if (window.DEWBSync) return;
  var API = 'https://dewb-talk.khbk0901.workers.dev/sync';
  var SKIP = /^dewb:(sid|seen:)/;          /* 백업하지 않는 키 */
  var PUSH_GAP = 15000;                     /* 활동 중 최소 업로드 간격(ms) */
  var LS = window.localStorage;
  var rawSet = LS ? Storage.prototype.setItem : null;

  /* ───── 병합 규칙 (서버 worker와 같은 코드) ───── */
  function wRank(s){ if(!s) return -1; return s.known ? 1000 : (s.st||0)*10 + (s.box||0); }
  /* ───── v2 추가 규칙: 학생별 접속·사용 기록 / 퀴즈 기록 / 실전 대화 기록 ───── */
  function mergeLog(a, b){                   /* 날짜·기기·항목별 큰 값 (기기별 합이 그날 횟수) */
    var D = {}, last = Math.max(+(a && a.last) || 0, +(b && b.last) || 0);
    [a, b].forEach(function(src){
      var sd = (src && src.d) || {}, day, dev, f;
      for (day in sd){ var o1 = D[day] = D[day] || {};
        for (dev in sd[day]){ var o2 = o1[dev] = o1[dev] || {};
          for (f in sd[day][dev]) o2[f] = Math.max(+o2[f] || 0, +sd[day][dev][f] || 0); } }
    });
    var out = { d:{}, last:last };
    Object.keys(D).sort().slice(-70).forEach(function(day){ out.d[day] = {};
      Object.keys(D[day]).sort().forEach(function(dev){ out.d[day][dev] = {};
        Object.keys(D[day][dev]).sort().forEach(function(f){ out.d[day][dev][f] = D[day][dev][f]; }); }); });
    return out;
  }
  function mergeLiveLog(a, b){               /* 실전 대화 한 번 = 한 줄, 끝난 시각으로 구분 */
    var seen = {}, out = [];
    (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach(function(x){
      if (x && x.at && !seen[x.at]){ seen[x.at] = 1; out.push({ c:x.c, n:x.n, t:x.t, d:x.d, m:x.m, at:x.at }); } });
    out.sort(function(p, q){ return p.at - q.at; });
    return out.slice(-200);
  }
  function mergeWq(a, b){                    /* 주차·레벨별: 최고 점수 + 첫 번째로 푼 답 + 마지막으로 푼 답 */
    var weeks = {}, w, out = {};
    for (w in a) weeks[w] = 1; for (w in b) weeks[w] = 1;
    Object.keys(weeks).sort().slice(-16).forEach(function(wk){
      var A = (a && a[wk]) || {}, B = (b && b[wk]) || {}, o = {};
      ['warmup','intermediate','challenge'].forEach(function(lv){
        var x = A[lv], y = B[lv];
        if (!x && !y) return;
        if (!x || !y){ x = x || y; y = x; }
        var first = ((x.t1||x.t||0) <= (y.t1||y.t||0)) ? x : y;
        var lastR = ((x.t||0) >= (y.t||0)) ? x : y;
        var r = { s: Math.max(+x.s||0, +y.s||0), n: x.n || y.n || 5,
                  tries: Math.max(+x.tries||1, +y.tries||1), t: Math.max(+x.t||0, +y.t||0),
                  s1: first.s1, t1: first.t1, ans: first.ans || [] };
        if (lastR.ans2) r.ans2 = lastR.ans2; else if (x.ans2 || y.ans2) r.ans2 = x.ans2 || y.ans2;
        o[lv] = r;
      });
      out[wk] = o;
    });
    return out;
  }
  function mergeVal(k, a, b){
    if (a == null) return b; if (b == null) return a;
    try{
      if (/^dewb:words:/.test(k)){            /* 단어별로 더 진행한 쪽 */
        var o = {}, x;
        for (x in a) o[x] = a[x];
        for (x in b) if (wRank(b[x]) > wRank(o[x])) o[x] = b[x];
        return o;
      }
      if (/^dewb:quiz:/.test(k) || /^dewb:talk:[^:]+:[^:]+$/.test(k)){   /* 레벨·에피소드별 최고점 */
        var q = {}, y;
        for (y in a) q[y] = a[y];
        for (y in b) q[y] = (q[y] == null) ? b[y] : Math.max(+q[y], +b[y]);
        return q;
      }
      if (/^dewb:(qprog|say):/.test(k)){      /* 퀴즈 이어 하기·영어로 뭐라고 하지: 항목별 최신 */
        var p = {}, z;
        for (z in a) p[z] = a[z];
        for (z in b) if (!p[z] || (b[z] && (b[z].t||0) > (p[z].t||0))) p[z] = b[z];
        return p;
      }
      if (/^dewb:eod:/.test(k)){              /* Expression of the Day: 날짜별로 '보냈어요' 체크한 쪽 우선 */
        var e = {}, d;
        for (d in a) e[d] = a[d];
        for (d in b){
          var x = e[d], y = b[d];
          if (!x){ e[d] = y; continue; }
          if (!y) continue;
          var base = x, other = y;
          if (y.done && (!x.done || (y.t||0) < (x.t||0))) { base = y; other = x; }
          var m = {}, f;
          for (f in other) m[f] = other[f];
          for (f in base) m[f] = base[f];
          if (!m.draft && other.draft) m.draft = other.draft;
          if (x.dt || y.dt){                 /* 적은 문장은 나중에 고친 쪽 */
            var nw = ((+x.dt||0) >= (+y.dt||0)) ? x : y;
            if (nw.draft != null){ m.draft = nw.draft; m.dt = nw.dt; }
          }
          if (x.ft || y.ft){                 /* Brian Feedback: 나중에 쓴 쪽 */
            var nf = ((+x.ft||0) >= (+y.ft||0)) ? x : y; m.fb = nf.fb; m.ft = nf.ft;
          }
          if (x.au || y.au){                 /* 녹음: 나중에 한 쪽 */
            m.au = (((x.au&&x.au.t)||0) >= ((y.au&&y.au.t)||0)) ? x.au : y.au;
          }
          e[d] = m;
        }
        return e;
      }
      if (/^dewb:log:/.test(k)) return mergeLog(a, b);
      if (/^dewb:livelog:/.test(k)) return mergeLiveLog(a, b);
      if (/^dewb:wq:/.test(k)) return mergeWq(a, b);
      if (k === 'dewb:quizdone') return (String(a) >= String(b)) ? a : b;
      if (k === 'dewb:live'){
        if ((a.week||'') !== (b.week||'')) return (a.week||'') > (b.week||'') ? a : b;
        return ((a.n||0) >= (b.n||0)) ? a : b;
      }
      if (k === 'dewb:days'){
        var d = {}; a.concat(b).forEach(function(t){ d[t]=1; });
        return Object.keys(d).sort().slice(-120);
      }
      if (/^dewb:phrases:/.test(k)){
        var seen = {}, out = [];
        a.concat(b).forEach(function(p){ var key = p && p.en; if (key && !seen[key]){ seen[key]=1; out.push(p); } });
        return out.slice(0, 300);
      }
    }catch(e){}
    return a;                                  /* 그 밖: 이 기기 값 우선 */
  }
  window.DEWB_MERGE = mergeVal;

  /* ───── 학생 폴더 찾기 ───── */
  var NOT_SID = /^(words|weekly|talk|level|let's go.*)$/i;
  function findSid(){
    var s = '';
    try{ s = (new URLSearchParams(location.search).get('s') || ''); }catch(e){}
    if (!s){
      var m = location.pathname.match(/\/dea-m8q3\/([a-z]+-[a-z0-9]{4})\//);
      if (m && !NOT_SID.test(m[1])) s = m[1];
    }
    if (!s && document.referrer){
      try{ var r = new URL(document.referrer);
        if (r.origin === location.origin){
          var m2 = r.pathname.match(/\/dea-m8q3\/([a-z]+-[a-z0-9]{4})\//);
          if (m2) s = m2[1];
          if (!s) s = new URLSearchParams(r.search).get('s') || '';
        } }catch(e){}
    }
    s = String(s).replace(/[^a-z0-9-]/g, '');
    if (s){ try{ rawSet.call(LS, 'dewb:sid', s); }catch(e){} }
    else { try{ s = LS.getItem('dewb:sid') || ''; }catch(e){} }
    return s;
  }
  var SID = LS ? findSid() : '';

  function parse(v){ if (v == null) return null; try{ return JSON.parse(v); }catch(e){ return v; } }
  function str(v){ return typeof v === 'string' ? v : JSON.stringify(v); }
  function localAll(){
    var o = {};
    for (var i = 0; i < LS.length; i++){
      var k = LS.key(i);
      if (k && k.indexOf('dewb:') === 0 && !SKIP.test(k)) o[k] = LS.getItem(k);
    }
    return o;
  }
  function post(body, keep){
    return fetch(API, { method:'POST', headers:{'Content-Type':'application/json'},
                        body: JSON.stringify(body), keepalive: !!keep })
      .then(function(r){ return r.ok ? r.json() : null; });
  }

  /* ───── 업로드 ───── */
  var dirty = false, lastPush = 0, timer = null, pulled = false;
  function push(keep){
    if (!SID) return;
    if (!pulled){ dirty = true; return; }
    dirty = false; lastPush = Date.now();
    var data = localAll();
    if (keep){                               /* 화면을 떠날 때는 64KB까지만 보낼 수 있어, 넘치면 작은 기록부터 */
      try{ if (JSON.stringify(data).length > 56000){ var small = {}, k;
        for (k in data) if (String(data[k]).length < 6000) small[k] = data[k];
        data = small; } }catch(e){}
    }
    post({ op:'put', sid:SID, data: data }, keep).catch(function(){ dirty = true; });
  }
  function schedule(){
    dirty = true;
    if (timer) return;
    var wait = Math.max(2000, PUSH_GAP - (Date.now() - lastPush));
    timer = setTimeout(function(){ timer = null; if (dirty) push(false); }, wait);
  }
  if (LS){
    Storage.prototype.setItem = function(k, v){
      var prev = null;
      if (this === LS && k === 'dewb:live'){ try{ prev = LS.getItem(k); }catch(e){} }
      rawSet.call(this, k, v);
      try{ if (this === LS && typeof k === 'string' && k.indexOf('dewb:') === 0 && !SKIP.test(k)){
        if (k === 'dewb:live') liveLog(prev, v);
        schedule();
      } }catch(e){}
    };
  }
  /* ───── 학생별 접속·사용 기록 ───── */
  var SESSION_GAP = 30 * 60 * 1000;         /* 30분 넘게 쉬었다 오면 새 접속으로 센다 */
  function kstDay(){ return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function devId(){
    var k = 'dewb:seen:dev', v = '';
    try{ v = LS.getItem(k) || '';
      if (!v){ v = Math.random().toString(36).slice(2, 7) || 'x'; rawSet.call(LS, k, v); } }catch(e){}
    return v || 'x';
  }
  function bump(field){
    if (!SID || !LS) return;
    try{
      var k = 'dewb:log:' + SID, o = parse(LS.getItem(k));
      if (!o || typeof o !== 'object') o = {};
      o.d = o.d || {};
      var day = kstDay(), dev = devId();
      var x = o.d[day] = o.d[day] || {}, y = x[dev] = x[dev] || {};
      y[field] = (+y[field] || 0) + 1;
      o.last = Date.now();
      LS.setItem(k, JSON.stringify(mergeLog(o, {})));
    }catch(e){}
  }
  function pushLog(){                        /* 다른 사이트로 넘어가기 직전에도 남도록, 작은 기록만 바로 보냄 */
    if (!SID) return;
    try{ var k = 'dewb:log:' + SID, d = {}; d[k] = LS.getItem(k);
      if (d[k]) post({ op:'put', sid:SID, data:d }, true).catch(function(){}); }catch(e){}
  }
  function touch(){
    if (!SID || !LS) return;
    try{
      var k = 'dewb:seen:act:' + SID, t = +LS.getItem(k) || 0, now = Date.now();
      rawSet.call(LS, k, String(now));
      if (now - t > SESSION_GAP) bump('v');
    }catch(e){}
  }
  function liveLog(prev, v){                 /* 실전 대화가 끝날 때마다 학생별로 한 줄 */
    if (!SID) return;
    var o = parse(v), p = parse(prev) || {};
    if (!o || !o.last || !o.last.at) return;
    if (p.last && p.last.at === o.last.at) return;
    var k = 'dewb:livelog:' + SID, arr = parse(LS.getItem(k));
    arr = mergeLiveLog(arr, [{ c:o.last.char, n:o.last.name, t:o.last.title, d:o.last.done, m:o.last.total, at:o.last.at }]);
    rawSet.call(LS, k, JSON.stringify(arr));
  }
  var TOOLS = [[/dea-shadow/i,'ls'],[/ss-x7q2m9/i,'ss'],[/\/weekly\//,'wq'],[/\/words\//,'mw'],[/\/talk\/ai\.html/,'ai'],[/\/talk\//,'talk'],
               [/\/eod\//,'eod'],[/\/say\//,'say'],[/\/level\//,'level'],[/IAS_Script/i,'ias'],[/Map_Card/i,'map'],
               [/interview\.html/i,'iv'],[/writing\.html/i,'fd'],[/almostright\.html/i,'ar'],
               [/notes\.html/i,'notes'],[/after\.html/i,'after'],[/foryou\.html/i,'jfy']];
  document.addEventListener('click', function(ev){   /* 허브의 '오늘 할 일' 버튼을 누른 횟수 */
    try{
      var a = ev.target && ev.target.closest && ev.target.closest('a.todo');
      if (!a || !SID) return;
      if (ev.target.closest('.dewb-play')) return;      /* 30초 영상 버튼은 세지 않음 */
      var h = a.getAttribute('href') || '';
      for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i][0].test(h)){ bump(TOOLS[i][1]); pushLog(); break; }
    }catch(e){}
  }, true);
  touch();
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') touch(); });

  /* ───── 앱처럼 쓰기: 홈 화면 아이콘·전체 화면 설정을 모든 화면에, 알림 켜기 줄은 허브에만 ───── */
  try{
    var H = document.head || document.documentElement;
    var addTag = function(n, at){ var e = document.createElement(n); for (var k in at) e.setAttribute(k, at[k]); H.appendChild(e); };
    if (!document.querySelector('link[rel="manifest"]')){
      addTag('link', { rel:'manifest', href:'/dea-m8q3/manifest.webmanifest' });
      addTag('link', { rel:'apple-touch-icon', href:'/dea-m8q3/icon-180.png' });
      addTag('meta', { name:'apple-mobile-web-app-capable', content:'yes' });
      addTag('meta', { name:'mobile-web-app-capable', content:'yes' });
      addTag('meta', { name:'apple-mobile-web-app-title', content:'Do English' });
    }
    if (SID && /\/dea-m8q3\/[a-z]+-[a-z0-9]{4}\/(index\.html)?$/.test(location.pathname))
      addTag('script', { src:'/dea-m8q3/dewb-app.js', defer:'' });
  }catch(e){}

  function flush(){ if (dirty){ if (timer){ clearTimeout(timer); timer = null; } push(true); } }
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);

  /* ───── 내려받기(복원) ───── */
  var t0 = Date.now();
  var ready = new Promise(function(resolve){
    if (!SID || !LS || !window.fetch){ pulled = true; return resolve(false); }
    var done = false;
    var guard = setTimeout(function(){ if (!done){ done = true; resolve(false); } }, 3500);
    post({ op:'get', sid:SID }).then(function(res){
      var server = (res && res.data) || {}, changed = false, needPush = false;
      var keys = {}, k;
      for (k in server) keys[k] = 1;
      var local = localAll();
      for (k in local) keys[k] = 1;
      for (k in keys){
        if (SKIP.test(k)) continue;
        var lv = parse(local[k]), sv = parse(server[k]);
        var mv = mergeVal(k, lv, sv), ms = str(mv);
        if (ms !== local[k]){ try{ rawSet.call(LS, k, ms);
          if (!/^dewb:(log|livelog|wq):/.test(k)) changed = true;   /* 화면에 안 보이는 기록은 새로 고침 불필요 */
        }catch(e){} }
        if (ms !== server[k]) needPush = true;
      }
      pulled = true;
      if (needPush || dirty) schedule();
      if (!done){ done = true; clearTimeout(guard); resolve(changed); }
      /* 서버에서 기록을 되살렸으면, 막 연 화면은 한 번 새로 고쳐서 반영 */
      if (changed && Date.now() - t0 < 6000){
        try{
          var flag = 'dewb:sync-reloaded:' + location.pathname + location.search;
          if (!sessionStorage.getItem(flag)){ sessionStorage.setItem(flag, '1'); location.reload(); }
        }catch(e){}
      }
    }).catch(function(){ pulled = true; if (!done){ done = true; clearTimeout(guard); resolve(false); } });
  });

  window.DEWBSync = { sid: SID, ready: ready, push: function(){ push(false); } };
})();
