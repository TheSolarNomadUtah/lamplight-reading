(function(root){
'use strict';
var CREDITS={"minuetg":"Christian Pezold, about 1725, long credited to J. S. Bach (public domain). Notes: public-domain MIDI by the Mutopia Project, via Wikimedia Commons.","edolullaby":"Traditional Japanese lullaby (public domain). Notes: CC0 setting by Rabanus Flavus (Peter Gerloff), Wikimedia Commons.","riuriu":"Traditional Spanish tune, 16th century (public domain). Notes: CC0 setting by Rabanus Flavus (Peter Gerloff), Wikimedia Commons. Tune only."};
function $$(id){return document.getElementById(id)}
function t(s){
try{if(typeof root.patT==='function')return root.patT(s)}catch(e){}
try{if(typeof root.gT==='function')return root.gT(s)}catch(e){}
try{if(typeof root.t==='function'&&root.t!==t)return root.t(s)}catch(e){}
return s;
}
function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
var prev=obj[name];
if(typeof prev!=='function')return false;
if(hasMark(prev,mark))return true;
var next=make(prev);
if(typeof next!=='function')return false;
try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
next[mark]=1;next._lpPrev=prev;obj[name]=next;
return true;
}
function selId(){
var b=document.querySelector('#mb186list [data-mb].on,#mb186list [data-mb][aria-pressed="true"]');
return b&&b.getAttribute('data-mb');
}
function fixCredit(){
var c=$$('mb186credit');if(!c)return;
var id=selId();
if(id&&Object.prototype.hasOwnProperty.call(CREDITS,id)){
var want=t(CREDITS[id]);
if(c.textContent!==want)c.textContent=want;
}
}
var obs=null;
function watch(){
if(obs)return;
var host=document.body||document.documentElement;
if(!host||typeof MutationObserver!=='function')return;
var tm=null;
obs=new MutationObserver(function(){
if(tm)clearTimeout(tm);
tm=setTimeout(function(){tm=null;if($$('mb186credit'))fixCredit()},40);
});
try{obs.observe(host,{childList:true,subtree:true,characterData:true})}catch(e){}
}
wrapFn(root,'patOpen106','_lp205mPO',function(prev){
return function(u){
var r=prev.apply(this,arguments);
try{if(u==='mbox'||$$('mb186'))fixCredit()}catch(e){}
return r;
};
});
root.IL_MB205={credits:CREDITS};
function boot(){watch();try{if($$('mb186'))fixCredit()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
})(typeof window!=='undefined'?window:globalThis);
