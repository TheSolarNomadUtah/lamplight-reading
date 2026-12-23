/* Pattern Hunt redraws v2 (Art Director, Dec 22 2026) - one complete drop-in art file for 11 Pattern Hunt tiles.
   Locked from v1 (Ignacio approved): sunflower, galaxy (unchanged), nautilus (~18% larger).
   Touched up: causeway.  Replaced: cochlea -> A curled fern.
   New redraws: leafvein, honey, river, treeb, soundw, ocean.
   Same contract as pattern-hunt-v211.js art(): returns <svg viewBox="0 0 120 120" width="140" height="140" aria-hidden="true">.
   ES5, no deps. Usage: var svg = PatternHuntRedrawsV2.art(id);  // null if id is not one of the eleven.
   var name = PatternHuntRedrawsV2.LABEL_CHANGES.cochlea;      // 'A curled fern'
   Not wired into the live app. */
var PatternHuntRedrawsV2=(function(){
'use strict';
var INK='#72583f';
function f(n){return (+n).toFixed(1)}
function svg(inner,id){if(id==='sunflower'||id==='galaxy')return '<svg viewBox="0 0 120 120" width="140" height="140" aria-hidden="true" focusable="false"><g data-ph-redraw-v1="'+id+'"></g>'+inner+'</svg>';return '<svg viewBox="0 0 120 120" width="140" height="140" aria-hidden="true" focusable="false"><g data-ph-redraw-v2="'+id+'"></g>'+inner+'</svg>'}
var BG='<rect width="120" height="120" rx="12" fill="#fff2d8"/>';

/* ---------- Giant's Causeway (touch-up): larger stepped hex columns standing in the sea ---------- */
function causeway(){
 var SQ=0.62,D=20.5,ox=60,oy=60,k;
 var layout=[
  [-1,-1,16],[-1,0,24],[-1,1,13],
  [0,-1.5,9],[0,-0.5,19],[0,0.5,11],[0,1.5,21],
  [1,-1,14],[1,0,7],[1,1,16]
 ];
 var R=D/Math.sqrt(3),cells=[],i;
 for(i=0;i<layout.length;i++){var L=layout[i];cells.push({x:L[1]*D,z:L[0]*D*Math.sqrt(3)/2,h:L[2],i:i})}
 cells.sort(function(a,b){return a.z-b.z||a.x-b.x});
 var tops=['#c4bcb0','#bab2a6','#cdc5b9','#b1a99d'],front=['#968e84','#8f877d','#9e968c','#898178'],right=['#746d65','#6e6760','#7b746c','#686159'];
 var out='<rect width="120" height="120" rx="12" fill="#f3e2c4"/>'+
  '<path d="M0 80 C20 75 40 82 60 78 C82 74 100 81 120 77 V120 H0Z" fill="#8fb9c6"/>'+
  '<path d="M0 80 C20 75 40 82 60 78 C82 74 100 81 120 77" fill="none" stroke="#6f9dab" stroke-width="1.6"/>';
 var WATER=112;
 function vert(c,idx,dy){var a=Math.PI/6+idx*Math.PI/3;return [ox+c.x+Math.cos(a)*R, oy+(c.z+Math.sin(a)*R)*SQ+dy]}
 function P(p){return f(p[0])+' '+f(p[1])}
 for(var n=0;n<cells.length;n++){
  var c=cells[n],v=c.i%4,t=[];
  for(k=0;k<6;k++)t.push(vert(c,k,-c.h));
  /* 0 lower-right,1 bottom,2 lower-left,3 upper-left,4 top,5 upper-right */
  function bw(idx){var p=vert(c,idx,0);return f(p[0])+' '+WATER.toFixed(1)}
  var fr='M'+P(t[2])+' L'+P(t[1])+' L'+P(t[0])+' L'+bw(0)+' L'+bw(1)+' L'+bw(2)+'Z';
  var rt='M'+P(t[0])+' L'+P(t[5])+' L'+bw(5)+' L'+bw(0)+'Z';
  var tp=[];for(k=0;k<6;k++)tp.push(P(t[k]));
  out+='<path d="'+fr+'" fill="'+front[v]+'" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round"/>'+
       '<path d="'+rt+'" fill="'+right[v]+'" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round"/>'+
       '<polygon points="'+tp.join(' ')+'" fill="'+tops[v]+'" stroke="'+INK+'" stroke-width="1.7" stroke-linejoin="round"/>';
 }
 out+='<path d="M0 99 C14 96 26 101 40 98 C56 95 70 101 86 98 C100 95 110 100 120 97 V120 H0Z" fill="#7fadbc"/>'+
  '<path d="M0 99 C14 96 26 101 40 98 C56 95 70 101 86 98 C100 95 110 100 120 97" fill="none" stroke="#d6eaec" stroke-width="1.7" stroke-linecap="round"/>'+
  '<path d="M7 110 Q16 108 25 110 M94 111 Q103 109 112 111 M50 114 Q59 112 68 114" fill="none" stroke="#cfe3e6" stroke-width="1.7" stroke-linecap="round"/>';
 return svg(out,'causeway');
}

/* ---------- A curled fern (replaces The inner ear): fiddlehead logarithmic spiral ---------- */
function fern(){
 var cx=63,cy=47,b=0.17,a0=2.4,N=170,i,a,r;
 var A0=Math.PI*1.5, TURNS=2.5, AE=A0+Math.PI*2*TURNS; /* AE = PI/2 + 5PI = 5.5PI -> outer end points straight down */
 function P(a,r){return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]}
 function rad(a){return a0*Math.exp(b*(a-A0))}
 function wid(a){var u=(a-A0)/(AE-A0);return 1.3+4.4*Math.pow(u,1.1)}
 var out=[],inn=[];
 for(i=0;i<=N;i++){a=A0+(AE-A0)*i/N;r=rad(a);var w=wid(a);out.push(P(a,r+w));inn.push(P(a,Math.max(0.3,r-w*0.8)))}
 var d='';for(i=0;i<=N;i++)d+=(i?'L':'M')+f(out[i][0])+' '+f(out[i][1]);
 for(i=N;i>=0;i--)d+='L'+f(inn[i][0])+' '+f(inn[i][1]);
 d+='Z';
 /* stem continues from the outer end (heading down) and curves to the bottom-left */
 var oE=out[N],iE=inn[N];
 var mx=(oE[0]+iE[0])/2,my=(oE[1]+iE[1])/2,wE=Math.abs(oE[1]-iE[1]);
 var oTop=oE[1]>iE[1]?oE:iE, iTop=oE[1]>iE[1]?iE:oE;
 var cR=[[oTop[0]+4,oTop[1]],[oTop[0]-0.5,oTop[1]+9],[mx-2,my+17],[mx-5,my+23],[mx-14,my+29],[mx-25,my+32]];
 var cL=[[iTop[0]+4,iTop[1]],[iTop[0]-0.5,iTop[1]+8],[mx-5,my+14],[mx-8,my+17],[mx-16,my+22],[mx-26,my+25]];
 function sm(p){var d='M'+f(p[0][0])+' '+f(p[0][1]);for(var k=1;k<p.length-1;k++){d+=' Q'+f(p[k][0])+' '+f(p[k][1])+' '+f((p[k][0]+p[k+1][0])/2)+' '+f((p[k][1]+p[k+1][1])/2)}d+=' L'+f(p[p.length-1][0])+' '+f(p[p.length-1][1]);return d}
 var stem=sm(cR)+' L'+f(cL[cL.length-1][0])+' '+f(cL[cL.length-1][1])+sm(cL.slice().reverse()).replace('M',' L')+'Z';
 /* tucked pinnae: small rounded leaflets along the outer edge of the outermost turn */
 var bumps='',ridges='';
 for(i=0;i<11;i++){
  a=AE-Math.PI*2*0.98+i*0.56; if(a>AE-0.25)break;
  var w=wid(a),rr=rad(a)+w,p=P(a,rr),nx=Math.cos(a),ny=Math.sin(a),tgx=-Math.sin(a),tgy=Math.cos(a);
  var L=3.4;
  bumps+='<path d="M'+f(p[0]-tgx*2.6)+' '+f(p[1]-tgy*2.6)+' C'+f(p[0]-tgx*2.2+nx*L)+' '+f(p[1]-tgy*2.2+ny*L)+' '+f(p[0]+tgx*2.2+nx*L*0.9)+' '+f(p[1]+tgy*2.2+ny*L*0.9)+' '+f(p[0]+tgx*3.0)+' '+f(p[1]+tgy*3.0)+'Z" fill="#5f9449" stroke="'+INK+'" stroke-width="1.1" stroke-linejoin="round"/>';
 }
 /* fine ridges across the coil (rolled pinnae lines) */
 for(i=0;i<16;i++){
  a=A0+Math.PI*1.2+i*0.55; if(a>AE-0.3)break;
  var w2=wid(a),p1=P(a,rad(a)-w2*0.75),p2=P(a+0.12,rad(a)+w2*0.95);
  ridges+='M'+f(p1[0])+' '+f(p1[1])+' L'+f(p2[0])+' '+f(p2[1]);
 }
 var hi='',hc=[];
 for(i=0;i<=80;i++){a=A0+Math.PI*0.6+(AE-A0-Math.PI*1.1)*i/80;var q=P(a,rad(a)+wid(a)*0.25);hi+=(i?'L':'M')+f(q[0])+' '+f(q[1])}
 var sc='M'+f(mx+5.6)+' '+f(my-1)+' C'+f(mx+4.2)+' '+f(my+11)+' '+f(mx+2)+' '+f(my+17)+' '+f(mx-4)+' '+f(my+22)+' C'+f(mx-9)+' '+f(my+26)+' '+f(mx-16)+' '+f(my+28)+' '+f(mx-23)+' '+f(my+28.5);
 var body=bumps+
  '<path d="'+d+'" fill="#6aa352" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'+
  '<path d="'+sc+'" fill="none" stroke="'+INK+'" stroke-width="'+f(wE+3.2)+'" stroke-linecap="butt"/>'+
  '<path d="'+sc+'" fill="none" stroke="#6aa352" stroke-width="'+f(wE)+'" stroke-linecap="butt"/>'+
  '<path d="'+ridges+'" fill="none" stroke="#3f6f33" stroke-width="1" stroke-linecap="round" opacity=".75"/>'+
  '<path d="'+hi+'" fill="none" stroke="#cfe3a0" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>';
 return svg(BG+body,'cochlea');
}

/* ---------- Veins in a leaf ---------- */
function leafvein(){
 var leaf='M60 8 C84 22 94 46 88 68 C83 86 70 96 60 100 C50 96 37 86 32 68 C26 46 36 22 60 8Z';
 var v='<path d="M60 99 C60 72 60 40 60 11" stroke-width="2.6"/>'+
  '<path d="M60 30 C68 28 75 24 80 19 M60 30 C52 28 45 24 40 19" stroke-width="1.8"/>'+
  '<path d="M60 46 C70 43 79 38 85 31 M60 46 C50 43 41 38 35 31" stroke-width="1.9"/>'+
  '<path d="M60 62 C70 60 79 55 86 47 M60 62 C50 60 41 55 34 47" stroke-width="1.9"/>'+
  '<path d="M60 77 C68 75 75 71 81 64 M60 77 C52 75 45 71 39 64" stroke-width="1.8"/>'+
  '<path d="M60 89 C65 88 69 85 73 80 M60 89 C55 88 51 85 47 80" stroke-width="1.6"/>';
 var out='<rect width="120" height="120" rx="12" fill="#eef4e8"/>'+
  '<path d="M60 99 C59 106 57 111 54 116" fill="none" stroke="#6b8f4e" stroke-width="3.4" stroke-linecap="round"/>'+
  '<path d="'+leaf+'" fill="#86b878" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'+
  '<clipPath id="phLeafClipV2"><path d="'+leaf+'"/></clipPath>'+
  '<g clip-path="url(#phLeafClipV2)" fill="none" stroke="#3f6b3a" stroke-linecap="round" transform="translate(0 0)">'+v+'</g>'+
  '<path d="M60 99 C60 72 60 40 60 11" fill="none" stroke="#4d7a42" stroke-width="2.4" stroke-linecap="round"/>'+
  '<path d="'+leaf+'" fill="none" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>';
 return svg(out,'leafvein');
}

/* ---------- A honeycomb: packed regular hexagons, shared walls ---------- */
function honey(){
 var R=13.3,cells=[],i,j;
 var lay=[[0,0],[1,0],[-1,0],[0.5,-1],[-0.5,-1],[1.5,-1],[-1.5,-1],[0.5,1],[-0.5,1],[1.5,1],[-1.5,1],[0,-2],[0,2]];
 var fills=['#f0b540','#e39a2e','#f6c95a','#d98a24','#f3bd49','#e8a634','#f8d27a'];
 var out='<rect width="120" height="120" rx="12" fill="#fff6df"/>';
 var gloss='';
 for(i=0;i<lay.length;i++){
  var cx=60+lay[i][0]*Math.sqrt(3)*R, cy=60+lay[i][1]*1.5*R, p=[];
  for(j=0;j<6;j++){var a=Math.PI/6+j*Math.PI/3;p.push(f(cx+Math.cos(a)*R)+','+f(cy+Math.sin(a)*R))}
  out+='<polygon points="'+p.join(' ')+'" fill="'+fills[(i*3)%7]+'" stroke="#8a5a22" stroke-width="2.2" stroke-linejoin="round"/>';
  if(i===1||i===4||i===8||i===10)gloss+='<path d="M'+f(cx-R*0.45)+' '+f(cy-R*0.42)+' Q'+f(cx-R*0.1)+' '+f(cy-R*0.62)+' '+f(cx+R*0.3)+' '+f(cy-R*0.5)+'" fill="none" stroke="#fff1c4" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>';
 }
 return svg(out+gloss,'honey');
}

/* ---------- A river: aerial watershed, tributaries join the main river ---------- */
function bez(p,t){var u=1-t;return [u*u*u*p[0][0]+3*u*u*t*p[1][0]+3*u*t*t*p[2][0]+t*t*t*p[3][0],u*u*u*p[0][1]+3*u*u*t*p[1][1]+3*u*t*t*p[2][1]+t*t*t*p[3][1]]}
function bezT(p,t){var u=1-t;return [3*u*u*(p[1][0]-p[0][0])+6*u*t*(p[2][0]-p[1][0])+3*t*t*(p[3][0]-p[2][0]),3*u*u*(p[1][1]-p[0][1])+6*u*t*(p[2][1]-p[1][1])+3*t*t*(p[3][1]-p[2][1])]}
/* ribbon along a cubic, width w0 -> w1 */
function ribbon(p,w0,w1,pw){var L=[],Rr=[],N=40,i;for(i=0;i<=N;i++){var t=i/N,c=bez(p,t),d=bezT(p,t),l=Math.sqrt(d[0]*d[0]+d[1]*d[1])||1,nx=-d[1]/l,ny=d[0]/l,w=(w0+(w1-w0)*Math.pow(t,pw||1))/2;L.push([c[0]+nx*w,c[1]+ny*w]);Rr.push([c[0]-nx*w,c[1]-ny*w])}var s='';for(i=0;i<=N;i++)s+=(i?'L':'M')+f(L[i][0])+' '+f(L[i][1]);for(i=N;i>=0;i--)s+='L'+f(Rr[i][0])+' '+f(Rr[i][1]);return s+'Z'}
function centre(p){return 'M'+f(p[0][0])+' '+f(p[0][1])+' C'+f(p[1][0])+' '+f(p[1][1])+' '+f(p[2][0])+' '+f(p[2][1])+' '+f(p[3][0])+' '+f(p[3][1])}
function river(){
 var main=[[66,2],[50,22],[76,36],[60,56],[46,74],[74,92],[62,122]];
 /* split main into two cubics */
 var m1=[main[0],main[1],main[2],main[3]],m2=[main[3],main[4],main[5],main[6]];
 function mainPt(u){return u<0.5?bez(m1,u*2):bez(m2,(u-0.5)*2)}
 function mainTan(u){return u<0.5?bezT(m1,u*2):bezT(m2,(u-0.5)*2)}
 function mainW(u){return 4.5+9*u}
 /* tributaries: [start, ctrl1, join u on main, start width] */
 var trib=[
  {s:[8,14],c:[20,16],u:0.2,w:1.8},
  {s:[112,10],c:[100,22],u:0.3,w:1.8},
  {s:[4,52],c:[22,50],u:0.52,w:2.4},
  {s:[116,50],c:[96,58],u:0.62,w:2.4},
  {s:[6,96],c:[24,92],u:0.86,w:2.6},
  {s:[114,100],c:[96,98],u:0.9,w:2.4}
 ];
 var shapes=[],lines=[],i;
 for(i=0;i<trib.length;i++){var T=trib[i],J=mainPt(T.u),tg=mainTan(T.u),tl=Math.sqrt(tg[0]*tg[0]+tg[1]*tg[1]);tg=[tg[0]/tl,tg[1]/tl];
  var c2=[J[0]-tg[0]*14,J[1]-tg[1]*14];
  var p=[T.s,T.c,c2,[J[0]+tg[0]*3,J[1]+tg[1]*3]];
  shapes.push(ribbon(p,T.w,mainW(T.u)*0.62,1.3));lines.push(centre(p));}
 var mShape=ribbon(m1,4.5,7.0,1)+' '+ribbon(m2,7.0,13.5,1);
 var mLine=centre(m1)+' '+centre(m2);
 var all=mShape+' '+shapes.join(' ');
 var out='<rect width="120" height="120" rx="12" fill="#d9e6c3"/>'+
  '<path d="M0 0 H34 C26 30 8 40 0 62Z" fill="#c9dcad"/>'+
  '<path d="M120 0 H92 C98 22 116 34 120 50Z" fill="#c9dcad"/>'+
  '<path d="M0 120 V86 C22 92 30 108 44 120Z" fill="#c9dcad"/>'+
  '<path d="M120 120 V74 C104 84 100 104 86 120Z" fill="#c9dcad"/>'+
  '<path d="'+all+'" fill="#3f78b5" stroke="#2f5f96" stroke-width="1.2" stroke-linejoin="round"/>'+
  '<path d="'+all+'" fill="#3f78b5"/>'+
  '<path d="'+mLine+'" fill="none" stroke="#9cc8e6" stroke-width="2" stroke-linecap="round" opacity=".85"/>'+
  '<path d="'+lines.join(' ')+'" fill="none" stroke="#9cc8e6" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>';
 return svg(out,'river');
}

/* ---------- A tree: fractal Y-branching in front of soft canopy clouds ---------- */
function treeb(){
 var wood='',tips=[],i;
 function branch(x,y,ang,len,w,depth){
  var x2=x+Math.cos(ang)*len,y2=y+Math.sin(ang)*len;
  var mx=(x+x2)/2-Math.sin(ang)*len*0.06,my=(y+y2)/2+Math.cos(ang)*len*0.06;
  wood+='<path d="M'+f(x)+' '+f(y)+' Q'+f(mx)+' '+f(my)+' '+f(x2)+' '+f(y2)+'" fill="none" stroke="#7a5234" stroke-width="'+f(w)+'" stroke-linecap="round"/>';
  if(depth===0){tips.push([x2,y2]);return}
  var spread=0.4;
  branch(x2,y2,ang-spread,len*(depth===1?0.42:0.72),w*0.64,depth-1);
  branch(x2,y2,ang+spread,len*(depth===1?0.42:0.72),w*0.64,depth-1);

 }
 /* trunk */
 wood+='<path d="M60 114 C59 104 60 96 60 86" fill="none" stroke="#7a5234" stroke-width="8" stroke-linecap="round"/>';
 branch(60,90,-Math.PI/2,27,6.4,4);
 var canopy='',clouds=[[60,40,30,24],[36,52,20,16],[84,52,20,16],[46,28,18,14],[75,28,18,14],[60,62,24,12]];
 for(i=0;i<clouds.length;i++){var c=clouds[i];canopy+='<ellipse cx="'+c[0]+'" cy="'+c[1]+'" rx="'+c[2]+'" ry="'+c[3]+'" fill="#a9c48a" opacity=".55"/>'}
 var out='<rect width="120" height="120" rx="12" fill="#f4f1dc"/>'+canopy+
  '<ellipse cx="60" cy="114" rx="30" ry="4" fill="#c7d6a8"/>'+wood;
 return svg(out,'treeb');
}

/* ---------- Sound: golden bell radiating sound-wave arcs ---------- */
function soundw(){
 var arcs='',i,cols=['#e2a23a','#d9952f','#cf8a28','#c6802a'];
 for(i=0;i<4;i++){var r=17+i*11.5;arcs+='<path d="M'+f(48+r*0.5)+' '+f(58-r*0.866)+' A'+r+' '+r+' 0 0 1 '+f(48+r*0.5)+' '+f(58+r*0.866)+'" fill="none" stroke="'+cols[i]+'" stroke-width="'+(5-i*0.55)+'" stroke-linecap="round" opacity="'+(1-i*0.12)+'"/>'}
 var bell='<path d="M30 30 C40 30 46 40 46 52 C46 62 48 68 53 73 L15 73 C20 68 22 62 22 52 C22 40 20 30 30 30Z" transform="translate(2 0)"/>';
 var out=BG+
  '<path d="M26 24 C26 20 36 20 36 24" fill="none" stroke="'+INK+'" stroke-width="2"/>'+
  '<path d="M32 27 C44 27 50 39 50 52 C50 63 52 69 57 74 L7 74 C12 69 14 63 14 52 C14 39 20 27 32 27Z" fill="#f0b840" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'+
  '<path d="M24 36 C21 42 21 52 22 60" fill="none" stroke="#fbe4a0" stroke-width="2.4" stroke-linecap="round"/>'+
  '<path d="M5 74 H59" stroke="'+INK+'" stroke-width="1.8" stroke-linecap="round"/>'+
  '<path d="M6 76 Q32 82 58 76 Q32 79 6 76Z" fill="#d99a2b" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round"/>'+
  '<circle cx="32" cy="84" r="4" fill="#c8872a" stroke="'+INK+'" stroke-width="1.6"/>'+
  arcs+
  '<path d="M108 18 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6Z" fill="#f2c14e"/>'+
  '<path d="M106 98 l1.4 3.2 3.2 1.4 -3.2 1.4 -1.4 3.2 -1.4 -3.2 -3.2 -1.4 3.2 -1.4Z" fill="#f2c14e"/>';
 return svg(out,'soundw');
}

/* ---------- Ocean waves: layered swells with curling crests and seafoam ---------- */
function ocean(){
 var out='<defs><linearGradient id="phOceanV2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7f9e"/><stop offset="1" stop-color="#123a5c"/></linearGradient>'+
  '<clipPath id="phOceanClipV2"><rect width="120" height="120" rx="12"/></clipPath></defs>'+
  '<rect width="120" height="120" rx="12" fill="url(#phOceanV2)"/><g clip-path="url(#phOceanClipV2)">';
 var rows=[{y:40,c:'#3f93b0'},{y:70,c:'#2d7a9c'},{y:100,c:'#1f6288'}],i,k;
 for(i=0;i<rows.length;i++){
  var y=rows[i].y,band='M-10 '+(y+30)+' V'+y;
  var crests=[];
  for(k=-1;k<4;k++){
   var x0=k*40+(i%2?20:0);
   band+=' C'+(x0+8)+' '+(y-2)+' '+(x0+16)+' '+(y-12)+' '+(x0+24)+' '+(y-12)+' C'+(x0+31)+' '+(y-12)+' '+(x0+31)+' '+(y-4)+' '+(x0+26)+' '+(y-3)+' C'+(x0+30)+' '+(y-1)+' '+(x0+35)+' '+(y+1)+' '+(x0+40)+' '+y;
   crests.push([x0+24,y-12,x0+28,y-3]);
  }
  band+=' V'+(y+30)+'Z';
  out+='<path d="'+band+'" fill="'+rows[i].c+'" stroke="#0e2f4c" stroke-width="1.2" stroke-linejoin="round"/>';
  for(k=0;k<crests.length;k++){var c=crests[k];
   out+='<path d="M'+f(c[0]-9)+' '+f(c[1]+4)+' C'+f(c[0]-5)+' '+f(c[1]-1)+' '+f(c[0]+2)+' '+f(c[1]-1.5)+' '+f(c[0]+4)+' '+f(c[1]+2)+' C'+f(c[0]+5)+' '+f(c[1]+5)+' '+f(c[0]+2)+' '+f(c[1]+7)+' '+f(c[0]+1)+' '+f(c[1]+5)+'Z" fill="#fbf3df"/>'+
    '<circle cx="'+f(c[0]+7)+'" cy="'+f(c[1]+12)+'" r="1.3" fill="#fbf3df" opacity=".85"/>'+
    '<circle cx="'+f(c[0]+11)+'" cy="'+f(c[1]+15)+'" r="0.9" fill="#fbf3df" opacity=".7"/>';
  }
 }
 out+='</g>';
 return svg(out,'ocean');
}
/* ---------- A nautilus shell: log-spiral section with curved septa ---------- */
function nautilus(){
 var cx=54,cy=60,b=0.19,a0=10.2,S=Math.PI*0.2,E=S+2*Math.PI,Q=Math.exp(-2*Math.PI*b),i,N=110;
 function pt(th,k){var r=a0*Math.exp(b*th)*(k==null?1:k);return [cx+Math.cos(th)*r,cy+Math.sin(th)*r]}
 function path(p){var d='';for(var q=0;q<p.length;q++)d+=(q?'L':'M')+f(p[q][0])+' '+f(p[q][1]);return d}
 var outer=[],inner=[];
 for(i=0;i<=N;i++)outer.push(pt(S+(E-S)*i/N));
 /* inner wall of the last whorl = previous whorl's outer wall; near the aperture it flares out a little for the lip */
 for(i=N;i>=0;i--){var th=S+(E-S)*i/N,u=(th-(E-0.7))/0.7;inner.push(pt(th,Q*(u>0?1+0.42*u*u:1)))}
 var lipO=outer[N],lipI=outer[0],mx=(lipO[0]+lipI[0])/2,my=(lipO[1]+lipI[1])/2,nx=Math.cos(E),ny=Math.sin(E);
 var lip=' C'+f(lipO[0]-ny*5)+' '+f(lipO[1]+nx*5)+' '+f(lipI[0]-ny*7)+' '+f(lipI[1]+nx*7)+' '+f(lipI[0])+' '+f(lipI[1]);
 var shell=path(outer)+lip+'Z';
 /* seam: the spiral wall of the inner whorls, from the centre out to where it meets the last whorl */
 var seam=[];for(i=0;i<=N;i++){var t=S-2*Math.PI+ (E-S)*i/N*0.999;if(t>-1.5)seam.push(pt(t))}
 var seam2=[];for(i=0;i<=60;i++){var t2=S-4*Math.PI+(2*Math.PI)*i/60;if(t2>-1.5)seam2.push(pt(t2))}
 /* curved septa across the last whorl and the previous whorl */
 function septum(t,kin,col){var o=pt(t),n=pt(t,kin),mx2=(o[0]+n[0])/2,my2=(o[1]+n[1])/2;
  var tx=-Math.sin(t),ty=Math.cos(t),len=Math.hypot(o[0]-n[0],o[1]-n[1]),bow=len*0.28;
  return '<path d="M'+f(o[0])+' '+f(o[1])+' Q'+f(mx2-tx*bow)+' '+f(my2-ty*bow)+' '+f(n[0])+' '+f(n[1])+'" fill="none" stroke="'+col+'" stroke-width="1.3" stroke-linecap="round"/>'}
 var septa='';
 for(var t3=E-0.42;t3>S+0.75;t3-=0.5)septa+=septum(t3,Q,'#8a5a3a');
 for(var t4=E-2*Math.PI-0.3;t4>S-2*Math.PI+1.2;t4-=0.62)septa+=septum(t4,Q*Q,'#9a6a48');
 var out='<rect width="120" height="120" rx="12" fill="#fff2d8"/>'+
  '<path d="'+shell+'" fill="#ecc99c" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'+
  '<clipPath id="phNautClipV2"><path d="'+shell+'"/></clipPath>'+
  '<g clip-path="url(#phNautClipV2)">'+septa+
   '<path d="'+path(seam)+'" fill="none" stroke="#8a5a3a" stroke-width="1.5" stroke-linecap="round"/>'+
   (seam2.length>1?'<path d="'+path(seam2)+'" fill="none" stroke="#9a6a48" stroke-width="1.2" stroke-linecap="round"/>':'')+
  '</g>'+
  '<path d="M'+f(lipO[0])+' '+f(lipO[1])+lip+'" fill="none" stroke="'+INK+'" stroke-width="1.8" stroke-linecap="round"/>';
 var bg='<rect width="120" height="120" rx="12" fill="#fff2d8"/>';
 return svg(bg+'<g transform="translate(60 60) scale(1.51) translate(-61.7 -58.8)">'+out.replace(bg,'')+'</g>','nautilus');
}

/* ---------- Sunflower seeds: Vogel golden-angle phyllotaxis ---------- */
function sunflower(){
 var cx=60,cy=60,G=137.507764*Math.PI/180,pet='',i,k;
 function petal(ang,r0,r1,w,fill){var c=Math.cos(ang),s=Math.sin(ang),px=-s,py=c;
  var bx=cx+c*r0,by=cy+s*r0,tx=cx+c*r1,ty=cy+s*r1,mx=cx+c*(r0+r1)/2,my=cy+s*(r0+r1)/2;
  return '<path d="M'+f(bx)+' '+f(by)+' Q'+f(mx+px*w)+' '+f(my+py*w)+' '+f(tx)+' '+f(ty)+' Q'+f(mx-px*w)+' '+f(my-py*w)+' '+f(bx)+' '+f(by)+'Z" fill="'+fill+'" stroke="#9a6a1e" stroke-width="1.1" stroke-linejoin="round"/>'}
 for(i=0;i<18;i++)pet+=petal(i*2*Math.PI/18+Math.PI/18,24,56,6.2,'#e8a93a');
 for(i=0;i<18;i++)pet+=petal(i*2*Math.PI/18,22,52,6.4,'#f2c14e');
 var seeds='',N=150,c=2.25,cols=['#f0c060','#c8873a','#6e4524'];
 for(k=N-1;k>=0;k--){
  var r=c*Math.sqrt(k),th=k*G,x=cx+Math.cos(th)*r,y=cy+Math.sin(th)*r,sz=1.25+0.75*r/c/Math.sqrt(N);
  var col=cols[(k%3+3)%3];
  seeds+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(sz*0.78)+'" ry="'+f(sz*1.15)+'" transform="rotate('+f(th*180/Math.PI+90)+' '+f(x)+' '+f(y)+')" fill="'+col+'"/>';
 }
 var out='<rect width="120" height="120" rx="12" fill="#fff2d8"/>'+pet+
  '<circle cx="60" cy="60" r="27.5" fill="#5a3a22" stroke="#72583f" stroke-width="1.4"/>'+seeds;
 return svg(out,'sunflower');
}

/* ---------- A spiral galaxy: 3 log-spiral arms, face-on-ish ---------- */
function galaxy(){
 var cx=60,cy=60,arms='',dust='',i,m,N=70,SQ=0.86,ROT=-0.35;
 var cols=['#cfe0f5','#d9ccf0','#f3dfae'],seed=7;
 function rnd(){seed=(seed*9301+49297)%233280;return seed/233280}
 function P(r,th){var x=Math.cos(th)*r,y=Math.sin(th)*r*SQ;return [cx+x*Math.cos(ROT)-y*Math.sin(ROT),cy+x*Math.sin(ROT)+y*Math.cos(ROT)]}
 for(m=0;m<3;m++){
  var d='',base=m*2*Math.PI/3+0.6;
  for(i=0;i<=N;i++){var th=i/N*Math.PI*1.55,r=5.2*Math.exp(0.5*th);var p=P(r,th+base);d+=(i?'L':'M')+f(p[0])+' '+f(p[1])}
  arms+='<path d="'+d+'" fill="none" stroke="'+cols[m]+'" stroke-width="7" stroke-linecap="round" opacity=".28"/>'+
        '<path d="'+d+'" fill="none" stroke="'+cols[m]+'" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>';
  for(i=4;i<34;i++){
   var t2=rnd()*Math.PI*1.5+0.2,r2=5.2*Math.exp(0.5*t2)+(rnd()-0.5)*7,q=P(r2,t2+base);
   if(q[0]<5||q[0]>115||q[1]<5||q[1]>115)continue;
   dust+='<circle cx="'+f(q[0])+'" cy="'+f(q[1])+'" r="'+(0.7+rnd()*1.1).toFixed(2)+'" fill="'+(rnd()<0.3?'#f6e3b0':'#f4f1ff')+'" opacity="'+(0.6+rnd()*0.4).toFixed(2)+'"/>';
  }
 }
 var stars='';var SP=[[12,18],[104,14],[18,100],[108,98],[96,40],[22,60],[60,10],[70,110],[40,108],[110,66]];
 for(i=0;i<SP.length;i++){var s=SP[i];stars+='<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+(i%3?0.9:1.3)+'" fill="#f6efe0" opacity=".8"/>'}
 var out='<rect width="120" height="120" rx="12" fill="#101d33"/>'+stars+
  '<defs><radialGradient id="phGalGlow"><stop offset="0" stop-color="#f6d58a" stop-opacity=".55"/><stop offset="1" stop-color="#f6d58a" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="phGalCore"><stop offset="0" stop-color="#fff6d8"/><stop offset=".55" stop-color="#f6d58a"/><stop offset="1" stop-color="#e0a84e" stop-opacity=".2"/></radialGradient></defs>'+
  '<ellipse cx="60" cy="60" rx="30" ry="26" fill="url(#phGalGlow)"/>'+arms+dust+
  '<circle cx="60" cy="60" r="11" fill="url(#phGalCore)"/><ellipse cx="60" cy="60" rx="6" ry="4.6" transform="rotate(-20 60 60)" fill="#fff6d8"/>';
 return svg(out,'galaxy');
}
var A={causeway:causeway,cochlea:fern,nautilus:nautilus,sunflower:sunflower,galaxy:galaxy,leafvein:leafvein,honey:honey,river:river,treeb:treeb,soundw:soundw,ocean:ocean};
return {art:function(id){return A[id]?A[id]():null},ids:['causeway','cochlea','nautilus','sunflower','galaxy','leafvein','honey','river','treeb','soundw','ocean'],LABEL_CHANGES:{cochlea:'A curled fern'}};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PatternHuntRedrawsV2;

/* Lamplight wiring (r104): Pattern Hunt draws tile art from the private art() in pattern-hunt-v211.js, which keeps
   its own nautilus and river drawings and otherwise falls back to patPairArt106 (v106). patPairArt106 is wrapped so
   the nine fall-through tiles get Art Director's v2 art, and the Pattern Hunt DOM is scanned so every one of the
   eleven tiles shows the v2 art wherever it appears (grid cards, the tapped fact card, older Same-shape views).
   The v2 art is used exactly as locked; only when the same picture is on screen twice (grid card + fact card) does
   the second copy's gradient/clip ids get a suffix, so ids stay unique in the page. */
(function(root){
'use strict';
var MARK='_lpPatternHuntRedraws225';
var ART=root.PatternHuntRedrawsV2;
if(!ART||typeof ART.art!=='function')return;
if(typeof document==='undefined')return; /* browser only */
function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function isNew(id){try{return !!ART.art(id)}catch(e){return false}}
function wrapArt(){
var prev=root.patPairArt106;
if(typeof prev!=='function'||hasMark(prev,MARK))return;
var next=function(id){var s=null;try{s=ART.art(id)}catch(e){s=null}return s||prev.apply(this,arguments)};
next[MARK]=1;next._lpPrev=prev;root.patPairArt106=next;
}
var uid=0;
function make(id){
var html=ART.art(id);if(!html)return null;
var d=document.createElement('div');d.innerHTML=html;var s=d.firstChild;if(!s)return null;
s.setAttribute('data-ph225',id);
return s;
}
function fixIds(s){
/* if any id inside s is already used elsewhere in the document, give this copy its own ids */
var nodes=s.querySelectorAll('[id]'),i,j,old,used=false,all;
if(!nodes.length)return;
for(i=0;i<nodes.length&&!used;i++){all=document.querySelectorAll('[id="'+nodes[i].id+'"]');for(j=0;j<all.length;j++)if(!s.contains(all[j])){used=true;break}}
if(!used)return;
uid++;
var html=s.innerHTML;
for(i=0;i<nodes.length;i++){old=nodes[i].id;var nu=old+'_p'+uid;
html=html.split('id="'+old+'"').join('id="'+nu+'"').split('url(#'+old+')').join('url(#'+nu+')').split('url("#'+old+'")').join('url("#'+nu+'")').split('href="#'+old+'"').join('href="#'+nu+'"')}
s.innerHTML=html;
}
function firstSvg(host){var kids=host.children,i;for(i=0;i<kids.length;i++)if(String(kids[i].tagName).toLowerCase()==='svg')return kids[i];return null}
function ensure(host,id){
if(!host||!isNew(id))return;
var cur=firstSvg(host);
if(cur&&cur.getAttribute('data-ph225')===id)return;
if(cur&&cur.outerHTML===ART.art(id)){ /* already the exact v2 art from the wrapped patPairArt106 */
cur.setAttribute('data-ph225',id);fixIds(cur);return}
if(cur&&!cur.querySelector('[id]')&&ART.art(id).indexOf(' id="')<0&&sameArt(cur,id)){cur.setAttribute('data-ph225',id);return}
var s=make(id);if(!s)return;
if(cur)host.replaceChild(s,cur);else host.insertBefore(s,host.firstChild);
fixIds(s);
}
function sameArt(cur,id){
/* outerHTML can differ from the source string by attribute order/serialisation; compare parsed markup */
var d=document.createElement('div');d.innerHTML=ART.art(id);var want=d.firstChild;
return !!want&&norm(cur)===norm(want);
}
function norm(s){return s.innerHTML.replace(/\s+/g,' ').replace(/ \/>/g,'/>').trim()}
/* The Spirals "ties together" line (pattern-hunt-v211.js TIE, and the older v106 pat-thread) still said the spiral is
   in "your own ear" / "tu propio oido". Now that the cochlea tile is A curled fern, point it at the fern instead.
   lang/es.json is protected, so the Spanish line is swapped here in the rendered text. */
var TIE_OLD_EN='The same spiral is in a galaxy, a shell, and your own ear. You are part of the pattern.';
var TIE_OLD_ES='La misma espiral está en una galaxia, en una concha y en tu propio oído. Tú formas parte del patrón.';
var TIE_NEW_EN='The same spiral is in a galaxy, a shell, and a curled fern. You are part of the pattern.';
var TIE_NEW_ES='La misma espiral está en una galaxia, en una concha y en un helecho enrollado. Tú formas parte del patrón.';
function fixTie(el){
var list=el.querySelectorAll('.pat-thread'),i,n,txt,es;
for(i=0;i<list.length;i++){
n=list[i];txt=n.textContent;
if(txt.indexOf(TIE_OLD_EN)<0&&txt.indexOf(TIE_OLD_ES)<0)continue;
es=false;try{es=typeof LANG==='string'&&LANG==='es'}catch(e){}
n.textContent=txt.split(TIE_OLD_EN).join(es?TIE_NEW_ES:TIE_NEW_EN).split(TIE_OLD_ES).join(TIE_NEW_ES);
}
}
function scan(){
try{
var el=document.getElementById('patterns');if(!el)return;
fixTie(el);
var list=el.querySelectorAll('[data-ph211-id]'),i;
for(i=0;i<list.length;i++)ensure(list[i],list[i].getAttribute('data-ph211-id'));
var f=el.querySelector('.ph211-fact[data-ph211-fact]');
if(f)ensure(f,f.getAttribute('data-ph211-fact'));
/* older Same-shape views (if ever shown): figures carry the title, not the id, so match by wrapped art only */
}catch(e){}
}
function observe(){
var el=document.getElementById('patterns');
if(!el||el._ph225obs||typeof MutationObserver!=='function')return;
el._ph225obs=1;new MutationObserver(function(){scan()}).observe(el,{childList:true,subtree:true,characterData:true});
}
function install(){wrapArt();observe();scan()}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',function(){install();setTimeout(install,700);setTimeout(install,2200)});
root.PatternHuntRedraws225={scan:scan,install:install};
})(typeof window!=='undefined'?window:this);
