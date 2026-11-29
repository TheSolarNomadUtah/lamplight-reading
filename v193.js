/*v193 license-link hotfix + Grow "How many?" count and contrast.
  License hrefs: leftover LICENSES.md / LICENSE.txt / LICENSE-CONTENT.txt
  point at LICENSE or LICENSE-CONTENT. Visible labels unchanged.
  Grow: show the real count whenever the fractal is on the canvas;
  the off-screen line only when parts are really off-canvas. Jar
  count color follows --ink so it meets 4.5:1 in every look. */
(function(){
'use strict';

function mapHref193(h){
  if(!h) return h;
  var p=String(h).split('?')[0].split('#')[0];
  if(p==='LICENSE.txt' || p==='/LICENSE.txt') return 'LICENSE';
  if(p==='LICENSE-CONTENT.txt' || p==='LICENSES.md' || p==='/LICENSE-CONTENT.txt' || p==='/LICENSES.md') return 'LICENSE-CONTENT';
  return h;
}

function fixLinks193(root){
  try{
    var host=root && root.querySelectorAll ? root : document;
    var list=host.querySelectorAll('a[href]');
    for(var i=0;i<list.length;i++){
      var a=list[i], cur=a.getAttribute('href')||'', next=mapHref193(cur);
      if(next && next!==cur) a.setAttribute('href', next);
    }
  }catch(e){}
}

function fixHtml193(html){
  if(!html || typeof html!=='string') return html;
  return html
    .replace(/href="LICENSE\.txt"/g,'href="LICENSE"')
    .replace(/href="LICENSE-CONTENT\.txt"/g,'href="LICENSE-CONTENT"')
    .replace(/href="LICENSES\.md"/g,'href="LICENSE-CONTENT"');
}

function wrap(obj, key, after){
  try{
    var prev=obj && obj[key];
    if(typeof prev!=='function' || prev._v193) return prev;
    var fn=function(){
      var r=prev.apply(this, arguments);
      try{ after(r, this, arguments); }catch(e){}
      return r;
    };
    fn._v193=1;
    obj[key]=fn;
    return fn;
  }catch(e){ return obj && obj[key]; }
}

function hook193(){
  try{
    if(typeof seedCardHTML145==='function' && !seedCardHTML145._v193){
      var prevS=seedCardHTML145;
      seedCardHTML145=function(){ return fixHtml193(prevS.apply(this, arguments)); };
      seedCardHTML145._v193=1;
    }
  }catch(e){}
  try{
    if(typeof attachSeed145==='function' && !attachSeed145._v193){
      var prevA=attachSeed145;
      attachSeed145=function(){
        var r=prevA.apply(this, arguments);
        try{ fixLinks193(document.getElementById('adults')||document); }catch(e){}
        return r;
      };
      attachSeed145._v193=1;
    }
  }catch(e){}
  function afterAdults(){
    fixLinks193(document.getElementById('adults')||document);
  }
  try{ if(typeof renderAdults==='function') wrap(window,'renderAdults', afterAdults); }catch(e){}
  try{ if(typeof RENDER==='object' && typeof RENDER.adults==='function') wrap(RENDER,'adults', afterAdults); }catch(e){}
  try{
    if(typeof afterShow95==='function' && !afterShow95._v193){
      var prevShow=afterShow95;
      afterShow95=function(id){
        var r=prevShow.apply(this, arguments);
        try{ if(id==='adults' || id==='about') fixLinks193(document.getElementById(id)||document); }catch(e){}
        return r;
      };
      afterShow95._v193=1;
    }
  }catch(e){}
  fixLinks193(document);
}

function t193(s){
  try{ if(typeof patT==='function') return patT(s); }catch(e){}
  try{ if(typeof gT==='function') return gT(s); }catch(e){}
  return s;
}
function copies193(g){
  g=g||{};
  try{
    if(window.IL169&&typeof IL169.copies==='function') return IL169.copies(g);
    if(window.IL156&&typeof IL156.copies==='function') return IL156.copies(g);
    if(window.IL155&&typeof IL155.copies==='function') return IL155.copies(g);
    if(window.IL154&&typeof IL154.copies==='function') return IL154.copies(g);
  }catch(e){}
  var sh=g.shape||'tree',d=Math.max(0,g.depth||0);
  if(sh==='triangle') return Math.pow(3,d);
  if(sh==='hilbert') return Math.pow(4,d);
  if(sh==='sunflower'){ var f=[1,13,21,34,55,89,144,233,377]; return f[Math.max(0,Math.min(f.length-1,d|0))]; }
  if(sh==='fern') return Math.max(0,d)*4000;
  if(sh==='spirals') return (Math.pow(5,d+1)-1)/4;
  if(sh==='koch') return 3*Math.pow(4,d);
  if(sh==='htree') return Math.pow(2,d+1)-1;
  if(sh==='hexrings') return 3*(d+1)*d+1;
  if(sh==='ripples') return Math.max(1,d);
  if(sh==='pascal') return (d+1)*(d+2)/2;
  if(sh==='chaos') return Math.min(8000,Math.max(0,d)*800);
  if(sh==='levy'||sh==='dragon'||sh==='tree'||sh==='pythagoras'||sh==='antler') return Math.pow(2,d);
  return Math.pow(2,d);
}
function word193(g){
  try{
    if(window.IL156&&typeof IL156.jarWord==='function') return IL156.jarWord(g&&g.shape);
    if(window.IL155&&typeof IL155.jarWord==='function') return IL155.jarWord(g&&g.shape);
    if(window.IL154&&typeof IL154.jarWord==='function') return IL154.jarWord(g&&g.shape);
  }catch(e){}
  return '';
}
function cssJar193(){
  if(document.getElementById('v193jarcss')) return;
  var s=document.createElement('style');
  s.id='v193jarcss';
  s.textContent=
    '#patterns [data-gaf3jar] .g9c,'+
    '#patterns [data-gaf3jar] .g9c .soft,'+
    '#patterns [data-gaf3jar] > p.soft{color:var(--ink,#2f2a24)!important}'+
    '#patterns [data-gaf3jar] svg [stroke="#72583f"]{stroke:var(--ink,#2f2a24)}'+
    '#patterns [data-gaf3jar] svg [fill="#72583f"]{fill:var(--ink,#2f2a24)}';
  document.head.appendChild(s);
}
function inkOnEdge193(cv){
  if(!cv||!cv.width||!cv.height) return false;
  var x=cv.getContext('2d'); if(!x) return false;
  var W=cv.width,H=cv.height,pad=2,i,k,len,d,pr,pg,pb,corner=[];
  function take(px,py){
    var p=x.getImageData(px,py,1,1).data;
    return [p[0],p[1],p[2]];
  }
  corner.push(take(0,0),take(W-1,0),take(0,H-1),take(W-1,H-1));
  pr=0;pg=0;pb=0;
  for(i=0;i<4;i++){ pr+=corner[i][0]; pg+=corner[i][1]; pb+=corner[i][2]; }
  pr=Math.round(pr/4); pg=Math.round(pg/4); pb=Math.round(pb/4);
  /* If the corners themselves disagree, ink has reached the edge. */
  for(i=0;i<4;i++){
    if(Math.abs(corner[i][0]-pr)+Math.abs(corner[i][1]-pg)+Math.abs(corner[i][2]-pb)>36) return true;
  }
  function strip(sx,sy,sw,sh){
    d=x.getImageData(sx,sy,sw,sh).data; len=d.length;
    for(k=0;k<len;k+=4){
      if(Math.abs(d[k]-pr)+Math.abs(d[k+1]-pg)+Math.abs(d[k+2]-pb)>36) return true;
    }
    return false;
  }
  if(strip(0,0,W,pad)) return true;
  if(strip(0,H-pad,W,pad)) return true;
  if(H>pad*2 && strip(0,pad,pad,H-pad*2)) return true;
  if(H>pad*2 && strip(W-pad,pad,pad,H-pad*2)) return true;
  return false;
}
function writeCount193(g,jar){
  var n,word,sp;
  try{ n=copies193(g); }catch(e){ n=g&&g._n; }
  try{ word=word193(g)||''; }catch(e){ word=''; }
  jar.removeAttribute('data-jar-line');
  jar.removeAttribute('data-jar-uncountable');
  jar.textContent='';
  if(n!=null&&isFinite(n)) jar.appendChild(document.createTextNode(String(n)));
  if(word){
    jar.appendChild(document.createTextNode(' '));
    sp=document.createElement('span'); sp.className='soft'; sp.textContent=word; jar.appendChild(sp);
  }
}
function patchJar193(){
  try{
    if(typeof PAT106!=='object'||PAT106.unit!=='grow') return;
    var g=PAT106.grow,cv=document.getElementById('patGrowCv');
    var jar=document.querySelector('[data-gaf3jar] .g9c');
    if(!g||!cv||!jar) return;
    cssJar193();
    var W=cv.width||360, H=cv.height||360, Vvs=g._vs!=null?g._vs:1;
    var Vvx=g._vx!=null?g._vx:W/2, Vvy=g._vy!=null?g._vy:H/2;
    var home=Math.abs((Vvs||1)-1)<0.02 && Math.abs(Vvx-W/2)<2 && Math.abs(Vvy-H/2)<2;
    var off=false;
    try{ off=inkOnEdge193(cv); }catch(e){ off=false; }
    /* Home is the seed's designed framing (Koch's outward flakes may
       touch the edge). If the camera moved, trust the canvas edge. */
    if(home || !off){ writeCount193(g,jar); return; }
    var line=t193('Some are off the screen now. Reset to count them all.');
    if(jar.getAttribute('data-jar-line')==='offscreen'&&jar.textContent===line) return;
    jar.textContent='';
    jar.appendChild(document.createTextNode(line));
    jar.setAttribute('data-jar-uncountable','1');
    jar.setAttribute('data-jar-line','offscreen');
  }catch(e){}
}
var _jarTok193=0;
function schedulePatch193(){
  var my=++_jarTok193;
  function go(){ if(my===_jarTok193) patchJar193(); }
  try{ requestAnimationFrame(function(){ requestAnimationFrame(go); }); }catch(e){ go(); }
  setTimeout(go,80);
  setTimeout(go,320);
}
function hookGrow193(){
  cssJar193();
  function wrapGrow(name){
    try{
      var prev=window[name];
      if(typeof prev!=='function'||prev._v193g) return;
      var fn=function(){
        var r=prev.apply(this, arguments);
        try{ schedulePatch193(); }catch(e){}
        return r;
      };
      fn._v193g=1;
      window[name]=fn;
    }catch(e){}
  }
  wrapGrow('patGrowDraw106');
  wrapGrow('patGrowStep106');
  wrapGrow('patGrowSet106');
  wrapGrow('patGrowNew106');
  try{
    if(typeof afterShow95==='function'&&!afterShow95._v193g){
      var prevS=afterShow95;
      afterShow95=function(id){
        var r=prevS.apply(this, arguments);
        try{ if(id==='patterns') schedulePatch193(); }catch(e){}
        return r;
      };
      afterShow95._v193g=1;
    }
  }catch(e){}
  try{
    if(!window._v193jarResize){
      window._v193jarResize=1;
      window.addEventListener('resize', schedulePatch193);
    }
  }catch(e){}
  schedulePatch193();
}

hook193();
hookGrow193();
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded', function(){ hook193(); hookGrow193(); });
}
window.addEventListener('load', function(){ hook193(); hookGrow193(); });

/* ---- Grow chrome stays on Grow (last wins) ----
   A resize, rotation, URL-bar change or full-page screenshot runs the v170/v171
   onResize -> patGrowDraw106 -> v154 hook, which calls its IIFE-local extraUI()
   after the draw. The v187 inGrow guard is under those wrappers, so it stops the
   draw but not extraUI, and Breathe + "Hold to pause" land on whatever Patterns
   screen is open. Put the inGrow check outermost, and strip any Grow chrome that
   appears while Grow is not the open unit. */
function inGrow193(){
  try{
    var el=document.getElementById('patterns');
    if(!el||el.classList.contains('hidden')) return false;
    return typeof PAT106==='object'&&PAT106.unit==='grow';
  }catch(e){return false}
}
var GROW_SEL193='[data-gaf3ctrl],[data-gaf3hold],[data-gaf3more],[data-gaf3friends],[data-gaf3jar]';
function stripGrow193(){
  try{
    if(inGrow193()&&document.getElementById('patGrowCv')) return;
    var el=document.getElementById('patterns'); if(!el) return;
    var list=el.querySelectorAll(GROW_SEL193);
    for(var i=0;i<list.length;i++){ try{ list[i].remove(); }catch(e){} }
  }catch(e){}
}
function guardOuter193(){
  try{
    var cur=window.patGrowDraw106;
    if(typeof cur!=='function'||cur._v193outer) return;
    var fn=function(){
      if(!inGrow193()){ stripGrow193(); return; }
      return cur.apply(this,arguments);
    };
    fn._v193outer=1; fn._v193g=1; fn._base=cur;
    window.patGrowDraw106=fn;
  }catch(e){}
}
var _obs193=null;
function watchGrow193(){
  try{
    var el=document.getElementById('patterns');
    if(!el||_obs193||typeof MutationObserver!=='function') return;
    _obs193=new MutationObserver(function(recs){
      if(inGrow193()&&document.getElementById('patGrowCv')) return;
      for(var i=0;i<recs.length;i++){
        var a=recs[i].addedNodes;
        for(var j=0;j<a.length;j++){
          var n=a[j];
          if(n&&n.nodeType===1&&(n.matches&&n.matches(GROW_SEL193)||n.querySelector&&n.querySelector(GROW_SEL193))){ stripGrow193(); return; }
        }
      }
    });
    _obs193.observe(el,{childList:true,subtree:true});
  }catch(e){}
}
function growChrome193(){ guardOuter193(); watchGrow193(); stripGrow193(); }
growChrome193();
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',growChrome193);
window.addEventListener('load',function(){ growChrome193(); setTimeout(growChrome193,0); setTimeout(growChrome193,400); });

try{ window.IL193={version:193, fixLinks:fixLinks193, patchJar:patchJar193, copies:copies193, inGrow:inGrow193, stripGrow:stripGrow193}; }catch(e){}
})();
