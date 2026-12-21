/* Lamplight v181 Mandelbrot deep-zoom worker, r95 rebuild (lamplight-v204r95). Offline only. No imports.
   Zhuoran perturbation rebasing (no "unknown" pixels, no retry pass), adaptive BigInt precision, smooth colour,
   distance-estimate edges. Based on Curator's CC0 prototype (2026-12-20). Message API unchanged:
   in:  {cmd:'render',id,W,H,iters,step,pass,span,cx,cy,cxQ,cyQ,pal:[6 hex],night} and {cmd:'abort'}
   out: {cmd:'tile',id,W,H,data,pass,step,...} (the data buffer is transferred).
   Time-sliced (6 ms) so an abort or a newer render stops the old one at the next slice. Colour: nu = n+1-log2(log2|z|) at |z|>256,
   t = pingpong(sqrt(nu)*0.09) over the 6-stop palette (static; nothing animates). Edge: thin filaments are drawn as ink (day) or glow (night). */
'use strict';
var SEQ=0, SLICE_MS=6, BAIL2=65536, DARK=[20,16,28];

function decToFp(s,F){
  s=String(s==null?'0':s).trim().replace(/\s+/g,'');
  if(typeof F!=='bigint') F=BigInt(F||1024);
  if(!s) return 0n;
  var neg=s.charAt(0)==='-';
  if(neg||s.charAt(0)==='+') s=s.slice(1);
  var e=s.indexOf('e'); if(e<0) e=s.indexOf('E');
  var exp=0;
  if(e>=0){ exp=parseInt(s.slice(e+1),10)||0; s=s.slice(0,e); }
  var a=s.split('.'), ip=a[0]||'0', fp=a[1]||'';
  if(exp>0){
    if(fp.length<=exp){ ip=ip+fp+new Array(exp-fp.length+1).join('0'); fp=''; }
    else{ ip=ip+fp.slice(0,exp); fp=fp.slice(exp); }
  }else if(exp<0){
    var k=-exp, all=ip+fp, loc=ip.length-k;
    if(loc<=0){ fp=new Array(1-loc).join('0')+all; ip='0'; }
    else{ fp=all.slice(loc); ip=all.slice(0,loc); }
  }
  ip=ip.replace(/^0+(?=\d)/,'');
  var v=BigInt(ip||'0')<<F;
  if(fp) v+=(BigInt(fp)<<F)/(10n**BigInt(fp.length));
  return neg?-v:v;
}
/* fixed point -> Float64 keeping ~60 significant bits (small orbit values keep their precision, big ones cannot overflow) */
function fpToNum(v,F){
  if(v===0n) return 0;
  var neg=v<0n; if(neg) v=-v;
  var sh=v.toString(16).length*4-64, n;
  if(sh>0) n=Number(v>>BigInt(sh))*Math.pow(2,sh-Number(F)); else n=Number(v)*Math.pow(2,-Number(F));
  return neg?-n:n;
}
function hexRgb(h){
  h=String(h||'#000').replace('#','');
  if(h.length===3) h=h.charAt(0)+h.charAt(0)+h.charAt(1)+h.charAt(1)+h.charAt(2)+h.charAt(2);
  return [parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0];
}
function pingpong(p){ p=p%2; if(p<0) p+=2; return p>1?2-p:p; }

/* reference orbit at the view centre, BigInt fixed point with F fractional bits; stops when |Z|>256 or at iters */
function orbit(cr,ci,iters,F){
  var zr=0n, zi=0n, Zr=new Float64Array(iters+1), Zi=new Float64Array(iters+1), n=0, lim=BigInt(BAIL2)<<(2n*F);
  for(;;n++){
    Zr[n]=fpToNum(zr,F); Zi[n]=fpToNum(zi,F);
    if(n===iters||zr*zr+zi*zi>lim) break;
    var t=((zr*zr-zi*zi)>>F)+cr; zi=((zr*zi<<1n)>>F)+ci; zr=t;
  }
  return {Zr:Zr,Zi:Zi,len:n};
}

var _mc=null, _cb=null;
function later(f){
  if(typeof MessageChannel==='undefined'){ setTimeout(f,0); return; }
  if(!_mc){ _mc=new MessageChannel(); _mc.port1.onmessage=function(){ var c=_cb; _cb=null; if(c) c(); }; }
  _cb=f; _mc.port2.postMessage(0);
}
function now(){ return (typeof performance!=='undefined'&&performance.now)?performance.now():Date.now(); }

function render(m){
  var seq=++SEQ, id=m.id|0;
  var W=m.W|0, H=m.H|0, iters=Math.max(20,Math.min(12000,m.iters|0)), step=Math.max(1,m.step|0);
  var P=(m.pal&&m.pal.length>1?m.pal:['#0d0f1a','#1c2a3a','#3a4e3f','#6f9a7a','#eac77d','#fff6d8']).map(hexRgb);
  var NP=P.length, night=!!m.night;
  var px=m.span/W;
  /* adaptive precision: bits to resolve one pixel + margin, capped at the 1024-bit wall */
  var F=BigInt(Math.min(1024,Math.max(64,Math.ceil(-Math.log2(px))+80)));
  var R=orbit(decToFp(m.cxQ!=null?m.cxQ:m.cx,F),decToFp(m.cyQ!=null?m.cyQ:m.cy,F),iters,F);
  var Zr=R.Zr, Zi=R.Zi, len=R.len;
  var out=new Uint8ClampedArray(W*H*4), y=0, rebases=0, inside=0, total=0, tAll=now(), maxSlice=0;
  var bucket={}, uniq=0, maxB=0, esc=0;
  var lnpx=Math.log(px), LN10x150=150*Math.LN10;
  /* edge tone: ink on paper (day), glow on dark (night) */
  var EDGE=night?[255,246,216]:[58,42,26], EDGEK=night?0.62:0.7, TMAX=night?0.84:0.8;   /* TMAX: keep the ramp off its harshest end stop (cream glare at night, near-black ink by day) */

  function row(j){
    var i,a,b,p,ci=((j+0.5)-H/2)*px;
    for(i=0;i<W;i+=step){
      var cr=((i+0.5)-W/2)*px, dr=0, di=0, Dr=0, Di=0, Dsh=0, k=0, n=0, nu=0, de=1, r0=DARK[0], g0=DARK[1], b0=DARK[2];
      var zr, zi, m2, nr, ni, tr, Zk, Zk1, hit=false;
      while(n<iters){
        Zk=Zr[k]; Zk1=Zi[k];
        zr=Zk+dr; zi=Zk1+di;
        tr=2*(zr*Dr-zi*Di)+1; Di=2*(zr*Di+zi*Dr); Dr=tr;                 /* D' = 2 z D + 1 */
        if(Dr>1e150||Dr<-1e150||Di>1e150||Di<-1e150){ Dr*=1e-150; Di*=1e-150; Dsh+=LN10x150; }
        nr=2*(Zk*dr-Zk1*di)+dr*dr-di*di+cr; ni=2*(Zk*di+Zk1*dr)+2*dr*di+ci;
        dr=nr; di=ni; k++; n++;
        zr=Zr[k]+dr; zi=Zi[k]+di; m2=zr*zr+zi*zi;
        if(m2>BAIL2){
          nu=n+1-Math.log(Math.log(m2)/2)/Math.LN2; if(!(nu>0)) nu=0; hit=true;
          /* distance estimate in pixels: 0.5*|z|*ln|z| / |D| / px, kept in logs so deep views cannot overflow */
          de=Math.exp(Math.log(0.25*Math.sqrt(m2)*Math.log(m2))-0.5*Math.log(Dr*Dr+Di*Di)-Dsh-lnpx);
          if(!(de>=0)) de=0;
          break;
        }
        if(!(m2>=0)) break;
        if(m2<dr*dr+di*di||k>=len){ dr=zr; di=zi; k=0; rebases++; }      /* Zhuoran rebase */
      }
      if(hit){
        var t=pingpong(Math.sqrt(nu)*0.09)*TMAX*(NP-1), q=t|0; if(q>NP-2) q=NP-2;
        var f=t-q, A=P[q], B=P[q+1];
        r0=A[0]+(B[0]-A[0])*f; g0=A[1]+(B[1]-A[1])*f; b0=A[2]+(B[2]-A[2])*f;
        var e=Math.pow(de>1?1:de,0.35), w=(1-e)*EDGEK;                  /* within a pixel of the set: draw the hair */
        r0+=(EDGE[0]-r0)*w; g0+=(EDGE[1]-g0)*w; b0+=(EDGE[2]-b0)*w;
        var key=(nu*0.5)|0, c=bucket[key]=(bucket[key]||0)+1;
        if(c===1) uniq++;
        if(c>maxB) maxB=c;
        esc++;
      }else inside++;
      total++;
      for(b=0;b<step&&j+b<H;b++) for(a=0;a<step&&i+a<W;a++){
        p=((j+b)*W+i+a)*4; out[p]=r0; out[p+1]=g0; out[p+2]=b0; out[p+3]=255;
      }
    }
  }
  function slice(){
    if(seq!==SEQ){ postMessage({id:id,cmd:'abort'}); return; }
    var t0=now();
    while(y<H&&(now()-t0)<SLICE_MS){ row(y); y+=step; }
    var dt=now()-t0; if(dt>maxSlice) maxSlice=dt;
    if(y<H){ later(slice); return; }
    postMessage({
      id:id,cmd:'tile',W:W,H:H,data:out,pass:m.pass||0,step:step,glitches:0,rebases:rebases,
      maxSlice:maxSlice,ms:now()-tAll,usePert:true,unique:uniq,maxFrac:esc?maxB/esc:1,wiggles:uniq>=8,
      inside:total?inside/total:0,escAt:len,iters:iters,bits:Number(F)
    },[out.buffer]);
  }
  slice();
}

onmessage=function(ev){
  var m=ev.data||{};
  if(m.cmd==='abort'){ SEQ++; return; }
  if(m.cmd==='render') render(m);
};
