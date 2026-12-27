/* games-regroup-v234 (LB-56): Games hub grouped into Math / Words / Music / Stories,
   and Lamp Math level 1 (count the glowing lamps, 1-6) folded into Numbers > Counting.
   Separate file: counting-lamp.js and the other protected files stay untouched.
   Every wrap has its own mark (_lpGR234*). ES5. No outside requests. */
(function(root){
'use strict';
if(root._lpGR234)return;root._lpGR234=1;

var SECTIONS=[
 ['math','Math',['lm','ms','pp','mm','odd']],
 ['words','Words',['lad','wk','syl','scr','sb','rm','op']],
 ['music','Music',['rx','mel','duet','drum63']],
 ['stories','Stories',['order']]
];
function T(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
function N(n){try{return typeof gNum==='function'?gNum(n):String(n)}catch(e){return String(n)}}
function E(s){try{return typeof esc==='function'?esc(s):String(s)}catch(e){return String(s)}}
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev||f._gf206prev}return false}
function wrapG(obj,name,mark,make){
 var prev=obj&&obj[name];
 if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var f=make(prev);f[mark]=1;f._lpPrev=prev;obj[name]=f;return true;
}

/* ---------- 1. Games hub sections ---------- */
function isHub(){
 try{
  if(typeof GM==='object'&&GM&&GM.v)return false;
  if(typeof AR==='object'&&AR&&AR.v&&document.getElementById('arcade')&&!document.getElementById('arcade').classList.contains('hidden'))return false;
 }catch(e){}
 return true;
}
function groupHub(){
 var g=document.getElementById('games');
 if(!g||!isHub())return;
 var grid=g.querySelector('.hubgrid');
 if(!grid||grid.getAttribute('data-gr234'))return;
 if(grid.querySelector('.gr234sec'))return;
 var tiles=[].slice.call(grid.children).filter(function(t){return t.classList&&t.classList.contains('hubtile')});
 if(!tiles.length)return;
 var by={},i,j,k;
 for(i=0;i<tiles.length;i++){k=tiles[i].getAttribute('data-g');if(k&&!by[k])by[k]=tiles[i]}
 var used={},frag=document.createDocumentFragment(),placed=0;
 for(i=0;i<SECTIONS.length;i++){
  var sec=SECTIONS[i],list=[];
  for(j=0;j<sec[2].length;j++){var t=by[sec[2][j]];if(t&&!used[sec[2][j]]){list.push(t);used[sec[2][j]]=1}}
  if(!list.length)continue;
  var box=document.createElement('section');
  box.className='gr234sec';box.setAttribute('data-gr234sec',sec[0]);
  var h=document.createElement('h3');h.className='gr234h';h.id='gr234h-'+sec[0];h.textContent=T(sec[1]);
  box.setAttribute('aria-labelledby',h.id);
  var inner=document.createElement('div');inner.className='hubgrid gr234grid';
  for(j=0;j<list.length;j++)inner.appendChild(list[j]);
  box.appendChild(h);box.appendChild(inner);frag.appendChild(box);placed+=list.length;
 }
 /* Any tile not in the map stays visible, after the four sections, in its old order. */
 var rest=tiles.filter(function(t){var kk=t.getAttribute('data-g');return !(kk&&used[kk])});
 if(rest.length){
  var more=document.createElement('div');more.className='hubgrid gr234grid gr234rest';
  for(j=0;j<rest.length;j++)more.appendChild(rest[j]);
  frag.appendChild(more);
 }
 /* Keep non-tile children (if any) in place. */
 var others=[].slice.call(grid.children).filter(function(c){return tiles.indexOf(c)<0});
 grid.innerHTML='';
 grid.appendChild(frag);
 for(j=0;j<others.length;j++)grid.appendChild(others[j]);
 grid.classList.add('gr234wrap');
 grid.setAttribute('data-gr234','1');
 grid.setAttribute('data-gr234placed',String(placed));
 retitleLampMath();
}
function addCSS(){
 if(document.getElementById('gr234css'))return;
 var s=document.createElement('style');s.id='gr234css';
 s.textContent=[
  '#games .hubgrid.gr234wrap{display:block}',
  '#games .gr234sec{margin:0 0 18px;text-align:start}',
  '#games .gr234h{margin:14px 4px 10px;font-size:1.35rem;line-height:1.2;color:#ffe2a0;text-align:start;font-weight:700;letter-spacing:.01em;display:flex;align-items:center;gap:10px}',
  '#games .gr234h:after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,217,122,.55),rgba(255,217,122,0))}',
  '#games .gr234grid{margin-bottom:0}',
  '#math .gr234glow{margin:22px auto 4px;max-width:620px;padding:16px 12px 12px;border-top:2px dashed rgba(160,128,72,.45);text-align:center}',
  '#math .gr234glow h3{margin:4px 0 6px;font-size:1.25rem}',
  '#math .gr234glow .gr234round{margin:2px 0 8px;opacity:.8;font-size:.95rem}',
  '#math .gr234lamps{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:300px;margin:10px auto}',
  '#math .gr234lamp{display:inline-block;width:46px}',
  '#math .gr234lamp .l61art{width:46px;height:46px}',
  '#math .gr234choices{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}',
  '#math .gr234choices button{min-width:64px;min-height:48px;font-size:1.35rem;margin:0}',
  '#math .gr234choices button.gr234retry{border-style:dashed!important}',
  '#math .gr234choices button:disabled{cursor:default;opacity:.6}',
  '#math .gr234fb{min-height:1.6em;margin:8px 0}',
  '#math .gr234glow .gr234next{min-height:48px}',
  'html[data-contrast] #games .gr234h,body.contrast #games .gr234h{color:#ffe040}',
  '@media(max-width:440px){#games .gr234h{font-size:1.2rem;margin:10px 2px 8px}#games .gr234sec{margin-bottom:12px}}',
  '@media print{#math .gr234glow{display:none}}'
 ].join('\n');
 document.head.appendChild(s);
}

/* Lamp Math hub tile subtitle: counting moved into Counting, so the tile says "Add and subtract". */
function retitleLampMath(){
 try{
  var t=document.querySelector('#games .hubtile[data-g="lm"] small');
  if(!t)return;
  var want=T('Add and subtract');
  if(t.textContent!==want)t.textContent=want;
 }catch(e){}
}

/* ---------- 2. Lamp Math level 1 moves into Counting ---------- */
function lmRedirect(args){
 try{
  if(args&&args[0]==='lm'&&typeof CONTENT!=='undefined'&&CONTENT.includes(LANG)){
   var lv=args[1];
   if(lv==null||!(lv>1)){var a=[].slice.call(args);a[1]=2;return a}
  }
 }catch(e){}
 return args;
}
function tidyLampMath(){
 try{
  if(typeof GM!=='object'||!GM||GM.v!=='lm')return;
  var g=document.getElementById('games');if(!g)return;
  var b=g.querySelector('.l61levels button[data-level="1"]');
  if(b&&b.parentNode)b.parentNode.removeChild(b);
  /* Show the two remaining levels as Level 1 (Add) and Level 2 (Subtract). Internal levels and saved stars stay lm_2 / lm_3. */
  var lv=[].slice.call(g.querySelectorAll('.l61levels button[data-level]')),i;
  for(i=0;i<lv.length;i++){
   var d=+lv[i].getAttribute('data-level');
   if(d===2||d===3){
    var want=T('Level {n}',{n:N(d-1)}),tn=lv[i].firstChild;
    if(tn&&tn.nodeType===3){if(tn.nodeValue!==want)tn.nodeValue=want}else lv[i].insertBefore(document.createTextNode(want),lv[i].firstChild);
    if(lv[i].getAttribute('data-gr234shown')!==String(d-1))lv[i].setAttribute('data-gr234shown',String(d-1));
   }
  }
  if(typeof L61==='object'&&L61&&L61.s&&L61.s.k==='lm'&&L61.s.lv===1&&typeof l61Start==='function')l61Start('lm',2);
 }catch(e){}
}

/* ---------- 3. Counting gets the glowing-lamp rounds ---------- */
var GL={round:0,deck:null,n:0,options:[],won:false,done:false,bad:null,msg:'',pid:null};
function mix(a){var b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=b[i];b[i]=b[j];b[j]=t}return b}
function glReset(){
 GL.deck=mix([1,2,3,4,5,6]);GL.round=0;GL.done=false;
 try{GL.pid=typeof curPid==='function'?curPid():null}catch(e){GL.pid=null}
 glRound();
}
function glRound(){
 var n=GL.deck[GL.round];GL.n=n;GL.won=false;GL.bad=null;GL.msg='';
 var ns=[n],d;
 for(d=1;ns.length<4;d++){if(n-d>=0)ns.push(n-d);if(ns.length<4)ns.push(n+d)}
 GL.options=mix(ns);
}
function lampArt(){
 try{if(typeof l61Art==='function')return l61Art('lamp')}catch(e){}
 try{if(typeof mathArtLamp==='function')return mathArtLamp()}catch(e){}
 return '';
}
function glowHTML(){
 var lamps='',i;
 for(i=0;i<GL.n;i++)lamps+='<span class="gr234lamp">'+lampArt()+'</span>';
 var locked=GL.won||GL.done;
 var h='<div class="gr234glow" data-gr234glow="1">';
 h+='<h3>'+E(T('Count the glowing lamps.'))+'</h3>';
 h+='<p class="gr234round soft">'+E(T('Round {a} of {b}',{a:N(GL.round+1),b:N(6)}))+'</p>';
 h+='<div class="gr234lamps" role="img" aria-label="'+E(T('{n} lamps',{n:N(GL.n)}))+'">'+lamps+'</div>';
 h+='<div class="gr234choices" role="group" aria-label="'+E(T('How many?'))+'">';
 for(i=0;i<GL.options.length;i++){
  var v=GL.options[i];
  h+='<button type="button" class="tile'+(GL.bad===i?' gr234retry':'')+'" data-gr234pick="'+i+'"'+(locked?' disabled':'')+'>'+E(N(v))+'</button>';
 }
 h+='</div>';
 h+='<p class="gr234fb" role="status" aria-live="polite">'+E(GL.msg||'')+'</p>';
 if(GL.done)h+='<p><button type="button" class="gr234next" data-gr234again="1">'+E(T('Play again'))+'</button></p>';
 else if(GL.won)h+='<p><button type="button" class="gr234next p" data-gr234next="1">'+E(T('Next'))+'</button></p>';
 h+='</div>';
 return h;
}
function countingShowing(){
 try{
  var m=document.getElementById('math');
  if(!m||m.classList.contains('hidden'))return false;
  if(typeof MATH!=='object'||!MATH||MATH.unit!=='count')return false;
  if(typeof CONTENT!=='undefined'&&!CONTENT.includes(LANG))return false;
  return !!m.querySelector('.math-lamp-btn');
 }catch(e){return false}
}
function addGlow(){
 if(!countingShowing())return;
 var m=document.getElementById('math');
 if(m.querySelector('[data-gr234glow]'))return;
 var card=m.querySelector('.math-card')||m;
 var pid=null;try{pid=typeof curPid==='function'?curPid():null}catch(e){}
 if(!GL.deck||GL.pid!==pid)glReset();
 var tmp=document.createElement('div');tmp.innerHTML=glowHTML();
 var node=tmp.firstChild;
 var anchor=card.querySelector('button[onclick*="mathCountNew"]');
 if(anchor&&anchor.parentNode===card)card.insertBefore(node,anchor.nextSibling);
 else card.appendChild(node);
}
function refreshGlow(focusSel){
 var m=document.getElementById('math');if(!m)return;
 var old=m.querySelector('[data-gr234glow]');
 var tmp=document.createElement('div');tmp.innerHTML=glowHTML();
 if(old&&old.parentNode)old.parentNode.replaceChild(tmp.firstChild,old);else addGlow();
 if(focusSel){var f=m.querySelector(focusSel);if(f&&!f.disabled)try{f.focus({preventScroll:true})}catch(e){}}
}
function softGlow(){
 try{var now=performance.now();if(now-(GL.lastSound||0)<1200)return;GL.lastSound=now;
  var c=typeof ac==='function'?ac():null;if(c&&typeof note==='function')note(67,c.currentTime,.25,'glow',.045)}catch(e){}
}
function onClick(e){
 var b=e.target&&e.target.closest?e.target.closest('#math [data-gr234pick],#math [data-gr234next],#math [data-gr234again]'):null;
 if(!b||!countingShowing())return;
 if(b.hasAttribute('data-gr234pick')){
  if(GL.won||GL.done)return;
  var i=+b.getAttribute('data-gr234pick');
  if(!(i>=0&&i<GL.options.length))return;
  if(GL.options[i]===GL.n){GL.won=true;GL.bad=null;GL.msg=T('You got it!');softGlow();if(GL.round===5){GL.done=true}}
  else{GL.bad=i;GL.msg=T('Not quite. Take another look and try again.')}
  refreshGlow('[data-gr234pick="'+i+'"]');
 }else if(b.hasAttribute('data-gr234next')){
  if(!GL.won||GL.done)return;
  GL.round++;glRound();refreshGlow('.gr234choices button');
 }else if(b.hasAttribute('data-gr234again')){
  glReset();refreshGlow('.gr234choices button');
 }
}

function install(){
 addCSS();
 if(typeof RENDER==='object'&&RENDER){
  wrapG(RENDER,'games','_lpGR234RenderGames',function(prev){return function(){
   var r=prev.apply(this,arguments);
   var after=function(){try{groupHub();tidyLampMath()}catch(e){}};
   if(r&&typeof r.then==='function')return r.then(function(x){after();return x});
   after();return r;
  }});
 }
 wrapG(root,'l61Start','_lpGR234L61Start',function(prev){return function(){
  var a=lmRedirect(arguments);
  var r=prev.apply(this,a);
  try{tidyLampMath()}catch(e){}
  return r;
 }});
 wrapG(root,'l61Render','_lpGR234L61Render',function(prev){return function(){
  try{if(typeof L61==='object'&&L61&&L61.s&&L61.s.k==='lm'&&L61.s.lv===1&&typeof GM==='object'&&GM&&GM.v==='lm'&&typeof CONTENT!=='undefined'&&CONTENT.includes(LANG))return l61Start('lm',2)}catch(e){}
  var r=prev.apply(this,arguments);
  try{tidyLampMath()}catch(e){}
  return r;
 }});
 wrapG(root,'mathCountDraw','_lpGR234CountDraw',function(prev){return function(){
  var r=prev.apply(this,arguments);
  try{addGlow()}catch(e){}
  return r;
 }});
 wrapG(root,'mathCountNew','_lpGR234CountNew',function(prev){return function(){
  var r=prev.apply(this,arguments);
  try{addGlow()}catch(e){}
  return r;
 }});
 document.addEventListener('click',onClick,false);
 try{groupHub();tidyLampMath();addGlow()}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
root.LP_GR234={group:groupHub,glow:GL,sections:SECTIONS};
})(window);
