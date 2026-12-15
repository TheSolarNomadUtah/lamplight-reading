/* Lamplight yw-sticky-v209 (mark _lpYwSticky209). Test copy, NOT for ship.
   QA failed b566093 on spec (b): on phones (<=640px) the floating Home copy (#ywfh207, yw-pill-v207.js) sat bottom-left and, while the page
   scrolled, covered the day slider, the month/day selects, the name field, "Add our own", the "Tell me more" and "United States days"
   summaries and text; taps on the covered part went Home.
   Fix on phones: the top row with the "Patterns Everywhere" pill and the Home button becomes a fixed bar at the top of the screen, OUTSIDE the
   scrolling area. The page content scrolls in <main> below that bar, so no content can ever slide under the bar or under Home, and Home stays
   reachable at every scroll position. The phone bottom-left floater is not created any more (hidden if present). No side gutter is used.
   The title moves out of the top row into the scrolling content, so the bar stays one slim row (on phones the title used to wrap the row to
   120px). The bar uses the look's --bg with a 1px --line bottom border. Wider screens keep the yw-pill-v207 top-left floating Home unchanged.
   ES5 only. Loads after yw-pill-v207.js in the Year Wheel <head>. */
(function(){
'use strict';
var MARK='_lpYwSticky209';
if(window[MARK])return;
window[MARK]=1;
var MQ='(max-width:640px)';
var CSS=
 '@media (max-width:640px){'+
 'html.ywstick209,html.ywstick209 body{height:100%;overflow:hidden}'+
 'html.ywstick209 body{display:flex;flex-direction:column;height:100vh;height:100dvh}'+
 'html.ywstick209 .top{flex:0 0 auto;flex-wrap:nowrap;align-items:center;background:var(--bg);padding:8px 16px;border-bottom:1px solid var(--line);position:relative;z-index:5}'+
 'html.ywstick209 main{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;width:100%;padding-top:12px;padding-bottom:24px}'+
 'html.ywstick209 main>h1.ywstick209-title{margin:.1em 0 .3em}'+
 'html.ywstick209 #ywfh207{display:none!important}'+
 '}';
function phone(){return !!(window.matchMedia&&window.matchMedia(MQ).matches)}
function addCSS(){if(document.getElementById('ywStick209css'))return;var s=document.createElement('style');s.id='ywStick209css';s.setAttribute('data-mark',MARK);s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
var moved=false,titleHome=null;
function apply(){
 var h=document.documentElement,top=document.querySelector('.top'),main=document.querySelector('main'),h1=document.getElementById('t_title');
 if(!top||!main)return;
 if(phone()){
  if(!moved){
   document.body.insertBefore(top,main);
   if(h1){titleHome=top;h1.className+=(h1.className?' ':'')+'ywstick209-title';main.insertBefore(h1,main.firstChild)}
   moved=true;
  }
  h.className+=((' '+h.className+' ').indexOf(' ywstick209 ')<0?' ywstick209':'');
  /* the old floater, if yw-pill-v207 made one before this ran, stays hidden and out of the tab order */
  var f=document.getElementById('ywfh207');if(f){f.setAttribute('aria-hidden','true');f.setAttribute('tabindex','-1')}
 }else{
  if(moved){
   if(h1&&titleHome)titleHome.insertBefore(h1,titleHome.children[1]||null);
   main.insertBefore(top,main.firstChild);
   moved=false;
  }
  h.className=(' '+h.className+' ').replace(' ywstick209 ',' ').replace(/^\s+|\s+$/g,'');
 }
}
function start(){addCSS();apply();
 if(window.matchMedia){var m=window.matchMedia(MQ);if(m.addEventListener)m.addEventListener('change',apply);else if(m.addListener)m.addListener(apply)}
 addEventListener('resize',apply);
 addEventListener('pageshow',apply);
}
addCSS();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
