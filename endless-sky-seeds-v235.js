/* endless-sky-seeds-v235 (r139): Endless-Sky Seeds v4 tile on the Patterns Everywhere hub.
   Opens the standalone offline toy at maple-seed/ (same pattern as the Year Wheel card in v165-174.js):
   maple-seed/index.html?from=patterns[&lang=es][&theme=warm|night|hc]. Home inside the toy returns to
   ../index.html?from=patterns, which v175-183.js bootReveal181 reopens as Patterns Everywhere.
   Wrap-only, unique marks _lpESS235Render / _lpESS235Open. Inline SVG art (pressed-botanical maple samara), no network,
   no storage writes, no emoji. EN + ES labels live here. */
(function(root){
'use strict';
var MARK='_lpESS235';
function lang(){try{return (typeof curLang==='function'&&curLang())||'en'}catch(e){return 'en'}}
function lookTheme(){
 var t='';
 try{var l=JSON.parse(localStorage.getItem('lamp_look')||'null');t=l&&l.theme?String(l.theme):''}catch(e){}
 if(!t){try{t=document.documentElement.getAttribute('data-lp-look')||''}catch(e2){}}
 if(/contrast/i.test(t))return 'hc';
 if(/dark|night/i.test(t))return 'night';
 return 'warm';
}
var ART='<svg class="lamp-art63 ess235-art" viewBox="0 0 100 100" width="72" height="72" aria-hidden="true" focusable="false">'
 +'<circle cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/>'
 +'<g transform="rotate(-28 50 50)">'
 +'<path d="M47 62 C40 50 36 30 46 14 C50 20 55 22 60 20 C66 34 62 52 53 63 Z" fill="#EBC982" stroke="#8a5a2b" stroke-width="1.6" stroke-linejoin="round"/>'
 +'<path d="M50 60 C48 46 49 32 52 21" fill="none" stroke="#B6783A" stroke-width="1.4" stroke-linecap="round"/>'
 +'<path d="M49 50 C44 46 41 42 40 37 M49 42 C54 39 58 35 60 30 M49 34 C46 31 45 28 45 25" fill="none" stroke="#C99A55" stroke-width="1" stroke-linecap="round"/>'
 +'<ellipse cx="50" cy="68" rx="7" ry="8.5" fill="#B6783A" stroke="#72583F" stroke-width="1.6"/>'
 +'<path d="M50 76 C50 82 49 86 48 89" fill="none" stroke="#72583F" stroke-width="1.6" stroke-linecap="round"/>'
 +'</g>'
 +'<path d="M22 80 C34 74 40 84 52 78 C62 73 70 80 80 74" fill="none" stroke="#8a5a2b" stroke-width="1.2" stroke-dasharray="2.5 3" stroke-linecap="round" opacity="0.7"/>'
 +'</svg>';
function url(){
 var es=lang()==='es';
 return 'maple-seed/index.html?from=patterns'+(es?'&lang=es':'')+'&theme='+lookTheme();
}
function tile(){
 var g=document.querySelector('#patterns .pat-units');
 if(!g||g.querySelector('[data-pat="endlesssky"]'))return;
 /* Only the Patterns hub grid, never a sub-unit grid that reuses .pat-units. */
 if(!document.querySelector('#patterns > .card')||(typeof PAT106==='object'&&PAT106&&PAT106.unit))return;
 var es=lang()==='es';
 var b=document.createElement('button');
 b.type='button';b.className='hubtile';b.setAttribute('data-pat','endlesssky');
 b.innerHTML=ART+(es?'Semillas del cielo sin fin':'Endless-Sky Seeds')+'<small>'+(es?'Suelta semillas y mira c\u00f3mo giran':'Drop seeds and watch them spin')+'</small>';
 b.onclick=function(){location.href=url()};
 var y=g.querySelector('[data-pat="year"]');
 if(y&&y.nextSibling)g.insertBefore(b,y.nextSibling);else g.appendChild(b);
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
root.ESS235={tile:tile,url:url};
})(typeof window!=='undefined'?window:this);
