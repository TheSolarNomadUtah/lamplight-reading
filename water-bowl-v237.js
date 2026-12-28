/* water-bowl-v237 (r143): Sound Water Bowl tile on the Patterns Everywhere hub.
   Opens the standalone offline Sound Water Bowl v7 room at water-bowl/
   (same pattern as space-zoom-v236.js / endless-sky-seeds-v235.js):
   water-bowl/index.html?from=patterns[&lang=es]&theme=warm|night|hc.
   Back inside the bowl returns to ../index.html?from=patterns, which bootReveal181
   reopens as Patterns Everywhere. Ignacio asked for a new room, not a mode inside
   Sound Draws Shapes (Dec 26), so Sound Draws Shapes itself is untouched.
   Wrap-only, unique marks _lpWB237Render / _lpWB237Open. Inline SVG art (no emoji),
   zero network, no storage writes. EN + ES labels live here. */
(function(root){
'use strict';
var MARK='_lpWB237';
function lang(){try{return (typeof curLang==='function'&&curLang())||'en'}catch(e){return 'en'}}
function lookTheme(){
 var t='';
 try{var l=JSON.parse(localStorage.getItem('lamp_look')||'null');t=l&&l.theme?String(l.theme):''}catch(e){}
 if(!t){try{t=document.documentElement.getAttribute('data-lp-look')||''}catch(e2){}}
 if(/contrast/i.test(t))return 'hc';
 if(/dark|night/i.test(t))return 'night';
 return 'warm';
}
var ART='<svg class="lamp-art63 wb237-art" viewBox="0 0 100 100" width="72" height="72" aria-hidden="true" focusable="false">'
 +'<defs><radialGradient id="wb237bg" cx="50%" cy="40%" r="62%"><stop offset="0%" stop-color="#2a2238"/><stop offset="100%" stop-color="#0d0a16"/></radialGradient>'
 +'<radialGradient id="wb237water" cx="50%" cy="46%" r="55%"><stop offset="0%" stop-color="#ffe2a0"/><stop offset="45%" stop-color="#d39a45"/><stop offset="100%" stop-color="#6e4a22"/></radialGradient>'
 +'<linearGradient id="wb237bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0aa5a"/><stop offset="55%" stop-color="#a86f2e"/><stop offset="100%" stop-color="#5e3c18"/></linearGradient></defs>'
 +'<circle cx="50" cy="50" r="47" fill="url(#wb237bg)" stroke="#8a653a" stroke-width="2.2"/>'
 +'<path d="M17 50 C17 70 31 82 50 82 C69 82 83 70 83 50 Z" fill="url(#wb237bronze)"/>'
 +'<ellipse cx="50" cy="50" rx="33" ry="12" fill="url(#wb237water)" stroke="#f3cf86" stroke-width="1.6"/>'
 +'<ellipse cx="50" cy="50" rx="24" ry="8" fill="none" stroke="#fff3d2" stroke-width="1.3" opacity="0.8"/>'
 +'<ellipse cx="50" cy="50" rx="15" ry="5" fill="none" stroke="#fff8e6" stroke-width="1.2" opacity="0.85"/>'
 +'<ellipse cx="50" cy="50" rx="6.5" ry="2.2" fill="none" stroke="#fffdf4" stroke-width="1.2"/>'
 +'<path d="M50 14 C50 22 46 25 46 30 C46 33 48 35 50 35 C52 35 54 33 54 30 C54 25 50 22 50 14 Z" fill="#bfe6f2" opacity="0.9"/>'
 +'<circle cx="27" cy="24" r="1.3" fill="#ffe6b0" opacity="0.8"/><circle cx="74" cy="22" r="1.5" fill="#fff2d2" opacity="0.85"/>'
 +'<circle cx="80" cy="34" r="1.1" fill="#ffe6b0" opacity="0.7"/>'
 +'</svg>';
function url(){
 var es=lang()==='es';
 return 'water-bowl/index.html?from=patterns'+(es?'&lang=es':'')+'&theme='+lookTheme();
}
function tile(){
 var g=document.querySelector('#patterns .pat-units');
 if(!g||g.querySelector('[data-pat="waterbowl"]'))return;
 /* Only the Patterns hub grid, never a sub-unit grid that reuses .pat-units. */
 if(!document.querySelector('#patterns > .card')||(typeof PAT106==='object'&&PAT106&&PAT106.unit))return;
 var es=lang()==='es';
 var b=document.createElement('button');
 b.type='button';b.className='hubtile';b.setAttribute('data-pat','waterbowl');
 b.innerHTML=ART+(es?'Cuenco de agua sonoro':'Sound Water Bowl')+'<small>'+(es?'Toca el agua y mira cómo el sonido dibuja ondas':'Touch the water and watch sound draw ripples')+'</small>';
 b.onclick=function(){location.href=url()};
 var anchor=g.querySelector('[data-pat="sound"]');
 if(anchor&&anchor.nextSibling)g.insertBefore(b,anchor.nextSibling);else if(anchor)g.appendChild(b);else g.appendChild(b);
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
root.WB237={tile:tile,url:url};
})(typeof window!=='undefined'?window:this);
