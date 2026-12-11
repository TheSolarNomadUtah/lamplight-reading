/* council-print.js (Council plan step 7b, test copy; NOT for ship).
   Ten more ink-light print pages for Grown-ups -> Print (plan section 6), drawn in the app like print/draw.js:
   ten-frames, Big Dipper dots, Cassiopeia and Orion's Belt dots, Seed / Flower / Metatron to colour, sunflower
   dot-spiral, half-and-quarter fold-and-shade, grow-the-seven honeycomb, draw-tonight's-moon week.
   Geometry is computed (Pi's lattice: spacing = radius = 1); star places from the app's own J2000 RA/Dec (StarCount132.core).
   Every number printed is counted from the drawing. English only: in Spanish the Print screen is unchanged (ES copy in drafts).
   No static /print/ copies (in-app only), so "Open as a page" is hidden for these. No outside requests, no storage.
   Wraps LampPrint133.page/pages/thumb/titleOf (marks _lpC2print*), and gT for two EN counts. */
(function(root){
'use strict';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
var INK='#222222',MID='#666666',PALE='#e6e1d6',W=816,H=1056,SQ3=Math.sqrt(3);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function f(n){return (Math.round(n*100)/100).toString()}
function en(){try{var L=(typeof LANG==='string'&&LANG)||'en';return L!=='es'}catch(e){return true}}
function open(t){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="816" height="1056" role="img" aria-label="'+esc(t)+'"><rect width="'+W+'" height="'+H+'" fill="#fff"/>'}
function close(){return '<text x="408" y="1036" text-anchor="middle" font-family="sans-serif" font-size="11" fill="'+MID+'">Lamplight Learning</text></svg>'}
function title(t,y){return '<text x="408" y="'+(y||64)+'" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="'+INK+'">'+esc(t)+'</text>'}
function line(t,y,size,fill){return '<text x="408" y="'+y+'" text-anchor="middle" font-family="sans-serif" font-size="'+(size||16)+'" fill="'+(fill||INK)+'">'+esc(t)+'</text>'}
function circ(x,y,r,w,dash,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'none')+'" stroke="'+INK+'" stroke-width="'+(w||1.6)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
function seg(a,b,w,col,dash){return '<line x1="'+f(a[0])+'" y1="'+f(a[1])+'" x2="'+f(b[0])+'" y2="'+f(b[1])+'" stroke="'+(col||INK)+'" stroke-width="'+(w||1.2)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
function hexD(cx,cy,r,rot){var d='',i,a;for(i=0;i<6;i++){a=Math.PI/180*(60*i-30+(rot||0));d+=(i?'L':'M')+f(cx+r*Math.cos(a))+' '+f(cy+r*Math.sin(a))}return d+'Z'}

/* ---- geometry (lattice spacing = radius = 1) ---- */
function ring6(d){var o=[],i;for(i=0;i<6;i++)o.push([d*Math.cos(Math.PI/3*i),d*Math.sin(Math.PI/3*i)]);return o}
function tri(n){ /* triangular-lattice points within n steps (hex distance) */
 var o=[],q,r;for(q=-n;q<=n;q++)for(r=-n;r<=n;r++){var s=-q-r;if(Math.max(Math.abs(q),Math.abs(r),Math.abs(s))<=n)o.push([q+r/2,r*SQ3/2])}return o}
function fruit(){return [[0,0]].concat(ring6(1),ring6(2))}
function distinctLines(P){ /* every pair joined; merge pairs on one straight line; draw each line between its two extreme points */
 var L=[],i,j,k;
 for(i=0;i<P.length;i++)for(j=i+1;j<P.length;j++){
  var a=P[i],b=P[j],found=false;
  for(k=0;k<L.length;k++){var l=L[k];if(col(l.a,l.b,a)&&col(l.a,l.b,b)){l.pts.push(i,j);found=true;break}}
  if(!found)L.push({a:a,b:b,pts:[i,j]});
 }
 return L.map(function(l){var dx=l.b[0]-l.a[0],dy=l.b[1]-l.a[1],ts=l.pts.map(function(i){return (P[i][0]-l.a[0])*dx+(P[i][1]-l.a[1])*dy}),
  mi=l.pts[ts.indexOf(Math.min.apply(null,ts))],ma=l.pts[ts.indexOf(Math.max.apply(null,ts))];return [P[mi],P[ma]]});
}
function col(a,b,c){return Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-9}
function pairs(n){return n*(n-1)/2}

/* ---- pages ---- */
var D={};
D.c2ten=function(){
 var ks=[7,4,9,2,6,8,3,5],o=open('Ten-frames: make ten')+title('Make ten')+line('Count the dots. Draw more dots until the frame is full.',100,16)+line('Then write how many you drew.',124,16);
 ks.forEach(function(k,n){var col2=n%2,row=Math.floor(n/2),x0=col2?440:80,y0=168+row*204,c=56,i;
  for(i=0;i<10;i++){var cx=x0+(i%5)*c,cy=y0+Math.floor(i/5)*c;o+='<rect x="'+cx+'" y="'+cy+'" width="'+c+'" height="'+c+'" fill="none" stroke="'+INK+'" stroke-width="1.6"/>';
   if(i<k)o+=circ(cx+c/2,cy+c/2,17,1.4,null,INK)}
  o+='<text x="'+x0+'" y="'+(y0+2*c+38)+'" font-family="sans-serif" font-size="16" fill="'+INK+'">'+k+' and ______ make ten.</text>'});
 return o+line('Hidden lamps in the app play this same game.',1000,13,MID)+close()};
function project(stars){var ra0=0,de0=0;stars.forEach(function(s){ra0+=s.ra;de0+=s.dec});ra0/=stars.length;de0/=stars.length;var c=Math.cos(de0*Math.PI/180);
 return stars.map(function(s){return [-(s.ra-ra0)*c,-(s.dec-de0)]})}
function fit(pts,x,y,w,h){var xs=pts.map(function(p){return p[0]}),ys=pts.map(function(p){return p[1]}),a=Math.min.apply(null,xs),b=Math.max.apply(null,xs),c=Math.min.apply(null,ys),d=Math.max.apply(null,ys),
 s=Math.min(w/Math.max(1e-6,b-a),h/Math.max(1e-6,d-c));return pts.map(function(p){return [x+w/2+(p[0]-(a+b)/2)*s,y+h/2+(p[1]-(c+d)/2)*s]})}
var CORE_FALLBACK={belt:[[83.00,-0.30],[84.05,-1.20],[85.19,-1.94]],cas:[[2.29,59.15],[10.13,56.54],[14.18,60.72],[21.45,60.24],[28.60,63.67]],
 dipper:[[206.89,49.31],[200.98,54.93],[193.51,55.96],[183.86,57.03],[165.93,61.75],[165.46,56.38],[178.46,53.69]]};
function stars(id){try{var c=root.StarCount132&&StarCount132.core&&StarCount132.core[id];if(c&&c.stars)return c.stars.map(function(s){return {ra:s.ra,dec:s.dec}})}catch(e){}
 return CORE_FALLBACK[id].map(function(a){return {ra:a[0],dec:a[1]}})}
function dots(pts,start){var o='';pts.forEach(function(p,i){o+=circ(p[0],p[1],6,1.4,null,INK)+'<text x="'+f(p[0]+11)+'" y="'+f(p[1]-9)+'" font-family="sans-serif" font-size="18" font-weight="700" fill="'+INK+'">'+(start+i)+'</text>'});return o}
D.c2dipper=function(){var P=fit(project(stars('dipper')),110,230,596,420);
 return open('Connect the dots: the Big Dipper')+title('Connect the dots: the Big Dipper')+line('Join the dots from 1 to 7. Then join 7 back to 4.',100)+
  line('Color the 4 bowl stars one color and the 3 handle stars another.',126)+dots(P,1)+
  '<text x="408" y="760" text-anchor="middle" font-family="sans-serif" font-size="30" fill="'+INK+'">____ + ____ = ____</text>'+
  line('Find it on a clear night: the two stars on the outer edge of the bowl, Dubhe and Merak, point to the North Star.',830,14)+line('Star places from the app\u2019s star map (J2000), seen looking up.',1000,12,MID)+close()};
D.c2sky=function(){var C=fit(project(stars('cas')),150,190,516,300),B=fit(project(stars('belt')),210,600,396,230);
 return open("Connect the dots: Cassiopeia and Orion's Belt")+title("Cassiopeia and Orion's Belt")+line('Join each set of dots in order.',100)+
  line("Cassiopeia's W",170,18)+dots(C,1)+line("Orion's Belt",580,18)+dots(B,1)+
  line('How many stars make the W? ____    How many make the Belt? ____',900,16)+line('Star places from the app\u2019s star map (J2000), seen looking up.',1000,12,MID)+close()};
function circlesPage(t,sub,P,r,scale,extra){var o=open(t)+title(t)+line(sub,100),cx=408,cy=520;
 P.forEach(function(p){o+=circ(cx+p[0]*scale,cy+p[1]*scale,r*scale,1.8)});if(extra)o+=extra(cx,cy,scale);return o}
D.c2seed=function(){var P=[[0,0]].concat(ring6(1));return circlesPage('Seed of Life to color','Seven circles: one in the middle and six around it.',P,1,120)+
 line('Count the circles: ____',900,16)+close()};
D.c2flower=function(){var P=tri(2);return circlesPage('Flower of Life to color',P.length+' circles, closed by one big circle around them.',P,1,78,function(cx,cy,s){return circ(cx,cy,3*s,2.4)})+
 /* Grown-up history note (DRAFT; Curator CURATOR-SOURCES-2026-12-06 part 3): ONE king, ONE date, ONE museum object. Not the Abydos graffiti, not Seti I. */
 line('For grown-ups: a piece of history',824,13,MID)+
 line('More than 2,600 years ago, King Ashurbanipal of Assyria had a stone \u201ccarpet\u201d carved',850,15)+
 line('at a palace doorway in the city of Nineveh. Its overlapping circles, drawn with a compass,',872,15)+
 line('make a pattern of six-petal flowers. Today people call it the Flower of Life, a modern name.',894,15)+
 line('Source: British Museum, door-sill 118913 (registration 1856,0909.44), about 645 to 640 BC.',922,12,MID)+close()};
D.c2metatron=function(){var P=fruit(),Ls=distinctLines(P),s=122,cx=408,cy=510,o=open("Metatron's Cube to color")+title("Metatron's Cube to color")+
 line(P.length+' circle centres, every pair joined by a straight line.',100);
 Ls.forEach(function(l){o+=seg([cx+l[0][0]*s,cy+l[0][1]*s],[cx+l[1][0]*s,cy+l[1][1]*s],1.1)});
 P.forEach(function(p){o+=circ(cx+p[0]*s,cy+p[1]*s,s/2,1.8)});
 return o+line(pairs(P.length)+' pairs of centres lie on '+Ls.length+' different straight lines.',900,15)+line('Can you find a cube drawn in it?',928,15)+close()};
D.c2sun=function(){var o=open('Sunflower dot spiral')+title('Sunflower dot spiral')+line('Each new dot turns about 137.5 degrees from the one before.',100)+
 line('Color a spiral of dots going one way, then one going the other way.',126),n=260,i,GA=Math.PI*(3-Math.sqrt(5)),c=21;
 for(i=0;i<n;i++){var a=i*GA,r=c*Math.sqrt(i+0.6);o+=circ(408+r*Math.cos(a),540+r*Math.sin(a),7.2,1.3)}
 return o+line('Real sunflower heads often show spirals both ways.',930,15)+close()};
D.c2half=function(){var o=open('Half and quarter: fold and shade')+title('Fold and shade')+line('Fold on the dashed lines. Then shade.',100),cs=[[220,300],[596,300],[220,700],[596,700]],
 lab=['Shade one half.','Shade one quarter.','Shade two quarters.','Is two quarters the same as one half?'];
 cs.forEach(function(c,i){var R=130;o+=circ(c[0],c[1],R,2);o+=seg([c[0],c[1]-R],[c[0],c[1]+R],1.4,MID,'7 6');if(i>0)o+=seg([c[0]-R,c[1]],[c[0]+R,c[1]],1.4,MID,'7 6');
  o+='<text x="'+c[0]+'" y="'+(c[1]+R+36)+'" text-anchor="middle" font-family="sans-serif" font-size="16" fill="'+INK+'">'+esc(lab[i])+'</text>'});
 return o+line('Two quarters make a half.',960,14,MID)+close()};
function hexCells(level){ /* the app's 7-groups: 1, 7, 49 cells (axial coordinates) */
 var nb=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];if(level<=0)return [[0,0]];if(level===1)return [[0,0]].concat(nb);
 var kids=hexCells(level-1),offs=[[0,0]],st=[[3,-1]],i,j,seen={},out=[];for(i=1;i<6;i++){var p=st[i-1];st.push([-p[1],p[0]+p[1]])}
 st.forEach(function(v){var q=v[0],r=v[1],k;for(k=1;k<level-1;k++){var t=[3*q+r,-q+2*r];q=t[0];r=t[1]}offs.push([q,r])});
 offs.forEach(function(o){kids.forEach(function(c){var q=c[0]+o[0],r=c[1]+o[1],key=q+','+r;if(!seen[key]){seen[key]=1;out.push([q,r])}})});return out}
D.c2honey=function(){var o=open('Grow the seven')+title('Grow the seven')+line('Color the middle seven. Then color each group of seven around it.',100),c1=hexCells(1),c2=hexCells(2),s=17,i;
 s=26;c1.forEach(function(c){o+='<path d="'+hexD(170+s*SQ3*(c[0]+c[1]/2),250+s*1.5*c[1],s*0.96)+'" fill="none" stroke="'+INK+'" stroke-width="1.6"/>'});
 o+='<text x="170" y="360" text-anchor="middle" font-family="sans-serif" font-size="16" fill="'+INK+'">'+c1.length+' cells</text>';
 s=24;c2.forEach(function(c){o+='<path d="'+hexD(480+s*SQ3*(c[0]+c[1]/2),560+s*1.5*c[1],s*0.96)+'" fill="none" stroke="'+INK+'" stroke-width="1.4"/>'});
 return o+'<text x="408" y="860" text-anchor="middle" font-family="sans-serif" font-size="26" fill="'+INK+'">7 \u00d7 7 = '+c2.length+'</text>'+
  line('The edge is bumpy, not a hexagon, but copies still fit together with no gaps.',900,15)+close()};
D.c2moon=function(){var o=open("Draw tonight's moon")+title("Draw tonight's moon")+line('Each night, look at the Moon and draw what you see. Shade the dark part.',100)+
 line('Skip cloudy nights. The Moon will wait.',126),i;
 for(i=0;i<8;i++){var x=150+(i%4)*172,y=290+Math.floor(i/4)*330;o+=circ(x,y,66,1.8)+
  '<text x="'+x+'" y="'+(y+100)+'" text-anchor="middle" font-family="sans-serif" font-size="15" fill="'+INK+'">Date: __________</text>'}
 return o+line('Galileo drew the Moon like this in 1609 and 1610.',960,14,MID)+close()};

var IDS=['c2ten','c2dipper','c2sky','c2seed','c2flower','c2metatron','c2sun','c2half','c2honey','c2moon']; /* c2 prefix: the base already has 'seed' (Share a Seed) */
var TITLES={c2ten:'Ten-frames: make ten',c2dipper:'Connect the dots: the Big Dipper',c2sky:"Cassiopeia and Orion's Belt dots",c2seed:'Seed of Life to color',c2flower:'Flower of Life to color',
 c2metatron:"Metatron's Cube to color",c2sun:'Sunflower dot spiral',c2half:'Half and quarter: fold and shade',c2honey:'Grow the seven',c2moon:"Draw tonight's moon"};
function thumb(id){var b='<svg viewBox="0 0 72 72" width="56" height="56" aria-hidden="true"><rect width="72" height="72" rx="12" fill="#fff" stroke="'+INK+'" stroke-width="1.4"/>',i,o='';
 if(id==='c2ten'){for(i=0;i<10;i++)o+='<rect x="'+(11+(i%5)*10)+'" y="'+(26+Math.floor(i/5)*10)+'" width="10" height="10" fill="'+(i<7?INK:'none')+'" stroke="'+INK+'" stroke-width="1"/>'}
 else if(id==='c2dipper'||id==='c2sky'){var P=fit(project(stars(id==='c2dipper'?'dipper':'cas')),12,16,48,40);P.forEach(function(p,i){if(i)o+=seg(P[i-1],p,1,MID);o+=circ(p[0],p[1],2.4,1,null,INK)})}
 else if(id==='c2seed'||id==='c2flower'){var Q=id==='c2seed'?[[0,0]].concat(ring6(1)):tri(1);Q.forEach(function(p){o+=circ(36+p[0]*11,36+p[1]*11,11,1)})}
 else if(id==='c2metatron'){var F=fruit();distinctLines(F).forEach(function(l){o+=seg([36+l[0][0]*12,36+l[0][1]*12],[36+l[1][0]*12,36+l[1][1]*12],.6)});F.forEach(function(p){o+=circ(36+p[0]*12,36+p[1]*12,3,.9)})}
 else if(id==='c2sun'){var GA=Math.PI*(3-Math.sqrt(5));for(i=0;i<60;i++){var a=i*GA,r=3.4*Math.sqrt(i+.6);o+=circ(36+r*Math.cos(a),36+r*Math.sin(a),1.4,.8,null,INK)}}
 else if(id==='c2half'){o+=circ(36,36,22,1.4)+'<path d="M36 14 A22 22 0 0 1 58 36 L36 36Z" fill="'+INK+'"/>'+seg([36,14],[36,58],1,MID,'3 3')+seg([14,36],[58,36],1,MID,'3 3')}
 else if(id==='c2honey'){hexCells(1).forEach(function(c){o+='<path d="'+hexD(36+7*SQ3*(c[0]+c[1]/2),36+7*1.5*c[1],6.7)+'" fill="none" stroke="'+INK+'" stroke-width="1"/>'})}
 else if(id==='c2moon'){for(i=0;i<4;i++)o+=circ(18+i*12,36,5,1);o+='<path d="M18 31 A5 5 0 0 1 18 41 Z" fill="'+INK+'"/>'}
 return b+o+'</svg>'}
function page(id){return D[id]?{id:id,lang:'en',title:TITLES[id],svg:D[id](),c2:1}:null}
root.C2PRINT={IDS:IDS,page:page,thumb:thumb,fruit:fruit,distinctLines:distinctLines,tri:tri,hexCells:hexCells};

function install(){
 var P=root.LampPrint133;if(!P||P._c2print)return;P._c2print=1;
 var baseIds=P.IDS.slice();
 try{Object.defineProperty(P,'IDS',{configurable:true,enumerable:true,get:function(){return en()?baseIds.concat(IDS):baseIds}})}catch(e){}
 wrapG(P,'page','_lpC2printPage',function(prev){return function(id,lang){if(IDS.indexOf(id)>=0)return (lang!=='es'&&en())?page(id):null;return prev.apply(this,arguments)}});
 wrapG(P,'pages','_lpC2printPages',function(prev){return function(lang){var r=prev.apply(this,arguments);if(lang!=='es'&&en())r=r.concat(IDS.map(page));return r}});
 wrapG(P,'thumb','_lpC2printThumb',function(prev){return function(id){if(IDS.indexOf(id)>=0)return thumb(id);return prev.apply(this,arguments)}});
 wrapG(P,'titleOf','_lpC2printTitle',function(prev){return function(id,lang){if(IDS.indexOf(id)>=0)return TITLES[id];return prev.apply(this,arguments)}});
 if(typeof gT==='function')wrapG(root,'gT','_lpC2printGT',function(prev){return function(s){if(en()){
   if(s==='Five ink-light pages to print and use offline.')return 'Ink-light pages to print and use offline.';
   if(s==='Print all five')return 'Print all pages'}return prev.apply(this,arguments)}});
 var pr=document.getElementById('printables');
 if(pr&&typeof MutationObserver==='function')new MutationObserver(function(){ /* these pages have no static copy: hide "Open as a page" on them */
  var sh=pr.querySelector('.print133-sheet[data-print-id]');var only=pr.querySelectorAll('.print133-sheet').length===1;
  if(sh&&only&&IDS.indexOf(sh.getAttribute('data-print-id'))>=0){var a=pr.querySelector('a.print133-static');if(a)a.remove()}
 }).observe(pr,{childList:true});
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',install);
})(typeof window!=='undefined'?window:this);
