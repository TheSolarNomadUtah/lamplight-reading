/* council-shelf.js (Council plan step 5, test copy; NOT for ship).
   A. The Wind-down Gallery becomes a second shelf in "Notes that got us here": "Shapes and sound".
      Same pictures, same licence filter and credit lines (v106/v109 helpers), "busy" pictures still hidden at night
      and bedtime, Sleepy shapes kept as the one bedtime tool (a button on the shelf). The separate Wind-down tile
      leaves Patterns; any old patOpen106('wind') lands on the shelf. No image is re-encoded in this batch.
   B. Half and Quarter gets one shared picture: shade a half, split it, and the half shows as two quarters
      ("A half is two quarters."). Words only, no fraction marks, no numbers to score. The three toys stay.
   No timers, streaks or saved data. No outside requests (local manifests only). English only (ES drafts in
   /workspace/audit-council2/es-drafts.json). Wrap-only; loads after council-numbers.js; one mark per wrap. */
(function(root){
'use strict';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
function $(id){return document.getElementById(id)}
function tt(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var SH={view:null,items:[]};
root.C2SHELF=SH;

function night(){try{if(typeof patWindNight109==='function')return patWindNight109()}catch(e){}return !!(document.body&&document.body.classList.contains('bedtime'))}
function load(){
 try{if(typeof patWindLoad106==='function')return patWindLoad106().then(function(){var all=(root.PAT106&&PAT106.windAll109)||PAT106.windItems||[];
   SH.items=typeof patWindVisible109==='function'?patWindVisible109(all):all.filter(function(it){return !(night()&&String(it.bedtime_note||'').toLowerCase()==='busy')});return SH.items})}catch(e){}
 return Promise.resolve([])}
function src(it){try{if(typeof patWindSrc109==='function')return patWindSrc109(it)}catch(e){}return 'gallery/core/'+String(it.file||'')}
function credit(it){try{if(typeof patWindCredit109==='function')return patWindCredit109(it)}catch(e){}return it.credit||''}
function alt(it){return (typeof LANG==='string'&&LANG==='es')?(it.alt_es||it.alt_en||it.title||''):(it.alt_en||it.title||'')}
function css(){if($('c2shelfcss'))return;var s=document.createElement('style');s.id='c2shelfcss';s.textContent=[
 '#u14notes .c2shelf{margin-top:18px}',
 '#u14notes .c2shelf h3{margin:6px 0 4px}',
 '#u14notes .c2shelf .u14-grid button img{object-fit:contain}',
 '#u14notes .c2shelf-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}',
 '#u14notes .c2shelf-row button{min-height:56px;min-width:56px}',
 '#u14notes .c2shelf-stage{max-width:520px;margin:8px auto}',
 '#u14notes .c2shelf-stage img{display:block;width:100%;height:auto;border-radius:12px}',
 '#u14notes [data-c2sleepy-host]{max-width:420px;margin:8px auto}',
 /* Half and Quarter shared picture */
 '#patterns .c2hq{max-width:420px;margin:10px auto;text-align:center}',
 '#patterns .c2hq svg{display:block;margin:0 auto;width:220px;height:220px}',
 '#patterns .c2hq .c2hq-cap{font:1.05rem/1.4 Georgia,serif;min-height:1.4em;margin:6px 0}',
 '#patterns .c2hq .g181-row button{min-height:56px;min-width:56px}',
 '#patterns .c2hq .c2hq-piece{transition:transform .8s ease}',
 '@media (prefers-reduced-motion: reduce){#patterns .c2hq .c2hq-piece{transition:none}}'
].join('');document.head.appendChild(s)}

/* ---------- A. the shelf on the Notes index ---------- */
function addShelf(){
 var el=$('u14notes');if(!el||SH.view!=null)return;var grid=el.querySelector('[data-u14grid]');if(!grid||el.querySelector('[data-c2shelf]'))return;
 css();
 var box=document.createElement('section');box.className='c2shelf';box.setAttribute('data-c2shelf','1');
 box.innerHTML='<h3>'+esc(tt('Shapes and sound'))+'</h3><p class="soft">'+esc(tt('Real pictures of shapes, of sound, and of the sky, one at a time.'))+'</p>'+
  '<div class="c2shelf-row"><button type="button" data-c2sleepy="1" aria-pressed="false">'+esc(tt('Sleepy shapes'))+'</button></div><div data-c2sleepy-host="1"></div>'+
  '<div class="u14-grid" data-c2shelfgrid="1"></div>';
 grid.parentNode.appendChild(box);
 bindSleepy(box);
 load().then(function(items){var g=box.querySelector('[data-c2shelfgrid]');if(!g)return;
  if(!items.length){g.innerHTML='<p class="soft">'+esc(tt('These pictures are not on this device yet.'))+'</p>';return}
  g.innerHTML=items.map(function(it,i){return '<button type="button" class="u14-card" data-c2shelfcard="'+i+'"><div class="u14-mat"><img src="'+esc(src(it))+'" alt="'+esc(alt(it))+'" loading="eager" decoding="async"></div><b>'+esc(it.title||'')+'</b><small>'+esc([it.artist,it.year].filter(Boolean).join(', '))+'</small></button>'}).join('');
  g.querySelectorAll('[data-c2shelfcard]').forEach(function(b){b.onclick=function(){openItem(+b.getAttribute('data-c2shelfcard'))}});
 });
}
function sleepyActive(){var el=$('u14notes');return !!(el&&!el.classList.contains('hidden')&&el.querySelector('[data-c2sleepy-host]'))}
function bindSleepy(scope){var b=scope.querySelector('[data-c2sleepy]'),host=scope.querySelector('[data-c2sleepy-host]');if(!b||!host)return;
 if(!root.WindDownShapes){b.disabled=true;return}
 function reset(){b.textContent=tt('Sleepy shapes');b.setAttribute('aria-pressed','false');b.classList.remove('on')}
 b.onclick=function(){if(WindDownShapes.isOn()){WindDownShapes.detach('off');reset();return}
  WindDownShapes.attach({host:host,ratio:'2:3',ariaLabel:tt('Two soft tones draw a slowly turning loop that gets smaller and fades.'),isActive:sleepyActive,
   onDone:function(){reset()},onStop:function(){reset()}});
  if(WindDownShapes.isOn()){b.textContent=tt('Stop');b.setAttribute('aria-pressed','true');b.classList.add('on')}}}
function stopSleepy(){try{if(root.WindDownShapes&&WindDownShapes.isOn())WindDownShapes.detach('off')}catch(e){}}
function openItem(i){
 stopSleepy();
 var items=SH.items;if(!items.length)return;i=((i%items.length)+items.length)%items.length;SH.view=i;
 var it=items[i],el=$('u14notes');if(!el)return;css();
 el.innerHTML='<div class="card u14-wrap u14-stage" data-c2shelfpage="'+i+'">'+
  '<div class="u14-nav"><button type="button" data-c2shelf-back="1">'+esc(tt('Notes that got us here'))+'</button><button type="button" data-c2shelf-home="1">'+esc(tt('Home'))+'</button></div>'+
  '<h2>'+esc(it.title||'')+'</h2><p class="kline">'+esc([it.artist,it.year].filter(Boolean).join(', '))+'</p>'+
  '<div class="c2shelf-stage"><img src="'+esc(src(it))+'" alt="'+esc(alt(it))+'" decoding="async"></div>'+
  '<p class="soft u14-credit" data-c2shelfcredit="1">'+esc(credit(it))+'</p>'+
  '<div class="u14-row"><button type="button" data-c2shelf-prev="1">'+esc(tt('Previous picture'))+'</button><button type="button" class="p" data-c2shelf-next="1">'+esc(tt('Next picture'))+'</button></div></div>';
 el.querySelector('[data-c2shelf-back]').onclick=function(){SH.view=null;if(root.ILU14)ILU14.draw();addShelf()};
 el.querySelector('[data-c2shelf-home]').onclick=function(){SH.view=null;if(root.ILU14)ILU14.home();else if(typeof show==='function')show('hub')};
 el.querySelector('[data-c2shelf-prev]').onclick=function(){openItem(SH.view-1)};
 el.querySelector('[data-c2shelf-next]').onclick=function(){openItem(SH.view+1)};
 el.querySelector('.c2shelf-stage img').onclick=function(){openItem(SH.view+1)};
 try{window.scrollTo(0,0)}catch(e){}
}
function openShelf(){SH.view=null;try{if(root.ILU14&&ILU14.open){ILU14.open();setTimeout(function(){var s=document.querySelector('[data-c2shelf]');if(s&&s.scrollIntoView)s.scrollIntoView({block:'start'})},60);return}}catch(e){}}

/* ---------- B. Half and Quarter: one shared picture ---------- */
var HQ={s:0};
function hqSVG(){var cx=110,cy=110,r=86,P=function(a){return (cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)};
 var base='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#fff6d8" stroke="#72583f" stroke-width="3"/>';
 var half='M'+cx+' '+cy+'L'+P(-Math.PI/2)+'A'+r+' '+r+' 0 0 1 '+P(Math.PI/2)+'Z';
 var q1='M'+cx+' '+cy+'L'+P(-Math.PI/2)+'A'+r+' '+r+' 0 0 1 '+P(0)+'Z',q2='M'+cx+' '+cy+'L'+P(0)+'A'+r+' '+r+' 0 0 1 '+P(Math.PI/2)+'Z';
 var g='';
 if(HQ.s===1)g='<path class="c2hq-half" d="'+half+'" fill="#E6B454" stroke="#72583f" stroke-width="3"/>';
 if(HQ.s===2)g='<g class="c2hq-piece" data-c2hq-quarter="1" style="transform:translate(5px,-5px)"><path d="'+q1+'" fill="#E6B454" stroke="#72583f" stroke-width="3"/></g>'+
  '<g class="c2hq-piece" data-c2hq-quarter="2" style="transform:translate(5px,5px)"><path d="'+q2+'" fill="#F2D48C" stroke="#72583f" stroke-width="3"/></g>';
 return '<svg viewBox="0 0 220 220" role="img" aria-label="'+esc(tt('A circle, a half and two quarters'))+'">'+base+'<line x1="'+cx+'" y1="'+(cy-r)+'" x2="'+cx+'" y2="'+(cy+r)+'" stroke="#72583f" stroke-width="2" stroke-dasharray="5 5" opacity=".6"/>'+g+'</svg>'}
function hqCap(){return HQ.s===0?tt('Tap Half to shade one half.'):HQ.s===1?tt('This is one half.'):tt('A half is two quarters.')}
function addHQ(){
 var el=$('patterns');if(!el||typeof PAT106!=='object'||PAT106.unit!=='frac')return;
 var units=el.querySelector('.pat-units');if(!units||el.querySelector('[data-c2hq]'))return;
 if(!units.querySelector('[onclick*="patShareNew106"]'))return; /* only on the Half and Quarter home */
 css();
 var box=document.createElement('div');box.className='c2hq';box.setAttribute('data-c2hq','1');
 units.parentNode.insertBefore(box,units);hqDraw(box);
}
function hqDraw(box){
 box=box||document.querySelector('#patterns [data-c2hq]');if(!box)return;
 box.innerHTML='<div data-c2hq-pic="1">'+hqSVG()+'</div><p class="c2hq-cap" role="status" aria-live="polite">'+esc(hqCap())+'</p>'+
  '<div class="g181-row"><button type="button" data-c2hq-btn="half" aria-pressed="'+(HQ.s>=1?'true':'false')+'">'+esc(tt('Half'))+'</button>'+
  '<button type="button" data-c2hq-btn="split"'+(HQ.s>=1?'':' disabled')+' aria-pressed="'+(HQ.s===2?'true':'false')+'">'+esc(tt('Split the half'))+'</button>'+
  '<button type="button" data-c2hq-btn="again">'+esc(tt('Start again'))+'</button></div>';
 box.querySelectorAll('[data-c2hq-btn]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-c2hq-btn');
  if(k==='half')HQ.s=1;else if(k==='split'&&HQ.s>=1)HQ.s=2;else if(k==='again')HQ.s=0;hqDraw(box)}});
}

/* ---------- wraps ---------- */
function install(){
 wrapG(root,'patOpen106','_lpC2shelfPat',function(prev){return function(u){
   if(u==='wind'&&!esWind()){stopSleepy();return openShelf()} /* es: old Wind-down route stays (Ignacio 2026-12-11 7:04 PM) */
   if(u==='frac')HQ.s=0;
   var r=prev.apply(this,arguments);try{dropWind();addHQ()}catch(e){}return r}});
 if(typeof RENDER==='object'&&RENDER&&RENDER.u14notes)wrapG(RENDER,'u14notes','_lpC2shelfRender',function(prev){return function(){
   if(SH.view!=null&&SH.items.length){openItem(SH.view);return}
   var r=prev.apply(this,arguments);try{addShelf()}catch(e){}return r}});
 if(root.ILU14){
  wrapG(ILU14,'open','_lpC2shelfOpen',function(prev){return function(){SH.view=null;stopSleepy();var r=prev.apply(this,arguments);try{addShelf()}catch(e){}return r}});
  wrapG(ILU14,'openCard','_lpC2shelfCard',function(prev){return function(){SH.view=null;stopSleepy();return prev.apply(this,arguments)}});
  wrapG(ILU14,'draw','_lpC2shelfDraw',function(prev){return function(){var r=prev.apply(this,arguments);try{addShelf()}catch(e){}return r}});
  wrapG(ILU14,'home','_lpC2shelfHome',function(prev){return function(){SH.view=null;stopSleepy();return prev.apply(this,arguments)}});
 }
}
function esWind(){try{return typeof LANG==='string'&&LANG==='es'}catch(e){return false}}
function dropWind(){if(esWind())return; /* Spanish keeps the Wind-down tile (Ignacio 2026-12-11 7:04 PM MT) */var b=document.querySelectorAll('#patterns .pat-units [onclick*="patOpen106(\'wind\')"], #patterns .pat-units [data-pat="wind"]');for(var i=0;i<b.length;i++)b[i].remove()}
function watch(){
 var n=$('u14notes'),p=$('patterns');if(typeof MutationObserver!=='function')return;
 if(n&&!n._c2shelf){n._c2shelf=1;new MutationObserver(function(){try{addShelf()}catch(e){}}).observe(n,{childList:true,subtree:false})}
 if(p&&!p._c2shelf){p._c2shelf=1;new MutationObserver(function(){try{dropWind();addHQ()}catch(e){}}).observe(p,{childList:true,subtree:true})}
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){install();watch()});else watch();
root.addEventListener('load',function(){install();watch()});
document.addEventListener('visibilitychange',function(){if(document.hidden)stopSleepy()});
})(typeof window!=='undefined'?window:this);
