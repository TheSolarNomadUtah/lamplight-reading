/* Lamplight v205a: real recordings for the Cat, Dog, Cow and Duck Sound Cards (test copy, 2026-12-10).
   Ignacio approved exactly these four (6 Dec 2026, 5:50 PM). The clips are audio/sc13/{cat,dog,cow,duck}.{opus,mp3}:
   CC0 Freesound recordings, used exactly as prepared by Lamplight QA (no re-encode, no voice or sound change here).
   The four cards already exist (v101, synthesized). This file points them at the existing sc13 recording path
   (play:'rec13:<id>', rec:1), adds the four ids and their credit lines to IL_SC13 (so the credits list shows them),
   and falls back to the old synthesized sound if a clip file is missing, so a card is never mute.
   Nothing else changes: the other 15 Sound Card sounds stay synthesized. No new fetch beyond the app's own files.
   Unique wrap mark _lp205sc on scPlay101. */
(function(root){
'use strict';
var MARK='_lp205sc';
var DIR='audio/sc13/';
var IDS=['cat','dog','cow','duck'];
var CARDS=[
 {id:'cat', cat:'animals',en:'Cat', es:'Gato'},
 {id:'dog', cat:'animals',en:'Dog', es:'Perro'},
 {id:'cow', cat:'animals',en:'Cow', es:'Vaca'},
 {id:'duck',cat:'animals',en:'Duck',es:'Pato'}
];
var CREDITS={
 cat:'Cat meowing. Therealnoshoes, Freesound (CC0).',
 dog:'Dog barking. haulaway, Freesound (CC0).',
 cow:'Cow mooing. manofham, Freesound (CC0).',
 duck:'Duck quacking. gibarroule, Freesound (CC0).'
};
var NOTE='The cat, dog, cow and duck recordings are CC0 public-domain recordings from Freesound contributors.';
var ok={};   /* id -> true/false once the clip file was probed */

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function isIn(id){return IDS.indexOf(id)>=0}

/* 1. IL_SC13: add the four ids + credit lines (has(id) and the credits list read these shared objects). */
var S=root.IL_SC13;
if(S&&S.CARDS&&S.CREDITS){
  CARDS.forEach(function(k){
    if(!S.CARDS.some(function(c){return c.id===k.id}))S.CARDS.push(k);
    S.CREDITS[k.id]=CREDITS[k.id];
  });
  if(!S.creditsHtml._lp205scCr){
    var ch=S.creditsHtml;
    var wrapped=function(esc){
      esc=esc||function(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
      return ch.apply(this,arguments)+'<p class="soft sc205-note">'+esc(NOTE)+'</p>';
    };
    wrapped._lp205scCr=1;wrapped._lpPrev=ch;S.creditsHtml=wrapped;
  }
}

/* 2. The four existing cards play the recording path. */
function point(){
  if(typeof SCARDS101==='undefined')return;
  SCARDS101.forEach(function(c){if(isIn(c.id)){c.play='rec13:'+c.id;c.rec=1}});
}
point();

/* 3. Fallback: if neither clip file can be fetched, play the old synthesized sound (never a mute card). */
function probe(id){
  if(ok[id]===true||ok[id]===false)return Promise.resolve(ok[id]);
  function get(ext){return fetch(DIR+id+'.'+ext).then(function(r){if(!r.ok)throw 0;return true})}
  return get('opus').catch(function(){return get('mp3')}).then(function(){ok[id]=true;return true},function(){ok[id]=false;return false});
}
if(typeof root.scPlay101==='function'&&!hasMark(root.scPlay101,MARK)){
  var prev=root.scPlay101;
  var next=function(kind){
    var self=this,args=arguments;
    var r=prev.apply(self,args);
    var id=typeof kind==='string'&&kind.indexOf('rec13:')===0?kind.slice(6):'';
    if(!isIn(id))return r;
    probe(id).then(function(good){
      if(good)return;
      /* clip missing: stop the silent card and play the old synthesized sound instead */
      try{
        if(typeof SC101==='object'&&SC101.playing===kind){
          scStop101();prev.call(self,id);
          if(SC101.playing===id){
            SC101.playing=kind;
            /* scStop101 clears the card highlight; light the card again while the synth plays */
            document.querySelectorAll('.sc101-card').forEach(function(el){el.classList.toggle('on',el.dataset.sc===id)});
            /* the synth's own 5.6 s stop checks SC101.playing===id, which no longer matches, so stop it here */
            clearTimeout(SC101.t);
            SC101.t=setTimeout(function(){if(SC101.playing===kind)scStop101()},5600);
          }
        }
      }catch(e){}
    });
    return r;
  };
  try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
  next[MARK]=1;next._lpPrev=prev;
  root.scPlay101=next;
}
root.IL_SC205={ids:IDS.slice(),credits:CREDITS,version:'v205a-1210'};
})(window);
