// SPDX-License-Identifier: GPL-3.0-or-later
/* v211 privacy note (RC on live 77d75f9 r39; NOT for ship until QA passes and Ignacio says so).
   Ignacio's own approval (Dec 13, relayed by Backlog Keeper's list): add the privacy note with the exact wording
   "Nothing about your child is collected or sent anywhere." in the Grown-ups area, near the Tell us card.
   Adds one <p class="soft" data-privacy211> as the next sibling after the Tell us card (#adults [data-tell126]).
   If later code moves or rebuilds the Tell us card, the note follows it. Also restamps any mailto that still
   carries the old scout.nomad feedback address to Lamplightlearn@protonmail.com (belt and braces; the source
   constant ADDR126 in v119-129.js is changed too).
   ES5 only (iOS 15 Safari). Wraps: renderAdults mark _lpPrivacyRA211, afterShow95 mark _lpPrivacyAS211.
   No fetch, no storage writes, no sound. Spanish is frozen: the ES text is a draft in es-drafts-v211.json, so
   Spanish shows the English sentence until a reviewer approves it. Other languages show English (UI fallback). */
(function(){
'use strict';
var TEXT='Nothing about your child is collected or sent anywhere.';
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
/* Late rebuilds of the Grown-ups page (other wraps, language change) : keep the note next to the Tell us card. */
try{
  var root=document.getElementById('adults');
  if(root&&typeof MutationObserver==='function'){
    var busy=false;
    new MutationObserver(function(){if(busy)return;busy=true;try{place()}catch(e){}busy=false}).observe(root,{childList:true,subtree:true});
  }
}catch(e){}
window.LPPRIVACY211={place:place,TEXT:TEXT};
})();
