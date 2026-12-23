(function(root){
'use strict';
var ID='ver188';
function ver(){try{return typeof APP_VERSION==='number'?APP_VERSION:188}catch(e){return 188}}
function css(){
if(document.getElementById('ver188css'))return;
var s=document.createElement('style');s.id='ver188css';
s.textContent='#adults .ver188{text-align:center;margin:1.4rem 0 .6rem;letter-spacing:.02em}';
document.head.appendChild(s);
}
function line(){
var p=document.createElement('p');
p.id=ID;p.className='soft ver188';
var w=document.createElement('span');w.className='ver188-w';w.textContent='Version';
p.appendChild(w);p.appendChild(document.createTextNode(' '+ver()));
return p;
}
function keep(){
var a=document.getElementById('adults');if(!a)return;
var all=a.querySelectorAll('.ver188');
for(var i=1;i<all.length;i++)all[i].remove();
var el=all[0];
if(!el){el=line();a.appendChild(el);return}
if(a.lastElementChild!==el)a.appendChild(el);
}
var obs=null;
function boot(){
var a=document.getElementById('adults');if(!a)return;
css();keep();
if(!obs&&typeof MutationObserver==='function'){
obs=new MutationObserver(function(){keep()});
obs.observe(a,{childList:true});
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
root.addEventListener&&root.addEventListener('load',boot);
root.IL188=root.IL188||{version:188};
root.IL188.versionLine=keep;
})(typeof window!=='undefined'?window:globalThis);
