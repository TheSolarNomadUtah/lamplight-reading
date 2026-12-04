/* Lamplight eggs fix (for v200). Wrap only: v199.js, eggs-v199.js and every older file stay as they are.
   No clip, voice, art or Spanish string is changed. Loads after v199.js.

   1. The friend picker drew EVERY tile as an egg whenever the friend who is with the kid was an egg.
      Cause: the picker asks lampViewStage74() for each tile's stage before it tells the art which friend the tile is
      for, so v199 looked at the active friend's egg flag instead of the tile's own. A tile now uses its own friend.
   2. An egg is never legacy (an older save could stamp legacy199 on a live egg; that flag is cleared on load and save).
      "See their egg" is not drawn on any screen or profile. The egg card code stays, so nothing breaks if the card is
      never opened, but the button is stripped from every picker build and removed from the page if it appears.
   4. (Saves) Leaving a page can no longer wipe friends' progress. See v99.js (boot waits for every script), v101.js (the
      base saver keeps what it does not own) and v199.js (the saved egg199mig mark is read back, so the upgrade check and a
      full save no longer run on every load).
   3. The "See their egg" tap was bound to each button when a picker was built, and opening Kids builds the picker
      twice (the second time from the deferred lampMountAll73). A button from any picker build that skipped the bind
      did nothing. One capture-phase listener on the document now handles every [data-egg-card] button, whenever and
      however it was drawn, and opens the card once (never two stacked cards). */
(function(root){
'use strict';
var G=root.IL199;
if(!G||root.IL200EGGFIX)return;
function canon(k){try{if(typeof IL165==='object'&&typeof IL165.canon==='function')return IL165.canon(k)}catch(ex){}return k||'lamp'}
function pid(){try{return (typeof curPid==='function'&&curPid())||'p1'}catch(ex){return 'p1'}}

/* ---- 1. a picker tile is judged by its own friend ---- */
var tile={s:null,kind:'',pid:''};
if(typeof friendState101==='function'&&!friendState101._ef200){
  var pS=friendState101;
  friendState101=function(kind,id){
    var r=pS.apply(this,arguments);
    tile.s=r;tile.kind=kind;tile.pid=id||'';
    return r;
  };
  friendState101._ef200=1;
  friendState101._base=pS._base||pS;
}
if(typeof lampViewStage74==='function'&&!lampViewStage74._ef200){
  var pV=lampViewStage74;
  lampViewStage74=function(s){
    if(s&&typeof s==='object'&&!s._kind101&&s===tile.s&&tile.kind&&typeof FRIEND_ART_CTX101!=='undefined'){
      var keep=FRIEND_ART_CTX101;
      FRIEND_ART_CTX101=canon(tile.kind);
      try{return pV.apply(this,arguments)}finally{FRIEND_ART_CTX101=keep}
    }
    return pV.apply(this,arguments);
  };
  lampViewStage74._ef200=1;
  lampViewStage74._base=pV._base||pV;
}

/* ---- 2. an egg is never legacy, and "See their egg" is not drawn anywhere ---- */
function clean(f){
  if(!f||typeof f!=='object')return f;
  var kinds=['dragon','bee','turtle','fern','owl','fox','moth','phoenix','lamp','suntiger','lioncub','firefly','mosshedgehog','glowcap','axolotl','highlandcow'],i,r;
  for(i=0;i<kinds.length;i++){
    r=f[kinds[i]];
    if(r&&typeof r==='object'&&r.inEgg&&r.legacy199&&!r.hatched199)delete r.legacy199;
  }
  return f;
}
if(typeof friendsLoad101==='function'&&!friendsLoad101._ef200){
  var pL=friendsLoad101;
  friendsLoad101=function(){return clean(pL.apply(this,arguments))};
  friendsLoad101._ef200=1;
  friendsLoad101._base=pL._base||pL;
}
if(typeof friendsPut101==='function'&&!friendsPut101._ef200){
  var pP=friendsPut101;
  friendsPut101=function(f){clean(f);return pP.apply(this,arguments)};
  friendsPut101._ef200=1;
  friendsPut101._base=pP._base||pP;
}
if(typeof friendPickerHTML101==='function'&&!friendPickerHTML101._ef200){
  var pH=friendPickerHTML101;
  friendPickerHTML101=function(id){
    var html=pH.apply(this,arguments);
    try{
      if(html){
        html=html.replace(/<p class="egg199-card-wrap">[\s\S]*?<\/p>/g,'');
        html=html.replace(/<button\b[^>]*data-egg-card="[^"]*"[^>]*>[\s\S]*?<\/button>/g,'');
      }
    }catch(ex){}
    return html;
  };
  friendPickerHTML101._ef200=1;
  friendPickerHTML101._v199=friendPickerHTML101._v199||1;
  friendPickerHTML101._base=pH._base||pH;
}
function hideEggBtn(root){
  try{
    var box=root&&root.querySelectorAll?root:document;
    var list=box.querySelectorAll('[data-egg-card], button.egg199-card-btn, p.egg199-card-wrap, .egg199-card-wrap');
    for(var i=0;i<list.length;i++){
      var n=list[i];
      if(n&&n.parentNode)n.parentNode.removeChild(n);
    }
  }catch(ex){}
}
if(typeof friendPickerAttach101==='function'&&!friendPickerAttach101._ef200hide){
  var pA=friendPickerAttach101;
  friendPickerAttach101=function(){
    var r=pA.apply(this,arguments);
    hideEggBtn(document.getElementById('pform')||document);
    return r;
  };
  for(var k in pA)if(Object.prototype.hasOwnProperty.call(pA,k))friendPickerAttach101[k]=pA[k];
  friendPickerAttach101._ef200hide=1;
}
try{
  if(!root._ef200hideMo&&typeof MutationObserver==='function'){
    var mo=new MutationObserver(function(){hideEggBtn(document)});
    mo.observe(document.documentElement,{childList:true,subtree:true});
    root._ef200hideMo=1;
  }
}catch(ex){}
hideEggBtn(document);


/* ---- 3. one listener for every "See their egg" button ---- */
var lastOpen=0;
function css(){
  if(document.getElementById('il200eggcss'))return;
  var s=document.createElement('style');
  s.id='il200eggcss';
  /* A browser with no <dialog>.showModal (Safari before 15.4) got the card appended at the very bottom of the page, out of
     view, so the tap looked dead. It is now a fixed, centred card over a dim wash that always sits in the window. */
  s.textContent='dialog.egg199-card.fx200{position:fixed;left:50%;top:50%;right:auto;bottom:auto;transform:translate(-50%,-50%);margin:0;'+
    'display:block;z-index:2147483000;width:min(28rem,calc(100vw - 24px));max-height:92vh;overflow:auto;'+
    'box-shadow:0 0 0 100vmax rgba(18,14,24,.67)}';
  (document.head||document.documentElement).appendChild(s);
}
function hasModal(){
  try{return typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function'}catch(ex){return false}
}
function openCard(btn){
  var now=Date.now();
  if(now-lastOpen<500)return;
  if(document.querySelector('dialog.egg199-card[open]'))return;
  lastOpen=now;
  try{
    G.openCard(btn.getAttribute('data-egg-card'),btn.getAttribute('data-egg-pid'));
    if(!hasModal()){
      css();
      var d=document.querySelector('dialog.egg199-card');
      if(d){d.classList.add('fx200');d.setAttribute('open','')}
    }
  }
  catch(ex){lastOpen=0}
}
function onTap(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('[data-egg-card]'):null;
  if(!b)return;
  ev.preventDefault();
  ev.stopPropagation();
  openCard(b);
}
document.addEventListener('click',onTap,true);

/* Part 4. v199 repaints the Kids picker only after two animation frames. When frames are held back (a window behind
   another one, a throttled page) a tap on a friend changed the saved friend but the tiles and the See their egg button
   stayed on the old friend for seconds, so the tap looked dead. After a pick, repaint the picker at once if it is stale. */
(function(){
  if(typeof friendPick101!=='function'||friendPick101._v200)return;
  var prev=friendPick101;
  friendPick101=function(id,pid){
    var r=prev.apply(this,arguments);
    try{
      var on=document.querySelector('.friendPick101 button.on,[data-friends101] button.on');
      var who=pid||(document.getElementById('pform')&&document.getElementById('pform').dataset.pid73)||(typeof curPid==='function'?curPid():'');
      var act=typeof friendActive101==='function'?friendActive101(who):'';
      if(on&&act&&on.getAttribute('data-friend')!==act&&typeof friendPickerAttach101==='function')friendPickerAttach101();
    }catch(ex){}
    return r;
  };
  for(var k in prev)if(Object.prototype.hasOwnProperty.call(prev,k))friendPick101[k]=prev[k];
  friendPick101._v200=1;
})();

/* If anything still opens the egg card (the button is gone), a browser with no showModal must see it in the window. */
if(typeof G.openCard==='function'&&!G.openCard._ef200){
  var pOpen=G.openCard;
  G.openCard=function(){
    var r=pOpen.apply(this,arguments);
    try{
      if(!hasModal()){
        css();
        var d=document.querySelector('dialog.egg199-card');
        if(d){d.classList.add('fx200');d.setAttribute('open','')}
      }
    }catch(ex){}
    return r;
  };
  G.openCard._ef200=1;
  try{if(typeof root.openEggCard199==='function')root.openEggCard199=G.openCard}catch(ex){}
}

root.IL200EGGFIX={version:200,clean:clean};
})(typeof window!=='undefined'?window:this);
