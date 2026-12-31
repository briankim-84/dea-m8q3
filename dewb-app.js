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
  /* 12월 25일(한국 시간) 하루만: 그날 처음 열면 화면 가득 크리스마스 카드(이 기기에서 한 번), 닫으면 노트 위쪽에 전구 줄 + 제목 아래 인사 + 잠깐 내리는 눈.
     26일 0시가 되면 저절로 안 나온다. */
  function holiday(){
    try{
      var ymd = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      if ((ymd >= '2027-01-01' && ymd <= '2027-01-03') || (SID === 'brian-demo' && /[?&]ny=1/.test(location.search))){     /* 새해 인사: newyear/card.js */
        var ny = document.createElement('script'); ny.src = ROOT + 'newyear/card.js'; document.head.appendChild(ny); return;
      }
      if (ymd.slice(5) !== '12-25') return;
      if (document.getElementById('dewb-xmas')) return;
      var note = document.querySelector('.note');
      var anchor = note && (note.querySelector('.sub') || note.querySelector('h1'));
      if (!anchor) return;
      var name = (document.title.split('·')[0] || '').trim();
      var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      var SEENK = 'dewb:seen:xmas:' + ymd.slice(0, 4), seen = false;
      try{ seen = localStorage.getItem(SEENK) === '1'; }catch(e){}
      var COL = ['#FFD766', '#FF6B5E', '#FFF4D6', '#7FD1FF', '#8FE3A8'];
      var el = function(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
      var txt = function(tag, cls, s){ var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = s; return e; };

      var st = document.createElement('style'); st.id = 'dewb-xmas-css';
      st.textContent = '@keyframes dxFall{from{transform:translate3d(0,-24px,0)}to{transform:translate3d(var(--dx),108vh,0)}}'
        + '@keyframes dxTw{0%,100%{opacity:.6}50%{opacity:1}}'
        + '@keyframes dxUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}'
        + '@keyframes dxOn{from{opacity:0}to{opacity:1}}'
        + '@keyframes dxPop{0%{opacity:0;transform:scale(.2) rotate(-40deg)}70%{opacity:1;transform:scale(1.18) rotate(8deg)}100%{opacity:1;transform:none}}'
        + '@keyframes dxGlow{0%,100%{filter:drop-shadow(0 0 5px rgba(255,214,102,.65))}50%{filter:drop-shadow(0 0 15px rgba(255,224,130,1))}}'
        + '.dx-fl{position:absolute;top:0;border-radius:50%;background:#fff;animation:dxFall linear infinite}'
        + '#dewb-snow{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden;transition:opacity 1.5s}'
        + '#dewb-snow .dx-fl{box-shadow:0 0 3px rgba(27,42,74,.35)}'
        + '#dewb-lights{position:absolute;left:0;top:0;width:100%;height:30px;pointer-events:none}'
        + '#dewb-lights svg{filter:drop-shadow(0 1px 2px rgba(26,46,76,.28))}'
        + '#dewb-lights circle,.dx-tree .b{animation:dxTw 2s ease-in-out infinite}'
        + '.dx-tree .bl{filter:drop-shadow(0 0 4px rgba(255,236,170,.9))}'
        + '#dewb-xmas{display:flex;align-items:center;gap:10px;width:100%;margin:14px 0 4px;padding:13px 14px 13px 15px;border-radius:14px;border:1px solid rgba(233,200,103,.75);cursor:pointer;text-align:left;'
        +   'background:radial-gradient(circle at 12% 20%,rgba(255,214,102,.22),transparent 38%),radial-gradient(circle at 88% 85%,rgba(255,107,94,.18),transparent 40%),linear-gradient(135deg,#16284A,#24406E);'
        +   'box-shadow:0 6px 16px rgba(26,46,76,.22),inset 0 0 0 3px rgba(233,200,103,.10);color:#fff;font-family:inherit;line-height:1.45}'
        + '#dewb-xmas:focus{outline:none}#dewb-xmas:focus-visible{outline:2px solid #E9C867;outline-offset:2px}'
        + '#dewb-xmas em{font-style:normal;font-size:30px;line-height:1;flex:none}'
        + '#dewb-xmas b{display:block;font-family:"Nanum Pen Script",cursive;font-weight:400;font-size:25px;line-height:1.05;color:#FFE08A}'
        + '#dewb-xmas span{display:block;font-size:12.5px;color:#F1E7C9;margin-top:3px}'
        + '#dewb-xmas i{margin-left:auto;font-style:normal;font-size:20px;color:#E9C867;flex:none}'
        + '#dewb-xcard{position:fixed;inset:0;z-index:9998;overflow-x:hidden;overflow-y:auto;display:flex;transition:opacity .45s;outline:none;'
        +   'background:radial-gradient(120% 75% at 50% 18%,#2A4A7E 0%,#172A4D 46%,#0A1326 100%);animation:dxOn .5s both}'
        + '#dewb-xcard .dx-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#FFE9A8;animation:dxTw 3s ease-in-out infinite}'
        + '#dewb-xcard .dx-hill{position:fixed;left:0;bottom:0;width:100%;height:13vh;min-height:64px;pointer-events:none}'
        + '#dewb-xcard .dx-x{position:fixed;top:12px;right:12px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(10,19,38,.45);color:#fff;font-size:17px;cursor:pointer;z-index:3}'
        + '#dewb-xcard .dx-in{position:relative;z-index:2;width:100%;max-width:380px;margin:auto;padding:14px 22px 8vh;text-align:center;display:flex;flex-direction:column;align-items:center}'
        + '.dx-tree{height:clamp(150px,31vh,260px);width:auto;overflow:visible}'
        + '.dx-tree .star{transform-origin:110px 26px;animation:dxPop .7s 1.25s both,dxGlow 2.4s 2s ease-in-out infinite}'
        + '.dx-t1,.dx-t2{font-family:"Nanum Pen Script",cursive;line-height:1;background:linear-gradient(180deg,#FFF1BE 0%,#F0CB63 55%,#C9A432 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 10px rgba(255,214,102,.35))}'
        + '.dx-t1{font-size:44px;margin-top:8px;animation:dxUp .7s 1.5s both}'
        + '.dx-t2{font-size:clamp(48px,17vw,70px);padding:0 6px 4px;animation:dxUp .7s 1.7s both}'
        + '.dx-m{font-family:"Nanum Pen Script",cursive;font-size:25px;line-height:1.22;color:#FFF6DE;margin:12px 0 0;max-width:15em;animation:dxUp .7s 2.05s both}'
        + '.dx-s{font-family:"Nanum Pen Script",cursive;font-size:29px;color:#F0CB63;margin-top:8px;animation:dxUp .7s 2.3s both}'
        + '.dx-go{margin-top:18px;border:none;border-radius:999px;padding:13px 26px;background:linear-gradient(180deg,#F3D477,#C9A432);color:#14233F;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.35);animation:dxUp .7s 2.6s both}'
        + '@media (max-height:560px){.dx-tree{height:96px}.dx-t1{font-size:32px;margin-top:2px}.dx-t2{font-size:44px}.dx-m{font-size:21px;margin-top:6px}.dx-s{font-size:24px;margin-top:4px}.dx-go{margin-top:10px;padding:10px 22px}#dewb-xcard .dx-in{padding-bottom:16px}#dewb-xcard .dx-hill{display:none}}'
        + '.dx-calm *,.dx-calm{animation:none !important}';
      document.head.appendChild(st);

      function flakes(host, n, big){
        for (var i = 0; i < n; i++){
          var f = document.createElement('i'), size = (big ? 3 : 4) + (i % 4) * 2;
          f.className = 'dx-fl';
          f.style.cssText = 'left:' + ((i * 37 + 11) % 100) + '%;width:' + size + 'px;height:' + size + 'px;opacity:' + (0.5 + (i % 3) * 0.2)
            + ';animation-duration:' + (6 + (i % 5) * 1.4) + 's;animation-delay:-' + ((i * 0.83) % 8).toFixed(2) + 's;--dx:' + (((i % 5) - 2) * 16) + 'px'
            + (big && i % 4 === 0 ? ';filter:blur(1.2px)' : '');
          host.appendChild(f);
        }
      }
      function snow(){                                      /* 노트 위로 잠깐 내리는 눈 */
        if (calm || document.getElementById('dewb-snow')) return;
        var sky = document.createElement('div'); sky.id = 'dewb-snow'; sky.setAttribute('aria-hidden', 'true');
        flakes(sky, 30, false); document.body.appendChild(sky);
        setTimeout(function(){ sky.style.opacity = '0'; setTimeout(function(){ sky.remove(); }, 1600); }, 18000);
      }

      /* 노트 위쪽 전구 줄 */
      var W = 400, n = 9, seg = W / (n - 1), d = 'M0,5', bulbs = '';
      for (var k = 1; k < n; k++) d += ' Q' + (seg * (k - .5)) + ',19 ' + (seg * k) + ',5';
      for (var b = 0; b < (n - 1) * 2; b++){
        var bx = seg * (b / 2 + .25), by = 12.2;
        bulbs += '<rect x="' + (bx - 1.3) + '" y="' + (by - 4.6) + '" width="2.6" height="3" fill="#8A8F99"/><circle cx="' + bx + '" cy="' + (by + 2) + '" r="3.6" fill="' + COL[b % 5] + '" style="animation-delay:-' + ((b * 0.37) % 2).toFixed(2) + 's"/>';
      }
      var lights = el('div', '', '<svg viewBox="0 0 ' + W + ' 30" preserveAspectRatio="none" width="100%" height="30" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#5E6470" stroke-width="1.2"/>' + bulbs + '</svg>');
      lights.id = 'dewb-lights'; if (calm) lights.className = 'dx-calm';
      note.insertBefore(lights, note.firstChild);

      /* 제목 아래 인사 — 누르면 카드를 다시 볼 수 있음 */
      var box = document.createElement('button'); box.type = 'button'; box.id = 'dewb-xmas'; box.setAttribute('aria-label', 'Open the Christmas card from Brian');
      var wrap = document.createElement('div');
      wrap.appendChild(txt('b', '', 'Merry Christmas' + (name ? ', ' + name : '') + '!'));
      wrap.appendChild(txt('span', '', 'A card from Brian'));
      box.appendChild(txt('em', '', '\uD83C\uDF84')); box.appendChild(wrap); box.appendChild(txt('i', '', '\u203A'));
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
      box.addEventListener('click', card);

      function tree(){
        var s = '<svg class="dx-tree" viewBox="0 0 220 250" aria-hidden="true"><defs><linearGradient id="dxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C9B74"/><stop offset="1" stop-color="#15493A"/></linearGradient></defs>'
          + '<rect x="100" y="210" width="20" height="22" rx="2" fill="#6B4A2B"/>'
          + '<polygon points="110,112 30,214 190,214" fill="url(#dxg)"/><polygon points="110,70 52,152 168,152" fill="url(#dxg)"/><polygon points="110,32 72,98 148,98" fill="url(#dxg)"/>'
          + '<path d="M84,80 Q110,96 138,76 M66,132 Q110,156 156,126 M46,192 Q110,222 176,186" fill="none" stroke="#F0CB63" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>';
        var G = [[84,80,110,96,138,76,4],[66,132,110,156,156,126,6],[46,192,110,222,176,186,8]], c = 0;
        for (var g = G.length - 1; g >= 0; g--){
          var q = G[g];
          for (var j = 0; j < q[6]; j++){
            var t = (j + .5) / q[6], x = (1-t)*(1-t)*q[0] + 2*(1-t)*t*q[2] + t*t*q[4], y = (1-t)*(1-t)*q[1] + 2*(1-t)*t*q[3] + t*t*q[5];
            s += '<circle class="b bl" cx="' + x.toFixed(1) + '" cy="' + (y + 3).toFixed(1) + '" r="4.2" fill="' + COL[c % 5] + '" style="animation-name:dxOn,dxTw;animation-duration:.4s,' + (1.6 + (c % 4) * 0.35) + 's;animation-delay:' + (0.15 + c * 0.055).toFixed(2) + 's,' + (1.4 + (c % 5) * 0.3) + 's;animation-iteration-count:1,infinite;animation-fill-mode:both,none"/>';
            c++;
          }
        }
        s += '<g class="star"><polygon points="110,8 114.7,19.5 127.1,20.4 117.6,28.4 120.6,40.5 110,33.9 99.4,40.5 102.4,28.4 92.9,20.4 105.3,19.5" fill="#FFD766"/></g>'
          + '<rect x="48" y="212" width="34" height="24" rx="2" fill="#C8443C"/><rect x="62.5" y="212" width="5" height="24" fill="#F0CB63"/><rect x="48" y="221" width="34" height="5" fill="#F0CB63"/>'
          + '<rect x="140" y="218" width="26" height="18" rx="2" fill="#FFF4D6"/><rect x="151" y="218" width="4" height="18" fill="#C8443C"/></svg>';
        return s;
      }
      function card(){                                      /* 화면 가득 카드 */
        if (document.getElementById('dewb-xcard')) return;
        var c = document.createElement('div'); c.id = 'dewb-xcard'; if (calm) c.className = 'dx-calm';
        c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Christmas card from Brian');
        var stars = '';
        for (var i = 0; i < 26; i++) stars += '<i class="dx-star" style="left:' + ((i * 61.8 + 4) % 100).toFixed(1) + '%;top:' + ((i * i * 7 + i * 13 + 3) % 46) + '%;width:' + (2 + i % 3) + 'px;height:' + (2 + i % 3) + 'px;animation-delay:-' + ((i * 0.41) % 3).toFixed(2) + 's"></i>';
        c.innerHTML = stars + '<svg class="dx-hill" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="90" cy="96" rx="250" ry="58" fill="#DCE6F2"/><ellipse cx="330" cy="104" rx="260" ry="66" fill="#F5F8FC"/></svg>';
        var sky = el('div', ''); sky.style.cssText = 'position:absolute;inset:0;pointer-events:none'; sky.setAttribute('aria-hidden', 'true');
        if (!calm) flakes(sky, 44, true);
        c.appendChild(sky);
        var x = txt('button', 'dx-x', '\u2715'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); c.appendChild(x);
        var inn = el('div', 'dx-in', tree());
        inn.appendChild(txt('div', 'dx-t1', name ? 'Merry Christmas,' : 'Merry Christmas!'));
        if (name) inn.appendChild(txt('div', 'dx-t2', name + '!'));
        var m = el('p', 'dx-m'); ['Thank you for all your', 'hard work this year.', 'Wishing you a warm', 'and happy holiday.'].forEach(function(line, i){ if (i) m.appendChild(i === 2 ? document.createElement('br') : document.createTextNode(' ')); var sp = txt('span', '', line); sp.style.whiteSpace = 'nowrap'; sp.style.display = 'inline-block'; m.appendChild(sp); });
        inn.appendChild(m); inn.appendChild(txt('div', 'dx-s', '\u2014 Brian'));
        var go = txt('button', 'dx-go', 'Open my note \u2192'); go.type = 'button'; inn.appendChild(go);
        c.appendChild(inn);
        var root = document.documentElement, prev = root.style.overflow; root.style.overflow = 'hidden';
        function close(){
          document.removeEventListener('keydown', onKey);
          try{ localStorage.setItem(SEENK, '1'); }catch(e){}
          root.style.overflow = prev; c.style.opacity = '0';
          setTimeout(function(){ c.remove(); }, 460);
          snow();
        }
        function onKey(ev){ if (ev.key === 'Escape') close(); }
        x.addEventListener('click', close); go.addEventListener('click', close); document.addEventListener('keydown', onKey);
        document.body.appendChild(c);
        c.tabIndex = -1; try{ c.focus({preventScroll:true}); }catch(e){}
      }
      if (seen) snow(); else card();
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
