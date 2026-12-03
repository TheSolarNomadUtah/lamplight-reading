/* Lamplight eggs fix (for v200). Wrap only: v199.js, eggs-v199.js and every older file stay as they are.
   No clip, voice, art or Spanish string is changed. Loads after v199.js.

   1. The friend picker drew EVERY tile as an egg whenever the friend who is with the kid was an egg.
      Cause: the picker asks lampViewStage74() for each tile's stage before it tells the art which friend the tile is
      for, so v199 looked at the active friend's egg flag instead of the tile's own. A tile now uses its own friend.
   2. "See their egg" showed on a friend who is still an egg. Cause: an older save (v165 friendsPut101) drops the
      egg199mig mark, so v199 re-ran its upgrade check, saw the Lamp's older store had been touched, and marked the
      friend legacy199 while inEgg was still set. An egg is never legacy. The flag is cleared on load and save, and the
      button is not drawn for a friend who is an egg (the tile already is the egg).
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

/* ---- 2. an egg is never legacy, and an egg gets no "See their egg" button ---- */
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
      if(html&&html.indexOf('data-egg-card="')>=0){
        var who=id||pid(),f=typeof friendsLoad101==='function'?friendsLoad101(who):null;
        var cur=f&&canon(f.active);
        if(cur&&G.inEgg(cur,who))html=html.replace(/<p class="egg199-card-wrap">[\s\S]*?<\/p>/,'');
      }
    }catch(ex){}
    return html;
  };
  friendPickerHTML101._ef200=1;
  friendPickerHTML101._v199=friendPickerHTML101._v199||1;
  friendPickerHTML101._base=pH._base||pH;
}

/* ---- 3. one listener for every "See their egg" button ---- */
var lastOpen=0;
function openCard(btn){
  var now=Date.now();
  if(now-lastOpen<500)return;
  if(document.querySelector('dialog.egg199-card[open]'))return;
  lastOpen=now;
  try{G.openCard(btn.getAttribute('data-egg-card'),btn.getAttribute('data-egg-pid'))}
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

root.IL200EGGFIX={version:200,clean:clean};
})(typeof window!=='undefined'?window:this);
