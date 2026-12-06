// v202 (early): fetches still in flight when the page goes away end quietly.
// A reload or a tap on Home while the Heart voice, the UI sounds or the sky data were still prefetching made WebKit
// (Safari) report one "Fetch API cannot load ... due to access control checks" page error per cut-off fetch
// (QA v200-live NEW 1: 72-123 per reload burst). We abort them ourselves first; every prefetch already catches its
// own failure, so nothing is lost and the next visit resumes where it stopped.
// beforeunload comes before the browser cuts the loads (pagehide is too late for that in WebKit). The beforeunload
// listener is only attached while a fetch is in flight, so an idle page keeps its back/forward-cache eligibility.
// If a navigation is called off, fetching works again 1.5 s later. Loads before v25.js so the first prefetch batch is
// covered. Wrap link: fetch._lpPrev.
(function(){
 if(typeof window.fetch!=='function'||typeof AbortController!=='function')return;
 for(var f=window.fetch,i=0;f&&i<64;i++){if(f._lp202f)return;f=f._lpPrev}
 var prev=window.fetch,ctl=new AbortController(),gone=false,busy=0,on=false;
 function stop(){gone=true;try{ctl.abort()}catch(x){}}
 function onBefore(){stop();setTimeout(function(){if(gone){gone=false;ctl=new AbortController()}},1500)}
 function arm(){if(busy>0&&!on){on=true;window.addEventListener('beforeunload',onBefore)}else if(busy<=0&&on){on=false;window.removeEventListener('beforeunload',onBefore)}}
 var next=function(input,init){
  if(gone)return Promise.reject(new DOMException('The page is going away.','AbortError'));
  try{if(!(init&&init.signal)&&!(typeof Request==='function'&&input instanceof Request))init=Object.assign({},init||{},{signal:ctl.signal})}catch(e){}
  var p=prev.call(this,input,init);busy++;arm();
  var done=function(){busy--;arm()};p.then(done,done);
  return p};
 next._lp202f=1;next._lpPrev=prev;window.fetch=next;
 window.addEventListener('pagehide',function(e){if(e&&e.persisted)return;stop()});
 window.addEventListener('pageshow',function(e){if(e&&e.persisted&&gone){gone=false;ctl=new AbortController()}});
})();
