/* Lamplight v196 — license links open as readable text, not as a download.
   GitHub Pages serves a file with no extension (LICENSE, LICENSE-CONTENT) as application/octet-stream, so a tap on
   "Read the licenses", "License map", "GPL-3.0" or "CC BY-SA 4.0" saved a file instead of showing it (QA, live v195).
   The same two texts now ship as LICENSE.txt and LICENSE-CONTENT.txt (text/plain). Older files are frozen and still
   build the old hrefs, so this file rewrites any license link to the .txt names: once after each change to the page,
   and again at the moment of the tap. The words on screen are unchanged. No new data, no outside requests. */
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
  /* The tap itself: fix the link just before the browser follows it (capture phase, so nothing later can undo it). */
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
