/* Lamplight v204 Music Box songs (test copy, 2026-12-06).
   Groups the song list under Lullabies, Dances and Folk (ids in MusicBoxData.groups,
   music-box-data-v204.js). v186 open() rebuilds #mb186list on every song pick, so a
   MutationObserver regroups after each render. Infinity Lullaby shows its own credit
   (a Lamplight original under CC BY-SA 4.0, not a public-domain score). Song titles
   are looked up as UI text via t(); Spanish drafts live in es-drafts-v204.json only.
   Unique wrap mark _lp204mPO on patOpen106. No new sound, no voice change, no picture, no fetch. */
(function(root){
'use strict';
var D=root.MusicBoxData||{}, GROUPS=D.groups||{}, ORDER=['lullabies','dances','folk'];
var NAMES={lullabies:'Lullabies',dances:'Dances',folk:'Folk'};
var INF='infinity';
var INF_CREDIT='Lamplight, 2026. An original lullaby made for the Music Box. CC BY-SA 4.0.';
var gid={};
ORDER.forEach(function(k,i){(GROUPS[k]||[]).forEach(function(id){gid[id]=i})});

function $$(id){return document.getElementById(id)}
function t(s){
  try{if(typeof root.patT==='function')return root.patT(s)}catch(e){}
  try{if(typeof root.gT==='function')return root.gT(s)}catch(e){}
  try{if(typeof root.t==='function'&&root.t!==t)return root.t(s)}catch(e){}
  return s;
}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
  var prev=obj[name];
  if(typeof prev!=='function')return false;
  if(hasMark(prev,mark))return true;
  var next=make(prev);
  if(typeof next!=='function')return false;
  try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
  next[mark]=1;next._lpPrev=prev;obj[name]=next;
  return true;
}

function css(){
  if($$('mb204css'))return;
  var s=document.createElement('style');s.id='mb204css';
  s.textContent=
    '#mb186list .mb204-gh{grid-column:1/-1;margin:10px 2px 0;padding:0;font-size:1.05em;font-weight:700;line-height:1.3;color:inherit;opacity:1;background:none;border:0}'+
    '#mb186list .mb204-gh:first-child{margin-top:2px}';
  document.head.appendChild(s);
}

function langOf(){
  try{if(typeof root.lang==='function')return root.lang()}catch(e){}
  try{return localStorage.getItem('lamp_lang')||'en'}catch(e2){return 'en'}
}
function titleOf(p){
  var en=(p&&p.t&&p.t.en)||(p&&p.id)||'', es=(p&&p.t&&p.t.es)||en;
  /* Signed-off Spanish titles live in the data files (t.es). New v204 songs have no t.es, so Spanish keeps English until drafts are signed off. Other languages look the title up as UI text. */
  if(langOf()==='es')return es;
  return t(en);
}
function retitle(list){
  var M=root.MusicBox, btns=list.querySelectorAll('[data-mb]'), i, b, id, p, label, small;
  for(i=0;i<btns.length;i++){
    b=btns[i];
    id=b.getAttribute('data-mb');
    p=M&&M.get&&M.get(id);
    label=titleOf(p||{id:id});
    small=b.querySelector('small');
    b.innerHTML=esc(label)+(small?small.outerHTML:'');
  }
}

function regroup(list){
  if(!list||list.getAttribute('data-mbg')==='1')return;
  var btns=[].slice.call(list.querySelectorAll('[data-mb]'));
  if(!btns.length)return;
  list.setAttribute('data-mbg','1');
  var idx=btns.map(function(b,i){var g=gid[b.getAttribute('data-mb')];return {b:b,g:g==null?2:g,i:i}});
  idx.sort(function(a,b){return a.g-b.g||a.i-b.i});
  var last=-1;
  idx.forEach(function(x){
    if(x.g!==last){
      last=x.g;
      var h=document.createElement('h3');
      h.className='mb204-gh';
      h.setAttribute('data-mb-group',ORDER[x.g]);
      h.id='mb204-g-'+ORDER[x.g];
      h.textContent=t(NAMES[ORDER[x.g]]);
      list.appendChild(h);
    }
    list.appendChild(x.b);
  });
  retitle(list);
}

function selId(){
  var b=document.querySelector('#mb186list [data-mb].on,#mb186list [data-mb][aria-pressed="true"]');
  return b&&b.getAttribute('data-mb');
}
function fixCredit(){
  var c=$$('mb186credit');if(!c)return;
  if(selId()===INF)c.textContent=t(INF_CREDIT);
}

function enhance(){
  css();
  var list=$$('mb186list');
  if(list)regroup(list);
  fixCredit();
}

var obs=null;
function watch(){
  if(obs)return;
  var host=document.body||document.documentElement;
  if(!host||typeof MutationObserver!=='function')return;
  var oTimer=null;
  obs=new MutationObserver(function(){
    if(oTimer)clearTimeout(oTimer);
    oTimer=setTimeout(function(){
      oTimer=null;
      var list=$$('mb186list');
      if(list&&list.getAttribute('data-mbg')!=='1')enhance();
      else if($$('mb186credit'))fixCredit();
    },40);
  });
  try{obs.observe(host,{childList:true,subtree:true})}catch(e){}
}

wrapFn(root,'patOpen106','_lp204mPO',function(prev){
  return function(u){
    var r=prev.apply(this,arguments);
    try{if(u==='mbox'||$$('mb186'))enhance()}catch(e){}
    return r;
  };
});

function boot(){
  css();
  watch();
  try{if($$('mb186'))enhance()}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
})(typeof window!=='undefined'?window:globalThis);
