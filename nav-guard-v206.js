/* Lamplight v206 nav guard (mark _lpNavGuard206).
   Problem: v99.js can push a history entry while the page is still loading or restoring after a browser Back/Forward.
   Trace (Spanish and every non-English language): i18n.js ends its dictionary .then() with show(vis), vis = the first visible
   section = hub. If the lang/xx.json fetch settles while the parser is still loading scripts (after v99.js has wrapped show, before
   v99 bootHist99 has run at DOMContentLoaded), show('hub') -> showHist99 -> writeState99(..,'push') (v99.js:87) ->
   history.pushState('#hub') over the restored '#patterns' entry. bootHist99 and the Patterns restore then boot on #hub, so Back from
   the Year Wheel lands on Home. Live 0a60907 has the same latent race.
   Fix: wrap history.pushState and drop v99's own pushes (state.lamp===99, never replaceState, never other code's pushes) while the page
   is settling: parser still loading, v99 not booted yet (HIST99.inited false; 2 s failsafe after load), or inside a pageshow tick.
   writeState99 is not wrapped because it is only reachable after v99.js has run, and the race can fire in the gap between v99.js and a
   later script; a pushState wrapper only needs to be installed before v99.js runs. So load this file immediately BEFORE v99.js.
   It does not depend on any other app function, so the same file drops into any build unchanged. Test switch: window.LP_NAV_GUARD206_OFF=true. */
(function(root){
'use strict';
var MARK='_lpNavGuard206';
var H=root.history;
if(!H||typeof H.pushState!=='function'||H.pushState[MARK])return;
var prev=H.pushState,loadedAt=0,pageTick=false;
root.__lpNavGuard206Dropped=0;
function off(){return root.LP_NAV_GUARD206_OFF===true}
if(document.readyState==='complete')loadedAt=Date.now();else addEventListener('load',function(){loadedAt=Date.now()});
addEventListener('pageshow',function(){pageTick=true;setTimeout(function(){pageTick=false},0)});
function booted(){try{return typeof HIST99==='object'&&!!HIST99&&!!HIST99.inited}catch(e){return false}}
function v99Defined(){try{return typeof HIST99==='object'&&!!HIST99}catch(e){return false}}
function settling(){
 if(document.readyState==='loading')return true;
 if(pageTick)return true;
 if(v99Defined()&&!booted())return !(loadedAt&&Date.now()-loadedAt>2000);
 return false}
function ours(s){return !!(s&&typeof s==='object'&&s.lamp===99)}
var guarded=function(state,title,url){
 if(!off()&&ours(state)&&settling()){root.__lpNavGuard206Dropped++;return}
 return prev.apply(this,arguments)};
guarded[MARK]=1;guarded._lpPrev=prev;
try{H.pushState=guarded}catch(e){}
})(typeof globalThis!=='undefined'?globalThis:this);
