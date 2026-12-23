(function(root){
'use strict';
var MARK='_lpSoundEar208';
if(root[MARK])return; root[MARK]=1;
var SIC2_INK='#72583f';
function sic2Arc_se208(cx,cy,r,deg,dir,w){
var f=function(n){return Math.round(n*10)/10},a0=(dir-deg)*Math.PI/180,a1=(dir+deg)*Math.PI/180;
var x0=cx+r*Math.cos(a0),y0=cy-r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy-r*Math.sin(a1);
var d='M'+f(x0)+' '+f(y0)+' A'+r+' '+r+' 0 0 0 '+f(x1)+' '+f(y1);
w=w||6;
return '<path d="'+d+'" fill="none" stroke="'+SIC2_INK+'" stroke-width="'+w+'"/><path d="'+d+'" fill="none" stroke="#eac77d" stroke-width="'+(w-3.6)+'"/>';
}
function sic2Wrap_se208(inner){return '<g class="art-ink63"><g stroke="'+SIC2_INK+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+inner+'</g></g>'}
function soundIconH102_se208(){
return sic2Wrap_se208(
'<g transform="translate(14 6) scale(.88)">'
+'<path d="M46 16 Q76 12 78 42 Q80 58 66 68 Q62 84 48 84 Q38 84 36 76 Q30 72 36 66 Q26 50 28 36 Q30 18 46 16Z" fill="#e8cf99"/>'
+'<path d="M46 28 Q64 26 64 44 Q64 54 56 58 Q52 62 54 70" fill="none" stroke-width="2.4"/>'
+'<path d="M46 40 Q54 38 54 46 Q54 52 48 54" fill="none" stroke-width="2.2"/>'
+'</g>'
+sic2Arc_se208(2,50,16,34,0,6)+sic2Arc_se208(2,50,27,30,0,6));
}
try{
if(typeof iconTile101==='function'&&!iconTile101._lpSoundEar208Icon){
var prevIcon=iconTile101;
var wrapped=function(kind){if(kind==='sound')return soundIconH102_se208();return prevIcon.apply(this,arguments)};
wrapped._lpSoundEar208Icon=1; wrapped._lpPrev=prevIcon;
iconTile101=wrapped; root.iconTile101=wrapped;
}
}catch(e){}
function sweep(scope){
var list=(scope||document).querySelectorAll('svg[data-original-art="sound101"]');
for(var i=0;i<list.length;i++){
var s=list[i]; if(s.getAttribute('data-lp-soundear208'))continue;
var kids=[].slice.call(s.children);
for(var j=0;j<kids.length;j++){ if(!kids[j].classList.contains('art-plate63')) s.removeChild(kids[j]); }
s.insertAdjacentHTML('beforeend',soundIconH102_se208());
s.setAttribute('data-lp-soundear208','1');
}
}
function start(){
try{sweep(document)}catch(e){}
try{
var hub=document.getElementById('hub');
if(hub&&typeof MutationObserver==='function'){new MutationObserver(function(){try{sweep(hub)}catch(e){}}).observe(hub,{childList:true,subtree:true});}
}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
root.soundIconH102_se208=soundIconH102_se208;
})(typeof window!=='undefined'?window:this);
