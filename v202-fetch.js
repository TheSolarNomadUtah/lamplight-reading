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
