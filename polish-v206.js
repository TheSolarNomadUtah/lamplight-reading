/* polish-v206.js (test copy, NOT for ship; mark _lp206polish). Ignacio, 12 Dec 2026 9:46 and 9:49 PM America/Denver.
   Grow a Fractal: (1) a slightly bigger Grow button, (2) Bendier and Straighter show only on fractals where the twist really changes
   the drawing (decided by rendering every fractal with the twist off and on and pixel-diffing; list below).
   Removed in the old files (small, marked "polish-v206" there): the Keep button (patGrowKeep106), Float to the Sky, Endless Honeycomb.
   No storage, no network, no new words, no audio. Wrap-only on patGrowDraw106, with its own mark. */
(function(root){
'use strict';
var MARK='_lp206polish';
/* Fractals where Bendier / Straighter change the picture (pixel-diffed at depth 2, 4 and 6 on 0a60907):
   tree, sunflower (turn angle), pythagoras (lean), chaos (jump), pascal (mod 2/3/5), ripples (Turtle rings), antler (Antlers).
   No change at all: triangle, dragon, hilbert, spirals, fern, koch, htree, levy, apollonian, hexrings (Bee rings). */
var TWIST={tree:1,sunflower:1,pythagoras:1,chaos:1,pascal:1,ripples:1,antler:1};
function $(id){return document.getElementById(id)}
function css(){
  if($('lp206polishcss'))return;
  var s=document.createElement('style');s.id='lp206polishcss';
  s.textContent=
    /* bigger Grow button: it is the main action. min 64 tall, 112 wide, larger label; the row still wraps at 320 */
    '#patterns button[onclick*="patGrowStep106"]{min-height:64px!important;min-width:112px!important;padding:10px 26px!important;font-size:1.25rem!important}'+
    /* twist buttons only where the twist changes the drawing */
    '#patterns[data-lp206-notwist] button[onclick*="patGrowTwist106"]{display:none!important}'+
    /* every Grow target at least 48 px: the Patterns Everywhere back button and the How many? level rows were 44 */
    '#patterns[data-lp206-grow] button[onclick*="patOpen106(null)"],#patterns[data-lp206-grow] button[data-v198lv]{min-height:48px!important}';
  document.head.appendChild(s);
}
function sync(){
  var el=$('patterns');if(!el)return;
  var on=false;
  try{on=typeof PAT106==='object'&&PAT106.unit==='grow'&&PAT106.grow&&!TWIST[PAT106.grow.shape]}catch(e){}
  var gr=false;try{gr=typeof PAT106==='object'&&PAT106.unit==='grow'}catch(e){}
  if(gr){if(!el.hasAttribute('data-lp206-grow'))el.setAttribute('data-lp206-grow','1')}else if(el.hasAttribute('data-lp206-grow'))el.removeAttribute('data-lp206-grow');
  if(on){if(!el.hasAttribute('data-lp206-notwist'))el.setAttribute('data-lp206-notwist','1')}
  else if(el.hasAttribute('data-lp206-notwist'))el.removeAttribute('data-lp206-notwist');
}
function wrap(name){
  var prev=root[name];
  if(typeof prev!=='function'||prev[MARK])return;
  var next=function(){var r=prev.apply(this,arguments);try{sync()}catch(e){}return r};
  next[MARK]=1;next._lpPrev=prev;
  root[name]=next;
}
function install(){
  css();
  wrap('patGrowDraw106');wrap('patGrowSet106');wrap('patOpen106');
  var el=$('patterns');
  if(el&&!el._lp206obs&&typeof MutationObserver==='function'){
    el._lp206obs=new MutationObserver(function(){try{sync()}catch(e){}});
    el._lp206obs.observe(el,{childList:true});
  }
  sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
root.LP206POLISH={mark:MARK,twist:TWIST,sync:sync};
})(typeof window!=='undefined'?window:this);
