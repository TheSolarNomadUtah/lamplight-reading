/* fxfit.js — Lamp effects fitted to each companion's real silhouette (loads last, after v199.js).
   Ignacio (Dec 2): "make the Lamp effects show better on each one ... the comb jelly ripple can show a wave of
   color around the companion's outline. Most of them are the same size but a few are a little different."
   How: once per friend x stage x egg-fill x day/night, the friend's own SVG (glow, sparks, aura, ground shadow,
   plate and motion rings removed) is drawn into a small offscreen canvas. Its alpha gives the silhouette: box,
   mass centre, a distance map and a polar outline. That is cached, then every effect is placed from it:
     - Comb jelly ripple: a soft rainbow rim that hugs the outline (offset band from the distance map), with a
       slow wave of brightness travelling round it and the hues drifting the other way (CSS only, no JS frames).
     - Sleeping spiral / Bright core: the existing layer is centred on the body and scaled to its size.
     - Ember pulses: warm motes sit just outside the rim and breathe outward (the Lamp keeps its vent embers).
     - Glowing smoke: wisps rise from the top edge of the friend (the Lamp keeps its cap wisps).
     - Classic glow: the light and the hero glow are scaled to the body (centring stays with v175/v178).
   Reduced motion (system or Calm): no travel, no drift; static rim and motes. No outside requests: the
   silhouette is a blob: URL of the friend's own SVG and the rim mask is a blob: PNG. Original art only, no emoji. */
(function(){
'use strict';
if(typeof document==='undefined'||window.FXFIT)return;
var NS='http://www.w3.org/2000/svg';
var DROP='.il-glow,.il-sp,.fx2-norma,.il-sky-chip,.il-h,ellipse[cy="184"],ellipse[cy="185"],ellipse[cy="186"],.lamp73-plate,circle.il-p[fill="none"],.e-shadow,.e-glow,.cm-rings,.cm-ring,.cm-glint,.cm-lids,rect[fill="#120E18"]';
var R=288, PAD=.45;            /* mask resolution and margin round the svg frame (art overflows its viewBox) */
var cache={}, pending={}, urls=[];
var D_REF=155;                 /* median grown-friend size (max of box w/h) at a 200 px shell; scale 1 there */
function reduced(){try{if(typeof lampFxReduced89==='function'&&lampFxReduced89())return true}catch(e){}
 try{return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function night(sh){try{return document.documentElement.dataset.lookTheme==='dark'||document.documentElement.dataset.lookTheme==='contrast'||!!sh.closest('.lamp76-night')||document.body.classList.contains('bedtime')}catch(e){return false}}
function kindOf(svg){var k=svg.matches('[data-il-kind]')?svg:svg.querySelector('[data-il-kind]');return k?{kind:k.getAttribute('data-il-kind')||'',stage:k.getAttribute('data-il-stage')||'',look:k.getAttribute('data-il-look')||''}:{kind:'',stage:'',look:''}}
function keyOf(svg,sh){var k=kindOf(svg);return [k.kind,k.stage,k.look,svg.getAttribute('data-egg-fill')||'',svg.getAttribute('data-stage73')||'',night(sh)?'n':'d',svg.classList.contains('night')?'N':''].join('|')}

/* ---------- silhouette from the friend's own pixels ---------- */
function cleanClone(svg){
 var c=svg.cloneNode(true);
 /* drop what the page hides (CSS that will not reach the image) by walking live and clone together */
 var L=[svg].concat([].slice.call(svg.querySelectorAll('*'))),C=[c].concat([].slice.call(c.querySelectorAll('*')));
 var kill=[];
 if(L.length===C.length){for(var i=1;i<L.length;i++){var el=L[i];if(el.closest('defs,clipPath,mask,linearGradient,radialGradient,pattern,symbol,style'))continue;
  var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)kill.push(C[i]);
  else if(el.matches(DROP)||(el.matches('g.il-p[fill="none"],circle.il-p[fill="none"],path.il-p[fill="none"]')&&+(el.getAttribute('opacity')||1)<=.5))kill.push(C[i])}}   /* backdrop motifs (thin faint circles) are not the body */
 kill.forEach(function(n){if(n.parentNode)n.parentNode.removeChild(n)});
 c.querySelectorAll('.cm-body').forEach(function(b){var t=b.getAttribute('transform')||'';b.setAttribute('transform',t.replace(/rotate\([^)]*\)/,'').replace(/scale\([^)]*\)/,'').replace(/translate\(0 -?[\d.]+\)\s*$/,''))});
 var vb=svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.width?svg.viewBox.baseVal:{x:0,y:0,width:200,height:200};
 var X=vb.x-vb.width*PAD,Y=vb.y-vb.height*PAD,W=vb.width*(1+2*PAD),H=vb.height*(1+2*PAD);
 c.setAttribute('viewBox',X+' '+Y+' '+W+' '+H);c.setAttribute('width',R);c.setAttribute('height',R);c.setAttribute('xmlns',NS);
 c.removeAttribute('style');c.removeAttribute('class');c.setAttribute('overflow','visible');
 return {c:c,vb:vb,X:X,Y:Y,W:W,H:H};
}
function fromMask(a,vbx){
 /* a: Uint8 alpha R*R. Box (trimmed 0.2%), mass centre, distance map outside the shape, polar outline. */
 var n=0,sx=0,sy=0,n2=0,sx2=0,sy2=0,xs=[],ys=[],x,y,i;
 for(y=0;y<R;y++)for(x=0;x<R;x++){if(a[y*R+x]>=70){n++;sx+=x;sy+=y;xs.push(x);ys.push(y);if(a[y*R+x]>=150){n2++;sx2+=x;sy2+=y}}}
 if(n<40)return null;
 xs.sort(function(p,q){return p-q});ys.sort(function(p,q){return p-q});
 var pc=function(A,p){return A[Math.min(A.length-1,Math.floor(p*(A.length-1)))]};
 var b=[pc(xs,.002),pc(ys,.002),pc(xs,.998)+1,pc(ys,.998)+1];
 /* chamfer distance (3-4) from the shape, in mask px */
 var d=new Float32Array(R*R),INF=1e6;
 for(i=0;i<R*R;i++)d[i]=a[i]>=70?0:INF;
 for(y=0;y<R;y++)for(x=0;x<R;x++){i=y*R+x;if(!d[i])continue;var v=d[i];
  if(x>0)v=Math.min(v,d[i-1]+1);if(y>0){v=Math.min(v,d[i-R]+1);if(x>0)v=Math.min(v,d[i-R-1]+1.414);if(x<R-1)v=Math.min(v,d[i-R+1]+1.414)}d[i]=v}
 for(y=R-1;y>=0;y--)for(x=R-1;x>=0;x--){i=y*R+x;if(!d[i])continue;var w=d[i];
  if(x<R-1)w=Math.min(w,d[i+1]+1);if(y<R-1){w=Math.min(w,d[i+R]+1);if(x<R-1)w=Math.min(w,d[i+R+1]+1.414);if(x>0)w=Math.min(w,d[i+R-1]+1.414)}d[i]=w}
 /* polar outline round the box centre: farthest shape pixel per 5 degrees */
 var cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,pol=[];
 for(var k=0;k<72;k++){var th=k*Math.PI/36,dx=Math.cos(th),dy=Math.sin(th),rr=0;
  for(var r=0;r<R;r+=.5){x=Math.round(cx+dx*r);y=Math.round(cy+dy*r);if(x<0||y<0||x>=R||y>=R)break;if(a[y*R+x]>=70)rr=r}
  pol.push(rr)}
 /* mass centre of the opaque body (translucent wings, veils and glints count for the outline but not for where the weight is) */
 var om=n2>=40;
 return {box:b,mx:om?sx2/n2:sx/n,my:om?sy2/n2:sy/n,n:n,dist:d,pol:pol,pcx:cx,pcy:cy};
}
function rasterize(svg,key,done){
 if(cache[key]){done(cache[key]);return}
 if(pending[key]){pending[key].push(done);return}
 pending[key]=[done];
 var fin=function(g){cache[key]=g;var q=pending[key]||[];delete pending[key];q.forEach(function(f){try{f(g)}catch(e){}})};
 var cl;try{cl=cleanClone(svg)}catch(e){fin(geomFallback(svg));return}
 var url;try{url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(cl.c)],{type:'image/svg+xml'}))}catch(e){fin(geomFallback(svg));return}
 var img=new Image();
 img.onload=function(){var g=null;try{var cv=document.createElement('canvas');cv.width=cv.height=R;var x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,R,R);
   var id=x.getImageData(0,0,R,R).data,a=new Uint8Array(R*R);for(var i=0;i<R*R;i++)a[i]=id[i*4+3];
   g=fromMask(a);if(g){g.frame=cl;g.src='pixels'}}catch(e){g=null}
  URL.revokeObjectURL(url);fin(g||geomFallback(svg))};
 img.onerror=function(){URL.revokeObjectURL(url);fin(geomFallback(svg))};
 img.src=url;
}
/* Fallback when a browser will not let us read the pixels: the drawn shapes' own boxes, as an ellipse. */
function geomFallback(svg){
 try{var cl=cleanClone(svg),sr=svg.getBoundingClientRect(),vb=cl.vb,u=vb.width/sr.width,A=1e9,B=1e9,C=-1e9,D=-1e9;
  svg.querySelectorAll('path,ellipse,circle,polygon,rect,polyline').forEach(function(el){if(el.closest(DROP)||el.closest('defs,clipPath,mask'))return;var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.5)return;
   var r=el.getBoundingClientRect();if(!r.width||!r.height)return;A=Math.min(A,r.left);B=Math.min(B,r.top);C=Math.max(C,r.right);D=Math.max(D,r.bottom)});
  if(A>1e8)return null;
  var toM=function(px,py){return [((px-sr.left)*u+vb.x-cl.X)/cl.W*R,((py-sr.top)*u+vb.y-cl.Y)/cl.H*R]};
  var p=toM(A,B),q=toM(C,D),a=new Uint8Array(R*R),cx=(p[0]+q[0])/2,cy=(p[1]+q[1])/2,rx=(q[0]-p[0])/2,ry=(q[1]-p[1])/2;
  for(var y=0;y<R;y++)for(var x=0;x<R;x++){var e=((x-cx)/rx)*((x-cx)/rx)+((y-cy)/ry)*((y-cy)/ry);if(e<=1)a[y*R+x]=255}
  var g=fromMask(a);if(g){g.frame=cl;g.src='boxes'}return g}catch(e){return null}
}

/* ---------- geometry in shell-local CSS px ---------- */
function local(sh,svg,g){
 var shr=sh.getBoundingClientRect(),k=sh.offsetWidth?shr.width/sh.offsetWidth:1;if(!k)k=1;
 var sr=svg.getBoundingClientRect(),f=g.frame;
 var ox=(sr.left-shr.left)/k,oy=(sr.top-shr.top)/k,sw=sr.width/k,shh=sr.height/k;
 var s=sw/f.vb.width;                   /* css px per svg unit (square art, meet) */
 var m=f.W/R*s;                         /* css px per mask px */
 var mx=function(X){return ox+(f.X-f.vb.x)*s+X*m},my=function(Y){return oy+(f.Y-f.vb.y)*s+Y*m};
 var b=g.box;
 return {m:m,x0:mx(0),y0:my(0),size:R*m,box:[mx(b[0]),my(b[1]),mx(b[2]),my(b[3])],bw:(b[2]-b[0])*m,bh:(b[3]-b[1])*m,
  cx:mx((b[0]+b[2])/2),cy:my((b[1]+b[3])/2),mcx:mx(g.mx),mcy:my(g.my),pcx:mx(g.pcx),pcy:my(g.pcy),pol:g.pol.map(function(r){return r*m}),
  D:Math.max(b[2]-b[0],b[3]-b[1])*m,svgW:sw};
}

/* ---------- Comb jelly rim: offset band from the distance map, as a blob PNG mask ---------- */
var rimCache={};
function rimMask(key,g,gapPx,thPx,m,done){
 var rk=key+'|'+gapPx.toFixed(1)+'|'+thPx.toFixed(1)+'|'+m.toFixed(3);
 if(rimCache[rk]){done(rimCache[rk]);return}
 var cv=document.createElement('canvas');cv.width=cv.height=R;var x=cv.getContext('2d');var id=x.createImageData(R,R),p=id.data,d=g.dist;
 var g0=gapPx/m,t0=thPx/m,soft=Math.max(1,t0*.35);
 for(var i=0;i<R*R;i++){var v=d[i];var a=0;
  if(v>0){var rise=Math.min(1,Math.max(0,(v-g0+soft*.5)/soft)),fall=Math.min(1,Math.max(0,(g0+t0-v)/(t0*.75)));a=rise*fall*fall*(3-2*fall)}
  else{a=0}
  p[i*4]=p[i*4+1]=p[i*4+2]=255;p[i*4+3]=Math.round(a*255)}
 x.putImageData(id,0,0);
 var fin=function(u){rimCache[rk]=u;urls.push(u);done(u)};
 if(cv.toBlob)cv.toBlob(function(b){fin(b?URL.createObjectURL(b):cv.toDataURL())},'image/png');else fin(cv.toDataURL());
}

/* ---------- CSS ---------- */
var CSS=[
/* above the Lamp light (z 0), under the friend (the stage is z 2), so the friend always sits in front of its effect */
'.fxfit-layer{position:absolute;pointer-events:none;z-index:1}',
/* the old effects this file replaces stay in the DOM (older code looks them up) but are not drawn */
'.lamp73-shell.fxfit-jelly>.fx89-layer.fx89-jelly,.lamp76-hero.fxfit-jelly>.fx89-layer.fx89-jelly{visibility:hidden!important}',
'.lamp73-shell.fxfit-ember>.fx89-layer.fx89-ember,.lamp76-hero.fxfit-ember>.fx89-layer.fx89-ember{visibility:hidden!important}',
'.lamp73-shell.fxfit-smoke>.fx89-layer.fx89-smoke,.lamp76-hero.fxfit-smoke>.fx89-layer.fx89-smoke,.today64.fxfit-smoke>.lamp76-hero>.fx89-layer.fx89-smoke{visibility:hidden!important}',
/* rim */
'.fxfit-rim{z-index:4;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-size:100% 100%;mask-size:100% 100%;overflow:hidden;opacity:.92}',  /* above the friend halo so the band around thin arms is not washed out; the mask hole leaves the body clear */
'.lamp-fx-day>.fxfit-rim{filter:saturate(1.2)}',
'.fxfit-rim>.fxfit-wave,.fxfit-rim>.fxfit-wave>.fxfit-hue{position:absolute;border-radius:50%}',
'.fxfit-rim>.fxfit-wave{-webkit-mask-image:repeating-conic-gradient(from 0deg,rgba(0,0,0,.5) 0deg,#000 52deg,rgba(0,0,0,.5) 120deg);mask-image:repeating-conic-gradient(from 0deg,rgba(0,0,0,.5) 0deg,#000 52deg,rgba(0,0,0,.5) 120deg);animation:fxfit-turn 15s linear infinite}',
'.fxfit-rim>.fxfit-wave>.fxfit-hue{inset:0;background:conic-gradient(from 0deg,#e9708a,#ee9a55,#e6c040,#7cbf62,#4fb0c8,#7a86de,#c278cf,#e9708a);animation:fxfit-turn 42s linear infinite reverse}',
'.fxfit-night .fxfit-rim>.fxfit-wave>.fxfit-hue{background:conic-gradient(from 0deg,#ffb3c4,#ffcf9e,#fff0a6,#c2f0b0,#a6e6ff,#c4c0ff,#f2b8f0,#ffb3c4)}',
'.fxfit-night .fxfit-rim{mix-blend-mode:normal;opacity:.9;filter:saturate(1.15)}',  /* normal, not screen: screen over the gold halo washed the band off the arms */
'@keyframes fxfit-turn{to{transform:rotate(360deg)}}',
/* embers */
'.fxfit-embers>i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,var(--f81-tip,#FFF6D8),var(--f81-core,#FFE4A4) 38%,color-mix(in oklab,var(--f81-mid,#E6B454) 55%,transparent) 66%,transparent);opacity:0;animation:fxfit-ember var(--d,8s) ease-in-out var(--dl,0s) infinite}',
'.lamp-fx-day .fxfit-embers>i{background:radial-gradient(closest-side,#ffe08a,#f08a2c 42%,rgba(196,84,30,.6) 68%,transparent)}',
'@keyframes fxfit-ember{0%,100%{opacity:.22;transform:translate(0,0) scale(.7)}35%{opacity:.95}60%{opacity:.8;transform:translate(var(--ox),var(--oy)) scale(1)}85%{opacity:.25;transform:translate(calc(var(--ox)*1.6),calc(var(--oy)*1.6)) scale(.8)}}',
/* calm / reduced: nothing travels; rim and motes rest */
'.fxfit-still .fxfit-wave,.fxfit-still .fxfit-hue{animation:none!important}',
'.fxfit-on .fx89-layer.fx89-core{overflow:visible!important}',
'.fxfit-on:not(.fxfit-lamp) .fx111-core-soft{-webkit-mask-image:radial-gradient(circle closest-side,#000 52%,transparent 100%)!important;mask-image:radial-gradient(circle closest-side,#000 52%,transparent 100%)!important;-webkit-mask-size:100% 100%!important;mask-size:100% 100%!important;-webkit-mask-position:0 0!important;mask-position:0 0!important;-webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important;-webkit-mask-composite:source-over!important;mask-composite:add!important}',
'.fxfit-on.fxfit-lamp .fx111-core-soft{-webkit-mask-image:radial-gradient(circle closest-side,#000 60%,transparent 100%),linear-gradient(#000,#000)!important;mask-image:radial-gradient(circle closest-side,#000 60%,transparent 100%),linear-gradient(#000,#000)!important;-webkit-mask-size:100% 100%,calc(20% * var(--lx-s,1)) calc(28% * var(--lx-s,1))!important;mask-size:100% 100%,calc(20% * var(--lx-s,1)) calc(28% * var(--lx-s,1))!important;-webkit-mask-position:0 0,50% var(--lx-fp,47.2%)!important;mask-position:0 0,50% var(--lx-fp,47.2%)!important;-webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important;-webkit-mask-composite:xor!important;mask-composite:exclude!important}',   /* the Lamp's lantern glow fades out inside its box (no square edge); its face hole stays where the Lamp draws it */
'.fxfit-still .fxfit-embers>i{animation:none!important;opacity:.7;transform:none}',
'@media (prefers-reduced-motion:reduce){.fxfit-wave,.fxfit-hue{animation:none!important}.fxfit-embers>i{animation:none!important;opacity:.7}}',
'.reduce73 .fxfit-wave,.reduce73 .fxfit-hue{animation:none!important}.reduce73 .fxfit-embers>i{animation:none!important;opacity:.7}'
].join('\n');
function injectCss(){if(document.getElementById('fxfitcss'))return;var st=document.createElement('style');st.id='fxfitcss';st.textContent=CSS;(document.head||document.documentElement).appendChild(st)}

/* ---------- placing each effect ---------- */
function fxOf(sh){var h=sh.closest('.lamp76-hero');var a=(h&&h.getAttribute('data-fx89'))||sh.getAttribute('data-fx89');if(a)return a;
 var l=sh.querySelector(':scope>.fx89-layer')||(h&&h.querySelector(':scope>.fx89-layer'));if(!l)return 'classic';
 var m=/fx89-(spiral|core|ember|jelly|smoke)/.exec(l.className);return m?m[1]:'classic'}
function clearOwn(sh){sh.querySelectorAll(':scope>.fxfit-layer').forEach(function(n){n.remove()});
 var h=sh.closest('.lamp76-hero');if(h)h.querySelectorAll(':scope>.fxfit-layer').forEach(function(n){n.remove()});
 sh.classList.remove('fxfit-on','fxfit-jelly','fxfit-ember','fxfit-smoke','fxfit-night','fxfit-still','fxfit-lamp');
 if(h)h.classList.remove('fxfit-jelly','fxfit-ember','fxfit-smoke');
 var s=sh.__fxfitSmoke;if(s){s.stop();sh.__fxfitSmoke=null}}
function box(el,x,y,w,h){el.style.left=x.toFixed(1)+'px';el.style.top=y.toFixed(1)+'px';el.style.width=w.toFixed(1)+'px';el.style.height=h.toFixed(1)+'px'}
function placeRim(sh,G,key,g){
 var gap=Math.max(2.5,.03*G.D),th=Math.max(5,.065*G.D);  /* outer extent gap+th ~ .095 D; soft fall stays inside the 0.16 D gate band */
 rimMask(key,g,gap,th,G.m,function(u){
  if(!sh.isConnected)return;
  var el=sh.querySelector(':scope>.fxfit-rim');if(!el){el=document.createElement('div');el.className='fxfit-layer fxfit-rim';el.setAttribute('aria-hidden','true');
   el.innerHTML='<div class="fxfit-wave"><div class="fxfit-hue"></div></div>';sh.insertBefore(el,sh.querySelector(':scope>.lamp73-stage')||sh.firstChild)}
  box(el,G.x0,G.y0,G.size,G.size);
  el.style.webkitMaskImage=el.style.maskImage='url("'+u+'")';
  /* the wave turns round the body's box centre */
  var rr=Math.hypot(G.size,G.size),w=el.firstChild;box(w,G.cx-G.x0-rr/2,G.cy-G.y0-rr/2,rr,rr);
 });
}
function placeEmbers(sh,G){
 var el=document.createElement('div');el.className='fxfit-layer fxfit-embers';el.setAttribute('aria-hidden','true');
 var N=G.D<90?9:G.D<130?12:13,sz=Math.max(8.5,Math.min(16,.095*G.D)),off=Math.max(3,.05*G.D),html='';
 /* motes round the upper rim, from the leftmost to the rightmost point of the outline (over the top), so the ring's
    width is the body's width whatever the shape (tails, wings, horns) */
 var tL=0,tR=0,bl=-1e9,br=-1e9;
 for(var q=0;q<72;q++){var a0=q*Math.PI/36,xx=Math.cos(a0)*G.pol[q];if(-xx>bl){bl=-xx;tL=a0}if(xx>br){br=xx;tR=a0}}
 var d1=tL*180/Math.PI-360,d2=tR*180/Math.PI;if(d2>180)d2-=360;
 for(var i=0;i<N;i++){var th=(d1+(d2-d1)*i/(N-1))*Math.PI/180;
 var k=Math.round(((th%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(Math.PI/36))%72,r=G.pol[k]+off;
  var x=G.pcx+Math.cos(th)*r,y=G.pcy+Math.sin(th)*r,ox=Math.cos(th)*off*1.1,oy=Math.sin(th)*off*1.1-off*.6;
  html+='<i style="left:'+(x-sz/2).toFixed(1)+'px;top:'+(y-sz/2).toFixed(1)+'px;width:'+sz.toFixed(1)+'px;height:'+sz.toFixed(1)+'px;--ox:'+ox.toFixed(1)+'px;--oy:'+oy.toFixed(1)+'px;--d:'+(7+(i*37%5)).toFixed(1)+'s;--dl:-'+((i*2.9)%9).toFixed(1)+'s"></i>'}
 el.innerHTML=html;box(el,0,0,sh.offsetWidth||200,sh.offsetHeight||200);el.style.overflow='visible';
 sh.insertBefore(el,sh.querySelector(':scope>.lamp73-stage')||sh.firstChild);
}
function noise(x,y){if(typeof lampFxNoise89==='function')return lampFxNoise89(x,y);return .5+.25*Math.sin(x*3.1+y*1.7)+.25*Math.sin(x*1.3-y*2.3)}
function placeSmoke(sh,G){
 var hero=sh.closest('.lamp76-hero')||sh.parentElement||sh;
 var shr=sh.getBoundingClientRect(),hr=hero.getBoundingClientRect();
 var k=sh.offsetWidth?shr.width/sh.offsetWidth:1;if(!k)k=1;
 var glow=hero.querySelector(':scope>.lamp76-glow');
 var gr=glow?glow.getBoundingClientRect():shr;
 var sox=(shr.left-hr.left)/k,soy=(shr.top-hr.top)/k;
 var gx=(gr.left-hr.left)/k,gy=(gr.top-hr.top)/k,gw=gr.width/k,gh=gr.height/k;
 var fade=Math.max(32,.2*Math.min(gw,gh||G.D));
 /* cover the glow plus a fade margin; use the card space above the glow so wisps can fade out instead of hitting a short lid (a 90 px canvas flush with the glow top still clipped at 1280) */
 var x0=Math.min(gx-fade*.4,sox+G.cx-Math.max(120,G.bw*1.2));
 var x1=Math.max(gx+gw+fade*.4,sox+G.cx+Math.max(120,G.bw*1.2));
 var y1=soy+G.box[1]+G.bh*.22;
 var card=hero.closest('.today64,.card')||hero,cr=card.getBoundingClientRect();
 var topLimit=(cr.top-hr.top)/k+2;
 var y0=Math.max(topLimit,gy-fade*1.15);
 var W=Math.max(140,x1-x0),H=Math.max(130,y1-y0);
 var cv=document.createElement('canvas');cv.className='fxfit-layer fxfit-smoke';cv.setAttribute('aria-hidden','true');
 var dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 box(cv,x0,y0,W,H);cv.style.zIndex='1';cv.style.overflow='visible';
 /* sit on the hero, which is unclipped, so the plume is not boxed by the 200 px shell */
 (hero).insertBefore(cv,hero.querySelector('.lamp73-figure')||hero.firstChild);
 var edgeY=function(x){var best=1e9;for(var q=0;q<72;q++){var th=q*Math.PI/36;if(Math.sin(th)>-.05)continue;var px=G.pcx+Math.cos(th)*G.pol[q],py=G.pcy+Math.sin(th)*G.pol[q];if(Math.abs(px-x)<G.bw*.06&&py<best)best=py}return best<1e8?best:G.box[1]};
 var em=[];for(var j=0;j<5;j++){var dx=G.bw*(.06+.085*j),yy=Math.min(edgeY(G.cx-dx),edgeY(G.cx+dx))+G.bh*.03;em.push([dx*dpr,(soy+yy-y0)*dpr])}
 var ctx=cv.getContext('2d');if(!ctx)return;
 var still=reduced(),nt=night(sh),ps=[],S=dpr*Math.max((!nt&&gw>=300)?1.1:.7,Math.min(1.3,G.D/D_REF)),cxd=(sox+G.cx-x0)*dpr;  /* wise aura is 340 px; a small friend's 0.7–0.9 scale left the plume too faint on the day page */
 var seed=7;var rnd=function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
 var mk=function(fresh){var e=em[Math.floor(rnd()*em.length)];return {dx:e[0],y:e[1],vx:(rnd()-.5)*.32,vy:-.22-rnd()*.22,age:fresh?0:rnd(),life:1,sz:(12+rnd()*9)*S,t:rnd()*9,oy:(rnd()-.5)*18*S,sr:.68+rnd()*.5,oa:.62+rnd()*.45,sx:.8+rnd()*.3}};
 for(var i=0;i<(still?8:(nt?15:(gw>=300?16:14)));i++)ps.push(mk(false));
 var hex=function(c){c=String(c||'').trim();return c[0]==='#'&&c.length===7?[1,3,5].map(function(i){return parseInt(c.slice(i,i+2),16)}):null};
 var cs=getComputedStyle(sh),cols=[hex(cs.getPropertyValue('--f81-core'))||[255,228,164],hex(cs.getPropertyValue('--f81-tip'))||[255,246,216],hex(cs.getPropertyValue('--f81-halo'))||[219,176,107]];
 if(!nt)cols=(gw>=300)?[[248,192,108],[252,214,156],[242,186,120]]:[[255,214,140],[255,232,190],[236,176,96]];   /* the wise stage's own peach aura sits over the plume and veils it, so only there the wisps are a step deeper to keep the same contrast; every other stage stays pale peach */else cols=[[255,232,176],[255,218,148],[255,204,128]];   /* night: warm lamplight, not a gray-white block; day swatches unchanged */
 var Wd=cv.width,Hd=cv.height,raf=0,last=0,frames=[],dead=false;
 var fadePx=fade*dpr,okG=gw>=40&&gh>=40,gxd=((okG?gx+gw/2:sox+G.cx)-x0)*dpr,gyd=((okG?gy+gh/2:soy+G.cy)-y0)*dpr,gR=Math.max(Math.max(gw,gh)/2,G.D*.8)*dpr,innerR=gR*.85,outerR=gR*1.12,ySrc=em[2]?em[2][1]:Hd*.7;
 var fadeAt=function(x,y){var eX=Math.min(x,Wd-x)/fadePx,eY=y/(fadePx*1.15),eB=(Hd-y)/fadePx,e=Math.min(eX,eY,eB);if(e<0)e=0;if(e>1)e=1;e=e*e*(3-2*e);
  var rr=Math.hypot(x-gxd,y-gyd),rad=1;if(gR>0){if(rr>=outerR)rad=0;else if(rr>innerR){rad=1-(rr-innerR)/(outerR-innerR);rad=rad*rad*(3-2*rad)}}
  return e*rad};
 var puff=function(x,y,r,al,c){var fa=fadeAt(x,y);if(fa<.02)return;al*=fa;var mid=nt?.5:(gw>=300?.68:.55);var blob=function(bx,by,br,ba){if(br<2||ba<.004)return;br=Math.min(br,22*dpr);var gr=ctx.createRadialGradient(bx,by,0,bx,by,br);gr.addColorStop(0,'rgba('+c+','+ba+')');gr.addColorStop(.32,'rgba('+c+','+(ba*mid)+')');gr.addColorStop(.7,'rgba('+c+','+(ba*.14)+')');gr.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=gr;ctx.fillRect(bx-br,by-br,br*2,br*2)};blob(x,y,r,al);blob(x+r*.34,y-r*.22,r*.6,al*.5);blob(x-r*.3,y+r*.16,r*.5,al*.4);blob(x+r*.08,y-r*.48,r*.44,al*.34);blob(x-r*.4,y-r*.2,r*.4,al*.28)};
 var draw=function(step){ctx.clearRect(0,0,Wd,Hd);
  for(var i=0;i<ps.length;i++){var p=ps[i];
   if(step){p.t+=.006*step;p.age+=.0026*step;var nx=noise(p.dx*.01,p.t),ny=noise(p.y*.01+3,p.t);p.vx+=(nx-.5)*.05*step;p.vy+=(ny-.5)*.025*step-.004*step;p.vx*=.96;p.vy*=.97;p.dx+=p.vx*step*dpr;p.y+=p.vy*step*dpr;
    if(p.age>=p.life||p.y<-p.sz||fadeAt(cxd,p.y)<.015){ps[i]=mk(true);continue}}
   var kk=Math.min(1,p.age/p.life),r=p.sz*(1+kk*1.1);
   var al=(nt?.95:.95)*Math.sin(Math.max(.05,kk)*Math.PI)*Math.max(0,Math.min(1,(p.y-r*.55)/(Hd*.28)));if(al<.004)continue;var c=cols[i%3];
   var rise=Math.max(0,Math.min(1,(ySrc-p.y)/Math.max(24*dpr,ySrc*.9))),tap=1-.42*rise,sw=Math.sin((p.t||0)*1.2+p.y*.03)*5*S;
   puff(cxd-p.dx*tap+sw,p.y,r,al,c);puff(cxd+p.dx*(p.sx||1)*tap+sw*.5,p.y+(p.oy||0),r*(p.sr||1),al*(p.oa||1),c)}};
 var btop=(soy+G.box[1]-y0)*dpr;var pose=function(){seed=7;ps=[];var n=still?8:(nt?15:(gw>=300?16:14));var minY=fadePx*1.2;for(var i=0;i<n;i++){var p=mk(false);p.age=.2+.6*((i*.37)%1);p.y=Math.max(minY,p.y-(.06*Hd+p.age*48*dpr));var rr=p.sz*(1+p.age*1.1);p.y=Math.min(p.y,btop+G.bh*.26*dpr-rr*.9);ps.push(p)}};   /* resting pose keeps every puff's lower edge in the body's top quarter */
 var paused=function(){try{var a=document.getAnimations();return a.length>0&&a.every(function(x){return x.playState==='paused'})}catch(e){return false}};
 var froze=false;
 var loop=function(t){if(dead)return;if(!cv.isConnected){dead=true;return}raf=requestAnimationFrame(loop);
  if(document.hidden||!cv.getClientRects().length)return;
  if(paused()&&!window.__fxfitSmokeLive){if(!froze){pose();froze=true}draw(0);return}froze=false;
  if(last&&t-last<33)return;
  var dt=last?Math.min(50,t-last):33;if(last){frames.push(t-last);if(frames.length>48)frames.shift();
   if(frames.length>=30){var md=frames.slice().sort(function(a,b){return a-b})[Math.floor(frames.length/2)];if(md>52){dead=true;cancelAnimationFrame(raf);draw(0);return}}}
  last=t;draw(dt/16.67)};
 if(still){pose();draw(0)}else raf=requestAnimationFrame(loop);
 sh.__fxfitSmoke={stop:function(){dead=true;if(raf)cancelAnimationFrame(raf)}}
}
/* fit an existing layer (spiral, core) or the classic light: centre its drawn content on the body, scale to it.
   The anchor is the content's own centre: the spiral ring's centre group, the core's middle disc, the flame. Scale goes on
   the individual `scale` property about that anchor; then the anchor is measured again on screen and the translate
   corrected, so whatever older transforms the layer carries, the anchor lands on the target. */
function anchorOf(el){
 var c=el.querySelector('.fx2-ctr');if(c&&c.getScreenCTM){var m=c.getScreenCTM();if(m)return {x:m.e,y:m.f}}
 var n=el.querySelector(':scope>.fx89-mid')||el.querySelector(':scope>ellipse.halo')||el;var r=n.getBoundingClientRect(),px=.5,py=.5;
 if(n.classList&&n.classList.contains('fx89-mid')){var m2=/at ([\d.]+)% ([\d.]+)%/.exec(getComputedStyle(n).backgroundImage||'');if(m2){px=+m2[1]/100;py=(+m2[2]/100+.5)/2}}   /* where the light is drawn in the piece, halfway to the layer's middle: the shell and hot discs round it sit at 50%, so the whole glow (what the eye reads as the core) centres on the target */
 return {x:r.left+px*r.width,y:r.top+py*r.height}}
/* v179 owns these layers' translate (.v179t{translate:var(--v179t)!important}), so the move is written there too */
function getT(el){var v=el.classList.contains('v179t')?el.style.getPropertyValue('--v179t'):el.style.translate;v=(v||'').trim().split(/\s+/);return [parseFloat(v[0])||0,parseFloat(v[1])||0]}
function setT(el,x,y){var v=x.toFixed(2)+'px '+y.toFixed(2)+'px';if(el.classList.contains('v179t'))el.style.setProperty('--v179t',v);else el.style.translate=v;el.__fxfitMine=v}
function rawT(el){return (el.classList.contains('v179t')?el.style.getPropertyValue('--v179t'):el.style.translate||'').trim()}
function fitLayer(sh,el,tx,ty,s){
 if(!el)return;
 var nested=!!(el.parentElement&&el.parentElement.closest('[data-fxfit]'));if(nested)s=1;
 var shr=sh.getBoundingClientRect(),k=sh.offsetWidth?shr.width/sh.offsetWidth:1;if(!k)k=1;
 el.style.removeProperty('scale');if(rawT(el)!==el.__fxfitMine)el.__fxfitBase=getT(el);
 var a=anchorOf(el),er=el.getBoundingClientRect();
 el.style.transformOrigin=((a.x-er.left)/k).toFixed(2)+'px '+((a.y-er.top)/k).toFixed(2)+'px';
 if(Math.abs(s-1)>.01)el.style.scale=s.toFixed(3);
 for(var it=0;it<3;it++){a=anchorOf(el);var dx=tx-(a.x-shr.left)/k,dy=ty-(a.y-shr.top)/k;if(Math.abs(dx)<.25&&Math.abs(dy)<.25&&it)break;
  var cur=getT(el);setT(el,cur[0]+dx,cur[1]+dy)}
 el.setAttribute('data-fxfit','1');
}
/* the Bright core flame keeps its designed place over the core: it gets the core layer's own move and scale */
function copyFit(from,to){if(!from||!to||!from.__fxfitBase)return;
 if(rawT(to)!==to.__fxfitMine)to.__fxfitBase=getT(to);
 var a=from.__fxfitBase,b=getT(from),c=to.__fxfitBase;
 setT(to,c[0]+b[0]-a[0],c[1]+b[1]-a[1]);
 to.style.transformOrigin=from.style.transformOrigin;if(from.style.scale)to.style.scale=from.style.scale;else to.style.removeProperty('scale');
 to.setAttribute('data-fxfit','1')}

/* LampKeep (lamp_keep.min.js) cuts every line of text out of the Spiral layer with a soft ~10 px mask, so a bead that
   falls on the friend's name or the two lines under it vanishes and the visible ring looks off-centre (the v200 bug).
   Shrink the ring about its centre just enough to leave ~16 px of air round the nearest text. */
function clearText(sh,el,s){
 try{var box=el.closest('#hub,dialog,.lamp73-dialog')||document.body,rg=document.createRange(),w=document.createTreeWalker(box,4),n,texts=[];
  while(n=w.nextNode()){var pe=n.parentElement;if(!pe||!/\S/.test(n.data)||pe.closest('svg,style,script,.fx89-layer,.fxfit-layer,.lcx-layer'))continue;rg.selectNodeContents(n);var rs=rg.getClientRects();for(var i=0;i<rs.length;i++)if(rs[i].width&&rs[i].height)texts.push(rs[i])}
  var spin=el.querySelector('.fx2-spin'),ctr=el.querySelector('.fx2-ctr');if(!spin||!ctr)return s;var bb=spin.getBBox(),m=ctr.getScreenCTM();if(!bb||!m)return s;
  var Ru=Math.max(Math.abs(bb.x),Math.abs(bb.x+bb.width),Math.abs(bb.y),Math.abs(bb.y+bb.height))+1.2,k=Math.hypot(m.a,m.b),R=Ru*k,cx=m.e,cy=m.f;if(!(R>0))return s;
  var R1=R/(s||1),out=s;
  for(var j=0;j<texts.length;j++){var r=texts[j],dx=Math.max(r.left-cx,0,cx-r.right),dy=Math.max(r.top-cy,0,cy-r.bottom),d=Math.hypot(dx,dy);if(d<R1*s*.3)continue;out=Math.min(out,(d-16)/R1)}
  var G=sh.__fxfitG,kk2=sh.offsetWidth?sh.getBoundingClientRect().width/sh.offsetWidth:1,flo=.45;
  if(G&&G.D)flo=Math.max(flo,Math.min(s||1,(.56*G.D*(kk2||1))/R1));   /* never smaller than the body plus a visible rim: the text holes may then cut it, but it stays centred */
  return Math.max(flo,Math.round(out*100)/100)}catch(e){return s}}
var D_CLAMP=[.62,1.32];
function sOf(G){return Math.max(D_CLAMP[0],Math.min(D_CLAMP[1],G.D/(D_REF*(G.svgW/196))))}
function apply(sh){
 var svg=sh.querySelector('svg.lamp73-svg');if(!svg||!sh.isConnected)return;
 if((sh.offsetWidth||0)<90)return;                     /* chips and 44 px friends keep the plain look */
 var fx=fxOf(sh),key=keyOf(svg,sh),kd=svg.classList.contains('egg199')?'egg':kindOf(svg).kind;
 var sig=key+'|'+fx+'|'+sh.offsetWidth+'|'+Math.round(svg.getBoundingClientRect().width)+'|'+(reduced()?1:0);
 if(sh.__fxfitSig===sig&&sh.querySelector(':scope>.fxfit-layer,[data-fxfit]'))return refit(sh,fx);
 rasterize(svg,key,function(g){
  if(!g||!sh.isConnected||sh.querySelector('svg.lamp73-svg')!==svg)return;
  var G=local(sh,svg,g);sh.__fxfitG=G;sh.__fxfitSig=sig;
  clearOwn(sh);sh.classList.add('fxfit-on');if(kd==='lamp')sh.classList.add('fxfit-lamp');if(night(sh))sh.classList.add('fxfit-night');if(reduced())sh.classList.add('fxfit-still');
  sh.setAttribute('data-fxfit-src',g.src);
  var h=sh.closest('.lamp76-hero');
  if(fx==='jelly'){sh.classList.add('fxfit-jelly');if(h)h.classList.add('fxfit-jelly');placeRim(sh,G,key,g)}
  else if(fx==='ember'&&kd!=='lamp'){sh.classList.add('fxfit-ember');if(h)h.classList.add('fxfit-ember');placeEmbers(sh,G)}
  else if(fx==='smoke'){sh.classList.add('fxfit-smoke');if(h)h.classList.add('fxfit-smoke');
   try{(h||sh).querySelectorAll('.fx89-layer.fx89-smoke').forEach(function(l){if(typeof lampFxSmokeStop89==='function')lampFxSmokeStop89(l)})}catch(e){}
   placeSmoke(sh,G)}
  refit(sh,fx);
  [500,1400,3200].forEach(function(ms){setTimeout(function(){try{if(sh.isConnected&&sh.__fxfitSig===sig)refit(sh,fx)}catch(e){}},ms)});
 });
}
function refit(sh,fx){
 var G=sh.__fxfitG;if(!G)return;var sv=sh.querySelector('svg.lamp73-svg');if(!sv)return;var s=sOf(G),kd=sv.classList.contains('egg199')?'egg':kindOf(sv).kind,h=sh.closest('.lamp76-hero');
 if(fx==='classic'&&kd!=='egg'){
  /* the light and the hero glow: centred across the body, scaled to it (a little: the glow is the room's light too) */
  var sc=Math.max(.85,Math.min(1.4,s)),lt=sh.querySelector(':scope>svg.lamp-fx-light');
  if(lt){var ha=anchorOf(lt),shr=sh.getBoundingClientRect(),k=sh.offsetWidth?shr.width/sh.offsetWidth:1;fitLayer(sh,lt,G.mcx,(ha.y-shr.top)/(k||1),sc)}
  return}
 if(kd==='lamp'){                          /* the Lamp keeps its lantern spiral, core and vent embers (window, vents, cap); only the ring may shrink to clear the text */
  if(fx==='spiral'){var ll=sh.querySelector('.fx89-layer.fx89-spiral')||(h&&h.querySelector('.fx89-layer.fx89-spiral'));
   if(ll){ll.style.removeProperty('scale');var an=anchorOf(ll),sr=sh.getBoundingClientRect(),kk=sh.offsetWidth?sr.width/sh.offsetWidth:1,s3=clearText(sh,ll,1);
    fitLayer(sh,ll,G.cx,G.cy,Math.min(1,s3))}}
  return}
 if(fx==='spiral'){var l=sh.querySelector('.fx89-layer.fx89-spiral')||(h&&h.querySelector('.fx89-layer.fx89-spiral'));
  if(l){fitLayer(sh,l,G.cx,G.cy,s);var s2=clearText(sh,l,s);if(s2<s-.01)fitLayer(sh,l,G.cx,G.cy,s2)}}
 if(fx==='core'){var root=h||sh,core=root.querySelector('.fx89-layer.fx89-core');
  if(core)fitLayer(sh,core,G.mcx,G.mcy,s);
  [].forEach.call(root.querySelectorAll('.fx111-core-soft'),function(l){fitLayer(sh,l,G.mcx,G.mcy,s)});
  var fl=root.querySelector('.fx89-layer.fx89-core-flame');if(fl&&core)copyFit(core,fl)}
}
var busy=0,timer=0;
function run(){busy=0;injectCss();try{document.querySelectorAll('.lamp73-shell').forEach(function(s){if(s.offsetParent)apply(s)})}catch(e){}}
function soon(){if(busy)return;busy=1;requestAnimationFrame(function(){requestAnimationFrame(function(){requestAnimationFrame(run)})});
 clearTimeout(timer);timer=setTimeout(run,260)}       /* after v175/v178/v179 measure-and-move (~80 ms) */
['lampMountAll73','lampFxRemount89','lampFxInsert89','lampFxDecorate111'].forEach(function(n){var f=window[n];if(typeof f!=='function'||f._fxfit)return;
 window[n]=function(){var r=f.apply(this,arguments);soon();return r};window[n]._fxfit=1});
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.closest&&t.closest('.lamp76-hero,.lamp73-shell')){
  var own=true;for(var j=0;j<ms[i].addedNodes.length;j++){var a=ms[i].addedNodes[j];if(!(a.classList&&a.classList.contains('fxfit-layer')))own=false}
  for(var j2=0;j2<ms[i].removedNodes.length;j2++){var b=ms[i].removedNodes[j2];if(!(b.classList&&b.classList.contains('fxfit-layer')))own=false}
  if(own&&(ms[i].addedNodes.length||ms[i].removedNodes.length))continue;soon();return}}}).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
/* older centring code (v175/v178/v179) may move a layer again after we fitted it: refit when someone else rewrites it */
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t.__fxfitMine!==undefined&&rawT(t)!==t.__fxfitMine){soon();return}}}).observe(document.body||document.documentElement,{subtree:true,attributes:true,attributeFilter:['style']})}catch(e){}
window.addEventListener('resize',function(){document.querySelectorAll('.lamp73-shell').forEach(function(s){s.__fxfitSig=''});soon()});
try{var mq=matchMedia('(prefers-reduced-motion: reduce)');(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){document.querySelectorAll('.lamp73-shell').forEach(function(s){s.__fxfitSig=''});soon()})}catch(e){}
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){document.querySelectorAll('.lamp73-shell').forEach(function(s){var f=s.closest('.lamp76-hero');if(s.__fxfitG)refit(s,fxOf(s))})})}catch(e){}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',soon);else soon();
window.addEventListener('load',soon);
window.FXFIT={version:1,run:run,cache:cache,geom:function(sh){return sh&&sh.__fxfitG||null},D_REF:D_REF};
})();
