/* space-zoom-v236 (r142): Space Zoom tile on the Patterns Everywhere hub.
   Opens the standalone offline NASA Roman Space Telescope viewer at space-zoom/
   (same pattern as endless-sky-seeds-v235.js):
   space-zoom/index.html?from=patterns[&lang=es]&theme=warm|night|hc.
   Back inside Space Zoom returns to ../index.html?from=patterns, which bootReveal181
   reopens as Patterns Everywhere without triggering move.js's old-domain banner.
   Wrap-only, unique marks _lpSZ236Render / _lpSZ236Open. Inline SVG art (no emoji),
   zero network, no storage writes. EN + ES labels live here. */
(function(root){
'use strict';
var MARK='_lpSZ236';
function lang(){try{return (typeof curLang==='function'&&curLang())||'en'}catch(e){return 'en'}}
function lookTheme(){
 var t='';
 try{var l=JSON.parse(localStorage.getItem('lamp_look')||'null');t=l&&l.theme?String(l.theme):''}catch(e){}
 if(!t){try{t=document.documentElement.getAttribute('data-lp-look')||''}catch(e2){}}
 if(/contrast/i.test(t))return 'hc';
 if(/dark|night/i.test(t))return 'night';
 return 'warm';
}
var ART='<svg class="lamp-art63 sz236-art" viewBox="0 0 100 100" width="72" height="72" aria-hidden="true" focusable="false">'
 +'<defs><radialGradient id="sz236bg" cx="44%" cy="42%" r="58%"><stop offset="0%" stop-color="#2c2248"/><stop offset="55%" stop-color="#151128"/><stop offset="100%" stop-color="#090712"/></radialGradient>'
 +'<radialGradient id="sz236neb" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd58a" stop-opacity="0.92"/><stop offset="45%" stop-color="#d88642" stop-opacity="0.45"/><stop offset="100%" stop-color="#5c3d7a" stop-opacity="0"/></radialGradient></defs>'
 +'<circle cx="50" cy="50" r="47" fill="url(#sz236bg)" stroke="#8a653a" stroke-width="2.2"/>'
 +'<ellipse cx="48" cy="48" rx="31" ry="18" transform="rotate(-24 48 48)" fill="url(#sz236neb)"/>'
 +'<path d="M22 64 C35 50 56 44 77 33" fill="none" stroke="#f5c678" stroke-width="1.3" stroke-linecap="round" opacity="0.55"/>'
 +'<path d="M28 34 L30 39 L35 41 L30 43 L28 48 L26 43 L21 41 L26 39 Z" fill="#fff2d2"/>'
 +'<path d="M68 25 L69.5 29 L73.5 30.5 L69.5 32 L68 36 L66.5 32 L62.5 30.5 L66.5 29 Z" fill="#ffd89a"/>'
 +'<circle cx="24" cy="24" r="1.4" fill="#e8d6b8" opacity="0.85"/><circle cx="76" cy="54" r="1.5" fill="#ffd89a" opacity="0.9"/>'
 +'<circle cx="38" cy="72" r="1.3" fill="#c8d8f8" opacity="0.8"/><circle cx="62" cy="74" r="1.2" fill="#fff0cc" opacity="0.85"/>'
 +'<circle cx="54" cy="22" r="1.1" fill="#c8d8f8" opacity="0.75"/><circle cx="19" cy="52" r="1.1" fill="#ffd89a" opacity="0.7"/>'
 +'<g transform="translate(41 40)">'
 +'<path d="M5 4 C5 0.5 13 0.5 13 4" fill="none" stroke="#d9a85a" stroke-width="1.6" stroke-linecap="round"/>'
 +'<rect x="3" y="4" width="12" height="16" rx="4.5" fill="#ffd27a" stroke="#a66e28" stroke-width="1.4"/>'
 +'<ellipse cx="9" cy="11.5" rx="3.4" ry="5" fill="#fff8e0"/>'
 +'<rect x="2" y="20" width="14" height="2.8" rx="1.2" fill="#b87d35"/>'
 +'</g>'
 +'</svg>';
function url(){
 var es=lang()==='es';
 return 'space-zoom/index.html?from=patterns'+(es?'&lang=es':'')+'&theme='+lookTheme();
}
function tile(){
 var g=document.querySelector('#patterns .pat-units');
 if(!g||g.querySelector('[data-pat="spacezoom"]'))return;
 /* Only the Patterns hub grid, never a sub-unit grid that reuses .pat-units. */
 if(!document.querySelector('#patterns > .card')||(typeof PAT106==='object'&&PAT106&&PAT106.unit))return;
 var es=lang()==='es';
 var b=document.createElement('button');
 b.type='button';b.className='hubtile';b.setAttribute('data-pat','spacezoom');
 b.innerHTML=ART+(es?'Zoom Espacial':'Space Zoom')+'<small>'+(es?'Acércate a seis cielos reales de la NASA':'Zoom into six real NASA skies')+'</small>';
 b.onclick=function(){location.href=url()};
 var anchor=g.querySelector('[data-pat="endlesssky"]')||g.querySelector('[data-pat="year"]');
 if(anchor&&anchor.nextSibling)g.insertBefore(b,anchor.nextSibling);else g.appendChild(b);
}
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrap(obj,name,mark){
 var prev=obj&&obj[name];
 if(typeof prev!=='function'||hasMark(prev,mark))return;
 var next=function(){var r=prev.apply(this,arguments);try{tile()}catch(e){}return r};
 next[mark]=1;next._lpPrev=prev;
 try{Object.getOwnPropertyNames(prev).forEach(function(k){if(/^_(v\d|lp|gm)/.test(k)&&next[k]===undefined)next[k]=prev[k]})}catch(e){}
 obj[name]=next;
}
function install(){
 try{if(typeof RENDER==='object'&&RENDER)wrap(RENDER,'patterns',MARK+'Render')}catch(e){}
 try{wrap(root,'patOpen106',MARK+'Open')}catch(e2){}
 try{tile()}catch(e3){}
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
root.addEventListener('load',function(){install();[0,700,1500,2500,4000].forEach(function(t){setTimeout(install,t)})});
try{var p=document.getElementById('patterns');if(p&&typeof MutationObserver==='function')new MutationObserver(function(){install()}).observe(p,{childList:true})}catch(e){}
root.SZ236={tile:tile,url:url};
})(typeof window!=='undefined'?window:this);
