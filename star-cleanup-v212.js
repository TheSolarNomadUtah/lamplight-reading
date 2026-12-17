/* star-cleanup-v212.js (star cleanup, test copy, NOT for ship until QA passes and Ignacio says so).
   Ignacio, Dec 16 2026: remove the HYG credit block from every star friend page (it moves once to the Grown-ups Seed card),
   remove star friends with 2 or fewer stars (Canis Minor, Canes Venatici, Vulpecula), and fix the pale Tonight's animals chips.
   - Credit: the two .lu83-credit lines (HYG credit + "Fact source") are removed from every star friend page after render.
     The same facts are added once to the Grown-ups Seed card [data-seed145], under "Where the art comes from".
   - Removed friends: filtered out of the night-sky Look Up, the Star friends tiles (Look Up list and the list under the
     "Sea turtles find their way" story), Tonight's animals and the Sky Tonight drawing (SKY112.figs), and luStarOpen111 refuses them.
     Saved friend progress (lamp_friends101) is never read or written here.
   - Tonight's animals chips: cream pill gets dark ink; dark look gets a dark pill with cream ink.
   Wrap marks: _lpStarCleanup212 on luRender83, _lpStarCleanup212Open on luStarOpen111, _lpStarCleanup212Adults on renderAdults.
   ES5. No fetch added, no storage, no voices. Spanish frozen: Spanish credits text is drafted in es-drafts-v212.json only. */
(function(root){
'use strict';
var REMOVED={'cmi':1,'cvn':1,'vul':1,'noc':1};
var CREDIT_EN='Star places and brightness come from a small copy of the HYG Star Database (v4.4, Astronomy Nexus), used under CC BY-SA 4.0.';
var CREDIT_URL='https://creativecommons.org/licenses/by-sa/4.0/';
var CREDIT_EN2='Positions are for the year 2000. The stick-figure lines follow the Stellarium modern star pictures. Fact sources include Professor Pi\u2019s Sky Tonight table. The app does not go online to fetch stars.';

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
 var prev=obj&&obj[name];
 if(typeof prev!=='function')return false;
 if(hasMark(prev,mark))return true;
 var next=make(prev);
 try{var ks=Object.keys(prev);for(var i=0;i<ks.length;i++){try{next[ks[i]]=prev[ks[i]]}catch(e){}}}catch(e){}
 next[mark]=1;next._lpPrev=prev;obj[name]=next;
 return true;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function isRemoved(id){return !!REMOVED[String(id||'').toLowerCase()]}

function css(){
 if(document.getElementById('starCleanup212css'))return;
 var s=document.createElement('style');s.id='starCleanup212css';
 s.textContent=[
  '#lookup .skyAnimals112 button{background:#f7f1e2;color:#2a241c;border-color:#72583f}',
  '#lookup .skyAnimals112 button[aria-pressed="true"]{background:#e6b454;color:#2a241c}',
  'html[data-look-theme="dark"] #lookup .skyAnimals112 button{background:#241c16;color:#f6efe0;border-color:#e6b454}',
  'html[data-look-theme="dark"] #lookup .skyAnimals112 button[aria-pressed="true"]{background:#e6b454;color:#2a241c}',
  '[data-starcredits212]{margin-top:.6rem}',
  '[data-starcredits212] h4{margin:.2rem 0 .3rem;font-size:1rem}',
  '[data-starcredits212] a{color:inherit;font-weight:700;text-underline-offset:3px;display:inline-flex;align-items:center;min-height:44px}'
 ].join('\n');
 (document.head||document.documentElement).appendChild(s);
}

function pruneFigs(){
 try{
  var S=root.SkyTonightUI&&root.SkyTonightUI.SKY112;
  if(S&&S.figs&&S.figs.c&&!S.figs._lpStarCleanup212){
   var out=[],c=S.figs.c;
   for(var i=0;i<c.length;i++){var f=c[i];var id=(f&&f.i)?String(f.i).toLowerCase():(f&&!f.i?'noc':'');if(!isRemoved(id))out.push(f)}
   S.figs.c=out;S.figs._lpStarCleanup212=1;
  }
  if(S&&root.SkyTonightUI.UI112&&isRemoved(root.SkyTonightUI.UI112.pick))root.SkyTonightUI.UI112.pick=null;
 }catch(e){}
 try{
  var P=root.NightSky211&&root.NightSky211.pos;
  if(P&&P.length){for(var j=P.length-1;j>=0;j--){if(isRemoved(P[j][0]))P.splice(j,1)}}
 }catch(e){}
}

function cleanLookup(){
 var lu=document.getElementById('lookup');if(!lu)return;
 pruneFigs();
 /* credit block on star friend pages */
 var page=lu.querySelector('[data-starpage], .luStar111');
 if(page){
  var ps=page.querySelectorAll('p.lu83-credit');
  for(var i=0;i<ps.length;i++){
   var t=ps[i].textContent||'';
   if(/HYG|Fact source|Fuente del hecho/i.test(t))ps[i].parentNode.removeChild(ps[i]);
  }
 }
 /* removed friends: night-sky buttons, tiles, Tonight's animals chips */
 var bs=lu.querySelectorAll('[data-ns211-star]');
 for(var k=0;k<bs.length;k++){if(isRemoved(bs[k].getAttribute('data-ns211-star')))bs[k].parentNode.removeChild(bs[k])}
 var tl=lu.querySelectorAll('.hubtile[onclick*="luStarOpen111"], [data-skyanimals112] button[onclick*="skyPick112"], [onclick*="luStarOpen111"], [onclick*="skyPick112"]');
 for(var m=0;m<tl.length;m++){
  var oc=tl[m].getAttribute('onclick')||'';
  var mm=/(?:luStarOpen111|skyPick112)\(\s*['"]([a-z]+)['"]/.exec(oc);
  if(mm&&isRemoved(mm[1])&&tl[m].parentNode)tl[m].parentNode.removeChild(tl[m]);
 }
 var fc=lu.querySelectorAll('[data-skyfact112]');
 for(var q=0;q<fc.length;q++){if(isRemoved(fc[q].getAttribute('data-skyfact112')))fc[q].parentNode.removeChild(fc[q])}
}

function creditsHTML(){
 return '<div data-starcredits212="1"><h4 class="kline">Star friends and Sky Tonight</h4>'+
  '<p class="soft">'+esc(CREDIT_EN)+' <a href="'+CREDIT_URL+'" rel="noopener">'+esc(CREDIT_URL)+'</a> '+esc(CREDIT_EN2)+'</p></div>';
}
function addCredits(){
 var a=document.getElementById('adults');if(!a)return;
 if(a.querySelector('[data-starcredits212]'))return;
 var card=a.querySelector('[data-seed145]');if(!card)return;
 var link=card.querySelector('a[href*="LICENSE"]');
 var host=link?(link.parentNode||card):card;
 if(link&&host!==card)host.insertAdjacentHTML('beforebegin',creditsHTML());
 else card.insertAdjacentHTML('beforeend',creditsHTML());
}

css();
pruneFigs();

wrapFn(root,'luStarOpen111','_lpStarCleanup212Open',function(prev){
 return function(id){
  var a=Array.prototype.slice.call(arguments);
  if(isRemoved(id))a[0]='list';
  return prev.apply(this,a);
 };
});
wrapFn(root,'luRender83','_lpStarCleanup212',function(prev){
 return function(){
  pruneFigs();
  var r=prev.apply(this,arguments);
  try{cleanLookup()}catch(e){}
  return r;
 };
});
if(typeof root.skyPick112==='function'){
 wrapFn(root,'skyPick112','_lpStarCleanup212Pick',function(prev){
  return function(id){if(isRemoved(id))return;return prev.apply(this,arguments)};
 });
}
if(typeof root.renderAdults==='function'){
 wrapFn(root,'renderAdults','_lpStarCleanup212Adults',function(prev){
  return function(){var r=prev.apply(this,arguments);try{addCredits()}catch(e){}return r};
 });
 if(typeof root.RENDER==='object'&&root.RENDER)root.RENDER.adults=root.renderAdults;
}
/* renderAdults gets wrapped again by later files that call a saved copy, so watch #adults and #lookup for changes too. */
if(typeof MutationObserver==='function'){
 var pend=0;
 var mo=new MutationObserver(function(){if(pend)return;pend=1;setTimeout(function(){pend=0;try{cleanLookup();addCredits()}catch(e){}},30)});
 var st=function(){var a=document.getElementById('adults'),l=document.getElementById('lookup');if(a)mo.observe(a,{childList:true,subtree:true});if(l)mo.observe(l,{childList:true,subtree:true});if(!a||!l)setTimeout(st,300)};
 st();
}
/* data may load later: prune again shortly after start and on lookup renders (above) */
setTimeout(function(){try{pruneFigs();cleanLookup();addCredits()}catch(e){}},0);
root.StarCleanup212={removed:REMOVED,clean:cleanLookup,credits:addCredits};
})(window);
