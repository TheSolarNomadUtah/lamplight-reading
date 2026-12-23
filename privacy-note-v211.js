// SPDX-License-Identifier: GPL-3.0-or-later
(function(){
'use strict';
var TEXT='Nothing about your child is collected or sent anywhere.';
var QUIET='Quiet by default: no ads, feeds, or pushes.';
function langNow(){var l='';try{if(typeof LANG==='string')l=LANG}catch(e){}if(!l)l=document.documentElement.lang||'en';return String(l).slice(0,2).toLowerCase()}
var OLD=['scout.nomad','seedfeedback@mail.grokbot.com'].join('+'), NEW='Lamplightlearn@protonmail.com';
function tr(s){try{if(typeof gT==='function'){var o=gT(s);if(typeof o==='string'&&o)return o}}catch(e){}return s}
function fixMail(root){
var as=root.querySelectorAll('a[href^="mailto:"]'),i,h;
for(i=0;i<as.length;i++){h=as[i].getAttribute('href')||'';
if(h.indexOf(OLD)>=0)as[i].setAttribute('href',h.split(OLD).join(NEW));
if((as[i].textContent||'').indexOf(OLD)>=0)as[i].textContent=as[i].textContent.split(OLD).join(NEW);}
}
function place(){
var root=document.getElementById('adults');
if(!root)return;
try{fixMail(root)}catch(e){}
var tell=root.querySelector('[data-tell126]');
if(!tell)return;
var notes=root.querySelectorAll('[data-privacy211]'),note=notes.length?notes[0]:null,k;
for(k=1;k<notes.length;k++){notes[k].parentNode.removeChild(notes[k])}
if(!note){
note=document.createElement('p');
note.className='soft card';
note.setAttribute('data-privacy211','1');
}
var want=tr(TEXT);
if(note.textContent!==want)note.textContent=want;
if(tell.nextSibling!==note){
if(tell.nextSibling)tell.parentNode.insertBefore(note,tell.nextSibling);
else tell.parentNode.appendChild(note);
}
quietAfter(root,note);
}
function quietAfter(root,note){
// English line for grown-ups (Spanish content is frozen, so it is not shown in Spanish).
var qs=root.querySelectorAll('[data-quiet114]'),q=qs.length?qs[0]:null,k;
for(k=1;k<qs.length;k++){qs[k].parentNode.removeChild(qs[k])}
if(langNow()==='es'){if(q&&q.parentNode)q.parentNode.removeChild(q);return}
if(!q){
q=document.createElement('p');
q.className=note.className||'soft card';
q.setAttribute('data-quiet114','1');
}
if(q.textContent!==QUIET)q.textContent=QUIET;
if(note.nextSibling!==q){
if(note.nextSibling)note.parentNode.insertBefore(q,note.nextSibling);
else note.parentNode.appendChild(q);
}
}
function wrapAll(){
var prev;
if(typeof renderAdults==='function'&&!renderAdults._lpPrivacyRA211){
prev=renderAdults;
renderAdults=function(){var r=prev.apply(this,arguments);try{place()}catch(e){}return r};
renderAdults._lpPrivacyRA211=1;
try{if(typeof RENDER==='object'&&RENDER)RENDER.adults=renderAdults}catch(e){}
}
if(typeof afterShow95==='function'&&!afterShow95._lpPrivacyAS211){
prev=afterShow95;
afterShow95=function(id){var r=prev.apply(this,arguments);try{if(id==='adults')place()}catch(e){}return r};
afterShow95._lpPrivacyAS211=1;
}
}
wrapAll();
try{place()}catch(e){}
try{
var root=document.getElementById('adults');
if(root&&typeof MutationObserver==='function'){
var busy=false;
new MutationObserver(function(){if(busy)return;busy=true;try{place()}catch(e){}busy=false}).observe(root,{childList:true,subtree:true});
}
}catch(e){}
window.LPPRIVACY211={place:place,TEXT:TEXT,QUIET:QUIET};
})();
