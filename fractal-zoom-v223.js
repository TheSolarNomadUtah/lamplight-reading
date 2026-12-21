/* Lamplight fractal-zoom-v223 (r95, mark _lpFractalZoom223). Zoom a Fractal, Mandelbrot only. ES5, no network, nothing animates.
   1. "Take me somewhere": six verified scenic places (Curator's pack, public Mandelbrot coordinates) as quick-jump buttons under the picture.
      Names are EN + ES inline (IL181DEEP.t reads the ES map in v175-183.js); lang/es.json is not touched.
   2. Leaving the unit (Home, Back, another Patterns unit, another Mandelbrot kind, page hide) stops the deep worker so no hidden canvas keeps burning CPU.
   The renderer itself (rebasing, smooth colour, hairline edges, the gentle step-back guide, the honest end) lives in v181-mandel-worker.js and v175-183.js. */
(function(root){
'use strict';
var MARK='_lpFractalZoom223';
if(root[MARK]) return;
root[MARK]=1;

var SPOTS=[
  ['seahorse','Seahorse Valley','-0.743643887037151','0.131825904205330','0.00003'],
  ['spiral','Spiral','-0.7746806106269039','-0.1374168856037867','0.00002'],
  ['elephant','Elephant Valley','0.2549870375144766','0.0005679790528465','0.0003'],
  ['starburst','Starburst','-0.10109636384562','0.95628651080914','0.000001'],
  ['tree','Branching Tree','-0.0452407411','0.9868162207','0.00002'],
  ['speri','Spiral at i','0','1','0.0002']
];

function $(id){ return document.getElementById(id); }
function deep(){ return root.IL181DEEP||null; }
function tr(s){
  var d=deep();
  try{ if(d&&typeof d.t==='function') return d.t(s); }catch(e){}
  return s;
}
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function exKind(){
  try{ var ex=(typeof PAT106==='object'&&PAT106)?PAT106.ex:null; return ex?((ex.kind==='zoom'?ex.fractal:ex.kind)||'mandel'):''; }catch(e){ return ''; }
}
function onZoom(){ try{ return typeof PAT106==='object'&&PAT106.unit==='zoom'; }catch(e){ return false; } }

function mount(){
  if(!onZoom()) return;
  var cv=$('patExCv'); if(!cv) return;
  var card=cv.closest('.card')||$('patterns'); if(!card) return;
  var old=card.querySelector('[data-bm223-box]');
  if(exKind()!=='mandel'){ if(old&&old.parentNode) old.parentNode.removeChild(old); return; }
  if(old) return;
  var box=document.createElement('div');
  box.className='pat-bm223'; box.setAttribute('data-bm223-box','1'); box.setAttribute('role','group');
  box.setAttribute('aria-label',tr('Take me somewhere'));
  var h='<p class="kline">'+esc(tr('Take me somewhere'))+'</p><div class="pat-row">';
  var i;
  for(i=0;i<SPOTS.length;i++) h+='<button type="button" data-bm223="'+SPOTS[i][0]+'">'+esc(tr(SPOTS[i][1]))+'</button>';
  box.innerHTML=h+'</div>';
  var back=card.querySelector('button[onclick*="patExBack106"]');
  var row=back&&back.parentNode;
  if(row&&row.parentNode) row.parentNode.insertBefore(box,row); else card.appendChild(box);
  var btns=box.querySelectorAll('[data-bm223]'), j;
  for(j=0;j<btns.length;j++) btns[j].addEventListener('click',go);
}
function go(ev){
  var id=ev.currentTarget.getAttribute('data-bm223'), d=deep(), i;
  if(!d||typeof d.goView!=='function') return;
  for(i=0;i<SPOTS.length;i++) if(SPOTS[i][0]===id){ d.goView(SPOTS[i][2],SPOTS[i][3],SPOTS[i][4]); return; }
}

function stop(){ try{ var d=deep(); if(d&&typeof d.stopWorker==='function') d.stopWorker(); }catch(e){} }
function hook(name,wrap){
  var prev=root[name];
  if(typeof prev!=='function'||prev._v223fz) return false;
  var next=wrap(prev); next._v223fz=1; next._base=prev; root[name]=next;
  return true;
}
function install(){
  hook('patExDraw106',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{ mount(); }catch(e){}
      try{ if(root.requestAnimationFrame) root.requestAnimationFrame(function(){ try{ mount(); }catch(e2){} }); }catch(e3){}
      return r;
    };
  });
  hook('patOpen106',function(prev){
    return function(u){
      var was=null;
      try{ was=PAT106.unit; }catch(e){}
      if(was==='zoom'&&u!=='zoom') stop();
      return prev.apply(this,arguments);
    };
  });
  hook('patExSetKind106',function(prev){
    return function(kind){
      if(kind&&kind!=='mandel') stop();
      return prev.apply(this,arguments);
    };
  });
  hook('showCore10_97',function(prev){
    return function(id){
      if(id!=='patterns'&&onZoom()) stop();
      return prev.apply(this,arguments);
    };
  });
  hook('afterShow95',function(prev){
    return function(id){
      if(id!=='patterns') stop();
      return prev.apply(this,arguments);
    };
  });
  root.addEventListener('pagehide',stop);
  try{ mount(); }catch(e){}
}
install();
root.FZ223={spots:SPOTS,mount:mount,stop:stop};
})(typeof window!=='undefined'?window:this);
