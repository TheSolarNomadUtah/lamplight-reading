(function(root){
'use strict';
var MAP={'LICENSE':'LICENSE.txt','LICENSE-CONTENT':'LICENSE-CONTENT.txt','LICENSES.md':'LICENSE-CONTENT.txt'};
function mapHref196(h){
if(!h||typeof h!=='string')return h;
var m=h.match(/^(?:\.\/|\/)?([^?#]*)([?#].*)?$/);
if(!m||!MAP.hasOwnProperty(m[1]))return h;
return MAP[m[1]]+(m[2]||'');
}
function fixAnchor196(a){
try{
var cur=a.getAttribute('href'),next=mapHref196(cur);
if(next&&next!==cur)a.setAttribute('href',next);
}catch(e){}
}
function fixAll196(rootEl){
try{
var host=rootEl&&rootEl.querySelectorAll?rootEl:document;
var list=host.querySelectorAll('a[href*="LICENSE"]');
for(var i=0;i<list.length;i++)fixAnchor196(list[i]);
}catch(e){}
}
var queued=false;
function queue196(){
if(queued)return;queued=true;
var run=function(){queued=false;fixAll196(document)};
try{(root.requestAnimationFrame||root.setTimeout)(run,16)}catch(e){setTimeout(run,16)}
}
function start196(){
fixAll196(document);
try{
if(root.MutationObserver&&document.documentElement){
new MutationObserver(queue196).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
}
}catch(e){}
try{
document.addEventListener('click',function(ev){
var n=ev.target;
while(n&&n!==document){if(n.tagName==='A'){fixAnchor196(n);break}n=n.parentNode}
},true);
}catch(e){}
}
root.IL196={version:196,mapHref:mapHref196,fixAll:fixAll196};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start196);else start196();
})(window);
