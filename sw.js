/*! DEWB 알림 — sw.js (2026-12)
 *  알림 신호가 오면 서버(/push/next)에서 내용을 받아 휴대폰 알림으로 띄우고, 누르면 그 화면을 연다.
 *  화면을 따로 저장(캐시)하지 않는다 — 자료는 항상 최신 것을 불러온다.
 */
const API = 'https://dewb-talk.khbk0901.workers.dev', ROOT = '/dea-m8q3/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let msgs = [], home = '';
    try{
      const sub = await self.registration.pushManager.getSubscription();
      const r = await fetch(API + '/push/next', { method:'POST', headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ ep: sub && sub.endpoint }) });
      const j = await r.json(); msgs = j.msgs || []; home = j.home || '';
    }catch(err){}
    if (!msgs.length) msgs = [{ t:'Do English with Brian', b:'Something new is in your hub.', u: home ? home + '/' : '' }];
    for (const m of msgs)
      await self.registration.showNotification(m.t, { body:m.b, icon:ROOT + 'icon-192.png', badge:ROOT + 'icon-badge.png',
        tag:m.t, data:{ u:m.u || '' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(ROOT + ((e.notification.data && e.notification.data.u) || ''), self.location.origin).href;
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type:'window', includeUncontrolled:true });
    for (const c of cs){ if ('navigate' in c){ try{ await c.navigate(url); return c.focus(); }catch(err){} } }
    return self.clients.openWindow(url);
  })());
});
