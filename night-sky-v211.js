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
   lookup-moon r78: Look Up v1 starlight (real-magnitude stars, soft halos, tints, gentle anchored float via look-up-motion-v1.css) and a real-phase moon (Pi) replace the plain stars and the static crescent.
   Spanish is frozen: new Spanish is drafted in es-drafts-v211.json only; new strings show English on the Spanish page. */
(function(root){
'use strict';
var MARK='_lpNightSky211', MARK_CLOSE='_lpNightSky211Close';
/* [id, x 0..100 across, y 0..150 down] relaxed from the real mean RA/Dec of each figure */
var POS=[["dra",28.5,21.9],["phe",92.1,112.9],["lyr",27.4,37.5],["noc",34.0,94.8],["mus",45.5,129.9],["cyg",11.8,37.2],["del",16.4,65.4],["lep",79.9,93.6],["umi",35.7,8.1],["uma",56.3,25.4],["leo",50.1,58.2],["lmi",55.6,41.0],["lyn",69.7,34.0],["lup",37.8,112.2],["cma",64.9,98.1],["cmi",62.3,67.9],["cvn",42.3,32.8],["aql",26.6,77.2],["crv",49.6,95.0],["col",76.3,108.8],["vul",25.8,53.0],["lac",7.9,22.1],["cam",82.7,18.1],["mon",74.9,78.8],["peg",7.9,52.3],["equ",7.9,78.5],["tau",77.3,63.4],["ari",92.1,51.8],["cap",18.2,90.3],["cnc",66.6,52.0],["sco",23.0,105.9],["psc",92.1,68.3],["psa",7.9,102.0],["cet",92.1,83.9],["hya",59.9,83.3],["hyi",91.6,134.9],["ser",42.2,75.8],["pav",23.2,130.0],["tuc",7.9,133.2],["gru",8.0,117.6],["vol",66.8,130.8],["dor",80.7,123.7]];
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
/* Real-phase moon (Professor Pi, verified; Art Director + Ignacio OK 2026-12-19). Mean synodic month from the J2000 new moon (NASA/Meeus):
   good to about a day, which is plenty for a 7 unit moon. Drawn with the device date only: no fetch, no storage, no location.
   Northern view: waxing is lit on the right, waning on the left; a Southern city (latitude below 0 in the Sky Tonight city list) flips it.
   English phase names only (MOON_PHASES_EN); new Spanish phase words wait for Spanish approval, so none are shown on screen. */
var MOON_SYN = 29.530588853; // mean synodic month (days)
var MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14, 0); // J2000 New Moon (NASA/Meeus)
var MOON_PHASES_EN = ['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'];

function moonPhase(date) {
  var ms = (date || new Date()).getTime();
  var p = (((ms - MOON_EPOCH) / 86400000) / MOON_SYN) % 1;
  return p < 0 ? p + 1 : p;
}

function moonSVG(date, south, r) {
  var p = moonPhase(date), R = r || 3.4;
  var c = Math.cos(2 * Math.PI * p), k = (1 - c) / 2;
  var out = '<circle cx="0" cy="0" r="' + R + '" fill="#172042" stroke="#f6e7b8" stroke-opacity="0.28" stroke-width="' + (R * 0.08).toFixed(2) + '"/>';
  if (k >= 0.995) {
    out += '<circle cx="0" cy="0" r="' + R + '" fill="#f6e7b8"/>';
  } else if (k > 0.005) {
    var wax = south ? (p >= 0.5) : (p < 0.5), gibb = c < 0, rx = R * Math.abs(c);
    var s1 = wax ? 1 : 0, s2 = (wax === gibb) ? 1 : 0;
    var term = rx < 0.01 ? ('L0 ' + (-R)) : ('A' + rx.toFixed(3) + ' ' + R + ' 0 0 ' + s2 + ' 0 ' + (-R));
    out += '<path d="M0 ' + (-R) + ' A' + R + ' ' + R + ' 0 0 ' + s1 + ' 0 ' + R + ' ' + term + 'Z" fill="#f6e7b8"/>';
  }
  return '<g transform="translate(88 6)">' + out + '</g>';
}
function isSouth(){ /* Southern Hemisphere city picked in Sky Tonight: the moon is lit on the other side */
 try{if(typeof root.skyCity112==='function'){var c=root.skyCity112();if(c&&typeof c.lat==='number')return c.lat<0}}catch(e){}
 return false;
}
function moon(){return moonSVG(new Date(),isSouth(),3.4)}
root.ns211Moon={moonPhase:moonPhase,moonSVG:moonSVG,names:MOON_PHASES_EN,decorate:decorateSky}; /* read-only hook for the gate */

/* Look Up v1 starlight (Studio, "Look Up" night sky map v1; styles in look-up-motion-v1.css).
   Each bubble's stars are redrawn by real magnitude (core size and brightness, soft halo on the brighter ones that never reaches a neighbour,
   natural tints), the lines get a faint shimmer, and the coin/ring get classes for the softer ring. Positions come from the existing
   figure circles; STARLIGHT211 holds only [magnitude + tint] per star in circle order: id:mag[tint],mag[tint]|... (g gold, c cool, a amber).
   If a bubble's star count does not match, that bubble keeps its plain stars. The Star Friend pages are not touched. */
var STARLIGHT211='dra:3.73g,2.24,2.79,4.86c,3.07g,3.84,4.45,3.55c,3.17g,2.73,4.01,3.29c,3.67g,3.85,3.82|phe:3.94g,3.32,3.93,3.93c,4.39g,3.41,2.4,3.88c|lyr:0.03c,4.34,3.52,3.25c,4.22g|mus:3.04g,3.63,3.84,2.69c,3.61g,4.06|cyg:3.8g,3.76,2.86,2.23c,1.25c,2.48,3.21,4.49c,3.89g,3.05|del:4.03g,3.64,3.77,4.27c,4.43g|lep:4.67g,3.71,3.55,2.58c,3.29g,3.76,3.59,2.81c,3.19g,4.29,4.36,4.45c,5.29g|umi:1.97g,4.35,4.21,4.29c,4.95g,3,2.07|uma:1.85g,2.23,1.76a,3.32c,1.81g,2.34,2.41,3.69c,3g,3.45,3.06,4.55c,3.17g,3.57,3.12,3.78c,3.35g,3.65|leo:2.14g,3.33,1.36c,3.48c,2.01g,2.56,3.43,3.88c,2.97g|lmi:3.79g,4.2,4.49,4.54c|lyn:3.14g,3.82,4.56,3.96c,4.25g,4.61,4.35,4.44c|lup:3.97g,5.72,3.42,2.8c,3.22g,3.57,2.68,4.34c,3.41g,2.3a,4.05,4.33c|cma:4.08g,4.11,4.36,-1.44c,3.02g,1.83,4.01,2.45c,1.5a,3.49,6.65,3.95c,4.54g,1.98c,3.5,3.02c|aql:3.71g,0.76c,2.72,3.36c,3.87g,3.24,2.99,4.02c,3.43g|crv:4.3g,2.94,2.58,3.02c,4.02g,2.65|col:3.85g,4.37,4.36,3.12c,3.96g,2.65,3.86|lac:4.14g,4.52,4.34,4.55c,4.42g,3.76|cam:4.21g,4.95,4.26,4.59c,5.08g|mon:3.99g,4.15,3.76,4.77c,4.39g,4.47,4.66,6.6c,4.69g,4.36,3.94|peg:2.83g,2.49,2.44,2.93c,5.58g,3.51,3.97,3.77c,4.14g,4.2,3.41,3.52c,2.38g,2.07|equ:4.7g,4.47,5.16,3.92c|tau:1.65a,4.27,3.53,0.87a,2.97g,3.65,3.77,3.41c,3.61g,3.4,4.3,3.62c|ari:3.61g,2.01,2.64,3.88c|cap:3.58g,3.05,4.08,4.28c,3.69g,2.85,3.77,4.13c,4.12g|cnc:4.03g,4.66,5.13,3.94c,3.53g,4.26|sco:1.62c,2.39,2.99,1.86c,3.32g,4.7,3,2.29c,2.82g,1.06a,2.29,2.89c,2.56g|psc:5.5g,4.67,4.74,3.62c,4.26g,3.82,4.61,4.45c,4.84g,4.27,5.92,5.38c,4.03g,4.13,4.95,4.49c,4.95g,3.7,5.05,4.27c|psa:1.17c,4.18,5.43,5.02c,4.94g,4.29,4.2|cet:4.36g,4.3,3.49,2.04c,3.56g,3.46,3.6,3.74c,4.88g,4.83,4.24,4.74c,6.47g,4.08,3.47,2.54c,4.71g,4.27,4.87|hya:4.3g,4.45,4.14,3.38c,4.35g,3.11,3.89,4.54c,4.59g,1.99a,4.77,5.07c,4.11g,3.61,3.83,3.11c,4.92g,3.54,4.29,4.94c,2.99g,3.25,5.07,4.78c,4.42g|hyi:2.82g,3.26,4.12,4.08c,2.86g|ser:2.73g,3.54,3.71,2.63c,3.8g,3.65,3.85,4.09c,4.62g,5.2,3.23,5.84c,3.32g,4.24,3.54,4.32c|pav:1.94g,4.21,3.42,3.55c,3.97g,4.01,4.4,4.22c,4.35g,4.33,3.61|tuc:2.87g,3.99,4.23,4.36c|gru:4.28g,3.97,1.73a,2.07a,3.88g,4.11,3.49,4.47c,3g|vol:3.93g,3.78,4.35,3.97c,3.77g,4|dor:4.34g,4.65,3.76,3.3c,4.26g';
var STARLIGHT_MAP=null;
function starlightMap(){
 if(STARLIGHT_MAP)return STARLIGHT_MAP;
 var m={};
 STARLIGHT211.split('|').forEach(function(row){
  var i=row.indexOf(':');if(i<0)return;
  m[row.slice(0,i)]=row.slice(i+1).split(',').map(function(s){
   var t=s.charAt(s.length-1),tint='';
   if(t==='g'||t==='c'||t==='a'){tint=t;s=s.slice(0,-1)}
   return {mag:parseFloat(s),tint:tint};
  });
 });
 STARLIGHT_MAP=m;return m;
}
function fnv(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))>>>0}return h>>>0} /* FNV-1a, no Math.imul (ES5) */
function svgEl(tag,attrs){var e=document.createElementNS('http://www.w3.org/2000/svg',tag),k;for(k in attrs)e.setAttribute(k,attrs[k]);return e}
function tOf(m){return Math.max(0,Math.min(1,(4.6-m)/6.1))}
function rOf(m){return 0.8+2.6*Math.pow(tOf(m),1.25)}
var NS_DUR={'ns-g1':4.7,'ns-g2':6.1,'ns-g3':7.9,'ns-g4':9.7,'ns-s1':4.3,'ns-s2':5.3,'ns-s3':6.1,'ns-s4':6.7};
var NS_TINT={g:'ns-t-gold',c:'ns-t-cool',a:'ns-t-amber'};
function decorateBubble(btn,id,data){
 var svg=btn.querySelector('svg'),g=svg&&svg.querySelector('g.starTrace111');
 if(!g)return false;
 var rect=g.querySelector('rect'),ring=null,i,kids=svg.children||svg.childNodes;
 for(i=0;i<kids.length;i++){if(kids[i].tagName&&kids[i].tagName.toLowerCase()==='circle'&&kids[i].parentNode===svg){ring=kids[i];break}}
 /* two figure makers draw the dots: a bare circle.starDot111, or (the 8 companion figures) a g.starDot111 holding the star circle then a faint halo circle */
 var dots=[].slice.call(g.children).filter(function(c){return c.getAttribute&&/(^| )starDot111( |$)/.test(c.getAttribute('class')||'')});
 var pts=dots.map(function(c){var s=c.tagName.toLowerCase()==='circle'?c:c.querySelector('circle');return s?{x:parseFloat(s.getAttribute('cx')),y:parseFloat(s.getAttribute('cy'))}:null});
 if(!rect||!ring||dots.length!==data.length||pts.some(function(q){return !q||isNaN(q.x)||isNaN(q.y)}))return false;
 rect.setAttribute('class','ns-coin');ring.setAttribute('class','ns-ring');
 var h=fnv(id);
 var lines=[].slice.call(g.querySelectorAll('path.starLine111'));
 var lg=svgEl('g',{'class':'ns-lines ns-l'+(h%3+1),style:'--nsd:-'+((((h>>>3)%1000)/1000)*13).toFixed(1)+'s'});
 lines.forEach(function(l){lg.appendChild(l)});
 dots.forEach(function(c){c.parentNode.removeChild(c)});
 g.appendChild(lg);
 var sg=svgEl('g',{'class':'ns-stars'}),nb=0,nd=0;
 data.forEach(function(s,k){
  var t=tOf(s.mag),r=rOf(s.mag),coreOp=0.6+0.4*Math.pow(t,0.6);
  var nn=1e9,rn=0;
  data.forEach(function(o,j){if(j===k)return;var d=Math.sqrt(Math.pow(pts[j].x-pts[k].x,2)+Math.pow(pts[j].y-pts[k].y,2));if(d<nn){nn=d;rn=rOf(o.mag)}});
  var hr=0,ho=0.10+0.20*t;
  if(t>=0.3){hr=1.8*r+1.2*t;var cap=nn-rn-0.5;if(hr>cap)hr=cap;if(hr<1.2*r)hr=0} /* a halo never reaches a neighbouring star */
  var tier=s.mag<1.8?'ns-a':s.mag<=3.2?'ns-m':'ns-d';
  var cls=tier==='ns-d'?'ns-s'+((nd++%4)+1):'ns-g'+((nb++%4)+1);
  var tint=s.tint?NS_TINT[s.tint]:'';
  var dly=(((fnv(id+'|'+k)>>>4)%1000)/1000*NS_DUR[cls]).toFixed(2);
  var sgrp=svgEl('g',{'class':('starDot111 '+tier+' '+cls+' '+tint).replace(/ +/g,' ').replace(/ $/,''),style:'--nsd:-'+dly+'s'});
  if(hr>0)sgrp.appendChild(svgEl('circle',{'class':'ns-halo',cx:pts[k].x.toFixed(2),cy:pts[k].y.toFixed(2),r:hr.toFixed(2),fill:'url(#nsHalo211)',opacity:ho.toFixed(2)}));
  sgrp.appendChild(svgEl('circle',{'class':'ns-core',cx:pts[k].x.toFixed(2),cy:pts[k].y.toFixed(2),r:r.toFixed(2),fill:'#f6efe0',opacity:coreOp.toFixed(2)}));
  sg.appendChild(sgrp);
 });
 g.appendChild(sg);
 return true;
}
function decorateSky(wrap){
 var bg=wrap.querySelector('svg.ns211-bg'),map=starlightMap(),done=0;
 if(!bg)return 0;
 if(!bg.querySelector('#nsHalo211'))bg.insertAdjacentHTML('afterbegin','<defs><radialGradient id="nsHalo211"><stop offset="0" stop-color="#e6b454" stop-opacity="1"/><stop offset=".45" stop-color="#e6b454" stop-opacity=".4"/><stop offset="1" stop-color="#e6b454" stop-opacity="0"/></radialGradient></defs>');
 var btns=wrap.querySelectorAll('.ns211-star'),i;
 for(i=0;i<btns.length;i++){var id=btns[i].getAttribute('data-ns211-star');if(map[id]&&decorateBubble(btns[i],id,map[id]))done++}
 var sky=wrap.querySelector('.ns211-sky'),red=false;
 try{red=(typeof root.skyReduce112==='function')?!!root.skyReduce112():(typeof root.lampReduced73==='function'&&!!root.lampReduced73())}catch(e){}
 if(sky&&red)sky.setAttribute('data-ns211-reduce','1'); /* the app's own Reduce motion also stops the float and twinkle */
 return done;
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
 try{decorateSky(wrap)}catch(e){}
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
