/* Speaking Test Room — Brian 한마디가 왔거나, 오늘 새 질문이 있으면 허브 줄에 NEW.
   <script src="../testroom/hub.js" data-s="폴더"></script>  표시할 줄에는 data-test */
(function(){
  var me=document.currentScript,sid=me&&me.dataset.s;if(!sid)return;var K='dewb:qprog:test:'+sid;
  function day(t){return new Date(t+9*3600000).toISOString().slice(0,10)}
  function run(){var on=true;try{var d=JSON.parse(localStorage.getItem(K))||{},at=+localStorage.getItem('dewb:seen:test:'+sid)||0,now=Date.now();
      var said=Object.keys(d).some(function(k){return k.slice(0,2)==='r:'&&d[k].m==='q11'&&day(parseInt(k.slice(2),36))===day(now)}),word=Object.keys(d).some(function(k){return k.slice(0,2)==='f:'&&d[k].x&&(+d[k].t||0)>at});on=word||!said}catch(e){}
    document.querySelectorAll('a.todo[data-test]').forEach(function(a){var b=a.querySelector('.badge');if(on&&!b){a.classList.add('fresh2');a.querySelector('.t').insertAdjacentHTML('afterend','<span class="badge">NEW</span>')}if(!on&&b){a.classList.remove('fresh2');b.remove()}})}
  run();if(window.DEWBSync&&window.DEWBSync.ready)window.DEWBSync.ready.then(run);window.addEventListener('pageshow',run);window.addEventListener('storage',function(e){if(e.key===K)run()});
})();
