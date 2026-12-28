/* precession-lookup-v238 (r147): Night Sky Time Travel entry on Look Up.
   Adds one calm button beside Planet order on the Look Up night sky. It opens the standalone
   offline precession slider at night-sky-precession/index.html?from=lookup[&lang=es]&theme=warm|night|hc
   (same pattern as water-bowl-v237.js). Back inside the slider returns to ../index.html#lookup,
   which v99.js bootHist99 reopens as Look Up.
   Adds the button only when it is missing and never removes it, so the Look Up DOM stays still.
   Inline SVG art (precession circle, pole and pole stars), no emoji, zero network, no storage writes.
   EN + ES labels live here. */
(function(root){
'use strict';
var MARK='_lpPRC238';
function lang(){try{return (typeof curLang==='function'&&curLang())||'en'}catch(e){return 'en'}}
function lookTheme(){
 var t='';
 try{var l=JSON.parse(localStorage.getItem('lamp_look')||'null');t=l&&l.theme?String(l.theme):''}catch(e){}
 if(!t){try{t=document.documentElement.getAttribute('data-lp-look')||''}catch(e2){}}
 if(/contrast/i.test(t))return 'hc';
 if(/dark|night/i.test(t))return 'night';
 return 'warm';
}
var ART='<svg class="prc238-art" viewBox="0 0 40 40" width="30" height="30" aria-hidden="true" focusable="false">'
 +'<circle cx="20" cy="20" r="18.5" fill="#0d1230" stroke="#8a653a" stroke-width="1.6"/>'
 +'<circle cx="20" cy="20" r="12" fill="none" stroke="#f0c27a" stroke-width="1.2" stroke-dasharray="2 2.6" opacity="0.85"/>'
 +'<circle cx="20" cy="20" r="1.6" fill="#ffe2a8"/>'
 +'<path d="M20 8 l1.3 2.7 2.9 0.4 -2.1 2 0.5 2.9 -2.6 -1.4 -2.6 1.4 0.5 -2.9 -2.1 -2 2.9 -0.4 Z" fill="#fff3cf"/>'
 +'<circle cx="31.2" cy="24" r="1.5" fill="#cfe3ff"/>'
 +'<circle cx="9.4" cy="25.5" r="1.3" fill="#ffd9a0"/>'
 +'<circle cx="20" cy="8" r="4.2" fill="none" stroke="#ffd27a" stroke-width="1" opacity="0.7"/>'
 +'</svg>';
function url(){
 var es=lang()==='es';
 return 'night-sky-precession/index.html?from=lookup'+(es?'&lang=es':'')+'&theme='+lookTheme();
}
function css(){
 if(document.getElementById('prc238-css'))return;
 var s=document.createElement('style');s.id='prc238-css';
 s.textContent='#lookup .ns211-actions button[data-prc238]{display:inline-flex;align-items:center;gap:9px;padding:6px 18px 6px 10px}'
  +'#lookup .ns211-actions button[data-prc238] .prc238-art{display:block;flex:0 0 auto;border-radius:50%}'
  /* r149: on phones the floating Home button (#fhome, x 10..54, fixed at the lower left) must never cover the Time Travel button or its icon, at any scroll position.
     Equal side insets keep the row centred and put its left edge right of x 54; a little bottom clearance lets the row scroll clear of it. */
  +'@media (max-width:640px){#lookup [data-ns211="sky"] .ns211-actions{padding:0 40px 64px;box-sizing:border-box}#lookup .ns211-actions button[data-prc238]{max-width:100%;box-sizing:border-box}#lookup .ns211-actions button[data-prc238] .prc238-lbl{min-width:0;text-align:center}';
 (document.head||document.documentElement).appendChild(s);
}
function add(){
 var acts=document.querySelector('#lookup [data-ns211="sky"] .ns211-actions');
 if(!acts)return;
 var es=lang()==='es';
 var b=acts.querySelector('[data-prc238]');
 if(b){ /* keep the node; only refresh its label if the language differs */
  var want=es?'es':'en';
  if(b.getAttribute('data-prc238-lang')!==want){b.querySelector('.prc238-lbl').textContent=es?'Viaje en el tiempo por el cielo nocturno':'Night Sky Time Travel';b.setAttribute('data-prc238-lang',want)}
  return;
 }
 css();
 b=document.createElement('button');
 b.type='button';b.className='p';b.setAttribute('data-prc238','1');b.setAttribute('data-prc238-lang',es?'es':'en');
 b.innerHTML=ART+'<span class="prc238-lbl">'+(es?'Viaje en el tiempo por el cielo nocturno':'Night Sky Time Travel')+'</span>';
 b.onclick=function(){location.href=url()};
 acts.appendChild(b);
}
var queued=false;
function schedule(){if(queued)return;queued=true;setTimeout(function(){queued=false;try{add()}catch(e){}},0)}
function install(){
 try{add()}catch(e){}
 try{var lu=document.getElementById('lookup');if(lu&&typeof MutationObserver==='function'&&!lu._prc238obs){lu._prc238obs=1;new MutationObserver(schedule).observe(lu,{childList:true,subtree:true})}}catch(e2){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
root.addEventListener('load',function(){install();[300,1200,3000].forEach(function(t){setTimeout(install,t)})});
root.PRC238={add:add,url:url};
})(typeof window!=='undefined'?window:this);
