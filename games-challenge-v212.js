// games-challenge v212 (TEST COPY, NOT FOR SHIP): Ignacio 2026-12-16 6:35 PM MT (t723u): "Lets remove the challenge button from the Games."
// The Challenge switch is v71's [data-mode71] box (a Practice/Challenge toggle drawn under the game title on every scored game
// screen, EN/ES only; Measure draws its own copy in measure.js modeSwitch). Challenge mode is session-only (v71 never saves it),
// so every game already starts in Practice; this file keeps it that way:
//  1) pChallenge71 can no longer turn Challenge on: any call goes back to Practice.
//  2) every [data-mode71] box is removed after v71's decorate step and after each games/arcade render (covers Measure's copy).
//  3) the Games list line "Choose a game for practice. Challenge is optional. ..." becomes the older, already translated
//     "Music and word games for kids and grown-ups. Stars stay on this device."
//  4) the Grown-ups Help line that explains Challenge is shortened to its first sentence.
//  5) Ignacio 2026-12-16 (added scope): the two-people "family" badge on the harder grown-up levels (Rhythm Echo L17-27,
//     Melody Echo grown-up levels, Word Ladder grown-up tier) looks like the Kids button on Home. On those level buttons only
//     (.glv), it is swapped for a new original mountain-with-flag badge, same art63 plate (cream disc, brown outline),
//     aria-label "Harder level". The clock badge on Word Ladder grown-up ladders stays as it is. Every other use of the
//     family or person art (Kids button, Grown-ups, Duet title) is untouched.
// Wrap marks (one each): _lpGC212Challenge, _lpGC212Decorate, _lpGC212RenderG, _lpGC212RenderA, _lpGC212Help.
// No voices, sounds or lang/*.json changed. Spanish for the Help line is drafted in es-drafts-v212.json (Spanish is frozen).
(function(root){
'use strict';
if(root._lpGamesChallenge212)return;root._lpGamesChallenge212=1;
var HELP_OLD='Explore on Home holds more to enjoy, including games. Practice lets you take your time; Challenge keeps the original timing and scores, if you want them.';
var HELP_NEW='Explore on Home holds more to enjoy, including games.';
var INTRO_OLD='Choose a game for practice. Challenge is optional. Your earlier records stay saved.';
var INTRO_NEW='Music and word games for kids and grown-ups. Stars stay on this device.';
function T(s){try{return typeof gT==='function'?gT(s):s}catch(e){return s}}
function toPractice(){
 try{if(typeof P71==='object'&&P71&&P71.challenge){P71.challenge=false;if(document.body)document.body.classList.add('practice71')}}catch(e){}
}
var HARDER='<svg class="lamp-art63" data-original-art="harder212" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false"><circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/><g class="art-ink63" stroke="#5e4938" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M14 74L36 40L50 60L60 48L86 74Z" fill="#b9c6cf"/><path d="M30 74L52 36L76 74Z" fill="#8fa3b5"/><path d="M45 48L52 36L60 49L55 46L52 50L49 46Z" fill="#fffaf0" stroke-width="2.5"/><path d="M52 36V15" fill="none"/><path d="M52 16L72 21L52 28Z" fill="#d9826b" stroke-width="3"/></g></svg>';
function harder(el){
 try{
  if(el.getAttribute('data-gc212')==='harder')return;
  el.innerHTML=HARDER;el.setAttribute('data-lamp-art','harder212');el.setAttribute('data-gc212','harder');
  el.setAttribute('role','img');el.setAttribute('aria-label',T('Harder level'));el.removeAttribute('title');
 }catch(e){}
}
function sweep(r){
 toPractice();
 try{
  var list=document.querySelectorAll('[data-mode71]'),i;
  for(i=0;i<list.length;i++)if(list[i].parentNode)list[i].parentNode.removeChild(list[i]);
  var g=document.getElementById('games');
  if(g){
   var ps=g.querySelectorAll('.gcard>p');
   for(i=0;i<ps.length;i++){var t=(ps[i].textContent||'').trim();if(t===INTRO_OLD||t===T(INTRO_OLD))ps[i].textContent=T(INTRO_NEW)}
   var fam=g.querySelectorAll('.glv [data-lamp-art="family"]');
   for(i=0;i<fam.length;i++)harder(fam[i]);
  }
 }catch(e){}
 return r;
}
function install(){
 try{
  if(typeof pChallenge71==='function'&&!pChallenge71._lpGC212Challenge){
   var pc=function(){var r=pc._prev.call(this,false);toPractice();sweep();return r};
   pc._lpGC212Challenge=1;pc._prev=pChallenge71;pChallenge71=pc;
  }
 }catch(e){}
 try{
  if(typeof pDecorate71==='function'&&!pDecorate71._lpGC212Decorate){
   var pd=function(){toPractice();var r=pd._prev.apply(this,arguments);sweep();return r};
   pd._lpGC212Decorate=1;pd._prev=pDecorate71;pDecorate71=pd;
  }
 }catch(e){}
 try{
  if(typeof RENDER==='object'&&RENDER){
   if(typeof RENDER.games==='function'&&!RENDER.games._lpGC212RenderG){
    var rg=function(){var r=rg._prev.apply(this,arguments);if(r&&typeof r.then==='function')return r.then(function(x){sweep();return x});sweep();return r};
    rg._lpGC212RenderG=1;rg._prev=RENDER.games;RENDER.games=rg;
   }
   if(typeof RENDER.arcade==='function'&&!RENDER.arcade._lpGC212RenderA){
    var ra=function(){var r=ra._prev.apply(this,arguments);if(r&&typeof r.then==='function')return r.then(function(x){sweep();return x});sweep();return r};
    ra._lpGC212RenderA=1;ra._prev=RENDER.arcade;RENDER.arcade=ra;
   }
  }
 }catch(e){}
 try{
  if(typeof helpGuideHTML95==='function'&&!helpGuideHTML95._lpGC212Help){
   var hh=function(){var h=hh._prev.apply(this,arguments);try{var o=T(HELP_OLD);if(typeof h==='string'&&h.indexOf(o)>=0)h=h.split(o).join(T(HELP_NEW))}catch(e){}return h};
   hh._lpGC212Help=1;hh._prev=helpGuideHTML95;helpGuideHTML95=hh;
  }
 }catch(e){}
 sweep();
 /* Measure redraws itself (render(), not RENDER.games) when its Watch demo ends or a level changes, and its modeSwitch()
    puts the Challenge box back. Only while Measure is open, watch the Measure screen root (#games, which holds only the Measure card then) and sweep again
    whenever that box appears. The observer is disconnected as soon as Measure is left. */
 try{
  if(typeof MutationObserver==='function'&&!root._lpGC212Observer){
   var busy=false,target=null;
   var mo=new MutationObserver(function(){if(busy)return;busy=true;
    try{if(document.querySelector('#games [data-mode71]'))sweep()}catch(e){}
    busy=false});
   var sync=function(){
    try{
     var g=document.getElementById('games');
     var on=!!(g&&!g.classList.contains('hidden')&&typeof GM==='object'&&GM&&GM.v==='ms');
     var card=on&&g.querySelector('.ms-card')?g:null; // #games is replaced wholesale by Measure redraws, so watch #games itself
     if(card!==target){mo.disconnect();target=card;if(card)mo.observe(card,{childList:true,subtree:true})}
     if(!on&&target){mo.disconnect();target=null}
    }catch(e){}
   };
   root._lpGC212Observer=mo;root._lpGC212Sync=sync;
   root._lpGC212ObserverState=function(){return {observing:!!target,target:target?(target.id||target.nodeName):null}};
   if(typeof RENDER==='object'&&RENDER&&typeof RENDER.games==='function'&&!RENDER.games._lpGC212ObsG){
    var og=function(){var r=og._prev.apply(this,arguments);if(r&&typeof r.then==='function')return r.then(function(x){sync();return x});sync();return r};
    og._lpGC212ObsG=1;og._prev=RENDER.games;RENDER.games=og;
   }
   reshow();sync();
  }
 }catch(e){}
}
function reshow(){
 /* v203.js wraps show again on window load and after 1.5 s, which buries an earlier wrapper. Put ours back on top
    whenever it is no longer the outermost show. Mark: _lpGC212ObsShow. */
 try{
  if(typeof show==='function'&&!show._lpGC212ObsShow&&typeof root._lpGC212Sync==='function'){
   var prevS=show;
   var os=function(){var r=prevS.apply(this,arguments);try{root._lpGC212Sync()}catch(e){}return r};
   os._lpGC212ObsShow=1;os._prev=prevS;show=os;
  }
 }catch(e){}
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',function(){install();reshow();setTimeout(function(){install();reshow()},700);setTimeout(function(){install();reshow()},2200);setTimeout(reshow,3500)});
root.GamesChallenge212={reshow:reshow,sweep:sweep,HELP_NEW:HELP_NEW,INTRO_NEW:INTRO_NEW};
})(typeof window!=='undefined'?window:this);
