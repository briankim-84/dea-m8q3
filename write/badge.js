/* 새 Feedback이 있으면 허브와 Just for you의 버튼에 NEW 표시.
   쓰는 법: <script src="../write/badge.js" data-s="폴더"></script>  표시할 버튼에는 data-write를 붙인다. */
(function(){
  var s=document.currentScript.getAttribute('data-s');
  function pj(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ return {}; } }
  function mark(){
    var d=pj('dewb:qprog:write:'+s), seen=pj('dewb:seen:write:'+s), n=false;
    Object.keys(d).forEach(function(k){
      var m=k.match(/^f:([^:]+):(\d+)$/); if(!m || !d[k]) return;
      if((d['c:'+m[1]]||{}).del || d['s:'+m[1]+':'+(+m[2]+1)]) return;          /* 지운 카드, 이미 고쳐 보낸 글은 빼기 */
      if((+d[k].t||0)>(+seen[k]||0)) n=true; });
    document.querySelectorAll('a.todo[data-write]').forEach(function(a){
      var b=a.querySelector('.badge');
      if(n && !b){ a.classList.add('fresh2'); a.querySelector('.t').insertAdjacentHTML('afterend','<span class="badge">NEW</span>'); }
      if(!n && b){ a.classList.remove('fresh2'); b.remove(); } });
  }
  function run(){ mark(); if(window.DEWBSync) DEWBSync.ready.then(mark); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  window.addEventListener('pageshow',function(e){ if(e.persisted) mark(); });
})();
