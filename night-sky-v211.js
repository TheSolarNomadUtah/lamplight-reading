/* night-sky-v211.js (LB-61, test copy, NOT for ship until QA passes and Ignacio says so).
   Ignacio, Dec 13 2026 3:34 PM MT: "Look Up can be turned into a sky night page." Dec 12: keep Star Friends and Planet Order.
   Look Up opens on a dark night sky. The 44 Star Friends are drawn on it with their own real star figures (existing art,
   HYG v4.4 star places), placed by their real positions from sky/constellations.min.json: right ascension runs across
   (east on the left, as when looking up), declination runs from north at the top to south at the bottom. They are spread
   apart only as far as needed so each is easy to tap. Tapping one opens its existing Star Friend page; Back returns to the sky.
   Under the sky: "Planet order" opens the existing Planet Order play directly, and the existing Sky Tonight card stays.
   Planet stories and the sea-turtle fact stay, folded inside one closed "More to read" section (nothing is removed).
   Dropped from view: the 5-step lesson wrapper, the 44-row list, the visible "Planets in this sky" list.
   Wrap marks: _lpNightSky211 on luRender83, _lpNightSky211Close on luStarClose111. No fetch, no storage, no voices.
   Spanish is frozen: new Spanish is drafted in es-drafts-v211.json only; new strings show English on the Spanish page. */
(function(root){
'use strict';
var MARK='_lpNightSky211', MARK_CLOSE='_lpNightSky211Close';
/* [id, x 0..100 across, y 0..150 down] relaxed from the real mean RA/Dec of each figure */
var POS=[["dra",28.5,21.9],["phe",92.1,112.9],["lyr",27.4,37.5],["noc",34.0,94.8],["mus",45.5,129.9],["cyg",11.8,37.2],["del",16.4,65.4],["lep",79.9,93.6],["umi",35.7,8.1],["uma",56.3,25.4],["leo",50.1,58.2],["lmi",55.6,41.0],["lyn",69.7,34.0],["lup",37.8,112.2],["cma",64.9,98.1],["cmi",62.3,67.9],["cvn",42.3,32.8],["aql",26.6,77.2],["crv",49.6,95.0],["col",76.3,108.8],["vul",25.8,53.0],["lac",7.9,22.1],["cam",82.7,18.1],["mon",74.9,78.8],["peg",7.9,52.3],["equ",7.9,78.5],["tau",77.3,63.4],["ari",92.1,51.8],["cap",18.2,90.3],["cnc",66.6,52.0],["sco",23.0,105.9],["psc",92.1,68.3],["psa",7.9,102.0],["cet",92.1,83.9],["hya",59.9,83.3],["hyi",91.6,134.9],["ser",42.2,75.8],["cha",55.7,141.8],["aps",33.9,141.3],["pav",23.2,130.0],["tuc",7.9,133.2],["gru",8.0,117.6],["vol",66.8,130.8],["dor",80.7,123.7]];
var SIZE=15.0; /* figure diameter in the same units */

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
 var prev=obj&&obj[name];
 if(typeof prev!=='function')return false;
 if(hasMark(prev,mark))return true;
 var next=make(prev);
 try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
 next[mark]=1;next._lpPrev=prev;obj[name]=next;
 return true;
}
function t(s,v){var r=s;try{if(typeof root.gT==='function')r=root.gT(s,v)}catch(e){r=s}if(v&&r===s){for(var k in v)r=r.split('{'+k+'}').join(v[k])}return r}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lu(){try{return typeof LU83==='object'?LU83:null}catch(e){return null}}
function host(){return document.getElementById('lookup')}
function title(id){try{if(typeof root.skyTitle112==='function')return root.skyTitle112(id)}catch(e){}return id}
function shortName(id){try{if(typeof root.skyTitle112==='function')return root.skyTitle112(id,true)}catch(e){}return id}
function figArt(id){try{if(typeof root.luStarTileArt111==='function')return root.luStarTileArt111(id)}catch(e){}return ''}

function dust(){
 var s='',i,h;
 for(i=0;i<90;i++){h=(i*2654435761)>>>0;var x=((h>>>8)%1000)/10,y=((h>>>16)%1500)/10,r=0.18+((h>>>4)%10)/40,o=0.25+((h>>>20)%7)/10;
  s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(2)+'" fill="#f6efe0" opacity="'+o.toFixed(2)+'"/>'}
 return s;
}
function moon(){ /* a small crescent moon, original art */
 return '<g transform="translate(88 6)"><circle cx="0" cy="0" r="3.4" fill="#f6e7b8"/><circle cx="1.5" cy="-1" r="3" fill="#0d1226"/></g>';
}

function css(){
 if(document.getElementById('ns211css'))return;
 var s=document.createElement('style');s.id='ns211css';
 s.textContent=[
 '#lookup .ns211{background:#0d1226;color:#f6efe0;border-radius:18px;padding:12px 8px 16px;text-align:center}',
 '#lookup .ns211 h2{color:#f6efe0;margin:4px 0 2px}',
 '#lookup .ns211 .ns211-intro{color:#f6efe0!important;margin:2px 0 8px}',
 '#lookup .ns211-sky{position:relative;width:100%;max-width:720px;margin:0 auto;aspect-ratio:2/3;border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 50% 10%,#1b2447 0%,#0d1226 60%,#080b18 100%);border:2px solid #2c3458}',
 '#lookup .ns211-sky>svg.ns211-bg{position:absolute;inset:0;width:100%;height:100%}',
 '#lookup .ns211-band{position:absolute;left:6px;font-size:.72rem;color:#c9bfa6;opacity:.85;pointer-events:none;letter-spacing:.02em}',
 '#lookup .ns211-star{position:absolute;transform:translate(-50%,-50%);width:'+SIZE+'%;padding:0;margin:0;border:0;background:transparent;cursor:pointer;border-radius:50%;min-width:0;min-height:0;line-height:0}',
 '#lookup .ns211-star svg{width:100%;height:auto;display:block;border-radius:50%}',
 '#lookup .ns211-star:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}',
 '#lookup .ns211-star:active svg{filter:brightness(1.35)}',
 '#lookup .ns211-key{display:flex;gap:8px 14px;justify-content:center;flex-wrap:wrap;margin:8px 0 4px;font-size:.85rem;color:#e9dfc8}',
 '#lookup .ns211-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:12px 0 4px}',
 '#lookup .ns211-actions button{min-height:48px;padding:8px 18px;font-size:1.05rem;border-radius:999px}',
 '#lookup .ns211 .card{color:var(--ink)}',
 '#lookup .ns211 [data-skynav112]{text-align:center;margin-top:12px}',
 '@media (max-width:359px){#lookup .ns211{padding-left:0;padding-right:0;margin-left:-14px;margin-right:-14px}}', /* 320 px: wider sky so each star button is at least 44 px (was 40.8) */
 '#lookup .ns211-more{margin:14px auto 0;max-width:720px;text-align:center}',
 '#lookup .ns211-morebtn{min-height:48px;padding:10px 22px;font:inherit;font-size:1.02rem;border-radius:999px;border:2px solid #e6b454;background:#1b2447;color:#f6efe0;cursor:pointer;display:inline-flex;align-items:center;gap:10px}',
 '#lookup .ns211-morebtn:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}',
 '#lookup .ns211-morebtn .ns211-caret{display:inline-block;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #e6b454;transition:transform .2s}',
 '#lookup .ns211-morebtn[aria-expanded=\"true\"] .ns211-caret{transform:rotate(180deg)}',
 '#lookup .ns211-morepanel{margin-top:10px;text-align:center}',
 '#lookup .ns211-morepanel[hidden]{display:none}',
 '@media (max-width:359px){#lookup .ns211-morebtn{margin-left:28px}}', /* 320 px: the fold button (starts at 47 px) moves right of the floating Home (ends at 54 px) */
 '@media (max-width:699px){#lookup .ns211-morepanel{padding-left:56px}}', /* keep the open fold clear of the floating Home button (ends at 54 px): cards start at 62 px or more; buttons inside stay wide */
 '#lookup .ns211-more>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:center;font-weight:700;color:#f6efe0}',
 '#lookup .ns211-orderbar{display:flex;justify-content:flex-start;margin:0 0 8px}',
 '#lookup .ns211-orderbar button{min-height:44px}'
 ].join('\n');
 document.head.appendChild(s);
}

function skyHTML(){
 var stars=POS.map(function(p){
  return '<button type="button" class="ns211-star" data-ns211-star="'+p[0]+'" style="left:'+p[1]+'%;top:'+(p[2]/150*100).toFixed(2)+'%" aria-label="'+esc(title(p[0]))+'" onclick="luStarOpen111(\''+p[0]+'\')">'+figArt(p[0])+'</button>';
 }).join('');
 return '<div class="ns211-sky" data-ns211-sky="1" role="group" aria-label="'+esc(t('Star friends'))+'">'+
  '<svg class="ns211-bg" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+dust()+moon()+'</svg>'+stars+'</div>'+
  '<p class="ns211-key"><span>'+esc(t('Top: near the North Star'))+'</span><span>'+esc(t('Middle: across the sky'))+'</span><span>'+esc(t('Bottom: far south'))+'</span></p>';
}

/* Ignacio, Dec 15 6:02 PM: the planets must never load already in order. v92's luOrder92 sorts the tray on every render,
   so in Planet Order mode that sort is skipped and the tray keeps the shuffle made when Planet Order opens. */
function planetIds(){try{return LU_PLANETS83.map(function(p){return p.id})}catch(e){return []}}
function isSorted(a){var ids=planetIds();if(!ids.length||a.length!==ids.length)return false;for(var i=0;i<a.length;i++)if(a[i]!==ids[i])return false;return true}
function shuffleTray(){
 var L=lu();if(!L)return;var ids=planetIds();if(!ids.length)return;
 L.order=[];for(var k=0;k<ids.length;k++)L.order.push('');
 L.picked=null;L.misses=0;L.hint=0;L.toast='';
 var a,n=0,tmp;
 do{a=ids.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));tmp=a[i];a[i]=a[j];a[j]=tmp}n++}while(isSorted(a)&&n<50);
 if(isSorted(a)){tmp=a[0];a[0]=a[1];a[1]=tmp}
 L.tray=a;
}
var moreOpen=false; /* fold state; closed again when Look Up is left */
function renderSky(root0){
 css();
 var skyNav=root0.querySelector('[data-skynav112]');
 var stories=root0.querySelector('[data-lustories101]');
 var turtle=root0.querySelector('[data-luturtle105]');
 var wrap=document.createElement('div');
 wrap.className='ns211';wrap.setAttribute('data-ns211','sky');
 wrap.innerHTML='<h2>'+esc(t('Look Up'))+'</h2><p class="ns211-intro">'+esc(t('Tap a star friend in the night sky.'))+'</p>'+skyHTML()+
  '<div class="ns211-actions"><button type="button" class="p" data-ns211-order>'+esc(t('Planet order'))+'</button></div>';
 if(skyNav)wrap.appendChild(skyNav);
 if(stories||turtle){ /* Ignacio, Dec 15 6:02 PM: planet stories and the sea-turtle fact fold behind one button below Sky Tonight, closed by default */
  var more=document.createElement('div');more.className='ns211-more';more.setAttribute('data-ns211-more','1');
  var mb=document.createElement('button');mb.type='button';mb.className='ns211-morebtn';mb.setAttribute('data-ns211-morebtn','1');
  mb.setAttribute('aria-controls','ns211-morepanel');mb.setAttribute('aria-expanded',moreOpen?'true':'false');
  mb.innerHTML='<span class="ns211-caret" aria-hidden="true"></span><span>'+esc(t('Planet stories and a fact'))+'</span>';
  var panel=document.createElement('div');panel.className='ns211-morepanel';panel.id='ns211-morepanel';panel.setAttribute('data-ns211-morepanel','1');
  if(!moreOpen)panel.hidden=true;
  if(stories)panel.appendChild(stories);
  if(turtle)panel.appendChild(turtle);
  mb.onclick=function(){moreOpen=!moreOpen;panel.hidden=!moreOpen;mb.setAttribute('aria-expanded',moreOpen?'true':'false')};
  more.appendChild(mb);more.appendChild(panel);
  wrap.appendChild(more);
 }
 root0.innerHTML='';root0.appendChild(wrap);
 var ob=wrap.querySelector('[data-ns211-order]');
 if(ob)ob.onclick=function(){var L=lu();if(!L)return;L.ns211='order';L.screen=3;shuffleTray();try{root.luRender83()}catch(e){}try{root.scrollTo(0,0)}catch(e){}};
}

function renderOrder(root0){
 css();
 var L=lu();
 var card=root0.querySelector('.lu83-card')||root0;
 var extras=[];
 ['.lu83-dots','.lu83-nav','.lu83-sr','[data-skynav112]','[data-lustars111]','[data-lustories101]','[data-luturtle105]'].forEach(function(sel){
  var n=root0.querySelectorAll(sel);for(var i=0;i<n.length;i++)n[i].parentNode.removeChild(n[i]);
 });
 var old=root0.querySelectorAll('.ns211-orderbar');for(var k=0;k<old.length;k++)old[k].parentNode.removeChild(old[k]); /* v86 re-renders inside one call: keep one Back */
 var bar=document.createElement('p');bar.className='ns211-orderbar';
 bar.innerHTML='<button type="button" data-ns211-back>'+esc(t('Back'))+'</button>';
 var h=card.querySelector('h2');
 if(h&&h.parentNode)h.parentNode.insertBefore(bar,h.nextSibling);else card.insertBefore(bar,card.firstChild);
 bar.querySelector('button').onclick=function(){if(L)L.ns211='sky';try{root.luRender83()}catch(e){}try{root.scrollTo(0,0)}catch(e){}};
 root0.setAttribute('data-ns211-mode','order');
}

function install(){
 wrapFn(root,'luStarClose111',MARK_CLOSE,function(prev){
  return function(){var L=lu();if(L&&L.star111&&L.star111!=='list'){L.star111=null;try{root.luRender83()}catch(e){}try{root.scrollTo(0,0)}catch(e){}return}return prev.apply(this,arguments)};
 });
 wrapFn(root,'luRender83',MARK,function(prev){
  return function(){
   var L=lu();
   var r;
   if(L&&L.ns211==='order'&&!L.star111&&!L.sky112&&!L.story101){L.screen=3;r=prev.apply(this,arguments);try{var h1=host();if(h1)renderOrder(h1)}catch(e){}return r}
   r=prev.apply(this,arguments);
   try{
    var h=host();if(!h||!L)return r;
    h.removeAttribute('data-ns211-mode');
    if(L.sky112||L.story101)return r;
    if(L.star111&&L.star111!=='list')return r;
    if(L.star111==='list')L.star111=null;
    renderSky(h);
   }catch(e){}
   return r;
  };
 });
 try{
  if(typeof root.luOrder92==='function')wrapFn(root,'luOrder92','_lpNightSky211Order',function(prev){return function(){var L=lu();if(L&&L.ns211==='order')return;return prev.apply(this,arguments)}});
 }catch(e){}
 /* leaving Look Up and coming back starts on the night sky */
 try{
  if(typeof root.show==='function')wrapFn(root,'show','_lpNightSky211Show',function(prev){return function(id){var L=lu();if(L&&id!=='lookup'){L.ns211='sky';moreOpen=false}return prev.apply(this,arguments)}});
 }catch(e){}
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',function(){install();setTimeout(install,700);setTimeout(install,2200)});
root.NightSky211={pos:POS};
})(typeof window!=='undefined'?window:this);
