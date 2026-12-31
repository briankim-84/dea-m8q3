/* Just for you 말하기 활동 — 아직 안 열어 봤거나 Brian의 답이 새로 왔으면 NEW.
   <script src="../solo/hub.js" data-s="폴더"></script>   활동 줄에는 data-solo="활동", 허브 첫 화면의 Just for you 줄에는 data-solo="활동,활동" */
(function(){var me=document.currentScript,sid=me&&me.dataset.s;if(!sid)return;var K='dewb:qprog:solo:'+sid;
function run(){var d={};try{d=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
document.querySelectorAll('[data-solo]').forEach(function(a){var on=a.dataset.solo.split(',').some(function(p){var open=false,at=0;try{open=!!localStorage.getItem('dewb:seen:solo:'+sid+':'+p);at=+localStorage.getItem('dewb:seen:solo:'+sid+':'+p+':n')||0}catch(e){}
if(!open&&!Object.keys(d).some(function(k){return k.indexOf('r:'+p+':')===0}))return true;return Object.keys(d).some(function(k){return k.slice(0,2)==='w:'&&d[k].a===p&&d[k].r&&(d[k].rt||0)>at})}),b=a.querySelector('.badge');
if(on&&!b){a.classList.add('fresh2');a.querySelector('.t').insertAdjacentHTML('afterend','<span class="badge">NEW</span>')}if(!on&&b){a.classList.remove('fresh2');b.remove()}})}
run();if(window.DEWBSync&&window.DEWBSync.ready)window.DEWBSync.ready.then(run);addEventListener('pageshow',run);addEventListener('storage',function(e){if(e.key===K)run()})})();
