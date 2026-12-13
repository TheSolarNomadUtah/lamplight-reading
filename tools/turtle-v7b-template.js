// turtle-v7b-v210: the Art Director's v7 side turtle on every remaining turtle spot (handoff-v7b, art md5 /*MD5*/):
// the corner turtle (Home plus about 15 screens and Bedtime, Share a pie, the pattern toys: all turtleArt105('tuck')),
// Look Up swim tile and story (turtleArt105 'swim' and 'lookup'), the Hill Path picture (ART101.hillTurtle), the Sound card
// turtle (SCART101.turtle) and the Bedtime Waves canvas turtle (one hook in v105.js btDrawWaves101 calls wavesTurtleV7b).
// Kept as they were: the Ripple Turtle companion and its egg. Loads after turtle-v7.js and counting-lamp.js.
// Every wrap keeps a _lpPrev link and looks for its own mark (_lpTurtle7b210) through the whole chain (LESSON 40/45).
// No outside requests, no storage keys, no sounds. root.LP_TURTLE_V7B_OFF=true (test only) restores the previous art.
(function(root){
'use strict';
var MARK='_lpTurtle7b210';
/*ART*/
function off(){return root.LP_TURTLE_V7B_OFF===true}
function hasMark(f){for(var i=0;f&&i<64;i++){if(f[MARK])return true;f=f._lpPrev}return false}
function setRootAttr(svg,name,val){
 var m=/^<svg\b[^>]*>/.exec(svg);if(!m)return svg;
 var tag=m[0],re=new RegExp('\\s'+name+'="[^"]*"');
 if(re.test(tag))tag=tag.replace(re,' '+name+'="'+val+'"');else tag=tag.replace(/^<svg\b/,'<svg '+name+'="'+val+'"');
 return tag+svg.slice(m[0].length)}

/* 1. turtleArt105: tuck (corner, Share a pie, toys), swim (Look Up tile), lookup (Look Up story). Other poses (count) go on
   to the previous wrap. The tuck keeps the old corner's attributes (class turtleArt105, data-turtle-pose, data-lp-turtle). */
(function(){
 var prev=root.turtleArt105;
 if(typeof prev!=='function'||hasMark(prev))return;
 var next=function(pose,w,h){
  try{
   if(!off()){
    var p=pose||'tuck',s;
    if(p==='tuck'){
     s=setRootAttr(A.tuck,'data-lp-turtle','corner');
     s=setRootAttr(s,'width',String(w||36));s=setRootAttr(s,'height',String(h||40));
     return setRootAttr(s,'data-lp-turtle7b','tuck')}
    if(p==='swim'){
     s=setRootAttr(A.swim,'width',String(w||80));s=setRootAttr(s,'height',String(h||90));
     return setRootAttr(s,'data-lp-turtle7b','swim')}
    if(p==='lookup'){
     s=setRootAttr(A.lookup,'width',String(w||200));s=setRootAttr(s,'height',String(h||200));
     return setRootAttr(s,'data-lp-turtle7b','lookup')}
   }
  }catch(e){}
  return prev.apply(this,arguments)};
 next[MARK]=1;next._lpPrev=prev;root.turtleArt105=next;
 try{turtleArt105=next}catch(e){}
})();

/* 2. Library "The Hill Path" picture: ART101.hillTurtle (inner of the 100x100 plate). */
(function(){
 if(typeof ART101!=='object'||!ART101)return;
 var prev=ART101.hillTurtle;if(typeof prev!=='function'||hasMark(prev))return;
 var next=function(){
  if(off())return prev.apply(this,arguments);
  return '<g fill="none" stroke="#72583f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" data-lp-turtle7b="hill">'+A.hill+'</g>'};
 next[MARK]=1;next._lpPrev=prev;ART101.hillTurtle=next;
})();

/* 3. Sound card "A turtle swims": SCART101.turtle (water and round clip kept, v7b turtle inside). */
(function(){
 if(typeof SCART101!=='object'||!SCART101||typeof ag101!=='function')return;
 var prev=SCART101.turtle;if(typeof prev!=='function'||hasMark(prev))return;
 var next=function(){
  if(off())return prev.apply(this,arguments);
  var s=ag101(A.sc,'#6F9A7A');
  return typeof s==='string'?s.replace(/^<g\b/,'<g data-lp-turtle7b="sc"'):s};
 next[MARK]=1;next._lpPrev=prev;SCART101.turtle=next;
})();

/* 4. Bedtime Waves canvas turtle. v105.js btDrawWaves101 has one hook line after x.scale(sc/40,sc/40) and calls this;
   it returns true when it drew the v7b turtle (the old body is then skipped), false to let the old body draw.
   The 1:1 recipe from the handoff: old body centred on (6,0) with shell rx 22; master shell is rx 22 centred on (44,54). */
var LAYER=null;
var PARTS=null;
function parts(){
 if(PARTS)return PARTS;
 PARTS=A.waves.map(function(o){var p;
  if(o.t==='path'){p=new Path2D(o.d)}
  else{p=new Path2D();
   if(o.t==='ellipse')p.ellipse(o.cx,o.cy,o.rx,o.ry,0,0,Math.PI*2);
   else if(o.t==='circle')p.arc(o.cx,o.cy,o.r,0,Math.PI*2);
   else{p.moveTo(o.pts[0][0],o.pts[0][1]);for(var j=1;j<o.pts.length;j++)p.lineTo(o.pts[j][0],o.pts[j][1]);p.closePath()}}
  return {o:o,p:p}});
 return PARTS}
function drawOps(x){
 var ps=parts();
 x.save();x.translate(6-44,0-54);
 for(var i=0;i<ps.length;i++){var o=ps[i].o,p=ps[i].p;x.save();
  if(o.rot){x.translate(o.rot[1],o.rot[2]);x.rotate(o.rot[0]*Math.PI/180);x.translate(-o.rot[1],-o.rot[2])}
  if(o.fill!=='none'){x.fillStyle=o.fill;x.fill(p)}
  if(o.stroke!=='none'&&o.sw>0){x.strokeStyle=o.stroke;x.lineWidth=o.sw;x.lineCap=o.cap||'butt';x.lineJoin=o.join||'miter';x.stroke(p)}
  x.restore()}
 x.restore()}
/* The old turtle was drawn at alpha .5 part by part, so legs and head showed through the shell as pale patches. The v7 turtle is
   drawn opaque into a small layer with the same matrix (same pixels as drawing it straight), and the whole layer is laid on the sky
   at the old alpha. At alpha 1 (or without getTransform) it is drawn straight onto the canvas. */
function wavesTurtleV7b(x){
 if(off())return false;
 var a=x.globalAlpha,m=null;
 try{m=x.getTransform()}catch(e){m=null}
 if(!m||a>=0.999||typeof document==='undefined'){drawOps(x);return true}
 /* local box of the drawing (after its own translate): x -34..36, y -16..22 (shell, head, tail, legs), with room for the outline */
 var xs=[-36,38],ys=[-18,24],x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(var i=0;i<2;i++)for(var j=0;j<2;j++){var px=m.a*xs[i]+m.c*ys[j]+m.e,py=m.b*xs[i]+m.d*ys[j]+m.f;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
 var bx=Math.floor(x0)-2,by=Math.floor(y0)-2,w=Math.ceil(x1)-bx+2,h=Math.ceil(y1)-by+2;
 if(!(w>0&&h>0)||w>4096||h>4096){drawOps(x);return true}
 if(!LAYER)LAYER=document.createElement('canvas');
 if(LAYER.width!==w||LAYER.height!==h){LAYER.width=w;LAYER.height=h}
 var o=LAYER.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,w,h);o.globalAlpha=1;
 o.setTransform(m.a,m.b,m.c,m.d,m.e-bx,m.f-by);drawOps(o);
 x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.drawImage(LAYER,bx,by);x.restore();
 return true}
wavesTurtleV7b[MARK]=1;root.wavesTurtleV7b=wavesTurtleV7b;
})(typeof globalThis!=='undefined'?globalThis:this);
