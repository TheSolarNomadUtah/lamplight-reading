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
