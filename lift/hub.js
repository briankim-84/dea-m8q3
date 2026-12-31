/* Heavy Lifting — 수업에서 새로 만든 문장이 있으면 허브 줄에 NEW.
   <script src="../lift/hub.js" data-s="폴더"></script>  표시할 줄에는 data-lift */
(function(){
  var me=document.currentScript,sid=me&&me.dataset.s;if(!sid)return;var K='dewb:qprog:lift:'+sid;
  function run(){var on=false;try{var d=JSON.parse(localStorage.getItem(K))||{},at=+localStorage.getItem('dewb:seen:lift:'+sid)||0;on=Object.keys(d).some(function(k){return k.slice(0,2)==='s:'&&d[k].p&&d[k].p.length&&(+k.slice(2).split('.')[0]||0)>at})}catch(e){}
    document.querySelectorAll('a.todo[data-lift]').forEach(function(a){var b=a.querySelector('.badge');if(on&&!b){a.classList.add('fresh2');a.querySelector('.t').insertAdjacentHTML('afterend','<span class="badge">NEW</span>')}if(!on&&b){a.classList.remove('fresh2');b.remove()}})}
  run();if(window.DEWBSync&&window.DEWBSync.ready)window.DEWBSync.ready.then(run);window.addEventListener('pageshow',run);window.addEventListener('storage',function(e){if(e.key===K)run()});
})();
