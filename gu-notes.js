/* gu-notes.js — local preview wrap after v199.js (no version bump, not precached).
   Ignacio (2026-12-02): the "A hidden π" and "Grow a Fractal" notes do not belong
   in Grown-ups; also "Singing: Luna. Played as recorded, with no pitch changes."
   was showing at the bottom of Make it yours.

   1. Those two notes were only on Grown-ups (v149 aC [data-gafad149], v163
      attachPi163 [data-pi163]). The same text was not already on the activity
      screens, so this wrap hides them in Grown-ups and places them on the
      activity a grown-up would be using: Zoom a Fractal (Mandelbrot π fact)
      and Grow a Fractal (Pythagoras / Koch / credits / Cosmati). Existing
      EN/ES strings are reused; Spanish is not edited.

   2. Luna credit leak: v189 keepCredit's MutationObserver on #adults re-adds
      .lunacredit89 whenever Make it yours replaces #adults.innerHTML. The
      credit still belongs on Grown-ups and About. This wrap hides it while
      Make it yours (gate or editor) is open, without fighting the observer
      (removing the node would loop). */
(function(root){
'use strict';

if(root.IL_GUNOTES && root.IL_GUNOTES.on) return;

function wanted(){
  try{
    if(root.LAMP_GUNOTES===false) return false;
    var q=(location.search||'');
    if(/[?&]gunotes=off\b/.test(q)) return false;
  }catch(e){}
  return true;
}
function on(){return wanted()}

function $(id){return document.getElementById(id)}
function t(s,o){
  try{
    if(typeof root.gT==='function') return root.gT(s,o);
    if(typeof root.patT==='function') return root.patT(s,o);
  }catch(e){}
  return s;
}
function esc(s){
  if(typeof root.esc==='function') return root.esc(String(s));
  return String(s==null?'':s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
  });
}
function unit(){
  /* PAT106 is a top-level const, so it is not on window. */
  try{if(typeof PAT106==='object'&&PAT106) return PAT106.unit||null}catch(e){}
  return null;
}
function yoursOpen(sec){
  sec=sec||$('adults');
  if(!sec) return false;
  if(sec.getAttribute('data-yours-open')) return true;
  return !!sec.querySelector('[data-yours-editor125],[data-yours-gate125],[data-yours-wrap125]');
}

/* v200 merge: walk the whole wrap chain (_lpPrev), not just the top function. numbers-fix.js re-hooks the same
   Grow functions every 400 ms; checking only the top let the two files wrap each other forever (stack overflow). */
function hasMark(f, mark){
  for(var i=0; f && i<64; i++){ if(f[mark]) return true; f=f._lpPrev; }
  return false;
}
function hook(name, wrap){
  var prev=root[name];
  if(typeof prev!=='function' || hasMark(prev, '_gunotes')) return;
  var next=wrap(prev);
  next._gunotes=1;
  next._base=prev;
  next._lpPrev=prev;
  root[name]=next;
}

var PI_ART='<svg class="pi-art163" viewBox="0 0 120 64" width="120" height="64" aria-hidden="true" focusable="false"><rect x="1" y="1" width="118" height="62" rx="10" fill="#fff8ec" stroke="#72583f" stroke-width="1.4"/><path d="M14 32 Q34 18 50 32 Q62 44 72 32 Q86 16 106 30" fill="none" stroke="#4e6b5c" stroke-width="2"/><circle cx="50" cy="32" r="4.5" fill="#e6b454" stroke="#3a2a1a" stroke-width="1.1"/><text x="86" y="50" font-size="16" font-family="Georgia,serif" fill="#3a2a1a">π</text></svg>';

var COSMATI='<svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><rect width="72" height="72" fill="#fff8ec" stroke="#72583f"/><polygon points="36.0 8.0 52.0 36.0 20.0 36.0" fill="#3D6A62"/><polygon points="20.0 36.0 36.0 64.0 4.0 64.0" fill="#4e6b5c"/><polygon points="52.0 36.0 68.0 64.0 36.0 64.0" fill="#E6B454"/></svg>';

function piHTML(){
  return '<div class="card gunotes-note" data-gunotes-pi="1">'+
    '<h3 class="kline">'+esc(t('A hidden π'))+'</h3>'+PI_ART+
    '<p>'+esc(t('Near the neck of the Mandelbrot set, at c = −0.75 + εi, the number of steps until the point escapes, times ε, gets closer and closer to π. Dave Boll noticed this in 1991.'))+'</p>'+
    '</div>';
}
function gafHTML(){
  return '<div class="card gunotes-note" data-gunotes-gaf="1">'+
    '<h3 class="kline">'+esc(t('Grow a Fractal'))+'</h3>'+
    '<p class="kline">'+esc(t('Each split of a Pythagoras tree makes two smaller squares whose areas add up to the one they grew from.'))+'</p>'+
    '<p class="kline">'+esc(t('A Koch snowflake\'s edge gets 4/3 longer at every step, forever, but its area never grows past 8/5 of the first triangle.'))+'</p>'+
    '<p class="soft kline">'+esc(t('People drew and photographed this long ago: Haeckel, Plate 52 (1904); Blossfeldt, 1928; Bentley, 1902; Koch, 1904; Dürer, 1525.'))+'</p>'+
    '<p class="kline">'+COSMATI+' '+esc(t('Long ago, Cosmati floors were made of repeating little shapes.'))+'</p>'+
    '</div>';
}

function css(){
  if($('gunotes-css')) return;
  var s=document.createElement('style');
  s.id='gunotes-css';
  s.textContent=
    '#adults[data-yours-open] .lunacredit89,'+
    '#adults[data-yours-open] .singcredit,'+
    '#adults:has([data-yours-editor125]) .lunacredit89,'+
    '#adults:has([data-yours-editor125]) .singcredit,'+
    '#adults:has([data-yours-gate125]) .lunacredit89,'+
    '#adults:has([data-yours-gate125]) .singcredit,'+
    '#adults.gunotes-hide-credit .lunacredit89,'+
    '#adults.gunotes-hide-credit .singcredit'+
    '{display:none!important}'+
    '#patterns .gunotes-note{margin:12px 0}'+
    '#patterns .gunotes-note .pi-art163{display:block;width:120px;height:64px;margin:0 0 .4rem}'+
    '#patterns .gunotes-note svg{vertical-align:middle;margin-right:.4rem}';
  (document.head||document.documentElement).appendChild(s);
}

function stripAdults(){
  if(!on()) return;
  var root=$('adults'); if(!root) return;
  [].forEach.call(root.querySelectorAll('[data-pi163],[data-gafad149]'), function(n){
    try{n.remove()}catch(e){}
  });
}

function syncCredit(){
  if(!on()) return;
  var ad=$('adults'); if(!ad) return;
  if(yoursOpen(ad)) ad.classList.add('gunotes-hide-credit');
  else ad.classList.remove('gunotes-hide-credit');
}

function placeInPatterns(sel, html, want){
  var el=$('patterns');
  if(!el) return;
  var has=el.querySelector(sel);
  if(!on() || el.classList.contains('hidden') || !want){
    if(has) try{has.remove()}catch(e){}
    return;
  }
  if(has) return;
  var host=el.querySelector('.card.math-card')||el.querySelector('.card')||el;
  var before=null;
  if(want==='gaf'){
    before=el.querySelector('#patNature106')||el.querySelector('#patGal106');
  }else{
    before=el.querySelector('#patGal106');
  }
  var box=document.createElement('div');
  box.innerHTML=html;
  var node=box.firstChild;
  if(!node) return;
  if(before && before.parentNode) before.parentNode.insertBefore(node, before);
  else host.appendChild(node);
}

function placeGaf(){placeInPatterns('[data-gunotes-gaf]', gafHTML(), unit()==='grow'?'gaf':null)}
function placePi(){placeInPatterns('[data-gunotes-pi]', piHTML(), unit()==='zoom'?'pi':null)}

var busy=false;
function tick(){
  if(busy) return;
  busy=true;
  try{
    css();
    hookCredits();
    hookShows();
    watch();
    if(on()){
      stripAdults();
      syncCredit();
      placeGaf();
      placePi();
    }
  }finally{busy=false}
}

function wrapCreditFn(fn){
  if(typeof fn!=='function' || fn._gunotes) return fn;
  function wrapped(el){
    if(on() && el && (el.id==='adults' || (el.querySelector && el.querySelector('[data-yours-editor125],[data-yours-gate125]'))) && yoursOpen(el.id?el:$('adults'))){
      return;
    }
    return fn.apply(this, arguments);
  }
  wrapped._gunotes=1;
  wrapped._base=fn;
  return wrapped;
}

function hookCredits(){
  if(typeof root.creditFix89==='function') root.creditFix89=wrapCreditFn(root.creditFix89);
  try{
    if(root.IL189B && typeof root.IL189B.keepCredit==='function'){
      root.IL189B.keepCredit=wrapCreditFn(root.IL189B.keepCredit);
    }
  }catch(e){}
}

function hookShows(){
  hook('renderAdults', function(prev){
    return function(){
      var r=prev.apply(this, arguments);
      try{tick()}catch(e){}
      return r;
    };
  });
  try{
    if(root.RENDER && typeof root.RENDER.adults==='function'){
      if(root.renderAdults) root.RENDER.adults=root.renderAdults;
    }
  }catch(e){}
  hook('afterShow95', function(prev){
    return function(id){
      var r=prev.apply(this, arguments);
      try{tick()}catch(e){}
      return r;
    };
  });
  hook('patGrowDraw106', function(prev){
    return function(){
      var r=prev.apply(this, arguments);
      try{tick()}catch(e){}
      return r;
    };
  });
  hook('patExDraw106', function(prev){
    return function(){
      var r=prev.apply(this, arguments);
      try{tick()}catch(e){}
      return r;
    };
  });
  hook('patOpen106', function(prev){
    return function(){
      var r=prev.apply(this, arguments);
      try{tick()}catch(e){}
      return r;
    };
  });
}

var obsA=null, obsP=null;
function watch(){
  var a=$('adults'), p=$('patterns');
  if(a && !(obsA && obsA.el===a) && typeof MutationObserver==='function'){
    if(obsA) try{obsA.o.disconnect()}catch(e){}
    obsA={el:a, o:new MutationObserver(function(){tick()})};
    obsA.o.observe(a,{childList:true, subtree:true, attributes:true, attributeFilter:['data-yours-open']});
  }
  if(p && !(obsP && obsP.el===p) && typeof MutationObserver==='function'){
    if(obsP) try{obsP.o.disconnect()}catch(e){}
    obsP={el:p, o:new MutationObserver(function(){tick()})};
    obsP.o.observe(p,{childList:true, subtree:true});
  }
}

function boot(){
  css();
  hookCredits();
  hookShows();
  watch();
  tick();
}

if(typeof root.addEventListener==='function'){
  root.addEventListener('resize', function(){try{tick()}catch(e){}});
  root.addEventListener('load', boot);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
setTimeout(boot, 0);

root.IL_GUNOTES={on:1, tick:tick, wanted:wanted};
root.LAMP_GUNOTES=(typeof root.LAMP_GUNOTES==='undefined')?true:root.LAMP_GUNOTES;
})(typeof window!=='undefined'?window:this);
