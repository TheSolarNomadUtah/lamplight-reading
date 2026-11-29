/* v198: Grow a Fractal cleanup (Ignacio 2026-11-29: "the scale [the Deer] was growing was more the scale I wanted for each fractal").
   - Deer scale for every seed, as a rule: a seed keeps growing while its newest pieces are at least MIN_PX (0.45) canvas px
     (the v181 Deer reached 0.47-0.53 px), with a per-seed piece cap and a measured-time guard so an iPod touch stays smooth.
     Dots (Fern, Chaos game) grow until there are half as many dots as canvas pixels. Pythagoras tree stops when a Grow would cover
     under 1.5% more pixels (no visible new detail). Apollonian circles stop when a new generation has no circle that big, or adds under 0.5% more circles.
   - One drawer per seed, owned here: every piece is one counted canvas call, and the "How many?" level tower shows the
     tally of what was actually drawn (LESSON 7). Tap a level to light it on the picture, for every seed.
   - 15 seeds, no duplicates: Tree (Deer art; old 'antler' opens as Tree), Turtle art moves to Pythagoras tree
     (old 'ripples' opens there), Bee rings becomes the Honeycomb flake (old 'hexrings' opens there).
   - One named colour bar above the canvas; the colour reaches every seed.
   - The cap line shows only at the real end; a resize or rotation keeps the deep levels; the canvas fits the screen.
   The older Grow drawers still build the chrome, but draw on a no-op context for #patGrowCv, so nothing paints over this.
   Zero data, no outside requests, no emoji. New text: es-drafts-v198.json only (lang/es.json is frozen). */
(function(root){
'use strict';
var MIN_PX=0.45, PHONE_CAP=70000, DESK_CAP=300000, SLICE_MS=8,SLICE_N=4000, SLOW_MS=1500;
var GOLD='#E6B454', CR='#fff8ec', NK='#0d0f1a';
var ALIAS={antler:'tree',ripples:'pythagoras',hexrings:'hexflake'};
var SEEDS=[
 {id:'tree',label:'Tree',fr:'deer'},{id:'sunflower',label:'Sunflower'},{id:'triangle',label:'Triangle',fr:'firefly'},
 {id:'dragon',label:'Dragon'},{id:'pythagoras',label:'Pythagoras tree',fr:'turtle'},{id:'hilbert',label:'Hilbert'},
 {id:'spirals',label:'Spiral of spirals'},{id:'fern',label:'Fern',fr:'fern'},{id:'koch',label:'Koch snowflake'},
 {id:'htree',label:'H-tree'},{id:'levy',label:'Lévy C'},{id:'apollonian',label:'Apollonian circles'},
 {id:'pascal',label:'Pascal'},{id:'chaos',label:'Chaos game'},{id:'hexflake',label:'Honeycomb flake',fr:'bee'}];
/* unit words: the plural is the jar's old word wherever it still fits what is counted, so Spanish keeps its frozen
   words (puntas de rama, casillas, celdas, lados, ...); a singular without Spanish yet falls back to the plural there */
var WORD={tree:['branch tip','branch tips'],htree:['segment','segments'],pythagoras:['square','squares'],triangle:['triangle','triangles'],
 dragon:['segment','segments'],levy:['segment','segments'],koch:['side','sides'],hilbert:['cell','cells'],spirals:['spiral','spirals'],
 sunflower:['seed','seeds'],fern:['dot','dots'],chaos:['dot','dots'],pascal:['cell','cells'],apollonian:['circle','circles'],hexflake:['cell','cells']};
function isEs198(){try{return (typeof LANG==='string'&&LANG==='es')||(typeof lampLang==='function'&&lampLang()==='es')}catch(e){return false}}
function unitWord(s,v){var w=WORD[s]||['piece','pieces'];
  if(s==='hilbert'&&isEs198())return 'casillas';
  if(v===1){var one=t(w[0]);if(!isEs198()||one!==w[0])return one}
  return t(w[1])}
var RULE={tree:'Each branch tip grows 2 new branches.',htree:'Each segment grows 2 smaller segments.',pythagoras:'Each square grows 2 smaller squares.',
 triangle:'Each triangle turns into 3.',dragon:'Each segment turns into 2.',levy:'Each segment turns into 2.',koch:'Each side turns into 4.',
 hilbert:'Each cell turns into 4.',spirals:'Each spiral grows 5 little spirals.',sunflower:'Each count adds the two counts before it.',
 fern:'Each Grow adds twice as many dots as the last one.',chaos:'Each Grow adds twice as many jumps as the last one.',
 pascal:'Each Grow doubles the rows. Each number adds the two above it.',apollonian:'Every gap between circles gets a new circle.',
 hexflake:'Each cell turns into 7.'};
var MODE={tree:'add',htree:'add',pythagoras:'add',spirals:'add',pascal:'add',apollonian:'add',fern:'add',chaos:'add',
 triangle:'split',dragon:'split',levy:'split',koch:'split',hilbert:'split',sunflower:'split',hexflake:'split'};
var SHR=[0.68,0.66,0.70,2/3];
var FERN=[[0,0,0,.16,0,0,.01],[.85,.04,-.04,.85,0,1.6,.85],[.2,-.26,.23,.22,0,1.6,.07],[-.15,.28,.26,.24,0,.44,.07]];
var SUN=[1,13,21,34,55,89,144,233,377,610,987,1597,2584,4181,6765,10946,17711,28657,46368,75025,121393,196418,317811];
var ST={key:'',geom:null,gkey:'',cache:null,ckey:'',job:0,busy:0,last:null,lit:null,all:0,slow:{},inPrev:0,breathT:0,hold:0,lastS:0,growQ:[],growBusy:0};

function t(s,o){try{if(typeof patT==='function')return patT(s,o)}catch(e){}var r=String(s);if(o)for(var k in o)r=r.split('{'+k+'}').join(o[k]);return r}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function G(){try{return (typeof PAT106==='object'&&PAT106&&PAT106.grow)||null}catch(e){return null}}
function unit(){try{return typeof PAT106==='object'&&PAT106?PAT106.unit:null}catch(e){return null}}
function night(){try{return typeof patNight==='function'&&!!patNight()}catch(e){return false}}
function reduced(){try{return(typeof patReduced==='function'&&patReduced())||(typeof lampReduced73==='function'&&lampReduced73())}catch(e){return false}}
function es(){try{return /^es/.test(document.documentElement.lang||'')}catch(e){return false}}
function fmt(n){try{return Math.round(n).toLocaleString(es()?'es':'en-US')}catch(e){return String(Math.round(n))}}
function inGrow(){return unit()==='grow'&&!!document.getElementById('patGrowCv')}
function sh(g){var s=(g&&g.shape)||'tree';return ALIAS[s]||s}
function isPhone(){var w=root.innerWidth||0,h=root.innerHeight||0;if(!w||!h)return true;return Math.min(w,h)<=390}
function cssSize(){return isPhone()?360:Math.max(360,Math.min(720,Math.round((root.innerWidth||1280)*0.55)))}
function backing(){return isPhone()?360:Math.round(cssSize()*Math.max(1,Math.min(2,root.devicePixelRatio||1)))}
function cap(){return isPhone()?PHONE_CAP:DESK_CAP}
function viewOf(g,W,H){g=g||{};return {vs:g._vs!=null?g._vs:1,vx:g._vx!=null?g._vx:W/2,vy:g._vy!=null?g._vy:H/2,W:W,H:H}}
function hex2(c){c=String(c).replace('#','');if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
function mix(a,b,u){var A=hex2(a),B=hex2(b),o='#',i;for(i=0;i<3;i++)o+=('0'+Math.round(A[i]+(B[i]-A[i])*u).toString(16)).slice(-2);return o}
function lum(c){var v=hex2(c).map(function(x){x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]}
function contrast(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
function paper(){return night()?NK:CR}
function cols(g){
  var p=null;try{p=(typeof PAT_PAL106!=='undefined'&&PAT_PAL106[(g&&g.pal)||0])||PAT_PAL106[0]}catch(e){}
  p=(p||['#e6b454','#c45a3a','#fff6d8']).slice(0,3);
  var bg=paper(),ink=night()?'#f3ead8':'#2f2a24';
  return p.map(function(c){var k=0;while(contrast(c,bg)<2&&k<4){c=mix(c,ink,0.35);k++}return c});
}

/* ---------- geometry: batches of pieces, one counted canvas call per piece ---------- */
/* kinds: seg (moveTo per piece), poly (lineTo per piece), tri/quad/hex (moveTo per piece, filled),
   dot (arc per piece, filled), circ (arc per piece, stroked), px (fillRect per piece), spiral (moveTo per spiral) */
function B(level,kind,col,lw){return {level:level,kind:kind,col:col,lw:lw||1,d:[],n:0}}
function lcg(s){s=(s||109)>>>0;return function(){s=(1664525*s+1013904223)>>>0;return s/4294967296}}
function sunN(d){return SUN[Math.max(0,Math.min(SUN.length-1,d|0))]}
/* Tree and H-tree grow one level at a time from the last level's tips (kept per shape/angle/season/size), so a Grow
   only works out the new twigs. */
var ADDL={};
function addLevels(kind,rec,S,depth){
  var r=SHR[Math.max(0,Math.min(3,rec.season||0))],ang=(rec.angle||28)*Math.PI/180,k=[kind,rec.angle||28,rec.season||0,S].join('|'),c=ADDL[k];
  if(!c){for(var kk in ADDL)if(kk.split('|')[0]===kind)delete ADDL[kk];
    c=ADDL[k]=kind==='tree'?{q:[],f:new Float64Array([S/2,S*0.92,S*0.22,Math.PI/2])}:{q:[],f:new Float64Array([S/2,S/2,S*0.22,1])}}
  while(c.q.length<=depth){
    var f=c.f,n=f.length/4,q=new Float64Array(4*n),nf=new Float64Array(8*n),i,j;
    for(i=0;i<n;i++){
      var x=f[4*i],y=f[4*i+1],len=f[4*i+2],a=f[4*i+3];j=4*i;
      if(kind==='tree'){var nx=x+Math.cos(a)*len,ny=y-Math.sin(a)*len;q[j]=x;q[j+1]=y;q[j+2]=nx;q[j+3]=ny;
        nf[8*i]=nx;nf[8*i+1]=ny;nf[8*i+2]=len*r;nf[8*i+3]=a-ang;nf[8*i+4]=nx;nf[8*i+5]=ny;nf[8*i+6]=len*r;nf[8*i+7]=a+ang}
      else{var hz=a===1;if(hz){q[j]=x-len;q[j+1]=y;q[j+2]=x+len;q[j+3]=y;nf[8*i]=x-len;nf[8*i+1]=y;nf[8*i+4]=x+len;nf[8*i+5]=y}
        else{q[j]=x;q[j+1]=y-len;q[j+2]=x;q[j+3]=y+len;nf[8*i]=x;nf[8*i+1]=y-len;nf[8*i+4]=x;nf[8*i+5]=y+len}
        nf[8*i+2]=nf[8*i+6]=len*0.707;nf[8*i+3]=nf[8*i+7]=hz?0:1}
    }
    c.q.push(q);c.f=nf;
  }
  return c.q;
}
function geomTree(rec,S,depth,cl){
  var q=addLevels('tree',rec,S,depth),lv=[],i;
  for(i=0;i<=depth;i++){var b=B(i,'seg',cl[i%3],Math.max(0.8,(6-i)*0.85*S/360));b.d=q[i];b.n=q[i].length/4;lv.push(b)}
  if(rec.season){var t=lv[depth],tips=new Float64Array(t.n*2);for(i=0;i<t.n;i++){tips[2*i]=t.d[4*i+2];tips[2*i+1]=t.d[4*i+3]}t.tips=tips}
  return lv;
}
function geomH(rec,S,depth,cl){
  var q=addLevels('htree',rec,S,depth),lv=[],i;
  for(i=0;i<=depth;i++){var b=B(i,'seg',cl[i%3],Math.max(0.7,2.8-i*0.25)*S/360);b.d=q[i];b.n=q[i].length/4;lv.push(b)}
  return lv;
}
/* Pythagoras tree, grown one level at a time from the last level's squares (kept per angle/size/zoom), so a Grow only
   works out the new squares. A square is kept only while its side is at least MIN_PX on the screen. */
var PYL={},PYBOX={};
/* the whole tree's outline for this angle, for a base square of side 1 from (0,0) to (1,0) growing up (12 levels is
   within a fraction of a pixel of the limit), so every depth fits the canvas with the same scale */
function pythBox(ang){var key=ang.toFixed(4);if(PYBOX[key])return PYBOX[key];var ca=Math.cos(ang),sa=Math.sin(ang),b=[1e9,1e9,-1e9,-1e9];
  (function sq(x0,y0,ux,uy,s,d){var nx=uy,ny=-ux,P=[x0,y0,x0+ux*s,y0+uy*s,x0+ux*s+nx*s,y0+uy*s+ny*s,x0+nx*s,y0+ny*s];
    for(var i=0;i<8;i+=2){if(P[i]<b[0])b[0]=P[i];if(P[i]>b[2])b[2]=P[i];if(P[i+1]<b[1])b[1]=P[i+1];if(P[i+1]>b[3])b[3]=P[i+1]}
    if(d>=12)return;var sl=s*ca,sr=s*sa,lux=ux*ca+nx*sa,luy=uy*ca+ny*sa,x3=P[6],y3=P[7],px=x3+lux*sl,py=y3+luy*sl;
    sq(x3,y3,lux,luy,sl,d+1);sq(px,py,(P[4]-px)/Math.max(1e-9,sr),(P[5]-py)/Math.max(1e-9,sr),sr,d+1)})(0,0,1,0,1,0);
  return (PYBOX[key]=b)}
function pythLevels(rec,S,depth,vs){
  var ang=(rec.angle||28)*Math.PI/180,k=[rec.angle||28,S,(vs||1).toFixed(3)].join('|'),c=PYL[k],min=MIN_PX/(vs||1);
  if(!c){var fb=pythBox(ang),s0=S*0.84/Math.max(fb[2]-fb[0],fb[3]-fb[1]),bx0=S/2-s0*(fb[0]+fb[2])/2,by0=S/2-s0*(fb[1]+fb[3])/2;
    c=PYL[k]={q:[],f:[new Float64Array([bx0,by0,1,0,s0])]};for(var kk in PYL)if(kk!==k)delete PYL[kk];PYL[k]=c}
  var ca=Math.cos(ang),sa=Math.sin(ang);
  while(c.q.length<=depth){
    var L=c.q.length,f=c.f[L],n=f.length/5,q=new Float64Array(8*n),nf=new Float64Array(10*n),m=0,i;
    for(i=0;i<n;i++){
      var x0=f[5*i],y0=f[5*i+1],ux=f[5*i+2],uy=f[5*i+3],sz=f[5*i+4],nx=uy,ny=-ux,x1=x0+ux*sz,y1=y0+uy*sz,x2=x1+nx*sz,y2=y1+ny*sz,x3=x0+nx*sz,y3=y0+ny*sz,j=8*i;
      q[j]=x0;q[j+1]=y0;q[j+2]=x1;q[j+3]=y1;q[j+4]=x2;q[j+5]=y2;q[j+6]=x3;q[j+7]=y3;
      var sl=sz*ca,sr=sz*sa,lux=ux*ca+nx*sa,luy=uy*ca+ny*sa;
      if(sl>=min){nf[m++]=x3;nf[m++]=y3;nf[m++]=lux;nf[m++]=luy;nf[m++]=sl}
      var px=x3+lux*sl,py=y3+luy*sl;
      if(sr>=min){nf[m++]=px;nf[m++]=py;nf[m++]=(x2-px)/Math.max(1e-9,sr);nf[m++]=(y2-py)/Math.max(1e-9,sr);nf[m++]=sr}
    }
    c.q.push(q);c.f.push(nf.subarray(0,m));
  }
  return c.q;
}
function geomPyth(rec,S,depth,cl,vs){
  var q=pythLevels(rec,S,depth,vs),lv=[],i;
  for(i=0;i<=depth;i++){var b=B(i,'quad',cl[i%3]);b.d=q[i];b.n=q[i].length/8;lv.push(b)}
  return lv;
}
function geomTri(rec,S,depth,cl){
  var b=[B(depth,'tri',cl[0]),B(depth,'tri',cl[1]),B(depth,'tri',cl[2])],tot=0;
  (function tri(ax,ay,bx,by,cx,cy,d,anc){
    if(d>=depth){var q=b[anc%3];q.d.push(ax,ay,bx,by,cx,cy);q.n++;return}
    var mx=(ax+bx)/2,my=(ay+by)/2,nx=(bx+cx)/2,ny=(by+cy)/2,px=(cx+ax)/2,py=(cy+ay)/2;
    tri(ax,ay,mx,my,px,py,d+1,d===0?0:anc);tri(mx,my,bx,by,nx,ny,d+1,d===0?1:anc);tri(px,py,nx,ny,cx,cy,d+1,d===0?2:anc);
  })(S/2,S*0.08,S*0.08,S*0.92,S*0.92,S*0.92,0,0);
  return b.filter(function(x){return x.n});
}
var FOLD={};
function foldPts(depth,ax,ay,bx,by,levy){
  var key=[ax,ay,bx,by,levy?1:0].join('|'),m=FOLD[key];
  if(m&&m.d===depth)return m.p;
  if(m&&m.d===depth-1){var r=foldStep(m.p,levy);FOLD[key]={d:depth,p:r};return r}
  var out=foldRaw(depth,ax,ay,bx,by,levy);if(depth>8)FOLD[key]={d:depth,p:out};return out;
}
function foldStep(pts,levy){
  var n=pts.length/2,next=new Float64Array(2*(2*(n-1)+1)),j=0,i;
  for(i=0;i<n-1;i++){
    var x0=pts[2*i],y0=pts[2*i+1],x1=pts[2*i+2],y1=pts[2*i+3],dx=x1-x0,dy=y1-y0,s=levy?1:(i%2===0?1:-1);
    next[j++]=x0;next[j++]=y0;
    if(levy){next[j++]=(x0+x1)/2-dy/2;next[j++]=(y0+y1)/2+dx/2}else{next[j++]=x0+dx/2-s*dy/2;next[j++]=y0+dy/2+s*dx/2}
  }
  next[j++]=pts[2*(n-1)];next[j++]=pts[2*(n-1)+1];return next;
}
function foldRaw(depth,ax,ay,bx,by,levy){
  var pts=new Float64Array(2*((1<<depth)+1)),n=2,k,i,next;pts[0]=ax;pts[1]=ay;pts[2]=bx;pts[3]=by;
  for(k=0;k<depth;k++){
    next=new Float64Array(2*(2*(n-1)+1));var j=0;
    for(i=0;i<n-1;i++){
      var x0=pts[2*i],y0=pts[2*i+1],x1=pts[2*i+2],y1=pts[2*i+3],dx=x1-x0,dy=y1-y0,s=levy?1:(i%2===0?1:-1);
      next[j++]=x0;next[j++]=y0;
      if(levy){next[j++]=(x0+x1)/2-dy/2;next[j++]=(y0+y1)/2+dx/2}else{next[j++]=x0+dx/2-s*dy/2;next[j++]=y0+dy/2+s*dx/2}
    }
    next[j++]=pts[2*(n-1)];next[j++]=pts[2*(n-1)+1];pts=next;n=2*(n-1)+1;
  }
  return pts;
}
function polyBatches(pts,depth,cl,lw,bands){
  var n=pts.length/2-1,out=[],k,a,b,i;bands=bands||3;
  for(k=0;k<bands;k++){a=Math.floor(n*k/bands);b=Math.floor(n*(k+1)/bands);if(b<=a)continue;
    var q=B(depth,'poly',cl[k%3],lw);q.d=pts.subarray?pts.subarray(2*a,2*b+2):pts.slice(2*a,2*b+2);q.n=b-a;out.push(q)}
  return out;
}
function geomDragon(rec,S,depth,cl){return polyBatches(foldPts(depth,S*0.22,S*0.55,S*0.78,S*0.55,false),depth,cl,Math.max(0.8,2.6-depth*0.18)*S/360)}
var LEVYBOX={};
function levyBox(d){if(LEVYBOX[d])return LEVYBOX[d];var fr=foldRaw(d,0,0,1,0,true),i,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(i=0;i<fr.length;i+=2){if(fr[i]<x0)x0=fr[i];if(fr[i]>x1)x1=fr[i];if(fr[i+1]<y0)y0=fr[i+1];if(fr[i+1]>y1)y1=fr[i+1]}return (LEVYBOX[d]=[x0,y0,x1,y1])}
function geomLevy(rec,S,depth,cl,vs,frameDepth){
  var fd=frameDepth==null?depth:frameDepth,raw=foldPts(depth,0,0,1,0,true),bx=levyBox(Math.min(fd,14)),i,x0=bx[0],y0=bx[1],x1=bx[2],y1=bx[3];
  var pad=S*0.06,sc=Math.min((S-2*pad)/(x1-x0),(S-2*pad)/(y1-y0)),ox=S/2-sc*(x0+x1)/2,oy=S/2-sc*(y0+y1)/2;
  var src=raw;raw=new Float64Array(src.length);for(i=0;i<src.length;i+=2){raw[i]=src[i]*sc+ox;raw[i+1]=src[i+1]*sc+oy}
  return polyBatches(raw,depth,cl,Math.max(0.8,2.8-depth*0.18)*S/360);
}
function levyScale(S){var b=levyBox(14),pad=S*0.06;return Math.min((S-2*pad)/(b[2]-b[0]),(S-2*pad)/(b[3]-b[1]))}
function geomKoch(rec,S,depth,cl){
  var s=S*0.8,x0=(S-s)/2,y0=S*0.25,x1=x0+s,x2=x0+s/2,y2=y0+s*Math.sqrt(3)/2,out=[],r3=Math.sqrt(3)/2;
  function side(ax,ay,bx,by,d,arr){
    if(!d){arr.push(bx,by);return}
    var vx=(bx-ax)/3,vy=(by-ay)/3,px=ax+vx,py=ay+vy,rx=ax+2*vx,ry=ay+2*vy,qx=px+vx/2+vy*r3,qy=py+vy/2-vx*r3;
    side(ax,ay,px,py,d-1,arr);side(px,py,qx,qy,d-1,arr);side(qx,qy,rx,ry,d-1,arr);side(rx,ry,bx,by,d-1,arr);
  }
  [[x0,y0,x1,y0],[x1,y0,x2,y2],[x2,y2,x0,y0]].forEach(function(e,k){var arr=[e[0],e[1]];side(e[0],e[1],e[2],e[3],depth,arr);
    var q=B(depth,'poly',cl[k%3],Math.max(0.8,2.4-depth*0.3)*S/360);q.d=arr;q.n=arr.length/2-1;out.push(q)});
  return out;
}
function d2xy(n,d){var rx,ry,s,tt=d,x=0,y=0;for(s=1;s<n;s*=2){rx=1&(tt/2);ry=1&(tt^rx);if(ry===0){if(rx===1){x=s-1-x;y=s-1-y}var q=x;x=y;y=q}x+=s*rx;y+=s*ry;tt=Math.floor(tt/4)}return[x,y]}
function geomHilbert(rec,S,depth,cl){
  var n=1<<depth,N=n*n,side=S*0.84,off=(S-side)/2,step=side/n,i,pts=new Float64Array(2*N);
  for(i=0;i<N;i++){var rx,ry,q2,tt=i,x=0,y=0,sv;for(sv=1;sv<n;sv*=2){rx=1&(tt>>1);ry=1&(tt^rx);if(ry===0){if(rx===1){x=sv-1-x;y=sv-1-y}q2=x;x=y;y=q2}x+=sv*rx;y+=sv*ry;tt>>=2}
    pts[2*i]=off+(x+0.5)*step;pts[2*i+1]=off+(n-1-y+0.5)*step}
  if(N===1){var q=B(0,'dot',cl[0]);q.d=[pts[0],pts[1],Math.max(3,S*0.02)];q.n=1;return [q]}
  var lw=Math.max(1,2.6-depth*0.15)*S/360,out=[],k,a,b;
  for(k=0;k<4;k++){a=Math.floor((N-1)*k/4);b=Math.floor((N-1)*(k+1)/4);var qq=B(depth,'poly',cl[k%3],lw);qq.d=pts.subarray(2*a,2*b+2);qq.n=b-a;qq.cells=1;out.push(qq)}
  out[out.length-1].plusOne=1;
  return out;
}
function geomSpirals(rec,S,depth,cl,vs){
  var lv=[],i,R0=S*0.28,ts=[0.32,0.46,0.6,0.74,0.88];
  for(i=0;i<=depth;i++)lv.push(B(i,'spiral',cl[i%3],Math.max(0.6,2.4*Math.pow(0.55,i))*S/360));
  (function sp(cx,cy,R,rot,d){
    var m=Math.max(8,Math.min(120,Math.round(90*Math.sqrt(R/R0)))),b=lv[d];b.d.push(cx,cy,R,rot,m);b.n++;
    if(d>=depth)return;
    for(var j=0;j<5;j++){var u=ts[j],a=rot+u*4*Math.PI,r=R*u;sp(cx+Math.cos(a)*r,cy+Math.sin(a)*r,R*0.3,a+Math.PI/2,d+1)}
  })(S/2,S/2,R0,0,0);
  return lv;
}
function geomSun(rec,S,depth,cl){
  var n=sunN(depth),phi=(rec.angle||137.5)*Math.PI/180,c=S*0.42/Math.sqrt(Math.max(1,n)),out=[],i,k;
  var rad=n===1?Math.max(3,S*0.02):Math.max(0.45,Math.min(c*0.45,S*0.012));
  for(k=0;k<3;k++){var a=Math.ceil(n*k/3),b=Math.ceil(n*(k+1)/3);if(b<=a)continue;var q=B(depth,'dot',cl[k]),d=new Float64Array(3*(b-a));
    for(i=a;i<b;i++){var r=c*Math.sqrt(i),th=i*phi,j=3*(i-a);d[j]=S/2+r*Math.cos(th);d[j+1]=S/2+r*Math.sin(th);d[j+2]=rad}q.d=d;q.n=b-a;out.push(q)}
  return out;
}
function dotsTotal(d){return 1000*(Math.pow(2,d+1)-1)}
/* Fern and Chaos game: each Grow adds the next 1000 x 2^level dots, carrying on from where the last one stopped */
var DOTS={};
function dotLevels(kind,rec,S,depth){
  var poly=Math.max(3,Math.min(6,rec.poly||3)),fr=rec.angle>=30&&rec.angle<=55?rec.angle/100:0.5;
  var k=[kind,S,rec.seed||109,kind==='chaos'?poly+'/'+fr:''].join('|'),c=DOTS[k],i;
  if(!c){for(var kk in DOTS)if(kk.split('|')[0]===kind)delete DOTS[kk];
    c=DOTS[k]={q:[],s:(rec.seed||109)>>>0,x:kind==='chaos'?S/2:0,y:kind==='chaos'?S/2:0,last:-1,v:[]};
    if(kind==='chaos'){var w=S*0.44;for(i=0;i<poly;i++){var an=-Math.PI/2+i*2*Math.PI/poly;c.v.push([S/2+Math.cos(an)*w,S/2+Math.sin(an)*w+(poly===3?S*0.06:0)])}}
    for(i=0;i<20;i++)one(c,true)}
  function rnd(){c.s=(1664525*c.s+1013904223)>>>0;return c.s/4294967296}
  function one(c2,warm){
    if(kind==='fern'){var r=rnd(),j=r<.01?0:r<.86?1:r<.93?2:3,a=FERN[j],nx=a[0]*c.x+a[1]*c.y+a[4],ny=a[2]*c.x+a[3]*c.y+a[5];c.x=nx;c.y=ny}
    else{var same=poly===4&&Math.abs(fr-0.5)<0.02,j2=Math.floor(rnd()*poly);if(same&&j2===c.last)j2=(j2+1+Math.floor(rnd()*(poly-1)))%poly;c.last=j2;c.x+=(c.v[j2][0]-c.x)*fr;c.y+=(c.v[j2][1]-c.y)*fr}
  }
  var sc=S*0.09,ox=S/2,oy=S*0.95;
  while(c.q.length<=depth){
    var L=c.q.length,n=1000*Math.pow(2,L),q=new Float32Array(2*n);
    for(i=0;i<n;i++){one(c);if(kind==='fern'){q[2*i]=ox+c.x*sc;q[2*i+1]=oy-c.y*sc}else{q[2*i]=c.x;q[2*i+1]=c.y}}
    c.q.push(q);
  }
  return c.q;
}
function geomFern(rec,S,depth,cl){var q=dotLevels('fern',rec,S,depth),lv=[],i;for(i=0;i<=depth;i++){var b=B(i,'px',cl[i%3]);b.d=q[i];b.n=q[i].length/2;lv.push(b)}return lv}
function geomChaos(rec,S,depth,cl){var q=dotLevels('chaos',rec,S,depth),lv=[],i;for(i=0;i<=depth;i++){var b=B(i,'px',cl[i%3]);b.d=q[i];b.n=q[i].length/2;lv.push(b)}return lv}
var PROWS={};
function pascalVals(mod,rows){/* row values mod m, kept between Grows */
  var c=PROWS[mod];if(!c||c.rows>rows&&false){c=PROWS[mod]={rows:1,v:[new Uint8Array([1])]}}
  while(c.v.length<rows){var p=c.v[c.v.length-1],n=p.length,r=new Uint8Array(n+1),k;r[0]=1;r[n]=1;for(k=1;k<n;k++)r[k]=(p[k-1]+p[k])%mod;c.v.push(r)}
  return c.v;
}
function geomPascal(rec,S,depth,cl){
  var rows=1<<depth,mod=rec.angle===5?5:rec.angle===3?3:2,sz=Math.min((S-24)/rows,S*0.12),y0=(S-rows*sz)/2+sz/2,lv=[],L,n,k,v,V=pascalVals(mod,rows);
  var zero=night()?'#252a3a':'#e8dcc8',rad=Math.max(0.45,sz*0.4);
  for(L=0;L<=depth;L++){
    var r0=L===0?0:1<<(L-1),r1=L===0?1:1<<L,cnt=new Int32Array(mod);
    for(n=r0;n<r1;n++)for(k=0;k<=n;k++)cnt[V[n][k]]++;
    var bs=[];for(v=0;v<mod;v++){if(!cnt[v]){bs.push(null);continue}var b=B(L,'dot',v===0?zero:cl[(v-1)%3]);b.d=new Float64Array(3*cnt[v]);b.n=0;bs.push(b);lv.push(b)}
    for(n=r0;n<r1;n++){var row=V[n];for(k=0;k<=n;k++){var b2=bs[row[k]],j=3*b2.n;b2.d[j]=S/2+(k-n/2)*sz;b2.d[j+1]=y0+n*sz;b2.d[j+2]=rad;b2.n++;
      if(sz>=18){var pn=pascalNum(n,k,mod);if(String(pn).length*7<=sz){b2.txt=b2.txt||[];b2.txt.push(S/2+(k-n/2)*sz,y0+n*sz,pn)}}}}
  }
  return lv;
}
function pascalNum(n,k,mod){/* the real number for the few big cells that show one (rows < 20 here) */
  var r=1,i;for(i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)}
function geomApol(rec,S,depth,cl,vs){
  var sc=S*0.46,cx=S/2,cy=S/2,min=MIN_PX/(vs||1),lv=[],i;
  for(i=0;i<=depth;i++)lv.push(B(i,'circ',cl[i%3],Math.max(0.6,2-i*0.2)*S/360));
  function C(k,x,y){return {k:k,x:x,y:y}}
  var a=C(-1,0,0),b=C(2,-0.5,0),c=C(2,0.5,0),d=C(3,0,2/3);
  function put(q,L){var r=Math.abs(1/q.k)*sc;if(L>0&&r<min)return false;var bb=lv[L];bb.d.push(cx+q.x*sc,cy-q.y*sc,r);bb.n++;if(q.k>0&&r>14){bb.txt=bb.txt||[];bb.txt.push(cx+q.x*sc,cy-q.y*sc,q.k)}return true}
  put(a,0);put(b,0);put(c,0);put(d,0);
  function refl(c1,c2,c3,c4){var k=2*(c1.k+c2.k+c3.k)-c4.k;if(k<=0)return null;return C(Math.round(k),(2*(c1.k*c1.x+c2.k*c2.x+c3.k*c3.x)-c4.k*c4.x)/k,(2*(c1.k*c1.y+c2.k*c2.y+c3.k*c3.y)-c4.k*c4.y)/k)}
  function go(c1,c2,c3,c4,L){
    if(L>depth)return;var n=refl(c1,c2,c3,c4);if(!n)return;if(!put(n,L))return;
    go(c1,c2,n,c3,L+1);go(c1,c3,n,c2,L+1);go(c2,c3,n,c1,L+1);
  }
  if(depth>=1){go(a,b,c,d,1);go(a,b,d,c,1);go(a,c,d,b,1);go(b,c,d,a,1)}
  return lv;
}
function geomHex(rec,S,depth,cl){
  var out=[],i;for(i=0;i<7;i++)out.push(B(depth,'hex',i===0?GOLD:cl[(i-1)%3]));
  if(night())out[0].col='#E6B454';else out[0].col='#c98a2e';
  (function f(x,y,r,d,anc){
    if(d>=depth){var b=out[anc];b.d.push(x,y,r*0.94);b.n++;return}
    var r3=r/3;f(x,y,r3,d+1,d===0?0:anc);
    for(var a=0;a<6;a++)f(x+Math.cos(a*Math.PI/3)*r3*2,y+Math.sin(a*Math.PI/3)*r3*2,r3,d+1,d===0?a+1:anc);
  })(S/2,S/2,S*0.46,0,0);
  return out.filter(function(b){return b.n});
}
var GEOM={tree:geomTree,htree:geomH,pythagoras:geomPyth,triangle:geomTri,dragon:geomDragon,levy:geomLevy,koch:geomKoch,hilbert:geomHilbert,
 spirals:geomSpirals,sunflower:geomSun,fern:geomFern,chaos:geomChaos,pascal:geomPascal,apollonian:geomApol,hexflake:geomHex};

/* ---------- the growth rule ---------- */
function newestSize(s,d,rec,S){
  switch(s){
    case 'tree':return S*0.22*Math.pow(SHR[Math.max(0,Math.min(3,rec.season||0))],d);
    case 'htree':return 2*S*0.22*Math.pow(0.707,d);
    case 'triangle':return S*0.84/Math.pow(2,d);
    case 'dragon':return S*0.56/Math.pow(Math.SQRT2,d);
    case 'levy':return levyScale(S)/Math.pow(Math.SQRT2,d);
    case 'koch':return S*0.8/Math.pow(3,d);
    case 'hilbert':return S*0.84/Math.pow(2,d);
    case 'spirals':return S*0.28*Math.pow(0.3,d);
    case 'sunflower':var n=sunN(d);return n===1?99:(S*0.42/Math.sqrt(n))*0.45;
    case 'pascal':return Math.min((S-24)/Math.pow(2,d),S*0.12)*0.4;
    case 'hexflake':return S*0.46*0.94/Math.pow(3,d);
  }
  return 99;
}
function closedCount(s,d){
  switch(s){case 'tree':case 'htree':return Math.pow(2,d+1)-1;case 'triangle':return Math.pow(3,d);case 'dragon':case 'levy':return Math.pow(2,d);
  case 'koch':return 3*Math.pow(4,d);case 'hilbert':return Math.pow(4,d);case 'spirals':return (Math.pow(5,d+1)-1)/4;case 'sunflower':return sunN(d);
  case 'fern':case 'chaos':return dotsTotal(d);case 'pascal':var r=Math.pow(2,d);return r*(r+1)/2;case 'hexflake':return Math.pow(7,d)}
  return 0;
}
var PRUNED={};
function prunedCounts(s,rec,S,d,vs){
  var k=[s,rec.angle,rec.season,S,d,(vs||1).toFixed(3)].join('|');if(PRUNED[k])return PRUNED[k];
  var lv=GEOM[s](rec,S,d,['#000','#000','#000'],vs||1),per=[],i;for(i=0;i<=d;i++)per.push(0);
  lv.forEach(function(b){per[b.level]+=b.n});
  PRUNED[k]=per;return per;
}
/* Pythagoras tree: how many canvas pixels the squares up to depth d cover. Worked out one level per task on a mask
   canvas off screen (never shown), so no single step is long on an iPod touch. Returns null while still working. */
var COVER={};
function pythCover(rec,S,d,vs){
  var k=[rec.angle||28,S,(vs||1).toFixed(3)].join('|'),c=COVER[k];
  if(!c){for(var kk in COVER)delete COVER[kk];c=COVER[k]={lv:[],busy:0,want:0,n:0,i:0}}
  if(c.lv[d]!=null)return c.lv[d];
  if(d>c.want)c.want=d;
  if(!c.busy){c.busy=1;var step=function(){
      if(COVER[k]!==c)return;
      if(!c.cv){c.z=Math.max(1,Math.min(2,vs||1));c.cv=document.createElement('canvas');c.cv.width=c.cv.height=Math.max(1,Math.round(S*c.z));c.x=c.cv.getContext('2d');c.x.setTransform(c.z,0,0,c.z,0,0)}
      var q=pythLevels(rec,S,c.n,vs)[c.n],tot=q.length/8,b={level:c.n,kind:'quad',col:'#000',lw:1,d:q,n:tot},t0=performance.now();
      while(c.i<tot&&performance.now()-t0<6){var to=Math.min(tot,c.i+150);drawBatch(c.x,b,c.i,to,1,null);c.i=to}
      if(c.i<tot){setTimeout(step,0);return}
      var px=c.x.getImageData(0,0,c.cv.width,c.cv.height).data,m=0,i;for(i=3;i<px.length;i+=4)if(px[i]>127)m++;
      c.lv[c.n]=m;c.n++;c.i=0;
      if(c.n<=c.want&&c.n<26)setTimeout(step,0);else{c.busy=0;try{if(inGrow()&&S===backing()){msgs();tower()}}catch(e){}}
    };setTimeout(step,0)}
  return null;
}
/* can a seed grow from depth d to d+1 here? returns '' (yes) or the reason it stops */
function stopReason(g,d,S,vs){
  var s=sh(g),rec=g,c=cap(),nd=d+1;vs=vs||1;
  if(nd>24||(s==='sunflower'&&nd>=SUN.length))return 'max';
  if(ST.slow[s]!=null&&ST.slow[s]<=d)return 'time';
  if(s==='fern'||s==='chaos'){var tot=dotsTotal(nd);return (tot>S*S*0.5||tot>c)?'density':''}
  if(s==='apollonian'){var pa=prunedCounts(s,rec,S,nd,vs);if(!pa[nd])return 'px';var ta=pa.reduce(function(a,b){return a+b},0);if(nd>6&&pa[nd]<Math.max(3,(ta-pa[nd])*0.005))return 'detail';return ta>c?'cap':''}
  if(s==='pythagoras'){var pp=prunedCounts(s,rec,S,nd,vs),tp=0,i;for(i=0;i<nd;i++)tp+=pp[i];if(!pp[nd])return 'detail';if(nd>4){var c1=pythCover(rec,S,nd,vs),c0=pythCover(rec,S,d,vs);if(c0==null||c1==null)return 'wait';if(c1-c0<Math.max(12,c0*0.015))return 'detail'}return (tp+pp[nd])>c?'cap':''}
  if(newestSize(s,nd,rec,S)*vs<MIN_PX)return 'px';
  if(closedCount(s,nd)>c)return 'cap';
  if(s==='spirals'){var pts=0,R0=S*0.28,j;for(j=0;j<=nd;j++)pts+=Math.pow(5,j)*Math.max(8,Math.min(120,Math.round(90*Math.sqrt(Math.pow(0.3,j)))));if(pts>c*2)return 'cap'}
  return '';
}
function maxDepth(g,S,vs){var d=0;while(!stopReason(g,d,S,vs)&&d<24)d++;return d}
function blocked(r){return !!r&&r!=='wait'}

/* ---------- drawing ---------- */
var CTXP=root.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
var GETCTX=root.HTMLCanvasElement&&HTMLCanvasElement.prototype.getContext;
var WDESC=root.HTMLCanvasElement&&Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width');
var HDESC=root.HTMLCanvasElement&&Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'height');
function realCtx(cv){return GETCTX.call(cv,'2d')}
function setSize(cv,W,H){cv._own198=1;try{WDESC.set.call(cv,W);HDESC.set.call(cv,H)}finally{cv._own198=0}}
function drawBatch(x,b,from,to,vs,tally,tip){
  var d=b.d,i,k=b.kind,n=0;
  x.lineWidth=b.lw/(vs||1);
  if(k==='seg'){x.strokeStyle=b.col;x.beginPath();for(i=from;i<to;i++){x.moveTo(d[4*i],d[4*i+1]);x.lineTo(d[4*i+2],d[4*i+3]);n++}x.stroke()}
  else if(k==='poly'){x.strokeStyle=b.col;x.beginPath();x.moveTo(d[2*from],d[2*from+1]);for(i=from;i<to;i++){x.lineTo(d[2*i+2],d[2*i+3]);n++}x.stroke()}
  else if(k==='tri'){x.fillStyle=b.col;x.beginPath();for(i=from;i<to;i++){var j=6*i;x.moveTo(d[j],d[j+1]);x.lineTo(d[j+2],d[j+3]);x.lineTo(d[j+4],d[j+5]);n++}x.fill()}
  else if(k==='quad'){x.fillStyle=b.col;x.beginPath();for(i=from;i<to;i++){var q=8*i;x.moveTo(d[q],d[q+1]);x.lineTo(d[q+2],d[q+3]);x.lineTo(d[q+4],d[q+5]);x.lineTo(d[q+6],d[q+7]);n++}x.fill()}
  else if(k==='hex'){x.fillStyle=b.col;x.beginPath();for(i=from;i<to;i++){var cx=d[3*i],cy=d[3*i+1],r=d[3*i+2];x.moveTo(cx+r,cy);for(var a=1;a<6;a++)x.lineTo(cx+Math.cos(a*Math.PI/3)*r,cy+Math.sin(a*Math.PI/3)*r);n++}x.fill()}
  else if(k==='dot'){x.fillStyle=b.col;x.beginPath();for(i=from;i<to;i++){x.moveTo(d[3*i]+d[3*i+2],d[3*i+1]);x.arc(d[3*i],d[3*i+1],d[3*i+2],0,6.2832);n++}x.fill()}
  else if(k==='circ'){x.strokeStyle=b.col;x.beginPath();for(i=from;i<to;i++){x.moveTo(d[3*i]+d[3*i+2],d[3*i+1]);x.arc(d[3*i],d[3*i+1],d[3*i+2],0,6.2832);n++}x.stroke()}
  else if(k==='px'){x.fillStyle=b.col;var w=Math.max(0.9,1)/(vs||1);for(i=from;i<to;i++){x.fillRect(d[2*i]-w/2,d[2*i+1]-w/2,w,w);n++}}
  else if(k==='spiral'){x.strokeStyle=b.col;x.beginPath();for(i=from;i<to;i++){var o=5*i,sx=d[o],sy=d[o+1],R=d[o+2],rot=d[o+3],m=d[o+4];x.moveTo(sx,sy);for(var s2=1;s2<m;s2++){var u=s2/(m-1),aa=rot+u*4*Math.PI;x.lineTo(sx+Math.cos(aa)*R*u,sy+Math.sin(aa)*R*u)}n++}x.stroke()}
  if(b.plusOne&&to>=b.n)n++;               /* a Hilbert path of N cells is N-1 lines */
  if(tally)tally[b.level]=(tally[b.level]||0)+n;
  return n;
}
function extras(x,b,vs,g){
  if(b.tips&&g&&g.season){var se=g.season,i,t=b.tips;x.beginPath();x.fillStyle=se===1?GOLD:se===2?'#3D6A62':'#C45A3A';
    var r=(se===2?2.4:1.8)/(vs||1);for(i=0;i<t.length;i+=2){var ox=se===3?((i/2)%2?3:-3):0,oy=se===3?4:0;x.moveTo(t[i]+ox+r,t[i+1]+oy);x.arc(t[i]+ox,t[i+1]+oy,r,0,6.2832)}x.fill()}
  if(b.txt){x.fillStyle=night()?'#f3ead8':'#2f2a24';x.textAlign='center';x.textBaseline='middle';for(var j=0;j<b.txt.length;j+=3){x.font=Math.round(11/(vs||1))+'px sans-serif';x.fillText(String(b.txt[j+2]),b.txt[j],b.txt[j+1])}}
}
function geomFor(g,S,depth,vs){
  var s=sh(g),key=[s,depth,g.angle,g.season,g.poly,g.pal,g.seed,S,night()?1:0,(s==='apollonian'||s==='pythagoras')?(vs||1).toFixed(3):''].join('|');
  if(ST.gkey===key&&ST.geom)return ST.geom;
  ST.geom=GEOM[s](g,S,depth,cols(g),vs||1);ST.gkey=key;return ST.geom;
}
function paperFill(x,W,H){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle=paper();x.beginPath();x.rect(0,0,W,H);x.fill();x.lineCap='round';x.lineJoin='round'}
function restStars(x,W,H){var i,a;for(i=0;i<12;i++){a=i*Math.PI/6-Math.PI/2;x.fillStyle='#f7f1e6';x.beginPath();x.arc(W/2+Math.cos(a)*W*0.32,H/2+Math.sin(a)*H*0.32,4,0,6.2832);x.fill();x.fillStyle=GOLD;x.beginPath();x.arc(W/2+Math.cos(a)*W*0.32,H/2+Math.sin(a)*H*0.32,2.2,0,6.2832);x.fill()}}

function render(cv,g){
  if(!cv||!g)return;
  var S=cv.width,H=cv.height,V=viewOf(g,S,H),depth=Math.max(0,g.depth|0),s=sh(g);
  var ckey=[ST.gkey,s,depth,g.angle,g.season,g.poly,g.pal,S,night()?1:0,V.vs.toFixed(4),V.vx.toFixed(2),V.vy.toFixed(2),g._rest?1:0].join('|');
  var x=realCtx(cv);
  if(ST.cache&&ST.ckey===ckey&&!ST.busy){x.setTransform(1,0,0,1,0,0);x.drawImage(ST.cache,0,0);after(cv,g);return}
  if(ST.busy&&ST.jobKey===ckey)return;           /* the same picture is already being drawn */
  var job=++ST.job;ST.busy=1;ST.jobKey=ckey;
  var off=ST.cache&&ST.cache.width===S&&ST.cache.height===H?ST.cache:document.createElement('canvas');
  if(off.width!==S||off.height!==H){off.width=S;off.height=H}
  var ox=off.getContext('2d',{willReadFrequently:true});paperFill(ox,S,H);
  if(g._rest){restStars(ox,S,H);x.setTransform(1,0,0,1,0,0);x.drawImage(off,0,0);ST.cache=off;ST.ckey=ckey;ST.busy=0;after(cv,g);return}
  var geom=geomFor(g,S,depth,V.vs),tally=[],i;for(i=0;i<=depth;i++)tally.push(0);
  ox.setTransform(V.vs,0,0,V.vs,S/2-V.vx*V.vs,H/2-V.vy*V.vs);ox.lineCap='round';ox.lineJoin='round';
  var bi=0,pi=0,t0=performance.now(),cpu=0,CH=250;
  ST.drawing={shape:s,depth:depth};
  function slice(){
    if(job!==ST.job)return;
    var ts=performance.now(),done=0;
    while(bi<geom.length){
      var b=geom[bi],to=Math.min(b.n,pi+CH);
      done+=drawBatch(ox,b,pi,to,V.vs,tally);pi=to;
      if(pi>=b.n){extras(ox,b,V.vs,g);bi++;pi=0}
      /* v198: Chrome records strokes cheaply and rasters them at the drawImage below, so the clock alone let a
         Hilbert d=8 path (65k lines) pile into one 100 ms task at 4x. A piece budget per slice keeps each raster small. */
      if(bi<geom.length&&(performance.now()-ts>SLICE_MS||done>=SLICE_N))break;
    }
    var live=document.getElementById('patGrowCv');
    if(live&&live.width===S){var lx=realCtx(live);lx.setTransform(1,0,0,1,0,0);lx.drawImage(off,0,0)}
    cpu+=performance.now()-ts;
    if(bi<geom.length){requestAnimationFrame(slice);return}
    var ms=cpu;
    ST.cache=off;ST.ckey=ckey;ST.busy=0;ST.drawing=null;
    ST.last={shape:s,depth:depth,tally:tally,total:tally.reduce(function(a,b){return a+b},0),ms:Math.round(ms),wall:Math.round(performance.now()-t0),S:S,vs:V.vs,at:Date.now()};
    if(ms>SLOW_MS&&s!=='fern'&&s!=='chaos'){ST.slow[s]=depth}
    if(live)setTimeout(function(){after(live,g)},0);
  }
  if(reduced()||closedCount(s,depth)<6000){CH=1e9;slice()}else slice();
}
function after(cv,g){try{tower();lightOverlay();msgs()}catch(e){root.__v198err=String(e&&e.stack||e)}}

/* ---------- thumbnails (gallery and anywhere else that draws a saved recipe) ---------- */
function thumb(cv,rec){
  var g=Object.assign({},rec);g.shape=sh(g);if(!GEOM[g.shape])g.shape='tree';
  var S=cv.width||72,d=Math.min(Math.max(0,g.depth|0),24),x=realCtx(cv),save=PHONE_CAP;
  var mx=0;while(mx<d&&mx<12&&!blocked(stopReason(g,mx,S,1))&&(g.shape==='pythagoras'||g.shape==='apollonian'||closedCount(g.shape,mx+1)<6000))mx++;
  var lv=GEOM[g.shape](g,S,mx,cols(g),1);paperFill(x,S,cv.height||S);lv.forEach(function(b){drawBatch(x,b,0,b.n,1,null)});
}

/* ---------- light one level ---------- */
function levelGeom(g,S,k,V){
  var s=sh(g);
  if(MODE[s]==='add'){var gm=geomFor(g,S,Math.max(0,g.depth|0),V.vs);return gm.filter(function(b){return b.level===k})}
  var key='lit|'+[s,k,g.angle,g.season,S].join('|');if(ST.litKey===key)return ST.litGeom;
  var lv=s==='levy'?geomLevy(g,S,k,['#fff','#fff','#fff'],V.vs,Math.max(0,g.depth|0)):GEOM[s](g,S,k,['#fff','#fff','#fff'],V.vs);
  ST.litKey=key;ST.litGeom=lv;return lv;
}
function lightOverlay(){
  var cv=document.getElementById('patGrowCv'),o=document.getElementById('v198lit'),g=G();
  if(!cv||!g||ST.lit==null||ST.lit>(g.depth|0)||g._rest){if(o)o.parentNode.removeChild(o);return}
  if(!o){o=document.createElement('canvas');o.id='v198lit';o.setAttribute('aria-hidden','true')}
  if(o.previousElementSibling!==cv)cv.parentNode.insertBefore(o,cv.nextSibling);
  var S=cv.width,H=cv.height;if(o.width!==S)o.width=S;if(o.height!==H)o.height=H;
  o.style.left=cv.offsetLeft+'px';o.style.top=cv.offsetTop+'px';o.style.width=cv.offsetWidth+'px';o.style.height=cv.offsetHeight+'px';
  var V=viewOf(g,S,H),x=o.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,S,H);
  x.setTransform(V.vs,0,0,V.vs,S/2-V.vx*V.vs,H/2-V.vy*V.vs);x.lineCap='round';x.lineJoin='round';
  x.shadowColor='rgba(230,180,84,0.9)';x.shadowBlur=6;
  var lv=levelGeom(g,S,ST.lit,V),n=0,s=sh(g),filled={tri:1,quad:1,hex:1,dot:1,px:1};
  var sunLow=s==='sunflower'&&ST.lit<(g.depth|0);
  if(!sunLow)lv.forEach(function(b){
    var c={level:b.level,kind:b.kind,d:b.d,n:b.n,plusOne:b.plusOne,lw:Math.max(1.4,b.lw*1.3),col:'#ffe7a6'};
    if(filled[b.kind]&&(b.kind==='tri'||b.kind==='quad'||b.kind==='hex')){c.col='rgba(255,231,166,0.55)'}
    n+=drawBatch(x,c,0,c.n,V.vs,null);
  });
  if(sunLow){/* light the first F(k) seeds of the picture you see */
    n=0;var cur=geomFor(g,S,g.depth|0,V.vs),want=sunN(ST.lit),pts=[];
    cur.forEach(function(b){for(var i=0;i<b.n;i++)pts.push(b.d[3*i],b.d[3*i+1],b.d[3*i+2])});
    var c2={level:ST.lit,kind:'dot',d:pts,n:Math.min(want,pts.length/3),lw:1,col:'#ffe7a6'};n=drawBatch(x,c2,0,c2.n,V.vs,null);
  }
  o.setAttribute('data-v198-litn',String(n));o.setAttribute('data-v198-litlevel',String(ST.lit));
}

/* ---------- the level tower ---------- */
function levelCounts(g){
  var s=sh(g),d=Math.max(0,g.depth|0),L=ST.last,i,out=[];
  var drawn=L&&L.shape===s&&L.depth===d?L.tally:null;
  if(MODE[s]==='add'){
    if(drawn)return drawn.slice();
    if(s==='apollonian'||s==='pythagoras'){var cv=document.getElementById('patGrowCv');return prunedCounts(s,g,cv?cv.width:360,d,viewOf(g,360,360).vs).slice()}
    for(i=0;i<=d;i++)out.push(closedCount(s,i)-(i?closedCount(s,i-1):0));return out;
  }
  for(i=0;i<=d;i++)out.push(closedCount(s,i));
  if(drawn)out[d]=drawn.reduce(function(a,b){return a+b},0);
  return out;
}
function tower(){
  var el=document.getElementById('patterns'),g=G();if(!el||!g||!inGrow())return;
  var host=el.querySelector('[data-v198tower]');
  if(!host){host=document.createElement('section');host.className='v198tower';host.setAttribute('data-v198tower','1');host.setAttribute('aria-label',t('How many?'));
    var anchor=el.querySelector('[data-v198float]')||el.querySelector('[data-g181ctrl]')||el.querySelector('button[onclick*="patGrowKeep106"]');
    var a2=anchor&&(anchor.closest('.g181-row,.pat-row')||anchor);
    if(a2&&a2.parentNode)a2.parentNode.insertBefore(host,a2.nextSibling);else el.appendChild(host)}
  var s=sh(g),d=Math.max(0,g.depth|0),lv=levelCounts(g),add=MODE[s]==='add',max=1,i,total=0;
  for(i=0;i<lv.length;i++){if(lv[i]>max)max=lv[i];total+=lv[i]}
  var now=add?total:lv[d],pc=cols(g),show=isPhone()?7:9,from=ST.all?0:Math.max(0,lv.length-show),rows='';
  var pending=ST.busy&&ST.drawing&&ST.drawing.shape===s&&ST.drawing.depth===d;
  for(i=lv.length-1;i>=from;i--){
    var v=lv[i]||0,pct=Math.max(6,Math.round(100*Math.log(v+1)/Math.log(max+1))),uw=unitWord(s,v);
    var cls='v198lv'+(i===d&&d>0?' new':'')+(ST.lit===i?' lit':'');
    rows+='<li><button type="button" class="'+cls+'" data-v198lv="'+i+'" aria-pressed="'+(ST.lit===i?'true':'false')+'" aria-label="'+esc(t('Level {n}: {v} {w}',{n:String(i),v:fmt(v),w:uw}))+'">'+
      '<span class="v198n" aria-hidden="true"><i>'+i+'</i></span><span class="v198bar" aria-hidden="true" style="width:'+pct+'%;background:linear-gradient(90deg,'+pc[0]+','+pc[i%3]+')"></span>'+
      '<span class="v198v" aria-hidden="true">'+fmt(v)+' <small>'+esc(uw)+(add&&i>0?' '+esc(t('new')):'')+'</small></span></button></li>';
    if(i>from){var pv=lv[i-1]||0,ratio=pv?v/pv:0,chip='';
      if(ratio>1&&Math.abs(ratio-Math.round(ratio))<1e-9)chip='\u00d7 '+Math.round(ratio);else if(v>pv&&pv>0)chip='+ '+fmt(v-pv);
      rows+='<li class="v198x" aria-hidden="true">'+chip+'</li>'}
  }
  var more=from>0?'<button type="button" class="v198more" data-v198all="1">'+esc(t('Show all {n} levels',{n:String(lv.length)}))+'</button>':'';
  var html='<h3>'+esc(t('How many?'))+'</h3><p class="v198rule">'+esc(t(RULE[s]||''))+'</p>'+
    '<ol class="v198list">'+rows+'</ol>'+more+
    '<p class="v198total" aria-live="polite">'+esc(add?t('All together:'):t('Now:'))+' <b>'+fmt(now)+'</b> '+esc(unitWord(s,now))+(pending?' <span class="v198soft">'+esc(t('Drawing…'))+'</span>':'')+'</p>'+
    '<p class="v198tip">'+esc(d>0?t('Tap a level to light it on the picture.'):t('Tap Grow and watch the levels stack up.'))+'</p>';
  host.setAttribute('data-v198-now',String(now));host.setAttribute('data-v198-depth',String(d));host.setAttribute('data-v198-shape',s);
  host.setAttribute('data-v198-pending',pending?'1':'0');
  if(host._h===html)return;host._h=html;host.innerHTML=html;
  host.querySelectorAll('[data-v198lv]').forEach(function(b){b.onclick=function(){var k=+b.getAttribute('data-v198lv');ST.lit=ST.lit===k?null:k;tower();lightOverlay()}});
  var all=host.querySelector('[data-v198all]');if(all)all.onclick=function(){ST.all=1;tower()};
}

/* ---------- messages, Float, Breathe ---------- */
var CAPLINE='That is as far as this seed grows.';
function atEnd(g){var cv=document.getElementById('patGrowCv');if(!cv)return false;return blocked(stopReason(g,Math.max(0,g.depth|0),cv.width,viewOf(g,cv.width,cv.height).vs))}
function msgs(){
  var g=G(),m=document.getElementById('patGrowMsg'),el=document.getElementById('patterns');if(!g||!m||!el)return;
  var base=String(g.msg||''),cap=t(CAPLINE),lines=[cap,t('The twigs are as fine as this screen can show. Pinch to look closer, then you can Grow again.'),
    t('Too many to count on the screen. Each Grow makes more by the same rule.'),t('Some are off the screen now. Reset to count them all.'),
    CAPLINE,'The twigs are as fine as this screen can show. Pinch to look closer, then you can Grow again.'];
  lines.forEach(function(l){base=base.split(l).join('')});base=base.replace(/\s+/g,' ').trim();
  var s=sh(g),d=g.depth|0;
  /* spiral counts measured from the drawn 137.5 degree seeds (nearest neighbours of the outer seeds); past 987 seeds the
     137.5 turn stops making clean Fibonacci spirals, so only the packing line shows */
  if(s==='sunflower'&&d>0&&Math.abs((g.angle||0)-137.5)<0.6&&!g._rest){var n=sunN(d),PAR={13:[5,8],21:[8,13],34:[8,13],55:[13,21],89:[13,21],144:[21,34],233:[21,34],377:[34,55],610:[55,89],987:[55,89]},pr=PAR[n];
    base=(pr?t('The spirals you can count: {a} and {b}.',{a:String(pr[0]),b:String(pr[1])})+' ':'')+t('At this turn the seeds pack tight.')}
  if(s==='sunflower'&&d>0&&Math.abs((g.angle||0)-135)<0.6&&!g._rest)base=t('At this turn they line up in spokes.');
  var end=atEnd(g)&&d>0&&!g._rest&&!/in the Sky|en el Cielo/.test(base);
  var txt=g._rest?t('It found its rest.'):(end?(base?base+' ':'')+cap:base);
  if(m.textContent!==txt)m.textContent=txt;
  var fl=el.querySelector('[data-v198float]');
  var wantF=(end||g._rest)&&!/in the Sky|en el Cielo/.test(String(g.msg||''));
  if(wantF&&!fl){
    fl=document.createElement('button');fl.type='button';fl.className='g3btn';fl.setAttribute('data-v198float','1');fl.textContent=t('Float to the Sky');
    fl.onclick=function(){try{if(root.IL154&&typeof IL154.floatSky==='function')IL154.floatSky()}catch(e){}};
    var row=el.querySelector('[data-g181ctrl]')||el.querySelector('button[onclick*="patGrowKeep106"]');
    if(row&&row.parentNode){if(row.matches&&row.matches('[data-g181ctrl]'))row.appendChild(fl);else row.parentNode.insertBefore(fl,row.nextSibling)}else el.appendChild(fl);
  }else if(!wantF&&fl)fl.parentNode.removeChild(fl);
  var br=el.querySelector('[data-gaf3breathe]');
  if(br&&!br._v198){br._v198=1;
    br.onclick=function(){if(ST.breathT){breathStop();}else breathStart();msgs()};
    br.onpointerdown=function(){if(ST.breathT)ST.hold=1};
    ['pointerup','pointerleave','pointercancel'].forEach(function(n){br.addEventListener(n,function(){ST.hold=0})});
  }
  if(br){var on=!!ST.breathT,lab=on?t('Pause'):t('Breathe');if(br.textContent!==lab)br.textContent=lab;br.setAttribute('aria-pressed',on?'true':'false')}
}
function breathStop(){if(ST.breathT){clearTimeout(ST.breathT);ST.breathT=0}ST.hold=0;var g=G();if(g)g._br=0}
function breathStart(){
  var g=G();if(!g||reduced())return;breathStop();g._rest=0;
  /* at the end Breathe just stops: the finished fractal stays, and Float to the Sky shows (never a fade) */
  if(atEnd(g)){g._br=0;msgs();return}
  g._br=1;
  function tick(){
    ST.breathT=0;var g2=G();if(!g2||!g2._br||!inGrow())return;
    if(ST.hold){ST.breathT=setTimeout(tick,600);return}
    if(atEnd(g2)){g2._br=0;msgs();return}
    root.patGrowStep106();ST.breathT=setTimeout(tick,4000);
  }
  ST.breathT=setTimeout(tick,4000);
}

/* ---------- picker, one colour bar, hiding the old chrome ---------- */
var ICON={
 sunflower:'<g fill="currentColor">'+(function(){var s='',i,r,a;for(i=1;i<34;i++){r=2.6*Math.sqrt(i);a=i*137.5*Math.PI/180;s+='<circle cx="'+(22+r*Math.cos(a)).toFixed(1)+'" cy="'+(22+r*Math.sin(a)).toFixed(1)+'" r="1.4"/>'}return s})()+'</g>',
 dragon:(function(){var p=foldPts(7,8,26,36,26,false),i,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}var sc=34/Math.max(x1-x0,y1-y0),d='';for(i=0;i<p.length;i+=2)d+=(i?'L':'M')+(5+(p[i]-x0)*sc).toFixed(1)+' '+(5+(p[i+1]-y0)*sc+(34-(y1-y0)*sc)/2).toFixed(1);return '<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'})(),
 hilbert:'<path d="M8 36V24h8v12h12V24h8v12M8 20V8h12v12h4V8h12v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 spirals:'<path d="M22 22c2 0 3 1.5 3 3s-2 4-5 4-6-3-6-7 4-9 9-9 11 4 11 11-6 13-13 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="10" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="35" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 koch:'<path d="M22 4l5 9h10l-5 9 5 9H27l-5 9-5-9H7l5-9-5-9h10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 htree:'<path d="M12 22h20M12 13v18M32 13v18M7 13h10M7 31h10M27 13h10M27 31h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 levy:(function(){var p=foldPts(8,0,0,1,0,true),i,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}var sc=34/Math.max(x1-x0,y1-y0),d='';for(i=0;i<p.length;i+=2)d+=(i?'L':'M')+(5+(p[i]-x0)*sc).toFixed(1)+' '+(5+(p[i+1]-y0)*sc+(34-(y1-y0)*sc)/2).toFixed(1);return '<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'})(),
 apollonian:'<circle cx="22" cy="22" r="17" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="14" cy="22" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="30.5" cy="22" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="22" cy="10" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="22" cy="34" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 pascal:'<g fill="currentColor"><circle cx="22" cy="8" r="2.6"/><circle cx="17" cy="16" r="2.6"/><circle cx="27" cy="16" r="2.6"/><circle cx="12" cy="24" r="2.6"/><circle cx="32" cy="24" r="2.6"/><circle cx="7" cy="32" r="2.6"/><circle cx="17" cy="32" r="2.6"/><circle cx="27" cy="32" r="2.6"/><circle cx="37" cy="32" r="2.6"/></g><circle cx="22" cy="24" r="2.4" fill="none" stroke="currentColor" stroke-width="1.2"/>',
 chaos:'<g fill="currentColor">'+(function(){var s='',x=22,y=22,i,v=[[22,5],[5,38],[39,38]],k,seed=7;for(i=0;i<90;i++){seed=(seed*1103515245+12345)&0x7fffffff;k=seed%3;x=(x+v[k][0])/2;y=(y+v[k][1])/2;if(i>4)s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="1.4" height="1.4"/>'}return s})()+'</g>',
 hexflake:'<g fill="none" stroke="currentColor" stroke-width="1.6">'+(function(){var s='',c=[[22,22]],a;for(a=0;a<6;a++)c.push([22+Math.cos(a*Math.PI/3)*11,22+Math.sin(a*Math.PI/3)*11]);c.forEach(function(p){var d='';for(var k=0;k<6;k++)d+=(k?'L':'M')+(p[0]+Math.cos(k*Math.PI/3)*5.2).toFixed(1)+' '+(p[1]+Math.sin(k*Math.PI/3)*5.2).toFixed(1);s+='<path d="'+d+'Z"/>'});return s})()+'</g>',
 tree:'<path d="M22 40V26M22 26l-8-8M22 26l8-8M14 18l-5-5M14 18l1-7M30 18l5-5M30 18l-1-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 triangle:'<path d="M22 6L39 36H5z M13.5 21h17M22 36l-8.5-15M22 36l8.5-15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
 pythagoras:'<path d="M17 38h10v-10H17z M17 28l-6-6 6-6 6 6z M23 22l4-7 7 4-4 7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
 fern:'<path d="M22 40C21 28 19 18 14 7M21 31l-7-3M21 25l-8-5M19 18l-6-5M21 30l6-4M20 23l6-5M18 15l4-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};
function friendArt(el,fr){
  var fb=el.querySelector('[data-gaf3fr="'+fr+'"] svg');if(!fb)return '';
  var cl=fb.cloneNode(true);
  [cl].concat([].slice.call(cl.querySelectorAll('*'))).forEach(function(n){
    ['stroke','fill'].forEach(function(a){var v=n.getAttribute&&n.getAttribute(a);if(v&&v!=='none'&&!/^url/.test(v)&&String(v).toUpperCase()!=='#E6B454')n.setAttribute(a,'currentColor')});
    if(n.style){if(n.style.stroke&&n.style.stroke!=='none')n.style.stroke='currentColor';if(n.style.fill&&n.style.fill!=='none')n.style.fill='currentColor'}
  });
  cl.setAttribute('aria-hidden','true');cl.removeAttribute('width');cl.removeAttribute('height');
  return '<span class="v198fr">'+cl.outerHTML+'</span>';
}
function picker(el){
  var g=G(),cur=sh(g),host=el.querySelector('[data-v198seeds]');
  if(!host){
    host=document.createElement('ul');host.className='v198seeds';host.setAttribute('data-v198seeds','1');host.setAttribute('aria-label',t('Pick a seed'));
    var cv=document.getElementById('patGrowCv'),anchor=el.querySelector('.v198pal')||cv;
    anchor.parentNode.insertBefore(host,anchor);
    host.innerHTML=SEEDS.map(function(s){
      var art=(s.fr&&s.fr!=='bee'&&s.fr!=='fern'?friendArt(el,s.fr):'')||'<svg viewBox="0 0 44 44" aria-hidden="true">'+(ICON[s.id]||'')+'</svg>';
      return '<li><button type="button" data-v198seed="'+s.id+'"'+(s.fr&&s.fr!=='bee'&&s.fr!=='fern'?' data-v198fr="'+s.fr+'"':'')+' aria-pressed="false">'+art+'<span>'+esc(t(s.label))+'</span></button></li>';
    }).join('');
    host.querySelectorAll('[data-v198seed]').forEach(function(b){b.onclick=function(){pick(b.getAttribute('data-v198seed'))}});
  }
  host.querySelectorAll('[data-v198fr]').forEach(function(b){if(b.querySelector('.v198fr'))return;var a=friendArt(el,b.getAttribute('data-v198fr'));if(!a)return;var sv=b.querySelector('svg');var tmp=document.createElement('span');tmp.innerHTML=a;if(sv)b.replaceChild(tmp.firstChild,sv)});
  host.querySelectorAll('[data-v198seed]').forEach(function(b){var on=b.getAttribute('data-v198seed')===cur;if(b.classList.contains('on')!==on)b.classList.toggle('on',on);var a=on?'true':'false';if(b.getAttribute('aria-pressed')!==a)b.setAttribute('aria-pressed',a)});
}
function pick(id){
  ST.lit=null;ST.all=0;breathStop();
  var g=G();if(!g)return;g._rest=0;g.msg='';g._vx=g._vy=null;g._vs=1;
  root.patGrowSet106('shape',id);
  g=G();
  if(id==='chaos'){g.poly=3;g.angle=50}
  if(id==='pascal')g.angle=2;
  if(id==='chaos'||id==='pascal')root.patGrowDraw106();
}
function hideOld(el){
  el.querySelectorAll('.pat-row,.g3row').forEach(function(r){
    if(r.querySelector('button[onclick*="patGrowSet106(\'shape\'"],button[onclick*="patGrowSet106(\'pal\'"]'))r.classList.add('v198hide');
  });
  el.querySelectorAll('[data-gaf3friends],[data-gaf3more],[data-gaf3jar],[data-gaf3float]').forEach(function(n){n.classList.add('v198hide')});
  var pal=el.querySelector('[data-g181pal]'),cv=document.getElementById('patGrowCv');
  if(pal&&cv){var row=el.querySelector('.v198pal');if(!row){row=document.createElement('div');row.className='v198pal';row.setAttribute('role','group');row.setAttribute('aria-label',t('Colors'))}
    if(pal.parentNode!==row)row.appendChild(pal);if(row.nextElementSibling!==cv)cv.parentNode.insertBefore(row,cv)}
  var on=(G()||{}).pal||0;el.querySelectorAll('[data-g181pal-i]').forEach(function(b){var v=+b.getAttribute('data-g181pal-i')===on;b.classList.toggle('on',v);b.setAttribute('aria-pressed',v?'true':'false')});
}
function css(){
  if(document.getElementById('v198css'))return;
  var s=document.createElement('style');s.id='v198css';
  s.textContent=
  '#patterns .v198hide{display:none!important}'+
  '#patterns #patGrowCv{max-width:100%!important;height:auto!important;aspect-ratio:1/1;display:block;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box}'+
  '#patterns .v198seeds{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px;margin:10px 0 6px;padding:0;list-style:none}'+
  '#patterns .v198seeds li{margin:0}'+
  '#patterns .v198seeds button{width:100%;min-height:76px;padding:6px 4px;border-radius:16px;border:2px solid rgba(128,118,100,.55);background:var(--card,#fffaf0);color:var(--ink,#2f2a24);font:inherit;font-size:.78rem;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}'+
  '#patterns .v198seeds button.on{border-color:#E6B454;box-shadow:0 0 0 2px #E6B454,0 0 14px rgba(230,180,84,.45)}'+
  '#patterns .v198seeds svg{width:40px;height:40px;display:block;color:var(--ink,#2f2a24)}'+
  '#patterns .v198fr{display:block;width:40px;height:40px;color:var(--ink,#2f2a24)}#patterns .v198fr svg{width:40px;height:40px}'+
  '#patterns .v198pal{display:flex;justify-content:center;margin:6px 0 10px}'+
  '#patterns .v198pal [data-g181pal]{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}'+
  '#patterns .v198pal [data-g181pal-i] span{background:var(--card,#fffaf0);color:var(--ink,#2f2a24);padding:1px 5px;border-radius:8px;font-size:.74rem;text-shadow:none}'+
  '#patterns .v198tower{max-width:30rem;margin:14px auto 8px;padding:12px 12px 10px;border-radius:20px;background:var(--card,#fffaf0);border:2px solid rgba(128,118,100,.4);color:var(--ink,#2f2a24)}'+
  '#patterns .v198tower h3{margin:0 0 2px;text-align:center;font-size:1.15rem;color:var(--ink,#2f2a24)}'+
  '#patterns .v198rule,#patterns .v198tip{margin:0 0 10px;text-align:center;font-size:.92rem;color:var(--ink,#2f2a24)}'+
  '#patterns .v198tip{margin:4px 0 0;font-size:.86rem}'+
  '#patterns .v198list{display:flex;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none}'+
  '#patterns .v198list li{margin:0}'+
  '#patterns .v198lv{width:100%;display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:8px;min-height:44px;padding:4px 8px;border-radius:14px;border:2px solid transparent;background:transparent;color:var(--ink,#2f2a24);font:inherit;text-align:left}'+
  '#patterns .v198n{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.85rem;border:2px solid rgba(128,118,100,.7)}'+
  '#patterns .v198n i{font-style:normal;line-height:1}'+
  '#patterns .v198bar{height:14px;border-radius:8px;min-width:8px}'+
  '#patterns .v198v{font-size:1.02rem;white-space:nowrap}'+
  '#patterns .v198v small{font-size:.84rem}'+
  '#patterns .v198lv.new{background:rgba(230,180,84,.18)}'+
  '#patterns .v198lv.new .v198n{border-color:#E6B454;background:#E6B454;color:#2f2a24}'+
  '#patterns .v198lv.lit{border-color:#E6B454;box-shadow:0 0 12px rgba(230,180,84,.5)}'+
  '#patterns .v198x{margin:-2px 0 -2px 46px;font-size:.8rem;color:var(--ink,#2f2a24)}'+
  '#patterns .v198more{display:block;margin:6px auto 0;min-height:44px}'+
  '#patterns .v198total{margin:10px 0 0;text-align:center;font-size:1.05rem;color:var(--ink,#2f2a24)}'+
  '#patterns .v198total b{font-size:1.35rem}'+
  '#v198lit{position:absolute;pointer-events:none}'+
  '@media(prefers-reduced-motion:reduce){#patterns .v198lv{transition:none}}';
  document.head.appendChild(s);
}

/* ---------- owning #patGrowCv ---------- */
function stub(){var f=function(){return P};var P=new Proxy(f,{get:function(o,p){if(p==='data')return new Uint8ClampedArray(0);if(p===Symbol.toPrimitive)return function(){return 0};if(p==='width'||p==='height')return 0;return f},apply:function(){return P}});return P}
var STUB=stub();
/* old code gets a context that ignores drawing; reading pixels (getImageData, measureText, isPointInPath) still reads the
   real picture, so anything that looks at the canvas sees what is shown */
var READ={getImageData:1,measureText:1,isPointInPath:1,isPointInStroke:1,getTransform:1,getLineDash:1};
function dummyFor(cv){var store={canvas:cv};return new Proxy({},{get:function(o,p){if(p in store)return store[p];if(READ[p]){var r=realCtx(cv);return r[p].bind(r)}return function(){return STUB}},set:function(o,p,v){store[p]=v;return true}})}
function own(cv){
  if(!cv||cv._v198own)return;cv._v198own=1;
  var dm=dummyFor(cv);
  cv.getContext=function(type){if(type==='2d')return dm;return GETCTX.apply(cv,arguments)};
  try{
    Object.defineProperty(cv,'width',{configurable:true,get:function(){return WDESC.get.call(cv)},set:function(v){if(cv._own198)WDESC.set.call(cv,v)}});
    Object.defineProperty(cv,'height',{configurable:true,get:function(){return HDESC.get.call(cv)},set:function(v){if(cv._own198)HDESC.set.call(cv,v)}});
  }catch(e){}
  bindView(cv);
}
/* v181 binds its own pinch/drag drawer when cv._g181deep is falsy; v198 owns the gestures, so report it as bound */
try{
  var D0=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'_g181deep');
  if(!D0)Object.defineProperty(HTMLCanvasElement.prototype,'_g181deep',{configurable:true,get:function(){return this.id==='patGrowCv'?1:this.__g181d},set:function(v){this.__g181d=v}});
}catch(e){}
function bindView(cv){
  var pts={},lastP=null,drag=0,tm=0;
  function g(){return G()}
  function pos(ev){var r=cv.getBoundingClientRect();return {x:(ev.clientX-r.left)/r.width*cv.width,y:(ev.clientY-r.top)/r.height*cv.height}}
  function ids(){return Object.keys(pts)}
  function pinch(){var k=ids();if(k.length!==2)return null;var a=pts[k[0]],b=pts[k[1]];return {mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}}
  function toW(V,x,y){return {x:(x-V.W/2)/V.vs+V.vx,y:(y-V.H/2)/V.vs+V.vy}}
  function live(){/* quick: scale the finished picture while the finger moves, then draw crisp */
    var G0=g();if(!G0)return;var x=realCtx(cv),S=cv.width,H=cv.height,V=viewOf(G0,S,H);
    if(ST.cache&&ST.baseView){var B0=ST.baseView,k=V.vs/B0.vs;x.setTransform(1,0,0,1,0,0);x.fillStyle=paper();x.fillRect(0,0,S,H);
      x.setTransform(k,0,0,k,S/2-(V.vx-B0.vx)*V.vs-S/2*k+0*0,H/2-(V.vy-B0.vy)*V.vs-H/2*k);x.drawImage(ST.cache,0,0);x.setTransform(1,0,0,1,0,0)}
    clearTimeout(tm);tm=setTimeout(function(){rerender()},220);
  }
  function startGesture(){var G0=g();if(!G0)return;var V=viewOf(G0,cv.width,cv.height);ST.baseView={vs:V.vs,vx:V.vx,vy:V.vy};var sv=ST.cache;if(sv){var c=document.createElement('canvas');c.width=sv.width;c.height=sv.height;c.getContext('2d').drawImage(sv,0,0);ST.cache=c}}
  /* the old long-press dim stops pointerdown at the canvas's parent (capture), so v198 listens at the window first
     (bindGlobal) and the canvas's own handlers live on cv._v198h */
  var lp=0,lpOn=0,lp0=null;
  function lpClear(){if(lp)clearTimeout(lp);lp=0}
  function lpEnd(){lpClear();if(lpOn){lpOn=0;fadeDim198(cv,false)}}
  var H198=cv._v198h={};
  H198.pointerdown=function(ev){try{cv.setPointerCapture(ev.pointerId)}catch(e){}pts[ev.pointerId]=pos(ev);if(ids().length===2){lastP=pinch();lpEnd()}else{drag=1;lp0={x:ev.clientX,y:ev.clientY};lpClear();lp=setTimeout(function(){lp=0;lpOn=1;fadeDim198(cv,true)},400)}startGesture()};
  H198.pointermove=function(ev){
    if(lp&&lp0&&Math.abs(ev.clientX-lp0.x)+Math.abs(ev.clientY-lp0.y)>8)lpClear();
    if(!pts[ev.pointerId])return;var p=pos(ev),pr=pts[ev.pointerId];pts[ev.pointerId]=p;var G0=g();if(!G0)return;
    var W=cv.width,H=cv.height,V=viewOf(G0,W,H);
    if(ids().length===2){var pn=pinch();if(!pn||!lastP||!lastP.d)return;var w=toW(V,lastP.mx,lastP.my),sc=Math.max(0.4,Math.min(400,V.vs*(pn.d/lastP.d)));
      G0._vs=sc;G0._vx=w.x-(pn.mx-W/2)/sc;G0._vy=w.y-(pn.my-H/2)/sc;lastP=pn;live()}
    else if(drag){var dx=p.x-pr.x,dy=p.y-pr.y;if(Math.abs(dx)+Math.abs(dy)<0.5)return;G0._vx=V.vx-dx/V.vs;G0._vy=V.vy-dy/V.vs;live()}
  };
  function end(ev){delete pts[ev.pointerId];if(ids().length<2)lastP=null;if(!ids().length){drag=0;lpEnd()}}
  H198.pointerup=end;H198.pointercancel=end;bindGlobal();
  cv.addEventListener('wheel',function(ev){ev.preventDefault();var G0=g();if(!G0)return;startGesture();var r=cv.getBoundingClientRect(),sx=(ev.clientX-r.left)/r.width*cv.width,sy=(ev.clientY-r.top)/r.height*cv.height,W=cv.width,H=cv.height,V=viewOf(G0,W,H),w=toW(V,sx,sy),sc=Math.max(0.4,Math.min(400,V.vs*(ev.deltaY<0?1.15:1/1.15)));G0._vs=sc;G0._vx=w.x-(sx-W/2)/sc;G0._vy=w.y-(sy-H/2)/sc;live()},{passive:false});
}
var GB=0;
function bindGlobal(){if(GB)return;GB=1;['pointerdown','pointermove','pointerup','pointercancel'].forEach(function(t){
  root.addEventListener(t,function(ev){var c=ev.target;if(c&&c.id==='patGrowCv'&&c._v198h&&c._v198h[t]){
    if(t==='pointerdown'&&!(ev.button===0||ev.pointerType!=='mouse'))return;c._v198h[t](ev)}},true)})}
/* long-press dim: a 0.35 wash over 600 ms with a clear hole, painted on the real picture (same look as v151) */
var DIM_MS=600,DIM_A=.35;
function dimReduced(){try{return (typeof patReduced==='function'&&patReduced())||(typeof lampReduced73==='function'&&lampReduced73())}catch(e){return false}}
function fadeDim198(cv,on){
  cv=cv||document.getElementById('patGrowCv');if(!cv||dimReduced())return;
  var x=realCtx(cv),W=cv.width,H=cv.height,st=cv._dim151||(cv._dim151={});
  if(!st.img){if(!on)return;try{st.img=x.getImageData(0,0,W,H)}catch(e){return}}
  if(st.raf)cancelAnimationFrame(st.raf);
  var from=st.a||0,to=on?DIM_A:0,t0=performance.now();
  function paint(a){x.setTransform(1,0,0,1,0,0);x.putImageData(st.img,0,0);
    if(a>0.001){x.fillStyle='rgba(13,15,26,'+a+')';x.fillRect(0,0,W,H);
      var tmp=st.tmp||(st.tmp=document.createElement('canvas'));if(tmp.width!==W||tmp.height!==H){tmp.width=W;tmp.height=H}
      tmp.getContext('2d').putImageData(st.img,0,0);x.save();x.beginPath();x.arc(W*0.62,H*0.38,Math.min(W,H)*0.16,0,Math.PI*2);x.clip();x.drawImage(tmp,0,0);x.restore()}
    st.a=a}
  (function tick(now){var u=Math.max(0,Math.min(1,(now-t0)/DIM_MS));paint(from+(to-from)*u);
    if(u<1)st.raf=requestAnimationFrame(tick);else{st.raf=0;if(!on){st.img=null;st.a=0;st.tmp=null}}})(t0);
}
function clampDepth(g,S,vs){var d=0,D=g.depth|0;while(d<D&&!blocked(stopReason(g,d,S,vs)))d++;if(d<D){g.depth=d;g._d198=d}}
function rerender(){var cv=document.getElementById('patGrowCv'),g=G();if(cv&&g&&inGrow()){own(cv);fit(cv);
  var dm=cv._dim151;if(dm&&dm.img){if(dm.raf)cancelAnimationFrame(dm.raf);dm.raf=0;dm.img=null;dm.a=0;dm.tmp=null}
  if(cv.width!==ST.lastS||g._clamp198){ST.lastS=cv.width;g._clamp198=0;if((g.depth|0)>0)clampDepth(g,cv.width,viewOf(g,cv.width,cv.height).vs)}
  render(cv,g)}}
function fit(cv){var S=backing();if(cv.width!==S||cv.height!==S)setSize(cv,S,S);cv.style.width=cssSize()+'px';cv.style.height='auto'}

/* ---------- the wrappers (outermost, last wins) ---------- */
/* a friend's secret seed shows the friend peeking from the corner once it has grown (v150 did this inside the old
   drawer, which v198 now runs at depth 0) */
function peek198(){
  var cv=document.getElementById('patGrowCv'),g=G();if(!cv||!g)return;var host=cv.parentElement,pk=host&&host.querySelector('.g9p'),active='';
  try{active=typeof friendActive101==='function'?friendActive101(typeof patPid==='function'?patPid():(typeof curPid==='function'?curPid():'')):''}catch(e){}
  var want=(typeof IL149==='object'&&IL149&&IL149.secret)?IL149.secret[active]:null;
  if(host&&want&&want===sh(g)&&(g.depth|0)>=1){
    if(!pk){pk=document.createElement('div');pk.className='g9p';host.appendChild(pk)}
    if(pk._v198a!==active){var art='';try{var prev=typeof FRIEND_ART_CTX101!=='undefined'?FRIEND_ART_CTX101:null;
      try{if(typeof FRIEND_ART_CTX101!=='undefined')FRIEND_ART_CTX101=active;art=typeof lampSvg73==='function'?lampSvg73(3,'',false):''}
      finally{if(typeof FRIEND_ART_CTX101!=='undefined')FRIEND_ART_CTX101=prev}}catch(e){}
      if(art){pk.innerHTML=art;pk._v198a=active}}
    pk.hidden=false;
  }else if(pk)pk.hidden=true;
}
function tidy(){try{peek198()}catch(e){}
  if(!inGrow())return;var el=document.getElementById('patterns'),g=G();if(!el||!g)return;
  css();hideOld(el);picker(el);
  var d=g.depth|0;
  if(d>=3&&!document.getElementById('patThread106')){try{var th=document.createElement('div');th.innerHTML=patThreadMaybe106('grow');var nc=document.getElementById('patNature106');if(th.firstChild&&nc)nc.parentNode.insertBefore(th.firstChild,nc)}catch(e){}}
  if(d>=3){try{patNatureCard106()}catch(e){}}
  tower();msgs();
}
function drawWrap(prev){
  var f=function(){
    if(ST.inPrev)return prev.apply(this,arguments);
    var g=G();
    if(!g||!document.getElementById('patterns'))return prev.apply(this,arguments);
    if(ALIAS[g.shape])g.shape=ALIAS[g.shape];
    if(!GEOM[g.shape])g.shape='tree';
    /* a resize/rotate clamp (v170 onResize) must not throw deep levels away */
    if(g._s198===g.shape&&(g.depth|0)>0&&(g.depth|0)<(g._d198|0))g.depth=g._d198;
    var real=g.depth|0,r;
    var t0=performance.now();ST.inPrev=1;g.depth=0;
    try{r=prev.apply(this,arguments)}finally{ST.inPrev=0;g.depth=real}
    var t1=performance.now();
    if(g._s198!==g.shape&&real>0)g._clamp198=1;   /* a picture opened straight at a depth */
    g._d198=real;g._s198=g.shape;
    if(real===0){ST.growQ=[];}
    try{if(inGrow()){tidy();var t2=performance.now();rerender();ST.prof={old:Math.round(t1-t0),tidy:Math.round(t2-t1),draw:Math.round(performance.now()-t2)}}}catch(e){root.__v198err=String(e&&e.stack||e)}
    return r;
  };
  f._v198=1;f._v193g=1;f._base=prev._base||prev;return f;
}
function stepWrap(prev){
  var f=function(){
    var g=G();if(!g)return prev.apply(this,arguments);
    if(!inGrow())return;
    if(ALIAS[g.shape])g.shape=ALIAS[g.shape];
    if(g._rest||/in the Sky|en el Cielo/i.test(g.msg||''))return;
    var cv=document.getElementById('patGrowCv');if(!cv)return;
    var pending=ST.growQ.length;
    function can(){var d=(g.depth|0);return !blocked(stopReason(g,d,cv.width,viewOf(g,cv.width,cv.height).vs))}
    if(!can()||pending>=8){msgs();return}
    function apply(){
      var g2=G();if(!g2||!inGrow())return;var cv2=document.getElementById('patGrowCv');if(!cv2)return;
      var why=stopReason(g2,g2.depth|0,cv2.width,viewOf(g2,cv2.width,cv2.height).vs);
      if(why==='wait'&&(apply.tries=(apply.tries||0)+1)<200){setTimeout(apply,50);return}
      if(why){msgs();return}
      g2.depth=(g2.depth|0)+1;g2._d198=g2.depth;g2._s198=g2.shape;ST.lit=null;
      try{if(typeof patGrowTone106==='function')patGrowTone106(Math.min(5,g2.depth-1))}catch(e){}
      /* only the picture, the tower and the message change with a Grow; rebuilding the old chrome each tap cost an
         iPod touch about 0.1 s per tap, so the Grow step updates just those (a full redraw still happens on any other change) */
      g2.msg='';tidy();ST.sched=1;setTimeout(function(){ST.sched=0;rerender()},0);
      if(atEnd(g2)){try{if(typeof patGrowPlayScale107==='function')patGrowPlayScale107()}catch(e){}}
    }
    if(reduced()){apply();return}
    ST.growQ.push(apply);
    if(!ST.growBusy){ST.growBusy=1;(function tick(){var fn=ST.growQ.shift();if(!fn){ST.growBusy=0;return}fn();setTimeout(tick,280)})()}
  };
  f._v198=1;f._v193g=1;f._base=prev._base||prev;return f;
}
function setWrap(prev){
  var f=function(k,v){
    if(k==='shape'){v=ALIAS[v]||v;ST.lit=null;ST.all=0;ST.growQ=[];breathStop();var g=G();if(g){g._d198=0;g._rest=0;g._vx=g._vy=null;g._vs=1}}
    return prev.call(this,k,v);
  };
  f._v198=1;f._v193g=1;f._base=prev._base||prev;return f;
}
function drawOnWrap(prev){
  var f=function(cv,rec){
    if(cv&&cv.id==='patGrowCv')return;           /* v198 draws the Grow canvas itself */
    try{if(cv&&rec&&(rec.kind==='grow'||rec.shape)){thumb(cv,rec);return}}catch(e){}
    return prev.apply(this,arguments);
  };
  f._v198=1;f._base=prev._base||prev;return f;
}
function install(){
  ['IL154','IL155'].forEach(function(n){var o=root[n];if(o&&typeof o==='object'&&o.startBreath!==breathStart){o.startBreath=breathStart;o.stopBreath=breathStop;
    if(n==='IL154')o.fadeRest=function(cv,done){var g=G();if(g){g._rest=1;g._br=0;breathStop()}rerender();if(done)setTimeout(done,0)}}});
  ['IL150','IL151','IL153'].forEach(function(n){var o=root[n];if(o&&typeof o==='object'&&o.fadeDim!==fadeDim198){o.fadeDim=fadeDim198;if(n!=='IL150'){o.dimA=DIM_A;o.dimMs=DIM_MS}}});
  [['patGrowDraw106',drawWrap],['patGrowStep106',stepWrap],['patGrowSet106',setWrap],['patGrowDrawOn106',drawOnWrap]].forEach(function(p){
    var cur=root[p[0]];if(typeof cur==='function'&&!cur._v198)root[p[0]]=p[1](cur);
  });
  var el=document.getElementById('patterns');
  if(el&&!el._v198obs&&typeof MutationObserver==='function'){
    var q=0;el._v198obs=new MutationObserver(function(){
      if(q)return;q=1;requestAnimationFrame(function(){q=0;
        if(!inGrow()){/* LESSON 30: no Grow chrome of ours on any other screen */
          el.querySelectorAll('[data-v198tower],[data-v198seeds],.v198pal,#v198lit,[data-v198float]').forEach(function(n){if(n.parentNode)n.parentNode.removeChild(n)});breathStop();return}
        var cv=document.getElementById('patGrowCv');
        if(cv&&!cv._v198own){rerender()}
        tidy();try{el._v198obs.takeRecords()}catch(e){}
      })});
    el._v198obs.observe(el,{childList:true,subtree:true});
  }
}
var rz=0;
root.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(inGrow()){var g=G();if(g&&g._s198===sh(g)&&(g.depth|0)<(g._d198|0))g.depth=g._d198;rerender();lightOverlay()}},120)});
document.addEventListener('visibilitychange',function(){if(document.hidden)breathStop()});
install();
root.addEventListener('load',function(){install();setTimeout(install,0);setTimeout(install,600);setTimeout(install,2000)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);

/* busy while drawing, while a drawing is about to start, or while Grow taps wait in the queue */
function busyAll(){return !!(ST.busy||ST.sched||ST.growBusy||ST.growQ.length)}
root.IL198={version:198,MIN_PX:MIN_PX,seeds:function(){return SEEDS.map(function(s){return s.id})},maxDepth:function(g,S,vs){return maxDepth(g||G(),S||backing(),vs||1)},
  stopReason:function(g,d,S,vs){return stopReason(g||G(),d,S||backing(),vs||1)},newestSize:newestSize,closedCount:closedCount,
  last:function(){return ST.last},prof:function(){return ST.prof},levels:function(){var g=G();return g?levelCounts(g):[]},busy:function(){return busyAll()},
  lit:function(k){ST.lit=k;tower();lightOverlay()},state:function(){var g=G();return g?{shape:sh(g),depth:g.depth|0,pal:g.pal|0,end:atEnd(g),busy:busyAll()}:null},
  alias:ALIAS,backing:backing,thumb:thumb};
})(window);

/* ================= v198 Music Box: no sand plate (Ignacio: "lets still remove the sand on the right") =================
   v186 draws a drum and a plate; v194 turned the plate into sand with an AnalyserNode tap, Loop and Full screen; v197
   redrew both. v198 keeps the v197 drum and Loop, and removes the plate: v194 no longer makes the plate canvas, and
   v194/v197 make no AnalyserNode, no shape-change timer and no plate frame without it (one-line guards marked 'v198' in
   those files; their state is closed over, so it cannot be done from here), so the song plays straight to the speakers.
   This part moves the drum into v194's Full screen frame, takes out any plate canvas that still appears, and sizes the drum. Full screen now shows the drum (FS='drum'); FS='none' drops Full screen. */
(function(root){
'use strict';
var FS='drum';
function $$(id){return document.getElementById(id)}
function M(){return root.MusicBox||null}
function ctxNow(){try{if(typeof root.ac==='function'){var c=root.ac();if(c)return c}}catch(e){}try{if(root.AC)return root.AC}catch(e){}return null}
function css(){
  if($$('v198mbcss'))return;var s=document.createElement('style');s.id='v198mbcss';
  s.textContent=
    '#mb186 .mb186-stage{grid-template-columns:1fr!important;justify-items:center}'+
    '#mb186 .mb186-stage>*{width:100%;max-width:760px}'+
    '#mb186 #mb194wrap{background:transparent;min-height:0;border-radius:16px;display:block}'+
    '#mb186 #mb194wrap .mb186-cvwrap{width:100%}'+
    '#mb194wrap.mb194-on{display:flex!important;align-items:center;justify-content:center;background:#0d0f1a!important;border-radius:0!important;max-width:none!important}'+
    '#mb194wrap.mb194-on .mb186-cvwrap{width:min(100vw,190vh);width:min(100vw,190dvh);border-radius:0;box-shadow:none;background:#1C1624}'+
    '#mb194wrap:-webkit-full-screen{max-width:none!important}';
  document.head.appendChild(s);
}
function backing(){
  /* the drum keeps its 2:1 shape and gets a backing store as wide as it is shown (up to 2x on big screens), so it
     stays crisp once it fills the card or the screen */
  var cv=$$('mb197drum');if(!cv)return;var r=cv.getBoundingClientRect();if(!r.width)return;
  var dpr=Math.min(root.innerWidth<=480?1.5:2,root.devicePixelRatio||1),w=Math.max(280,Math.min(2400,Math.round(r.width*dpr)));
  w-=w%2;if(cv.width===w&&cv.height===w/2)return;
  cv.width=w;cv.height=w/2;
  try{root.dispatchEvent(new Event('resize'))}catch(e){}
}
var bt=0;function backingSoon(){clearTimeout(bt);bt=setTimeout(backing,80)}
function strip(){
  var card=$$('mb186');if(!card)return;
  css();
  var drum=$$('mb197drum'),dw=drum&&drum.closest('.mb186-cvwrap');
  ['mb197plate','mb194plate','mb186plate'].forEach(function(id){var p=$$(id);if(!p)return;
    var w=p.closest('#mb194wrap')?null:p.closest('.mb186-cvwrap');if(w&&w!==dw)w.parentNode.removeChild(w);else p.parentNode.removeChild(p)});
  var wrap=$$('mb194wrap'),fsb=$$('mb194fs');
  if(FS==='none'){
    if(wrap&&wrap.parentNode){if(dw&&wrap.contains(dw))wrap.parentNode.insertBefore(dw,wrap);wrap.parentNode.removeChild(wrap)}
    if(fsb&&fsb.parentNode)fsb.parentNode.removeChild(fsb);
  }else if(wrap&&dw&&!wrap.contains(dw)){
    /* Full screen works on #mb194wrap, so the drum moves into it, in the drum's own place */
    dw.parentNode.insertBefore(wrap,dw);wrap.insertBefore(dw,wrap.firstChild);
  }
  card.setAttribute('data-v198mb','1');
  if(drum&&!drum._v198ro&&typeof ResizeObserver==='function'){drum._v198ro=1;try{new ResizeObserver(backingSoon).observe(drum)}catch(e){}}
  backingSoon();
}
function hookNav(){
  if(typeof root.patOpen106==='function'&&!root.patOpen106._v198mb){
    var po=root.patOpen106;root.patOpen106=function(u){var r=po.apply(this,arguments);try{if($$('mb186'))strip()}catch(e){}return r};root.patOpen106._v198mb=1;
  }
}
var mo=null;
function watch(){
  var el=$$('patterns');if(!el||mo||typeof MutationObserver!=='function')return;
  mo=new MutationObserver(function(){if($$('mb186')&&($$('mb197plate')||$$('mb194plate')||$$('mb186plate')||!$$('mb186').getAttribute('data-v198mb')||($$('mb194fs')&&FS==='none')))try{strip()}catch(e){}});
  mo.observe(el,{childList:true,subtree:true});
}
function boot(){hookNav();watch();try{if($$('mb186'))strip()}catch(e){}}
['fullscreenchange','webkitfullscreenchange'].forEach(function(n){document.addEventListener(n,backingSoon)});
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#mb194fs,#mb194exit');if(b)setTimeout(backing,120)},true);
boot();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
root.addEventListener('load',function(){boot();setTimeout(boot,0);setTimeout(boot,600);setTimeout(boot,2000)});
root.IL198mb={version:198,fs:function(m){if(m==='none'||m==='drum'){FS=m;var c=$$('mb186');if(c)c.removeAttribute('data-v198mb');if(root.IL186&&typeof root.patOpen106==='function'){try{patOpen106('mbox')}catch(e){}}}return FS},
  strip:strip};
})(window);
