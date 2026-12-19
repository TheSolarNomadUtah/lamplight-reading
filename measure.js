/* measure-clean r56 (TEST COPY, NOT FOR SHIP): Level 3 laying prompt changed to 'Put them in a row.' (Ignacio 2026-12-18 5:22 PM MT) on 62091da (r54); cache lamplight-v204r56.
/* measure.js - Measure game (cleanup per /workspace/measure-spec/SPEC.md, 2026-12-18). TEST COPY, NOT for ship.
   One Games tile 'ms' next to Lamp Math (Math group). Five levels: L1 Compare, L2 Order, L3 Lay, L4 Count
   (with "Which row is laid right?" every other round in step 4), L5 Ruler. Writes nothing (no stars, no score,
   no timer, no storage). No Challenge mode or challenge-flag reads. Counts capped at 6 in Lay and Count.
   Sounds: only the app's own chime (l61Sound) and count tone (mathCountTone). No requests. Words are English;
   Spanish drafts are held in es-drafts-measure.json (Spanish is frozen).
   Own wrap marks: _lpMS206Render, _lpMS206Show, _lpMS206Switch. */
(function(root){'use strict';
if(root.MS206)return;
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(o,n,mark,make){var p=o&&o[n];if(typeof p!=='function'||hasMark(p,mark))return false;var x=make(p);x[mark]=1;x._lpPrev=p;o[n]=x;return true}
function $(id){return document.getElementById(id)}
function tt(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(n){try{return typeof gNum==='function'?gNum(n):String(n)}catch(e){return String(n)}}
function reduced(){try{return (typeof lampReduced73==='function'&&lampReduced73())||(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function tone(i){try{if(typeof mathCountTone==='function')mathCountTone(i)}catch(e){}}
function chime(){try{if(typeof l61Sound==='function')l61Sound()}catch(e){}}
function pid(){try{return curPid()}catch(e){return ''}}
function R(a,b){var o=[];for(var i=a;i<=b;i++)o.push(i);return o}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
var U=30,X0=15,GOLD='#ffd97a',CREAM='#f6efe0',LINE='#8f98c9',INK='#2b2740',BROWN='#72583f',FILL=['#b5c5e7','#ffe4a4','#d4b2dc','#9fc8a5'],PAT=['msPst','msPdt','msPds','msPst'];
var STEPS={1:4,2:3,3:4,4:4,5:2},UNITS=['Step','Leaf','Clip'],UNIT_SR=[['step','steps'],['leaf','leaves'],['clip','clips']];
var MS={s:null,t:[],openAt:0,demoDone:false,drag:null,LV:{}};root.MS206=MS;
function later(fn,ms){var id=setTimeout(function(){MS.t=MS.t.filter(function(x){return x!==id});fn()},ms);MS.t.push(id);return id}
function clearT(){MS.t.forEach(clearTimeout);MS.t=[]}
function mapSavedLevel(lv){return lv===3?4:lv===4?3:lv}
/* ---------- item sets ---------- */
var L1C=[null,{k:['len'],d:4,t:0},{k:['len','hgt'],d:2,t:0},{k:['len','hgt','wt','cap'],d:3,t:0},{k:['len','hgt','wt','cap'],d:1,t:1}];
function l1Items(step){var c=L1C[step],out=[];c.k.forEach(function(k){var lo=(k==='len'||k==='hgt')?2:1,hi=(k==='len'||k==='hgt')?9:10;
 for(var a=lo;a<=hi;a++)for(var b=lo;b<=hi;b++){var x=Math.abs(a-b);if(x===0?c.t:x>=c.d)out.push({kind:k,a:a,b:b,ans:a>b?'a':a<b?'b':'same'})}});return out}
var L2C=[null,{gap:2,ties:0,dirs:['up']},{gap:1,ties:0,dirs:['up','down']},{gap:1,ties:1,dirs:['up','down']}];
function l2Items(step){var out=[],C=L2C[step];for(var a1=1;a1<=10;a1++)for(var b1=a1;b1<=10;b1++)for(var d1=b1;d1<=10;d1++){var g1=b1-a1,g2=d1-b1,tie=(g1===0||g2===0);if(g1===0&&g2===0)continue;
  if(tie){if(!C.ties)continue}else if(g1<C.gap||g2<C.gap)continue;C.dirs.forEach(function(dir){out.push({v:[a1,b1,d1],dir:dir,tie:tie})})}return out}
function distract(n,lo,hi,count){var c=[];for(var d=1;d<=10&&c.length<count;d++)[n+d,n-d].forEach(function(x){if(x>=lo&&x<=hi&&c.indexOf(x)<0&&c.length<count)c.push(x)});return c}
/* Level 3: Lay the units (counts capped at 6, choices within 1..7) */
var L3C=[null,{n:R(2,3),drag:0,ghost:1,run:1},{n:R(3,4),drag:1,ghost:1,run:1},{n:R(3,5),drag:1,ghost:1,run:0},{n:R(4,6),drag:1,ghost:0,run:0}];
function unitW(n){return Math.max(30,Math.min(48,Math.floor(300/n)))}
function l3Items(step){return L3C[step].n.map(function(n){return {n:n,uw:unitW(n),ch:distract(n,1,7,2).concat([n]).sort(function(x,y){return x-y})}})}
/* Level 4: Count the units (counts capped at 6, choices within 1..7; s4 alternates count and "Which row is laid right?") */
var L4C=[null,{n:R(1,3),kind:'count'},{n:R(2,4),kind:'count'},{n:R(3,5),kind:'count'},{n:R(4,6),kind:'mix',rn:R(3,6)}];
function rowSpan(type,n){return type==='good'?[0,n]:type==='gap'?[0,1.5*(n-1)+1]:type==='over'?[0,0.5*(n-1)+1]:[1,n+1]}
function cellX(type,i){return type==='gap'?1.5*i:type==='over'?0.5*i:type==='start'?i+1:i}
function l4Items(step){var c=L4C[step],out=[];
 c.n.forEach(function(n){out.push({kind:'count',n:n,ch:distract(n,1,7,2).concat([n]).sort(function(x,y){return x-y})})});
 if(c.kind==='mix'){c.rn.forEach(function(n){out.push({kind:'rows',n:n,rows:['good','gap','over']});out.push({kind:'rows',n:n,rows:['good','gap','over','start']})})}
 return out}
var L5C=[null,[0],R(1,5)];
function l5Choices(it){var set=[it.n];if(it.s>0)set.push(it.end);[it.n+1,it.n-1,it.n+2,it.n-2].forEach(function(x){if(set.length<3&&x>=1&&x<=10&&set.indexOf(x)<0)set.push(x)});return set}
function l5Items(step){var out=[];L5C[step].forEach(function(s){for(var n=1;s+n<=10;n++){var it={s:s,n:n,end:s+n};it.ch=l5Choices(it).sort(function(x,y){return x-y});out.push(it)}});return out}
/* ---------- session, bag and gentle ladder (memory only, resets on leaving) ---------- */
function newSession(lv){MS.s={pid:pid(),lv:lv||1,lad:{},bag:{},last:[],kinds:[],sides:[],ring:{},it:null,phase:'play',msg:'',n:0,l4alt:false};return MS.s}
function floorStep(){return 1}
function lad(){var s=MS.s;return s.lad[s.lv]||(s.lad[s.lv]={step:1,run:0,items:0,miss:0})}
function itemsFor(lv,step){return lv===1?l1Items(step):lv===2?l2Items(step):lv===3?l3Items(step):lv===4?l4Items(step):l5Items(step)}
function okItem(lv,it,s,step){var k=JSON.stringify(it);if(s.last.indexOf(k)>=0)return false;
 if(lv===1){if(it.ans!=='same'&&s.sides.length>=2&&s.sides.slice(-2).every(function(x){return x===it.ans}))return false;if(L1C[step].k.length>1&&s.kinds.length>=2&&s.kinds.slice(-2).every(function(x){return x===it.kind}))return false}return true}
function draw(lv,step){var s=MS.s,sub='';
 if(lv===4&&step===4){s.l4alt=!s.l4alt;sub=s.l4alt?'count':'rows'}
 var key=lv+'-'+step+(sub?'-'+sub:'');
 var pool=function(){var all=itemsFor(lv,step);return sub?all.filter(function(x){return x.kind===sub}):all};
 for(var t=0;t<2;t++){var bag=s.bag[key];if(!bag||!bag.length)bag=s.bag[key]=mix(pool());
  for(var i=bag.length-1;i>=0;i--){if(okItem(lv,bag[i],s,step))return bag.splice(i,1)[0]}s.bag[key]=null}
 var all=mix(pool()),prev=s.last.length?s.last[s.last.length-1]:null,alt=all.filter(function(x){return JSON.stringify(x)!==prev});return alt.length?alt[0]:all[0]}
function remember(lv,it){var s=MS.s;s.last.push(JSON.stringify(it));if(s.last.length>3)s.last.shift();if(lv===1){if(it.ans!=='same')s.sides.push(it.ans);s.kinds.push(it.kind)}}
function onMiss(){var s=MS.s,L=lad();s.it.missed=true;L.run=0;L.miss++;if(L.miss>=2){L.miss=0;s.it.example=true;if(L.step>1){L.step--;L.items=0}else if(s.lv>1)s.ring[s.lv-1]=1}}
function onWin(){var s=MS.s,L=lad();L.items++;if(s.it.missed)return;L.run++;L.miss=0;var top=STEPS[s.lv];
 if(L.run>=4&&L.items>=(L.step<top?4:6)){if(L.step<top){L.step++;L.run=0;L.items=0}else if(s.lv<5)s.ring[s.lv+1]=1}}
function make(lv,step){var it=JSON.parse(JSON.stringify(draw(lv,step)));remember(lv,it);
 if(lv===2){var o;do{o=mix(it.v.map(function(v,i){return i}))}while(sortedOrder(it,o));it.order=o;it.done=[]}
 if(lv===3){it.unit=rnd(0,2);it.placed=0;it.returns=0}
 if(lv===4&&it.kind==='rows'){it.rows=mix(it.rows);it.u=Math.min(U,Math.floor(300/(1.5*(it.n-1)+1)))}
 if(lv===4)it.unit=rnd(0,2);
 return it}
function sortedOrder(it,o){var vals=o.map(function(i){return it.v[i]});var up=vals.every(function(v,i){return !i||vals[i-1]<=v}),dn=vals.every(function(v,i){return !i||vals[i-1]>=v});return up||dn}
function newItem(){clearT();cancelDrag();var s=MS.s,L=lad();s.it=make(s.lv,L.step);s.it.step=L.step;s.it.missed=false;s.it.bad=[];s.it.example=false;s.phase='play';s.msg='';s.n++;
 if(s.lv===1&&!MS.demoDone&&L.step===1){MS.demoDone=true;s.phase='demo';s.msg='Watch';later(function(){if(MS.s!==s)return;chime();later(function(){if(MS.s===s&&s.phase==='demo'){s.phase='demodone';render()}},reduced()?0:1400)},reduced()?0:350)}}
function start(lv){var s=MS.s;s.lv=lv;s.ring[lv]=0;newItem()}
function win(){var s=MS.s;s.phase='won';s.msg='You got it!';chime();onWin()}
function miss(){var s=MS.s;s.msg="Let's look together.";onMiss()}
/* ---------- pictures ---------- */
var DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><pattern id="msPst" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.5" height="10" fill="'+INK+'" opacity=".4"/></pattern><pattern id="msPdt" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.2" fill="'+INK+'" opacity=".45"/></pattern><pattern id="msPds" width="14" height="8" patternUnits="userSpaceOnUse"><rect x="2" y="3" width="8" height="2.4" fill="'+INK+'" opacity=".45"/></pattern></defs></svg>';
function rib(x,y,w,h,i,cls){return '<g class="'+(cls||'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+FILL[i%4]+'" stroke="'+CREAM+'" stroke-width="2"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="url(#'+PAT[i%4]+')"/></g>'}
function startLine(h){return '<line x1="'+X0+'" y1="2" x2="'+X0+'" y2="'+(h-2)+'" stroke="'+GOLD+'" stroke-width="3" aria-hidden="true"/>'}
/* NF footprint: sole (ball, arch, heel) + 5 toes, ink INK. Row/lane cells (h>26) lift it so the count numeral stays clear. */
function x0c(cx,w,part){return cx-w/2+part/2} /* NF2: centre of the visible left half */
function footArt(cx,cy,w,h,part){var S=Math.min(w,h),dy=h>26?-0.075:0,F=function(n){return (+n).toFixed(2)};
 /* NF2: overlapped ('over') cells show only their left half; fit the foot, centred, inside that visible half. */
 if(part){var vw=Math.abs(part)-3;S=Math.min(S,vw/0.44);if(part>0)cx=x0c(cx,w,part);dy=0} /* NF4: part<0 = same small size, kept centred (last cell of a packed row) */
 var P=function(x,y){return F(cx+x*S)+' '+F(cy+(y+dy)*S)};
 /* NF5: fill the upper-left scoop under the big toe, then narrow the foot a little (x * 0.90). */
 /* NF6: smooth the upper-left shoulder into one rounded curve from the top of the sole down the left side (scoop stays filled), and scale the whole foot to 0.92. */
 var NX=0.90, NS=0.92;
 S=S*NS;
 var PX=function(x,y){return P(x*NX,y)};
 var sole='M'+PX(-.1942,-.0216)+'C'+PX(-.2097,.0446)+' '+PX(-.2025,.135)+' '+PX(-.17,.20)+'C'+PX(-.12,.30)+' '+PX(-.10,.36)+' '+PX(-.02,.37)+'C'+PX(.07,.38)+' '+PX(.12,.30)+' '+PX(.11,.20)+'C'+PX(.10,.10)+' '+PX(.17,.02)+' '+PX(.18,-.08)+'C'+PX(.19,-.17)+' '+PX(.10,-.21)+' '+PX(.02,-.20)+'C'+PX(-.02,-.205)+' '+PX(-.06,-.20)+' '+PX(-.0912,-.1838)+'C'+PX(-.1764,-.1394)+' '+PX(-.1724,-.1151)+' '+PX(-.1942,-.0216)+'Z';
 var toes=[[-.135,-.265,.050,.056],[-.035,-.305,.042,.048],[.048,-.30,.037,.043],[.12,-.278,.033,.038],[.18,-.242,.029,.033]].map(function(t){return [t[0]*NX,t[1],t[2]*NX,t[3]]});
 return '<path class="ms-foot" d="'+sole+'" fill="'+INK+'"/>'+toes.map(function(t){return '<ellipse class="ms-foot" cx="'+F(cx+t[0]*S)+'" cy="'+F(cy+(t[1]+dy)*S)+'" rx="'+F(t[2]*S)+'" ry="'+F(t[3]*S)+'" fill="'+INK+'"/>'}).join('')}
function leafArt(cx,cy,w,h){var f=function(n){return (+n).toFixed(2)},S=Math.min(w,h),r=S*0.28,ox=cx+S*0.03,oy=cy-S*0.03;
 var swS=Math.max(1.6,S*0.08),swV=Math.max(1.2,S*0.055);
 return '<path class="ms-leaf-stem" d="M'+f(ox-r*1.32)+' '+f(oy+r*1.32)+'L'+f(ox-r*0.85)+' '+f(oy+r*0.85)+'" fill="none" stroke="'+BROWN+'" stroke-width="'+f(swS)+'" stroke-linecap="round"/>'
  +'<path class="ms-leaf" d="M'+f(ox-r)+' '+f(oy+r)+'Q'+f(ox-r)+' '+f(oy-r)+' '+f(ox+r)+' '+f(oy-r)+'Q'+f(ox+r)+' '+f(oy+r)+' '+f(ox-r)+' '+f(oy+r)+'Z" fill="#527963" stroke="'+INK+'" stroke-width="'+f(Math.max(1,S*0.04))+'"/>'
  +'<path class="ms-leaf-vein" d="M'+f(ox-r*0.78)+' '+f(oy+r*0.78)+'L'+f(ox+r*0.72)+' '+f(oy-r*0.72)+'" fill="none" stroke="#ffe4a4" stroke-width="'+f(swV)+'" stroke-linecap="round"/>'}
function clipArt(cx,cy,w,h){var f=function(n){return (+n).toFixed(2)},S=Math.min(w,h),big=h<=26;
 var o=big?{xo:.33,xi:.12,half:.40,ib:.20,swk:.095,openO:.30,openI:.36,dy:-.02}:{xo:.24,xi:.09,half:.37,ib:.17,swk:.070,openO:.28,openI:.33,dy:-.06};
 var xl=cx-o.xo*S,xr=cx+o.xo*S,ro=(xr-xl)/2,x1=cx-o.xi*S,x2=cx+o.xi*S,mi=(x2-x1)/2,top=cy+(o.dy-o.half)*S,bot=cy+(o.dy+o.half)*S,bi=bot-o.ib*S,sw=Math.max(2,o.swk*S);
 var d='M'+f(xl)+' '+f(top+o.openO*S)+'V'+f(bot-ro)+'A'+f(ro)+' '+f(ro)+' 0 0 0 '+f(xr)+' '+f(bot-ro)
  +'V'+f(top+ro)+'A'+f((xr-x1)/2)+' '+f(ro)+' 0 0 0 '+f(x1)+' '+f(top+ro)
  +'V'+f(bi-mi)+'A'+f(mi)+' '+f(mi)+' 0 0 0 '+f(x2)+' '+f(bi-mi)+'V'+f(top+o.openI*S);
 return '<path class="ms-clip" d="'+d+'" fill="none" stroke="'+INK+'" stroke-width="'+f(sw)+'" stroke-linecap="round" stroke-linejoin="round"/>'}
function unitArt(k,x,y,w,h,part){var cx=x+w/2,cy=y+h/2;
 if(k===0)return footArt(cx,cy,w,h,part); /* art4: approved 5-toe footprint (step-narrow2) replaces the 4-toe stepArt */
 if(k===1)return leafArt(cx,cy,w,h);
 return clipArt(cx,cy,w,h)}
function cell(x,y,w,h,k,cls,lab,part){var ah=lab?h-10:h;return '<g class="'+(cls||'')+'"><rect x="'+(x+1)+'" y="'+y+'" width="'+(w-2)+'" height="'+h+'" rx="3" fill="#ffe4a4" stroke="'+BROWN+'" stroke-width="2"/>'+unitArt(k,x,y,w,ah,part)+(lab?'<text x="'+(x+w/2)+'" y="'+(y+h-3)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+INK+'">'+lab+'</text>':'')+'</g>'}
var IC={
 len:'<path d="M3 9h22M3 19h13" stroke-width="5"/>',
 hgt:'<path d="M9 26V4M19 26V13" stroke-width="5"/>',
 wt:'<path d="M14 4v20M4 8h20M4 8l-3 8h6zM24 8l-3 8h6zM8 26h12" stroke-width="2.4"/>',
 cap:'<path d="M8 6h12M9 6v17q0 3 3 3h4q3 0 3-3V6" stroke-width="2.6"/>',
 up:'<path d="M3 25h6v-7h6v-7h6V4" stroke-width="3"/>',
 down:'<path d="M3 4h6v7h6v7h6v7" stroke-width="3"/>',
 lay:'<rect x="2" y="17" width="8" height="8" rx="1.5" fill="#ffe4a4" stroke="'+BROWN+'" stroke-width="1.6"/><rect x="13" y="17" width="11" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2.5 2"/><rect x="13" y="4" width="9" height="7" rx="1.5" fill="#ffe4a4" stroke="'+BROWN+'" stroke-width="1.6"/><path d="M22 4.5q4 0 4 3.5v2q0 2-2.2 2H22" fill="#fff2d8" stroke="'+BROWN+'" stroke-width="1.5"/><path d="M4 6q5-2 7 5M8.2 10.2L11 11.5L11.8 8.3" fill="none" stroke="currentColor" stroke-width="2"/>',
 count:'<rect x="2" y="3" width="7" height="10" rx="1.5" fill="#ffe4a4" stroke="'+BROWN+'" stroke-width="1.6"/><rect x="10.5" y="3" width="7" height="10" rx="1.5" fill="#ffe4a4" stroke="'+BROWN+'" stroke-width="1.6"/><rect x="19" y="3" width="7" height="10" rx="1.5" fill="#ffe4a4" stroke="'+BROWN+'" stroke-width="1.6"/><text x="5.5" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" stroke="none">1</text><text x="14" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" stroke="none">2</text><text x="22.5" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" stroke="none">3</text>',
 ruler:'<path d="M2 10h24v10H2zM7 10v4M12 10v6M17 10v4M22 10v4" stroke-width="2"/>',
 edge:'<path d="M2 9h8v10H2zM10 9h8v10h-8zM18 9h8v10h-8z" stroke-width="2"/>',
 watch:'<path d="M2 14q12-12 24 0q-12 12-24 0z" stroke-width="2.4"/><circle cx="14" cy="14" r="4" fill="currentColor"/>'
};
function icon(k){return '<svg class="ms-ic" data-ms-ic="'+k+'" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</g></svg>'}
var TILE='<svg class="lamp-art63" data-original-art="measure206" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false"><circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/><g class="art-ink63"><rect x="18" y="26" width="58" height="14" rx="5" fill="#b5c5e7" stroke="#72583f" stroke-width="2"/><rect x="18" y="46" width="38" height="14" rx="5" fill="#ffe4a4" stroke="#72583f" stroke-width="2"/><rect x="16" y="66" width="68" height="14" rx="3" fill="#e6c48a" stroke="#72583f" stroke-width="2"/><path d="M24 66v6M32 66v4M40 66v6M48 66v4M56 66v6M64 66v4M72 66v6" stroke="#72583f" stroke-width="2"/><path d="M18 20v42" stroke="#c9902f" stroke-width="3" stroke-linecap="round"/></g></svg>';
var HAND_SVG='<g class="ms-tray-hand"><path d="M286 12v13m0 0l-4-4m4 4l4-4" fill="none" stroke="'+GOLD+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 286 18.5)"/><path d="M281 36v-12a3 3 0 0 1 6 0v7h2.5a2.8 2.8 0 0 1 2.8 2.8v1h1.5a2.6 2.6 0 0 1 2.6 2.6v4.6c0 4.5-3.4 8-8 8h-5c-4.2 0-7.4-3-8.2-7.2l-1.5-5.8a2.6 2.6 0 0 1 4.8-1.8l2.5 3.3z" fill="#fff2d8" stroke="'+BROWN+'" stroke-width="2" stroke-linejoin="round"/></g>';
var UNDO_SVG='<svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true" focusable="false"><path d="M11 8L5 13.5L11 19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 13.5H17C20.5 13.5 23 16 23 19.2C23 21.5 21.2 23 18.8 23H14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
/* ---------- level 1: compare ---------- */
function hitCls(v){var s=MS.s,it=s.it,c='ms-hit';if(it.bad.indexOf(v)>=0)c+=' ms-retry';if(s.phase==='won'&&it.won===v)c+=' ms-win';
 if((it.example||s.phase==='demo'||s.phase==='demodone')&&s.phase!=='won'&&v===correctOf(it))c+=' ms-hint';return c}
function correctOf(it){return MS.s.lv===1?it.ans:null}
function l1Scene(){var s=MS.s,it=s.it,k=it.kind,lo=Math.min(it.a,it.b),hi=Math.max(it.a,it.b),rep=it.missed||s.phase==='demodone'||it.example,dis=(s.phase==='demo'||s.phase==='demodone')?' disabled':'',h='';
 if(k==='len'){h='<div class="ms-rows">'+['a','b'].map(function(v,i){var n=it[v],ex='';
   if(rep&&it.a!==it.b){ex='<line x1="'+(X0+lo*U)+'" y1="2" x2="'+(X0+lo*U)+'" y2="54" stroke="'+GOLD+'" stroke-width="2" stroke-dasharray="4 3"/>';if(n===hi)ex+='<rect class="ms-extra" x="'+(X0+lo*U)+'" y="12" width="'+((hi-lo)*U)+'" height="32" rx="4" fill="none" stroke="'+GOLD+'" stroke-width="4"/>'}
   return '<button class="'+hitCls(v)+'" data-ms="pick" data-v="'+v+'" aria-label="'+esc(tt('Ribbon {n}',{n:num(i+1)}))+'"'+dis+'><svg viewBox="0 0 330 56" aria-hidden="true">'+startLine(56)+rib(X0,14,n*U,28,i)+ex+'</svg></button>'}).join('')+'</div>'}
 if(k==='hgt'){var G=218;h='<div class="ms-cols">'+['a','b'].map(function(v,i){var n=it[v],ph=n*22,ex='';
   if(rep&&it.a!==it.b){ex='<line x1="0" y1="'+(G-lo*22)+'" x2="150" y2="'+(G-lo*22)+'" stroke="'+GOLD+'" stroke-width="2" stroke-dasharray="4 3"/>';if(n===hi)ex+='<rect class="ms-extra" x="56" y="'+(G-hi*22)+'" width="38" height="'+((hi-lo)*22)+'" fill="none" stroke="'+GOLD+'" stroke-width="4"/>'}
   return '<button class="'+hitCls(v)+'" data-ms="pick" data-v="'+v+'" aria-label="'+esc(tt('Post {n}',{n:num(i+1)}))+'"'+dis+'><svg viewBox="0 0 150 230" aria-hidden="true"><line x1="0" y1="'+G+'" x2="150" y2="'+G+'" stroke="'+LINE+'" stroke-width="3"/>'+rib(58,G-ph,34,ph,i)+'<circle cx="75" cy="'+(G-ph-7)+'" r="7" fill="'+GOLD+'"/>'+ex+'</svg></button>'}).join('')+'</div>'}
 if(k==='wt')h=wtScene(rep,dis);
 if(k==='cap')h=capScene(rep,dis);
 if(L1C[it.step].t)h+='<div class="ms-nums"><button class="'+hitCls('same')+' ms-same" data-ms="pick" data-v="same"'+dis+'><b aria-hidden="true">=</b> '+esc(tt('Same'))+'</button></div>';
 return h}
function wtScene(rep,dis){var s=MS.s,it=s.it,on=it.on||{},both=on.a&&on.b,d=both?(it.b-it.a):0,ang=Math.max(-14,Math.min(14,4*d)),L=95,dy=L*Math.sin(ang*Math.PI/180),r=function(w){return 16*Math.cbrt(w)};
 var stone=function(x,y,w,sd){return '<g'+(sd&&it.wig===sd?' class="ms-wig" data-wig="'+it.wigN+'"':'')+'><circle cx="'+x+'" cy="'+(y-r(w))+'" r="'+r(w)+'" fill="#c9c3b8" stroke="'+CREAM+'" stroke-width="2"/><circle cx="'+(x-r(w)*.3)+'" cy="'+(y-r(w)*1.2)+'" r="3" fill="#8f877b"/><circle cx="'+(x+r(w)*.35)+'" cy="'+(y-r(w)*.7)+'" r="2.4" fill="#8f877b"/></g>'};
 var pan=function(side){var x=side==='a'?70:260,yy=(side==='a'?-dy:dy),py=120+yy;return '<g class="ms-pan" style="transform:translateY(0px)" data-dy="'+yy+'"><line x1="'+x+'" y1="'+(60+yy)+'" x2="'+x+'" y2="'+py+'" stroke="'+LINE+'" stroke-width="2"/><path d="M'+(x-48)+' '+py+'h96l-12 12h-72z" fill="#e6c48a" stroke="'+CREAM+'" stroke-width="2"/>'+(on[side]?stone(x,py,it[side],side):'')+'</g>'};
 var svg='<svg viewBox="0 0 330 220" aria-hidden="true"><path d="M165 60L150 196h30z" fill="#8f877b"/><rect x="120" y="196" width="90" height="10" rx="4" fill="'+LINE+'"/><line x1="70" y1="'+(60-dy)+'" x2="260" y2="'+(60+dy)+'" stroke="'+GOLD+'" stroke-width="6" stroke-linecap="round"/><circle cx="165" cy="60" r="7" fill="'+GOLD+'"/>'+pan('a')+pan('b')+(on.a?'':stone(70,210,it.a,'a'))+(on.b?'':stone(260,210,it.b,'b'))+'</svg>';
 return '<div class="ms-scale"><div class="ms-cols ms-over">'+['a','b'].map(function(v,i){return '<button class="'+hitCls(v)+'" data-ms="pick" data-v="'+v+'" aria-label="'+esc(tt('Stone {n}',{n:num(i+1)})+' · '+tt(i?'Right pan':'Left pan'))+'"'+dis+'></button>'}).join('')+'</div>'+svg+'</div>'}
function capScene(rep,dis){var s=MS.s,it=s.it;return '<div class="ms-cols">'+['a','b'].map(function(v,i){var c=it[v],k=Math.cbrt(c)/Math.cbrt(10),w=110*k,h=150*k,x=75-w/2,y=200-h,dots='';
  if(rep){var shown=it.pour?Math.min(c,it.pour):c;for(var j=0;j<shown;j++){dots+='<circle cx="'+(x+w*0.25+(j%2)*w*0.5)+'" cy="'+(196-12-Math.floor(j/2)*Math.min(26,(h-24)/5))+'" r="'+Math.max(4,Math.min(9,w/9))+'" fill="'+GOLD+'"/>'}}
  return '<button class="'+hitCls(v)+'" data-ms="pick" data-v="'+v+'" aria-label="'+esc(tt('Jar {n}',{n:num(i+1)}))+'"'+dis+'><svg viewBox="0 0 150 214" aria-hidden="true"><line x1="0" y1="202" x2="150" y2="202" stroke="'+LINE+'" stroke-width="3"/><path d="M'+(x+w*.15)+' '+y+'h'+(w*.7)+'v'+(h*.08)+'q'+(w*.15)+' '+(h*.05)+' '+(w*.15)+' '+(h*.2)+'V'+(200-6)+'q0 6 -6 6H'+(x+6)+'q-6 0 -6 -6V'+(y+h*.33)+'q0 -'+(h*.15)+' '+(w*.15)+' -'+(h*.25)+'z" fill="#b5c5e7" fill-opacity=".35" stroke="'+CREAM+'" stroke-width="3"/>'+dots+'</svg></button>'}).join('')+'</div>'}
function l1Pick(v){var s=MS.s,it=s.it;if(s.phase!=='play')return;
 if(it.kind==='wt'&&v!=='same'){it.on=it.on||{};if(!(it.on.a&&it.on.b)){if(it.on[v]){it.wig=v;it.wigN=(it.wigN||0)+1;return}it.on[v]=1;it.wig=null;return}}
 if(v===it.ans){it.won=v;if(it.kind==='wt')it.on={a:1,b:1};win()}else{it.bad.push(v);miss();if(it.kind==='wt')it.on={a:1,b:1};if(it.kind==='cap')pour()}}
function pour(){var s=MS.s,it=s.it,m=Math.max(it.a,it.b);it.pour=0;if(reduced()){it.pour=m;return}
 for(var j=1;j<=m;j++)(function(j){later(function(){if(MS.s!==s||s.it!==it)return;it.pour=j;tone(j-1);render()},350*j)})(j)}
/* ---------- level 2: order ---------- */
function l2Next(it){var left=it.v.filter(function(v,i){return it.done.indexOf(i)<0});return it.dir==='up'?Math.min.apply(null,left):Math.max.apply(null,left)}
function l2Scene(){var s=MS.s,it=s.it,want=s.phase==='play'?l2Next(it):null,ord=s.phase==='won'?it.order.slice().sort(function(a,b){return it.dir==='up'?it.v[a]-it.v[b]:it.v[b]-it.v[a]}):it.order;
 return '<div class="ms-rows ms-rows2">'+ord.map(function(i,row){var n=it.v[i],k=it.done.indexOf(i),bx=Math.min(X0+n*U+22,330-22),badge='';
  if(k>=0){var tie=it.done.some(function(j){return j!==i&&it.v[j]===n});badge='<circle cx="'+bx+'" cy="28" r="20" fill="'+GOLD+'"/><text x="'+bx+'" y="36" text-anchor="middle" font-size="22" font-weight="700" fill="'+INK+'">'+(tie?'=':'')+num(k+1)+'</text>'}
  var c='ms-hit';if(it.bad.indexOf(i)>=0&&k<0)c+=' ms-retry';if(s.phase==='won')c+=' ms-win';if(it.missed&&k<0&&n===want&&s.phase==='play')c+=' ms-hint';
  return '<button class="'+c+'" data-ms="pick" data-v="'+i+'" aria-label="'+esc(tt('Ribbon {n}',{n:num(row+1)}))+'"'+(k>=0||s.phase!=='play'?' disabled':'')+'><svg viewBox="0 0 330 56" aria-hidden="true">'+startLine(56)+rib(X0,14,n*U,28,i)+badge+'</svg></button>'}).join('')+'</div>'}
function l2Pick(v){var s=MS.s,it=s.it,i=+v;if(s.phase!=='play'||it.done.indexOf(i)>=0||!(i>=0&&i<it.v.length))return;
 if(it.v[i]===l2Next(it)){it.done.push(i);it.bad=[];s.msg='';if(it.done.length===it.v.length){it.won=1;win()}}else{it.bad=[i];s.msg="Let's look together.";if(!it.missed)onMiss();else it.missed=true}}
/* ---------- shared helpers for Count & Lay ---------- */
function countAlong(n){var s=MS.s,it=s.it;it.lit=0;if(reduced()){it.lit=n;render();for(var j=0;j<n;j++)tone(j);return}
 for(var j=1;j<=n;j++)(function(j){later(function(){if(MS.s!==s||s.it!==it)return;it.lit=j;tone(j-1);render()},350*j)})(j)}
function rowSvg(n,u,type,kind,lit,ring){var h=46,g='<svg viewBox="0 0 330 '+h+'" aria-hidden="true">'+startLine(h);
 for(var i=0;i<n;i++){var x=X0+cellX(type,i)*u;g+=cell(x,4,u,h-8,kind,lit&&i<lit?'ms-lit':'',lit&&i<lit?num(i+1):'',type==='over'?(i<n-1?u/2:-u/2):0)} /* art4: packed 'over' rows (Level 4 step 4): overlapped cells pass the visible u/2, last cell -u/2 = same small size, centred */
 if(ring){var a=type==='gap'?1:type==='over'?0.5:0,b=type==='gap'?1.5:type==='over'?1:1;g+='<rect class="ms-extra" x="'+(X0+a*u-3)+'" y="1" width="'+((b-a)*u+6)+'" height="'+(h-2)+'" rx="6" fill="none" stroke="'+GOLD+'" stroke-width="3"/>'}
 return g+'</svg>'}
function unitLabel(v,kind){var u=UNIT_SR[kind];return num(v)+' '+tt(v===1?u[0]:u[1])}
function numsRow(ch,kind){var s=MS.s,it=s.it;return '<div class="ms-nums">'+ch.map(function(v){var c='';if(it.bad.indexOf(v)>=0)c+=' ms-retry';if(s.phase==='won'&&it.won===v)c+=' ms-win';if(it.example&&s.phase==='play'&&v===it.n)c+=' ms-hint';
  var al=kind!=null?' aria-label="'+esc(unitLabel(v,kind))+'"':'';
  return '<button class="'+c+'" data-ms="num" data-v="'+v+'"'+al+(s.phase!=='play'?' disabled':'')+'>'+num(v)+(kind!=null?'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'+cell(0,0,24,24,kind)+'</svg>':'')+'</button>'}).join('')+'</div>'}
function numPick(v){var s=MS.s,it=s.it;v=+v;if(s.phase!=='play')return;if(s.lv===3&&it.placed<it.n)return;
 if(v===it.n){it.won=v;win()}else{if(it.bad.indexOf(v)<0)it.bad.push(v);miss();if(s.lv===5)hops(it.n);else countAlong(it.n)}}
/* ---------- level 3: lay the units ---------- */
function l3Cfg(it){var c=L3C[it.step];return {drag:c.drag,ghost:c.ghost,run:c.run,tol:0.5}}
function l3Scene(){var s=MS.s,it=s.it,c=l3Cfg(it),uw=it.uw,H=96,g='<svg class="ms-lay" viewBox="0 0 330 '+H+'" aria-hidden="true">'+startLine(H);
 g+=rib(X0,8,it.n*uw,26,2)+'<line x1="'+(X0+it.n*uw)+'" y1="2" x2="'+(X0+it.n*uw)+'" y2="'+H+'" stroke="'+CREAM+'" stroke-width="2" stroke-dasharray="3 3"/>';
 var hintOn=it.placed===0;
 for(var i=0;i<it.n;i++){var x=X0+i*uw;if(i<it.placed)g+=cell(x,44,uw,44,it.unit,it.lit&&i<it.lit?'ms-lit':'',(c.run||it.lit&&i<it.lit)?num(i+1):'');
  else if(c.ghost){var pulse=(!reduced()&&i===it.placed&&(hintOn||it.pulse))?'ms-ghostp':'';g+='<rect class="'+pulse+'" x="'+(x+1)+'" y="44" width="'+(uw-2)+'" height="44" rx="3" fill="none" stroke="'+LINE+'" stroke-width="2" stroke-dasharray="5 4"/>'}}
 g+='</svg>';var full=it.placed>=it.n;
 var trayCls='ms-hit ms-tray'+(hintOn?' ms-tray-hint':'');
 var tray=full?'':'<button class="'+trayCls+'" data-ms="tray" aria-label="'+esc(tt('Put the next one here'))+'"><svg viewBox="0 0 330 56" aria-hidden="true">'+[0,1,2].map(function(j){return cell(120+j*8,6+j*2,uw,42,it.unit)}).join('')+(hintOn?HAND_SVG:'')+'</svg></button>';
 var undoBtn=it.placed&&!full?'<div class="ms-tray-foot"><button class="ms-undo-btn" data-ms="undo" aria-label="'+esc(tt('Take one back'))+'">'+UNDO_SVG+'</button></div>':'';
 return '<div class="ms-layw" dir="ltr"><div class="ms-lane">'+g+'</div>'+tray+undoBtn+'</div>'+(full&&!it.counting?numsRow(it.ch,it.unit):'')}
function place(){var s=MS.s,it=s.it;if(s.phase!=='play'||it.placed>=it.n)return;it.placed++;it.pulse=0;tone(it.placed-1);if(it.placed>=it.n){it.counting=1;var n=it.n;it.lit=0;
 if(reduced()){it.lit=n;it.counting=0;s.msg='How long?';return}for(var j=1;j<=n;j++)(function(j){later(function(){if(MS.s!==s||s.it!==it)return;it.lit=j;tone(j-1);if(j===n){it.counting=0;s.msg='How long?'}render()},350*j)})(j)}}
function undo(){var s=MS.s,it=s.it;if(s.phase!=='play'||!it.placed||it.placed>=it.n)return;it.placed--}
function cancelDrag(){var d=MS.drag;if(!d)return;MS.drag=null;try{d.el.remove()}catch(e){}}
function dragStart(e){var s=MS.s;if(!s||s.lv!==3||s.phase!=='play'||MS.drag)return;var it=s.it,c=l3Cfg(it);if(!c.drag||it.placed>=it.n)return;var tray=e.target.closest('[data-ms="tray"]');if(!tray)return;
 var lane=document.querySelector('#games .ms-lay');if(!lane)return;var r=lane.getBoundingClientRect(),k=r.width/330,el=document.createElement('div');el.className='ms-float';el.style.width=(it.uw*k)+'px';el.style.height=(44*k)+'px';
 el.innerHTML='<svg viewBox="0 0 '+it.uw+' 44" aria-hidden="true">'+cell(0,0,it.uw,44,it.unit)+'</svg>';document.body.appendChild(el);
 MS.drag={id:e.pointerId,el:el,k:k,x0:e.clientX,y0:e.clientY,moved:false,it:it};try{tray.setPointerCapture(e.pointerId)}catch(x){}dragMove(e)}
function dragMove(e){var d=MS.drag;if(!d||e.pointerId!==d.id)return;if(Math.abs(e.clientX-d.x0)+Math.abs(e.clientY-d.y0)>8)d.moved=true;d.el.style.left=(e.clientX-d.it.uw*d.k/2)+'px';d.el.style.top=(e.clientY-22*d.k)+'px';d.el.style.visibility=d.moved?'visible':'hidden'}
function dragEnd(e){var d=MS.drag;if(!d||e.pointerId!==d.id)return;MS.drag=null;var s=MS.s,it=d.it;d.el.remove();if(!d.moved||!s||s.it!==it)return;MS.skipClick=performance.now();
 var lane=document.querySelector('#games .ms-lay');if(!lane)return;var r=lane.getBoundingClientRect(),k=r.width/330,lx=(e.clientX-r.left)/k-it.uw/2,ty=(e.clientY-r.top)/k-22;
 var slot=X0+it.placed*it.uw;if(drop(lx,ty,slot))place();else{it.returns=(it.returns||0)+1;if(it.returns>=3){it.pulse=1;it.returns=0}}render()}
function drop(lx,ty,slot){var it=MS.s.it,c=l3Cfg(it);return Math.abs(lx-slot)<=c.tol*it.uw&&Math.abs(ty-44)<=0.75*44&&it.placed<it.n}
/* ---------- level 4: count the units / which row is laid right ---------- */
function l4Scene(){var s=MS.s,it=s.it;if(it.kind==='count'){var t='<div class="ms-rows"><svg class="ms-obj" viewBox="0 0 330 44" aria-hidden="true">'+startLine(44)+rib(X0,8,it.n*U,28,1)+'</svg><button class="ms-hit" data-ms="help" aria-label="'+esc(tt('Row {n}',{n:num(1)}))+'">'+rowSvg(it.n,U,'good',it.unit,it.lit,0)+'</button></div>';return t+numsRow(it.ch,it.unit)}
 var u=it.u;return '<div class="ms-rows"><svg class="ms-obj" viewBox="0 0 330 44" aria-hidden="true">'+startLine(44)+rib(X0,8,it.n*u,28,1)+'</svg>'+it.rows.map(function(type,i){var c='ms-hit';if(it.bad.indexOf(type)>=0)c+=' ms-retry';if(s.phase==='won'&&type==='good')c+=' ms-win';if(it.example&&s.phase==='play'&&type==='good')c+=' ms-hint';
  return '<button class="'+c+'" data-ms="pick" data-v="'+type+'" aria-label="'+esc(tt('Row {n}',{n:num(i+1)}))+'"'+(s.phase!=='play'?' disabled':'')+'>'+rowSvg(it.n,u,type,it.unit,0,it.missed&&type!=='good')+'</button>'}).join('')+'</div>'}
function l4Pick(v){var s=MS.s,it=s.it;if(s.phase!=='play'||it.kind!=='rows'||it.rows.indexOf(v)<0)return;if(v==='good'){it.won=v;win()}else{if(it.bad.indexOf(v)<0)it.bad.push(v);miss()}}
/* ---------- level 5: ruler ---------- */
function hops(n){var s=MS.s,it=s.it;it.hop=0;if(reduced()){it.hop=n;for(var j=0;j<n;j++)tone(j);return}for(var j=1;j<=n;j++)(function(j){later(function(){if(MS.s!==s||s.it!==it)return;it.hop=j;tone(j-1);render()},350*j)})(j)}
function l5Scene(){var s=MS.s,it=s.it,g='<svg viewBox="0 0 330 150" aria-hidden="true">',x1=X0+it.s*U,x2=X0+it.end*U;
 g+=rib(x1,6,it.n*U,26,0)+'<path d="M'+x1+' 32V78M'+x2+' 32V78" stroke="'+GOLD+'" stroke-width="2"/><rect x="5" y="78" width="320" height="34" rx="4" fill="#e6c48a" stroke="'+CREAM+'" stroke-width="2"/>';
 for(var i=0;i<=10;i++){var x=X0+i*U,L=i%5===0?18:11;g+='<line x1="'+x+'" y1="78" x2="'+x+'" y2="'+(78+L)+'" stroke="'+INK+'" stroke-width="2"/><text x="'+x+'" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="'+INK+'">'+num(i)+'</text>'}
 for(var j=0;j<(it.hop||0);j++){var a=x1+j*U;g+='<path class="ms-hop" d="M'+a+' 74Q'+(a+U/2)+' 52 '+(a+U)+' 74" fill="none" stroke="'+GOLD+'" stroke-width="3"/><text x="'+(a+U/2)+'" y="'+(j%2?140:132)+'" text-anchor="middle" font-size="13" font-weight="700" fill="'+GOLD+'">'+num(j+1)+'</text>'}
 return '<button class="ms-hit" data-ms="help" aria-label="'+esc(tt('Ruler'))+'">'+g+'</svg></button>'+numsRow(it.ch,null)}
/* ---------- card ---------- */
var LVI={1:'len',2:'up',3:'lay',4:'count',5:'ruler'};
var LVL={1:'Compare',2:'Order',3:'Lay',4:'Count',5:'Ruler'};
function prompt(){var s=MS.s,it=s.it,k,w;if(s.phase==='demo'||s.phase==='demodone')return ['watch','Watch'];
 if(s.lv===1){k=it.kind;w={len:'Longer?',hgt:'Taller?',wt:'Heavier?',cap:'Holds more?'}[k]}
 if(s.lv===2){k=it.dir;w=it.dir==='up'?'Short to long':'Long to short'}
 if(s.lv===3){k=it.placed>=it.n?'count':'lay';w=it.placed>=it.n?'How long?':'Put them in a row.'}
 if(s.lv===4){k=it.kind==='count'?'count':'edge';w=it.kind==='count'?'How long?':'Which row is laid right?'}
 if(s.lv===5){k='ruler';w='How long?'}return [k,w]}
function render(){var g=$('games');if(!g)return;var s=MS.s;
 if(!s||s.pid!==pid()){clearT();cancelDrag();var lv=s&&s.pid===pid()?s.lv:1;newSession(lv);newItem()}s=MS.s;
 var act=document.activeElement,fk=act&&act.closest&&act.closest('#games [data-ms]')?act.getAttribute('data-ms')+'|'+(act.getAttribute('data-v')||''):'';
 var p=prompt(),scene=[null,l1Scene,l2Scene,l3Scene,l4Scene,l5Scene][s.lv]();
 var levels='<div class="ms-levels" role="group" aria-label="'+esc(tt('Levels'))+'">'+[1,2,3,4,5].map(function(n){return '<button data-ms="lv" data-v="'+n+'" class="'+(n===s.lv?'p':'')+(s.ring[n]&&n!==s.lv?' ms-offer':'')+'" aria-pressed="'+(n===s.lv)+'" aria-label="'+esc(tt('Level {n}',{n:num(n)})+' · '+tt(LVL[n]))+'">'+icon(LVI[n])+'<span class="ms-lv-n">'+num(n)+'</span><span class="ms-lv-lab">'+esc(tt(LVL[n]))+'</span></button>'}).join('')+'</div>';
 var body='<div class="l61game ms-game" data-ms-lv="'+s.lv+'" data-ms-step="'+s.it.step+'">'+DEFS+levels+'<p class="ms-prompt">'+icon(p[0])+'<span>'+esc(tt(p[1]))+'</span></p><div class="ms-scene" dir="ltr">'+scene+'</div><p id="msFeedback" role="status" aria-live="polite">'+esc(s.msg&&s.msg!=='Watch'&&s.msg!=='How long?'?tt(s.msg):'')+'</p>'+
  ((s.phase==='won'||s.phase==='demodone')?'<p><button class="p ms-next" data-ms="next">'+esc(tt('Next'))+'</button></p>':'')+'<p><button data-ms="back" data-games-back>'+esc(tt('Back to Games'))+'</button></p></div>';
 g.innerHTML=gCard(TILE.replace('class="lamp-art63"','class="lamp-art63 ms-title-art"')+' '+esc(tt('Measure')),body);var c=g.querySelector('.gcard');if(c)c.classList.add('l61card','ms-card');
 if(s.lv===1&&s.it.kind==='wt'&&!reduced())requestAnimationFrame(function(){});
 if(fk){var f=g.querySelector('[data-ms="'+fk.split('|')[0]+'"]'+(fk.split('|')[1]?'[data-v="'+fk.split('|')[1]+'"]':''));if(!f||f.disabled)f=g.querySelector('.ms-next')||g.querySelector('[data-ms="pick"]:not([disabled]),[data-ms="num"]:not([disabled]),[data-ms="tray"]');if(f)try{f.focus({preventScroll:true})}catch(e){}}}
function open(){GM.v='ms';MS.s=null;MS.demoDone=false;MS.openAt=performance.now();RENDER.games()}
function leave(){clearT();cancelDrag();MS.s=null;MS.demoDone=false}
function onClick(e){var b=e.target.closest&&e.target.closest('#games [data-ms]');if(!b||GM.v!=='ms'||!MS.s||b.disabled)return;if(performance.now()-MS.openAt<350)return;
 if(MS.skipClick&&performance.now()-MS.skipClick<400&&b.getAttribute('data-ms')==='tray')return;var a=b.getAttribute('data-ms'),v=b.getAttribute('data-v'),s=MS.s;
 if(a==='back'){leave();GM.v=null;return RENDER.games()}
 if(a==='lv'){start(+v)}else if(a==='next'){if(s.phase==='won'||s.phase==='demodone')newItem()}
 else if(a==='pick'){if(s.lv===1)l1Pick(v);else if(s.lv===2)l2Pick(v);else if(s.lv===4)l4Pick(v)}
 else if(a==='num'){numPick(v)}else if(a==='help'){if(s.lv===4&&s.it.kind==='count')countAlong(s.it.n);if(s.lv===5)hops(s.it.n)}
 else if(a==='tray'){place()}else if(a==='undo'){undo()}
 render()}
/* ---------- hooks ---------- */
document.addEventListener('click',onClick);
document.addEventListener('pointerdown',function(e){if(GM.v==='ms'&&e.isPrimary!==false)dragStart(e)});
document.addEventListener('pointermove',dragMove);document.addEventListener('pointerup',dragEnd);document.addEventListener('pointercancel',function(e){if(MS.drag&&e.pointerId===MS.drag.id)cancelDrag()});
root.addEventListener('resize',function(){cancelDrag()});
if(typeof CONTENT!=='undefined'&&CONTENT.includes(LANG)&&typeof GHUB!=='undefined'){var at=GHUB.findIndex(function(r){return r[0]==='lm'});GHUB.splice(at<0?GHUB.length:at+1,0,['ms',TILE,'Measure','Compare and measure',3,"pOpen71('ms')"])}
if(typeof P71!=='undefined')P71.actions.ms=open;
wrapG(RENDER,'games','_lpMS206Render',function(prev){return function(){if(GM.v==='ms'){if(typeof CONTENT==='undefined'||!CONTENT.includes(LANG)){GM.v=null;leave();return prev.apply(this,arguments)}
 try{pEnsure71('ms')}catch(e){}render();try{pDecorate71('games')}catch(e){}return}if(MS.s)leave();return prev.apply(this,arguments)}});
wrapG(root,'show','_lpMS206Show',function(prev){return function(id){if(id!=='games'&&MS.s)leave();return prev.apply(this,arguments)}});
wrapG(root,'switchP','_lpMS206Switch',function(prev){return function(){if(MS.s)leave();return prev.apply(this,arguments)}});
/* any leave path (show wraps may be replaced later): #games hidden = leave; resize is not a leave */
(function(){var g=$('games');if(!g||!root.MutationObserver)return;new MutationObserver(function(){if(g.classList.contains('hidden')&&MS.s)leave()}).observe(g,{attributes:true,attributeFilter:['class','hidden']})})();
MS._t={l1Items:l1Items,l2Items:l2Items,l3Items:l3Items,l4Items:l4Items,l5Items:l5Items,distract:distract,rowSpan:rowSpan,cellX:cellX,unitW:unitW,drop:drop,cell:cell,unitArt:unitArt,icon:icon,mapSavedLevel:mapSavedLevel,
 gen:function(lv,step,count){var keep=MS.s;newSession(lv);var out=[];for(var i=0;i<count;i++){var it=make(lv,step);out.push(it)}MS.s=keep;return out},STEPS:STEPS,l3Cfg:l3Cfg,LVI:LVI,LVL:LVL};
document.head.insertAdjacentHTML('beforeend','<style>.ms-card .ms-title-art{width:58px;height:58px;vertical-align:middle}.ms-card .ms-levels{display:flex;gap:6px;justify-content:center;max-width:346px;margin:10px auto}.ms-card .ms-levels button{flex:1 1 0;min-width:48px;max-width:66px;min-height:68px;padding:4px 2px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:.88rem;line-height:1.05}.ms-card .ms-levels .ms-ic{width:22px;height:22px;flex:0 0 auto}.ms-card .ms-levels .ms-lv-n{font-size:.88rem;font-weight:700;line-height:1}.ms-card .ms-levels .ms-lv-lab{font-size:.68rem;font-weight:700;line-height:1.05;white-space:nowrap}.ms-card .ms-levels button.ms-offer{box-shadow:0 0 0 3px #ffd97a;animation:msRing 1.6s ease 2}'+
'.ms-prompt{font-size:1.45rem;display:flex;align-items:center;justify-content:center;gap:8px;margin:8px 0;min-height:36px}.ms-scene{max-width:346px;margin:8px auto}.ms-rows{display:flex;flex-direction:column;gap:20px}.ms-rows2{gap:16px}.ms-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
'.ms-card .l61game .ms-hit{display:block;width:100%;padding:0!important;border:2px solid #3a4170;border-radius:14px;background:#1b1f38;min-height:56px;opacity:1}.ms-card .l61game .ms-hit:disabled{opacity:1}.ms-hit svg,.ms-obj,.ms-lay{display:block;width:100%;height:auto}'+
'.ms-card .l61game .ms-retry{border-style:dashed!important;border-color:#aab3e0!important}.ms-card .l61game .ms-win{border-color:#ffd97a!important;box-shadow:0 0 0 3px #ffd97a,0 0 16px rgba(255,217,122,.55);animation:msGlow 1.2s ease}.ms-card .l61game .ms-hint{border-color:#ffd97a!important;box-shadow:0 0 0 3px #ffd97a;animation:msGlow 1.2s ease}.ms-extra{animation:msFade 1.2s ease}'+
'.ms-nums{display:flex;gap:12px;justify-content:center;margin-top:16px;flex-wrap:wrap}.ms-card .l61game .ms-nums button{min-width:64px;min-height:56px;font-size:1.5rem;display:inline-flex;align-items:center;gap:6px;justify-content:center}.ms-card .l61game .ms-nums button:disabled{opacity:1}.ms-card .l61game .ms-same{font-size:1.1rem!important}.ms-same b{font-size:1.6rem}'+
'.ms-scale{position:relative}.ms-over{position:absolute;inset:0}.ms-card .l61game .ms-over .ms-hit{height:100%;background:transparent}.ms-lit rect{fill:#ffd97a}.ms-layw{display:flex;flex-direction:column;gap:10px}.ms-lane{position:relative;touch-action:none}.ms-card .l61game .ms-tray{touch-action:none}.ms-card .l61game .ms-tray-hint{border:2px dashed #ffd97a!important;box-shadow:0 0 0 2px rgba(255,217,122,.22)}.ms-tray-foot{display:flex;justify-content:flex-end;margin-top:2px}.ms-card .l61game .ms-undo-btn{width:48px;height:48px;min-width:48px;min-height:48px;padding:0!important;border-radius:50%;display:inline-flex;align-items:center;justify-content:center}.ms-float{position:fixed;z-index:50;pointer-events:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}.ms-float svg{width:100%;height:100%}.ms-ghostp{animation:msFade 1.2s ease 2;stroke:#ffd97a}'+
'.ms-card .ms-next{min-height:56px!important;min-width:140px;font-size:1.2rem}@keyframes msGlow{from{box-shadow:0 0 0 0 rgba(255,217,122,0)}to{box-shadow:0 0 0 3px #ffd97a,0 0 16px rgba(255,217,122,.55)}}@keyframes msFade{from{opacity:0}to{opacity:1}}@keyframes msRing{0%,100%{box-shadow:0 0 0 3px #ffd97a}50%{box-shadow:0 0 0 6px rgba(255,217,122,.4)}}'+
'.ms-wig{animation:msWig .6s ease-in-out;transform-box:fill-box;transform-origin:50% 100%}.ms-wig circle:first-child{stroke:#ffd97a}@keyframes msWig{0%,100%{transform:rotate(0)}20%{transform:rotate(-9deg)}45%{transform:rotate(7deg)}70%{transform:rotate(-4deg)}85%{transform:rotate(2deg)}}@media(prefers-reduced-motion:reduce){.ms-card *{animation:none!important;transition:none!important}}@media(max-width:440px){.ms-card .ms-levels{gap:4px}.ms-card .ms-levels button{padding:4px 1px!important}.ms-card .ms-levels .ms-lv-lab{font-size:.64rem}}</style>');
})(this);
