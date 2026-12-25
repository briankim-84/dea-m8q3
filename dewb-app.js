/*! DEWB 알림 켜기 — dewb-app.js (2026-12)
 *  허브의 '오늘 할 일' 목록 위에 Notifications 줄을 넣는다. 켜면 이 기기로 새 자료 알림이 온다.
 *  dewb-sync.js가 허브 화면에서만 불러온다.
 */
(function(){
  'use strict';
  var API = 'https://dewb-talk.khbk0901.workers.dev', ROOT = '/dea-m8q3/';
  var VAPID = 'BBU0c9uHjkjI5o5JVMK2CjZzuS9EokgTdULnfRP7e6QA8AfwZX1HCeyfp-hBsOrpDB4H36TrH868eUTaIx-WUfw';
  var SID = window.DEWBSync && window.DEWBSync.sid;
  if (!SID) return;
  /* 12월 25일(한국 시간) 하루만: 허브 제목 아래에 크리스마스 인사 + 잠깐 내리는 눈. 26일 0시가 되면 저절로 안 나온다. */
  function holiday(){
    try{
      if (new Date(Date.now() + 9 * 3600e3).toISOString().slice(5, 10) !== '12-25') return;
      if (document.getElementById('dewb-xmas')) return;
      var anchor = document.querySelector('.note .sub') || document.querySelector('.note h1');
      if (!anchor) return;
      var name = (document.title.split('·')[0] || '').trim();
      var box = document.createElement('div');
      box.id = 'dewb-xmas';
      box.style.cssText = 'margin:14px 0 4px;padding:13px 15px;border-radius:12px;background:#1B2A4A;color:#fff;font-family:inherit;line-height:1.5';
      var b = document.createElement('b'); b.style.cssText = 'font-size:16px';
      b.textContent = '\uD83C\uDF84 Merry Christmas' + (name ? ', ' + name : '') + '!';
      var sp = document.createElement('span'); sp.style.cssText = 'display:block;font-size:13px;color:#E9DFC3;margin-top:2px';
      sp.appendChild(document.createTextNode('Wishing you a warm and happy holiday. '));
      var sig = document.createElement('span'); sig.style.whiteSpace = 'nowrap'; sig.textContent = '\u2014 Brian'; sp.appendChild(sig);
      box.appendChild(b); box.appendChild(sp);
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var st = document.createElement('style');
      st.textContent = '@keyframes dewbSnow{from{transform:translate3d(0,-20px,0)}to{transform:translate3d(var(--dx),105vh,0)}}'
        + '#dewb-snow{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden;transition:opacity 1.5s}'
        + '#dewb-snow i{position:absolute;top:0;border-radius:50%;background:#fff;box-shadow:0 0 3px rgba(27,42,74,.35);animation:dewbSnow linear infinite}';
      document.head.appendChild(st);
      var sky = document.createElement('div'); sky.id = 'dewb-snow'; sky.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 26; i++){
        var f = document.createElement('i'), size = 4 + (i % 4) * 2;
        f.style.cssText = 'left:' + ((i * 37) % 100) + '%;width:' + size + 'px;height:' + size + 'px;opacity:' + (0.55 + (i % 3) * 0.15)
          + ';animation-duration:' + (6 + (i % 5) * 1.3) + 's;animation-delay:-' + ((i * 0.9) % 7) + 's;--dx:' + (((i % 5) - 2) * 14) + 'px';
        sky.appendChild(f);
      }
      document.body.appendChild(sky);
      setTimeout(function(){ sky.style.opacity = '0'; setTimeout(function(){ sky.remove(); st.remove(); }, 1600); }, 15000);
    }catch(e){}
  }
  function start(){
    holiday();
    var first = document.querySelector('a.todo');
    if (!first || document.getElementById('dewb-noti')) return;
    try{ addPlays(); }catch(e){}
    var ua = navigator.userAgent || '';
    var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    var can = ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);

    var box = document.createElement('div');
    box.id = 'dewb-noti';
    box.style.cssText = 'display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #E4DCC8;border-radius:12px;padding:11px 13px;margin:14px 0 4px;font-family:inherit';
    box.innerHTML = '<span style="font-size:20px">🔔</span>'
      + '<span style="flex:1;font-size:13px;line-height:1.45;color:#1B2A4A"><b style="font-size:14px">Notifications</b><br><span id="dewb-noti-d" style="color:#8A8168"></span></span>'
      + '<button id="dewb-noti-b" type="button" style="border:none;border-radius:999px;padding:7px 13px;font-family:inherit;font-size:12.5px;font-weight:700;white-space:nowrap;cursor:pointer"></button>';
    first.parentNode.insertBefore(box, first);
    try{ addPlays(); }catch(e){}
    var D = document.getElementById('dewb-noti-d'), B = document.getElementById('dewb-noti-b');
    function show(desc, btn, on){
      D.textContent = desc;
      if (!btn){ B.style.display = 'none'; }
      else { B.style.display = ''; B.textContent = btn; B.style.background = on ? '#E9F5EF' : '#1B2A4A'; B.style.color = on ? '#2E7D5B' : '#fff'; }
      box.style.borderColor = (btn && !on) ? '#C9A227' : '#E4DCC8';
    }
    function post(path, body){
      return fetch(API + path, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) }).then(function(r){ return r.json(); });
    }
    function u8(s){ s = s.replace(/-/g, '+').replace(/_/g, '/'); var raw = atob(s), a = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return a; }

    if (!can){
      if (iOS && !standalone) show("아이폰은 공유 버튼 → '홈 화면에 추가' 후, 그 아이콘으로 열어서 켤 수 있어요", '');
      else show('이 화면에서는 켤 수 없어요. Safari나 Chrome으로 열어 주세요', '');
      return;
    }
    var OFF = '새 자료 알림 받기', ON = '새 자료가 올라오면 이 기기로 알려 드려요';
    var state = 'off', busy = false;
    function paint(){
      if (Notification.permission === 'denied'){ show('알림이 막혀 있어요. 휴대폰 설정에서 이 사이트 알림을 허용해 주세요', ''); return; }
      if (state === 'on') show(ON, '켜짐 ✓', true); else show(OFF, '켜기', false);
    }
    function reg(){ return navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT }).then(function(){ return navigator.serviceWorker.ready; }); }
    function check(){
      if (Notification.permission !== 'granted'){ paint(); return; }
      navigator.serviceWorker.getRegistration(ROOT).then(function(r){ return r ? r.pushManager.getSubscription() : null; }).then(function(sub){
        state = sub ? 'on' : 'off'; paint();
        if (sub){                                 /* 서버 기록과 맞춰 둠 (하루 한 번) */
          var k = 'dewb:seen:push:' + SID, day = new Date().toISOString().slice(0, 10);
          try{ if (localStorage.getItem(k) !== day){ localStorage.setItem(k, day); post('/push/sub', { sid:SID, sub:sub.toJSON() }).catch(function(){}); } }catch(e){}
        }
      }).catch(paint);
    }
    function turnOn(){
      return Notification.requestPermission().then(function(p){
        if (p !== 'granted'){ paint(); return; }
        return reg().then(function(r){ return r.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:u8(VAPID) }); })
          .then(function(sub){ return post('/push/sub', { sid:SID, sub:sub.toJSON() }); })
          .then(function(j){ if (j && j.ok){ state = 'on'; paint(); post('/push/test', { sid:SID }).catch(function(){}); } else throw 0; });
      });
    }
    function turnOff(){
      return navigator.serviceWorker.getRegistration(ROOT).then(function(r){ return r ? r.pushManager.getSubscription() : null; }).then(function(sub){
        if (!sub){ state = 'off'; paint(); return; }
        var j = sub.toJSON();
        return sub.unsubscribe().then(function(){ return post('/push/sub', { sid:SID, sub:j, off:true }).catch(function(){}); }).then(function(){ state = 'off'; paint(); });
      });
    }
    B.addEventListener('click', function(){
      if (busy) return; busy = true; B.textContent = '…';
      var failed = false;
      (state === 'on' ? turnOff() : turnOn()).catch(function(){ failed = true; })
        .then(function(){ busy = false; paint(); if (failed) D.textContent = '켜지 못했어요. 잠시 후 다시 눌러 주세요'; });
    });
    check();
  }
  /* ───── 30초 사용법 영상: 버튼 이름 옆 "▶ 30초" ───── */
  var VIDS = [[/\/weekly\//,'weekly'],[/\/words\//,'words'],[/\/eod\//,'eod'],[/\/say\//,'say'],[/\/talk\/ai\.html/,'ai'],[/\/talk\//,'talk']];
  var PILL = 'display:inline-block;margin-left:6px;padding:2px 7px;border:1.5px solid #C9A227;border-radius:999px;font:700 10.5px/1.4 Pretendard,sans-serif;color:#8A6D12;background:#FDF6E3;vertical-align:middle;cursor:pointer;white-space:nowrap';
  function pill(name){
    var b = document.createElement('span');
    b.className = 'dewb-play'; b.setAttribute('role','button'); b.textContent = '▶ 30초'; b.style.cssText = PILL;
    b.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); playIntro(name); });
    return b;
  }
  function addPlays(){
    var as = document.querySelectorAll('a.todo');
    for (var i = 0; i < as.length; i++){
      var a = as[i], h = a.getAttribute('href') || '', name = '';
      for (var j = 0; j < VIDS.length; j++) if (VIDS[j][0].test(h)){ name = VIDS[j][1]; break; }
      if (!name || a.querySelector('.dewb-play')) continue;
      var g = a.querySelector('.go'); if (!g) continue;                 /* 오른쪽 '하러가기→' 아래에 */
      g.style.display = 'flex'; g.style.flexDirection = 'column'; g.style.alignItems = 'flex-end'; g.style.gap = '4px';
      var b = pill(name); b.style.marginLeft = '0'; g.appendChild(b);
    }
    var nb = document.querySelector('#dewb-noti b');
    if (nb && !document.querySelector('#dewb-noti .dewb-play')) nb.parentNode.insertBefore(pill('notifications'), nb.nextSibling);
  }
  function playIntro(name){
    var old = document.getElementById('dewb-intro'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'dewb-intro';
    w.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,25,45,.88);display:flex;align-items:center;justify-content:center;padding:16px';
    w.innerHTML = '<div style="position:relative;height:100%;max-height:760px;aspect-ratio:9/16;max-width:100%">'
      + '<video src="' + ROOT + 'intro/' + name + '.mp4" controls autoplay playsinline style="width:100%;height:100%;border-radius:14px;background:#1A2E4C;display:block"></video>'
      + '<button type="button" aria-label="닫기" style="position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;border:none;background:rgba(0,0,0,.55);color:#fff;font-size:18px;cursor:pointer">✕</button></div>';
    function close(){ try{ w.querySelector('video').pause(); }catch(e){} w.remove(); }
    w.addEventListener('click', function(ev){ if (ev.target === w) close(); });
    w.querySelector('button').addEventListener('click', close);
    document.body.appendChild(w);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
