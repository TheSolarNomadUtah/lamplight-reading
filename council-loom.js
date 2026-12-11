/* council-loom.js (Council plan step 3, test copy on 77211f54; NOT for ship).
   Pattern Loom names and finishes the circle pictures a child can already build, and My Patterns gains 8 geometry
   squares earned by playing in the Loom (no locks, no grey slots, no counts of what is missing):
   Vesica (2), Three circles (3), Seed of Life (7), Hexagon (Seed + side-by-side lines), Flower of Life (19 + its outer
   circle), Fruit of Life (13: centre + six at distance 1 + six at distance 2, detected by distance, Pi 2.3 trap 1),
   Metatron's Cube (every pair of the Fruit's 13 centres joined = 39 distinct straight lines, 54 pieces; never "78
   lines"; never drawn over the Flower), Hidden cube (a cube seen corner-on: 9 edges, 7 corners).
   Math: Professor Pi, /workspace/math/council_plan_math_review_2026-12-06.md (2.3). Kid wording is DRAFT until
   Ignacio OKs it.
   Geometry only, no religious symbols; names are said to be modern where they are (Seed voice rule 4).
   Every number shown is counted from the drawn SVG (LESSONS rule 7). No timers, streaks, sounds or data.
   Wrap-only; loads after v203.js. Each wrap has its own mark and a _lpPrev link (LESSONS 40/45).
   Taps inside v175-183's IIFE call its local loomDraw181, so a MutationObserver re-decorates (idempotent,
   synchronously before paint). Earn flags merge into lamp_earn124@pid through IL124.earn (other keys kept).
   No history claim on the kid screen (Curator still has to source the palace threshold's king and date).
   English only; Spanish drafts in /workspace/audit-council2/es-drafts.json. */
(function(root){
'use strict';
var M_DRAW='_lpC2loomDraw',M_OPEN='_lpC2loomOpen',M_NAV='_lpC2loomNav',M_SQ='_lpC2loomSquare',M_RES='_lpC2loomResolve';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
function $(id){return document.getElementById(id)}
function tt(s){try{return typeof patT==='function'?patT(s):(typeof gT==='function'?gT(s):s)}catch(e){return s}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function reduced(){try{return (typeof lampReduced73==='function'&&lampReduced73())||(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}

var IDS=['c2vesica','c2tripod','c2seed','c2hexagon','c2flower','c2fruit','c2metatron','c2cube'];
var NAME={c2vesica:'Vesica',c2tripod:'Three circles',c2seed:'Seed of Life',c2hexagon:'Hexagon',c2flower:'Flower of Life',
 c2fruit:'Fruit of Life',c2metatron:"Metatron's Cube",c2cube:'Hidden cube'};
var FACT={
 c2vesica:"Two circles, each through the other's centre. Look at the shape they share.",
 c2tripod:'Three circles. Each one goes through the other two centres.',
 c2seed:'Seven circles, all the same size. Six fit around one.',
 c2hexagon:'Join the centres that sit side by side: six triangles make a hexagon, like a honeycomb cell.',
 c2flower:'Nineteen circles make a flower.',
 c2fruit:'Thirteen circles: one in the middle, six around it, six farther out.',
 c2metatron:'Join every centre to every other centre. Its name is a modern one.',
 c2cube:'A cube is hiding in it, seen from one corner. A cube has 8 corners; one hides behind the middle, so you see 7.'
};
var C2={lines:false,hint:false,cube:false};
root.C2LOOM={state:C2,ids:IDS,names:NAME,facts:FACT};

/* ---------- geometry (unit = one circle radius = one lattice step) ---------- */
function dir(a){return [Math.cos(a),Math.sin(a)]}
var D2R=Math.PI/180;
function near(p,q,e){return Math.hypot(p[0]-q[0],p[1]-q[1])<(e||0.12)}
function has(list,p){for(var i=0;i<list.length;i++)if(near(list[i],p))return true;return false}
function theta0(cs){for(var i=0;i<cs.length;i++){var r=Math.hypot(cs[i][0],cs[i][1]);if(Math.abs(r-1)<0.12){var a=Math.atan2(cs[i][1],cs[i][0])/D2R;return ((a%60)+60)%60}}return 30}
function lattice(k,th){var u=dir(th*D2R),v=dir((th+60)*D2R),out=[],a,b,c;
 for(a=-k;a<=k;a++)for(b=-k;b<=k;b++){c=-a-b;if(Math.max(Math.abs(a),Math.abs(b),Math.abs(c))===k)out.push([a*u[0]+b*v[0],a*u[1]+b*v[1]])}
 return k===0?[[0,0]]:out}
function ringDone(cs,k,th){var L=lattice(k,th);for(var i=0;i<L.length;i++)if(!has(cs,L[i]))return false;return true}
function fruitCenters(){var c=[[0,0]],i,d;for(i=0;i<6;i++){d=dir((60*i-90)*D2R);c.push([d[0],d[1]])}for(i=0;i<6;i++){d=dir((60*i-90)*D2R);c.push([2*d[0],2*d[1]])}return c}
function farSix(cs){var th=theta0(cs);return lattice(1,th).map(function(p){return [2*p[0],2*p[1]]})}
function isFruit(cs){if(cs.length!==13)return false;var th=theta0(cs);if(!ringDone(cs,0,th)||!ringDone(cs,1,th))return false;var f=farSix(cs);for(var i=0;i<f.length;i++)if(!has(cs,f[i]))return false;return true}
/* every pair joined, drawn once per straight line (from its two end points): 78 pairs -> 39 lines, 54 pieces */
function pairLines(cs){var lines=[],i,j,k,a,b,on,used={};
 for(i=0;i<cs.length;i++)for(j=i+1;j<cs.length;j++){if(used[i+','+j])continue;a=cs[i];b=cs[j];on=[];
  for(k=0;k<cs.length;k++){var c=cs[k],cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(cr)<0.02)on.push(k)}
  on.forEach(function(x){on.forEach(function(y){if(x<y)used[x+','+y]=1})});
  var t=function(k2){return (cs[k2][0]-a[0])*(b[0]-a[0])+(cs[k2][1]-a[1])*(b[1]-a[1])};on.sort(function(x,y){return t(x)-t(y)});
  lines.push({p:cs[on[0]],q:cs[on[on.length-1]],n:on.length})}
 return lines}
function seedCenters(){return lattice(0,30).concat(lattice(1,30))}
function flowerCenters(){return seedCenters().concat(lattice(2,30))}
function crossings(cs){var out=[],i,j,a,b,d,h,ux,uy,mx,my;
 function add(p){if(Math.hypot(p[0],p[1])>5.2||has(cs,p)||has(out,p))return;out.push(p)}
 if(cs.length<=1){for(i=0;i<6;i++)add(dir(60*i*D2R));return out}
 for(i=0;i<cs.length;i++)for(j=i+1;j<cs.length;j++){a=cs[i];b=cs[j];d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<0.05||d>2.05)continue;
  h=Math.sqrt(Math.max(0,1-d*d/4));ux=(b[0]-a[0])/d;uy=(b[1]-a[1])/d;mx=a[0]+ux*d/2;my=a[1]+uy*d/2;add([mx-uy*h,my+ux*h]);add([mx+uy*h,my-ux*h])}
 return out}
function sameSet(a,b){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(!has(b,a[i]))return false;return true}
function unitPairs(cs){var out=[],i,j;for(i=0;i<cs.length;i++)for(j=i+1;j<cs.length;j++)if(Math.abs(Math.hypot(cs[i][0]-cs[j][0],cs[i][1]-cs[j][1])-1)<0.12)out.push([cs[i],cs[j]]);return out}
function tripod(cs){var i,j,k,d=function(p,q){return Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1])-1)<0.12};
 for(i=0;i<cs.length;i++)for(j=i+1;j<cs.length;j++)if(d(cs[i],cs[j]))for(k=j+1;k<cs.length;k++)if(d(cs[i],cs[k])&&d(cs[j],cs[k]))return true;return false}
function figure(cs){
 var th=theta0(cs);
 if(isFruit(cs))return 'c2fruit';
 if(cs.length===19&&ringDone(cs,0,th)&&ringDone(cs,1,th)&&ringDone(cs,2,th))return 'c2flower';
 if(cs.length===7&&ringDone(cs,0,th)&&ringDone(cs,1,th))return 'c2seed';
 if(cs.length===3&&tripod(cs))return 'c2tripod';
 if(cs.length===2&&unitPairs(cs).length===1)return 'c2vesica';
 return '';
}
function nextRingHints(cs){var th=theta0(cs),k,L,cr=crossings(cs),out=[],i;
 for(k=1;k<=3;k++){if(ringDone(cs,k,th))continue;L=lattice(k,th);for(i=0;i<L.length;i++)if(!has(cs,L[i])&&has(cr,L[i]))out.push(L[i]);if(out.length)return out}
 return out}

/* ---------- earn (merge, keep every other key) ---------- */
function earn(id){
 try{if(root.IL124&&typeof root.IL124.earn==='function'){root.IL124.earn(id);return}}catch(e){}
 try{var pid=(typeof curPid==='function'?curPid():'')||'',key='lamp_earn124@'+pid,raw=RAW.get(key),o={};
  try{o=raw?JSON.parse(raw)||{}:{}}catch(e2){o={}}
  if(o[id]!==true){o[id]=true;RAW.set(key,JSON.stringify(o))}}catch(e){}
}
function earned(){try{if(typeof earnLoad124==='function')return earnLoad124()||{}}catch(e){}return {}}

/* ---------- Loom decoration ---------- */
function css(){if($('c2loomcss'))return;var s=document.createElement('style');s.id='c2loomcss';s.textContent=[
 '#patterns .c2loom-card{max-width:420px;margin:10px auto 0;background:#fffdf8;color:#2f2a24;border-radius:16px;padding:10px 14px;font:1rem/1.4 Georgia,serif;box-shadow:0 0 0 2px #e6b45455;animation:c2in .9s ease both}',
 '#patterns .c2loom-card b{display:block;font:700 1.08rem/1.3 Georgia,serif;color:#5a3d00}',
 '#patterns .c2loom-card .c2n{display:block;margin-top:4px;font:600 .95rem/1.3 system-ui,sans-serif;color:#5a4a36}',
 '#patterns .c2loom-row button{min-height:56px;min-width:56px;padding:8px 14px;font:600 15px system-ui,sans-serif}',
 '#patterns .c2loom-row button.on{box-shadow:inset 0 0 0 3px #c28500}',
 '#patterns .c2loom-row .c2lbl{font:600 14px system-ui,sans-serif;opacity:.85}',
 '#patterns .c2loom-row button svg{display:block;margin:0 auto 2px}',
 '@keyframes c2in{from{opacity:0}to{opacity:1}}',
 '@media (prefers-reduced-motion: reduce){#patterns .c2loom-card,#patterns .c2fade{animation:none!important}}',
 '#patterns .c2fade{animation:c2in 1.2s ease both}',
 /* pre-existing on live v203: the quilt fact list is rgb(70,63,82) on the dark card in Night (about 1.4:1). It now carries 8 more lines, so give it its own paper (C9 in every look). */
 '#patterns .quilt-facts138{background:#fffdf8;color:#2f2a24;border-radius:14px;padding:10px 14px 10px 30px;max-width:520px;margin:10px auto}',
 '#patterns .quilt-facts138 li,#patterns .quilt-facts138 strong{color:#2f2a24}',
 '#patterns .quilt-facts138 strong{margin-right:.35em}'
].join('');document.head.appendChild(s)}
function mini(kind){var g='',i,a;
 if(kind==='seed'){g='<circle cx="14" cy="14" r="5"/>';for(i=0;i<6;i++){a=(60*i-90)*D2R;g+='<circle cx="'+(14+5*Math.cos(a)).toFixed(1)+'" cy="'+(14+5*Math.sin(a)).toFixed(1)+'" r="5"/>'}}
 else if(kind==='flower'){g='<circle cx="14" cy="14" r="12"/>';var F=flowerCenters();for(i=0;i<F.length;i++)g+='<circle cx="'+(14+3.6*F[i][0]).toFixed(1)+'" cy="'+(14+3.6*F[i][1]).toFixed(1)+'" r="3.6"/>'}
 else if(kind==='fruit'){var R=fruitCenters();for(i=0;i<R.length;i++)g+='<circle cx="'+(14+4.3*R[i][0]).toFixed(1)+'" cy="'+(14+4.3*R[i][1]).toFixed(1)+'" r="2.15"/>'}
 return '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="#a36b00" stroke-width="1.1">'+g+'</svg>'}
function centers(){try{return (root.LOOM181&&root.LOOM181.centers)||[]}catch(e){return []}}
function redraw(){try{if(typeof root.loomDraw181==='function')root.loomDraw181()}catch(e){}decorate()}
function setCenters(c){if(!root.LOOM181)return;root.LOOM181.centers=c.map(function(p){return [p[0],p[1]]});root.LOOM181.revealed=true;root.LOOM181.faded=true}
function act(k){
 if(k==='next'){C2.hint=!C2.hint}
 else if(k==='lines'){C2.lines=!C2.lines;if(!C2.lines)C2.cube=false}
 else if(k==='cube'){C2.cube=!C2.cube}
 else if(k==='far'){var cs=centers();if(figure(cs)==='c2seed'){C2.hint=false;C2.cube=false;setCenters(cs.concat(farSix(cs)))}}
 else if(k==='seed'||k==='flower'||k==='fruit'){C2.cube=false;C2.hint=false;setCenters(k==='seed'?seedCenters():k==='flower'?flowerCenters():fruitCenters())}
 redraw();
}
function svgEl(tag,attrs){var e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(var k in attrs)e.setAttribute(k,attrs[k]);return e}
/* Fruit of Life is drawn the traditional way (Pi 2.3 + VERIFY_council2 L2): 13 equal circles of radius HALF the lattice step, so they just
   touch (18 touching pairs, none overlapping). Detection is unchanged (distance 0/1/2). The Flower and Seed stay full size. Entering Fruit
   shrinks the live circles over 0.7 s (no animation with reduced motion); any other figure draws them at full size again (loomDraw181 redraws). */
function fruitHalf(stage,fig){var cc=stage.querySelectorAll('circle.loom181-c'),half=(fig==='c2fruit'),enter=half&&!C2.wasFruit&&!reduced(),i,c;
 for(i=0;i<cc.length;i++){c=cc[i];
  if(!half){c.style.removeProperty('r');c.style.transition='';continue}
  if(enter){c.style.transition='r .7s ease';void c.getBoundingClientRect()}else c.style.transition='';
  c.setAttribute('r','26');c.style.setProperty('r','26px')}
 C2.wasFruit=half}
function decorate(){
 var el=$('patterns');if(!el||typeof PAT106!=='object'||PAT106.unit!=='loom')return;
 var stage=$('loom181stage'),world=$('loom181world');if(!stage||!world)return;
 var cs=centers();
 var fig=figure(cs);
 if(fig!=='c2fruit')C2.cube=false;
 fruitHalf(stage,fig);
 var sig=[C2.lines?1:0,C2.hint?1:0,C2.cube?1:0,cs.length,fig].join('|');
 if(world.getAttribute('data-c2sig')===sig&&el.querySelector('.c2loom-row'))return;
 css();
 /* layers (inside the rotating world, so Spin turns them too) */
 var old=world.querySelectorAll('[data-c2layer]');for(var i=0;i<old.length;i++)old[i].remove();
 var R=52,cx=200,cy=200,P=function(p){return [cx+R*p[0],cy+R*p[1]]};
 var host=world;
 var lay=svgEl('g',{'data-c2layer':'1','pointer-events':'none'});
 if(fig==='c2flower'){lay.appendChild(svgEl('circle',{'class':'c2loom-outer c2fade',cx:cx,cy:cy,r:3*R,fill:'none',stroke:'#FFE4A4','stroke-width':'3',filter:'url(#loom181gl)'}))}
 var segs=[],rim=0;
 if(C2.lines){
  /* lines are thinner, white and dashed so they never depend on colour to read apart from the gold circles (Pi 2.3) */
  if(fig==='c2fruit')segs=pairLines(cs).map(function(L){return [L.p,L.q]});
  else segs=unitPairs(cs);
  var lg=svgEl('g',{'class':'c2loom-lines c2fade',stroke:'#FFFDF4','stroke-width':'1.6','stroke-dasharray':'7 4','stroke-linecap':'round',opacity:'.85'});
  segs.forEach(function(pq){var p=P(pq[0]),q=P(pq[1]);if(Math.hypot(pq[0][0],pq[0][1])>0.1&&Math.hypot(pq[1][0],pq[1][1])>0.1&&fig==='c2seed')rim++;
   lg.appendChild(svgEl('line',{'class':'c2loom-line',x1:p[0].toFixed(1),y1:p[1].toFixed(1),x2:q[0].toFixed(1),y2:q[1].toFixed(1)}))});
  lay.appendChild(lg);
  if(fig==='c2fruit'&&C2.cube){
   var O=farSix(cs).sort(function(u,v){return Math.atan2(u[1],u[0])-Math.atan2(v[1],v[0])});
   var cg=svgEl('g',{'class':'c2loom-cube c2fade',stroke:'#FFF6D8','stroke-width':'6','stroke-linecap':'round',fill:'none'});
   var cubeFaces=[[0,1,2],[2,3,4],[4,5,0]],fillc=['#e6b45455','#c2850044','#fff6d833'];
   cubeFaces.forEach(function(f,fi){var pts=[[0,0],O[f[0]],O[f[1]],O[f[2]]].map(P).map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ');cg.appendChild(svgEl('polygon',{points:pts,fill:fillc[fi],stroke:'none'}))});
   for(var k2=0;k2<6;k2++){var p1=P(O[k2]),p2=P(O[(k2+1)%6]);cg.appendChild(svgEl('line',{'class':'c2loom-cubeedge',x1:p1[0].toFixed(1),y1:p1[1].toFixed(1),x2:p2[0].toFixed(1),y2:p2[1].toFixed(1)}))}
   [0,2,4].forEach(function(j){var p3=P([0,0]),p4=P(O[j]);cg.appendChild(svgEl('line',{'class':'c2loom-cubeedge',x1:p3[0].toFixed(1),y1:p3[1].toFixed(1),x2:p4[0].toFixed(1),y2:p4[1].toFixed(1)}))});
   lay.appendChild(cg);
  }
 }
 if(C2.hint){
  var hg=svgEl('g',{'class':'c2loom-hints'});
  nextRingHints(cs).forEach(function(p){var q=P(p);hg.appendChild(svgEl('circle',{'class':'c2loom-hint c2fade',cx:q[0].toFixed(1),cy:q[1].toFixed(1),r:'9',fill:'#FFF6D8','fill-opacity':'.55',stroke:'#FFE4A4','stroke-width':'2'}))});
  lay.appendChild(hg);
 }
 host.appendChild(lay);
 world.setAttribute('data-c2sig',sig);
 /* earn from what is drawn */
 var drawnCircles=stage.querySelectorAll('circle.loom181-c').length,drawnLines=stage.querySelectorAll('line.c2loom-line').length,drawnCube=stage.querySelectorAll('line.c2loom-cubeedge').length;
 var shown='';
 if(fig){earn(fig);shown=fig}
 if(C2.lines&&fig==='c2seed'&&drawnLines===12&&rim===6){earn('c2hexagon');shown='c2hexagon'}
 if(C2.lines&&fig==='c2fruit'&&drawnLines===39){earn('c2metatron');shown='c2metatron'}
 if(C2.cube&&drawnCube===9){earn('c2cube');shown='c2cube'}
 /* card + controls (below the stage) */
 var oc=el.querySelectorAll('.c2loom-card,.c2loom-row');for(i=0;i<oc.length;i++)oc[i].remove();
 if(shown){
  var n=[];if(drawnCircles)n.push(drawnCircles+' '+tt(drawnCircles===1?'circle':'circles'));
  if(shown==='c2hexagon')n.push(rim+' '+tt('triangles'));
  if(shown==='c2metatron')n=[drawnCircles+' '+tt('centres, every pair joined')];
  if(shown==='c2cube'){var vs={};stage.querySelectorAll('line.c2loom-cubeedge').forEach(function(l){vs[l.getAttribute('x1')+','+l.getAttribute('y1')]=1;vs[l.getAttribute('x2')+','+l.getAttribute('y2')]=1});n=[Object.keys(vs).length+' '+tt('corners you can see'),drawnCube+' '+tt('edges you can see')]}
  stage.insertAdjacentHTML('afterend','<div class="c2loom-card" data-c2card="'+shown+'" role="status"><b>'+esc(tt(NAME[shown]))+'</b>'+esc(tt(FACT[shown]))+'<span class="c2n">'+esc(n.join(' \u00b7 '))+'</span></div>');
 }
 var dial=el.querySelector('.loom181-dial');
 var row='<div class="g181-row c2loom-row" data-c2row="1">'+
  btn('next',tt('Next ring'),C2.hint)+btn('lines',tt('Show the lines'),C2.lines)+
  (fig==='c2seed'?btn('far',tt('Add six more'),false):'')+
  (fig==='c2fruit'&&C2.lines?btn('cube',tt('Find the cube'),C2.cube):'')+
  '</div><div class="g181-row c2loom-row" data-c2row="2"><span class="c2lbl">'+esc(tt('Make'))+'</span>'+
  btn('seed',tt('Seed of Life'),fig==='c2seed'||shown==='c2hexagon',mini('seed'))+btn('flower',tt('Flower of Life'),fig==='c2flower',mini('flower'))+btn('fruit',tt('Fruit of Life'),fig==='c2fruit',mini('fruit'))+'</div>';
 if(dial)dial.insertAdjacentHTML('afterend',row);else stage.parentNode.insertAdjacentHTML('beforeend',row);
 el.querySelectorAll('[data-c2loom]').forEach(function(b){b.onclick=function(ev){if(ev)ev.preventDefault();act(b.getAttribute('data-c2loom'))}});
}
function btn(k,label,on,art){return '<button type="button" data-c2loom="'+k+'" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'">'+(art||'')+esc(label)+'</button>'}

/* ---------- wraps ---------- */
function install(){
 wrapG(root,'loomDraw181',M_DRAW,function(prev){return function(){var r=prev.apply(this,arguments);try{decorate()}catch(e){}return r}});
 wrapG(root,'loomOpen181',M_OPEN,function(prev){return function(){C2.lines=false;C2.hint=false;C2.cube=false;C2.wasFruit=false;var r=prev.apply(this,arguments);try{decorate()}catch(e){}return r}});
 wrapG(root,'patOpen106',M_NAV,function(prev){return function(u){
   if(u==='loom'){C2.lines=false;C2.hint=false;C2.cube=false}
   var r=prev.apply(this,arguments);
   try{if(u==='loom')decorate();if(u==='quilt')fixQuilt()}catch(e){}return r}});
 var PQ=root.PatternQuilt;
 if(PQ){
  wrapG(PQ,'square',M_SQ,function(prev){return function(id,level,opt){if(SQ[id]){opt=opt||{};return squareSvg(id,opt.idx||0,opt.uid||'q')}return prev.apply(this,arguments)}});
  wrapG(PQ,'resolve',M_RES,function(prev){return function(id){if(SQ[id])return id;return prev.apply(this,arguments)}});
  if(PQ.ids&&PQ.ids.indexOf&&PQ.ids.indexOf('c2vesica')<0)IDS.forEach(function(i){PQ.ids.push(i)});
 }
 try{var F=root.IL138&&root.IL138.facts;if(F)IDS.forEach(function(i){if(!F[i])F[i]=FACT[i]})}catch(e){}
}
function fixQuilt(){
 css();
 var ul=document.querySelector('#patterns .quilt-facts138');if(!ul)return;
 ul.querySelectorAll('strong').forEach(function(s){var id=s.textContent.trim();if(NAME[id])s.textContent=tt(NAME[id])});
}

/* ---------- My Patterns squares (procedural, same cloth as recipes.js) ---------- */
var K='#72583F',A='#E6B454',DK='#855A00',CL=['#FFF2D8','#F6EFE0','#F0D8B0'];
function f1(n){return (+n).toFixed(1)}
function cloth(i){return '<rect x="4" y="4" width="92" height="92" rx="12" fill="'+CL[i%3]+'" stroke="'+K+'" stroke-width="1.4"/><rect x="8" y="8" width="84" height="84" rx="10" fill="none" stroke="'+DK+'" stroke-width=".6" opacity=".35"/><rect x="4" y="4" width="92" height="92" rx="12" fill="none" stroke="'+K+'" stroke-width=".9" stroke-dasharray="2.4 1.8" stroke-linecap="round" opacity=".4"/>'}
function circ(cs,s,r,extra){return cs.map(function(p){return '<circle cx="'+f1(50+s*p[0])+'" cy="'+f1(50+s*p[1])+'" r="'+f1(r)+'"'+(extra||'')+'/>'}).join('')}
function lns(pairs,s){return pairs.map(function(pq){return '<line x1="'+f1(50+s*pq[0][0])+'" y1="'+f1(50+s*pq[0][1])+'" x2="'+f1(50+s*pq[1][0])+'" y2="'+f1(50+s*pq[1][1])+'"/>'}).join('')}
var SQ={
 c2vesica:function(){return '<path d="M50 32.7A20 20 0 0 1 50 67.3A20 20 0 0 1 50 32.7Z" fill="'+A+'" fill-opacity=".35"/>'+circ([[-0.5,0],[0.5,0]],20,20)},
 c2tripod:function(){var c=[[0,-0.577],[-0.5,0.289],[0.5,0.289]];return circ(c,22,22)},
 c2seed:function(){return circ(seedCenters(),14,14)},
 c2hexagon:function(){var s=seedCenters(),r=lattice(1,30),pts=r.slice().sort(function(a,b){return Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0])}).map(function(p){return f1(50+26*p[0])+','+f1(50+26*p[1])}).join(' ');
  return '<polygon points="'+pts+'" fill="'+A+'" fill-opacity=".3"/>'+'<g stroke-width="2">'+lns(unitPairs(s),26)+'</g>'},
 c2flower:function(){return circ(flowerCenters(),11,11)+'<circle cx="50" cy="50" r="33" stroke-width="2.4"/>'},
 c2fruit:function(){return circ(fruitCenters(),13,6.5,' fill="'+A+'" fill-opacity=".12"')},
 c2metatron:function(){var c=fruitCenters(),p=pairLines(c).map(function(L){return [L.p,L.q]});return '<g stroke-width=".8">'+lns(p,17)+'</g>'+circ(c,17,3.2,' fill="'+A+'"')},
 c2cube:function(){var O=[],k;for(k=0;k<6;k++){var d=dir((60*k-90)*D2R);O.push([d[0],d[1]])}
  var face=function(a,b,c,fl){return '<polygon points="50,50 '+[O[a],O[b],O[c]].map(function(p){return f1(50+34*p[0])+','+f1(50+34*p[1])}).join(' ')+'" fill="'+fl+'"/>'};
  return face(0,1,2,'#E6B454')+face(2,3,4,'#F2D48C')+face(4,5,0,'#FFF6D8')+'<g stroke-width="2.2">'+lns([[O[0],O[1]],[O[1],O[2]],[O[2],O[3]],[O[3],O[4]],[O[4],O[5]],[O[5],O[0]],[[0,0],O[0]],[[0,0],O[2]],[[0,0],O[4]]],34)+'</g>'}
};
function squareSvg(id,idx,uid){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="'+uid+'"><rect x="8" y="8" width="84" height="84" rx="10"/></clipPath></defs>'+cloth(idx)+
 '<g clip-path="url(#'+uid+')" fill="none" stroke="'+DK+'" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+SQ[id]()+'</g></svg>'}

install();
function watch(){var el=$('patterns');if(!el||watch._on||typeof MutationObserver!=='function')return;watch._on=1;
 new MutationObserver(function(){try{if(typeof PAT106==='object'&&PAT106.unit==='loom')decorate();else if(PAT106&&PAT106.unit==='quilt')fixQuilt()}catch(e){}}).observe(el,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){install();watch()});else watch();
root.addEventListener('load',function(){install();watch()});
})(typeof window!=='undefined'?window:this);
