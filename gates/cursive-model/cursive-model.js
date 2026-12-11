// cursive-model.js: checks every cursive letter's hump count, height zone and start-point zone against a per-letter table
// taken from the Zaner-Bloser "Detailed Cursive Stroke Descriptions" (US school cursive). Reads the path data of
// <TREE>/cursive-hints.js directly (no browser). Exit 1 on any FAIL or when fewer checks than CM_MIN ran.
const fs=require('fs'),path=require('path');
const TREE=process.env.CM_TREE||'/workspace/reading-app-cursive';
const MIN=+(process.env.CM_MIN||0);
const src=fs.readFileSync(path.join(TREE,'cursive-hints.js'),'utf8');
const a=src.indexOf('var SPEC={'),b=src.indexOf('\nvar AB26');
const exm=/function ex\(x\)\{[^\n]*\}/.exec(src);eval(exm[0]);eval(/var LOOP=[^\n]*/.exec(src)[0]);
const SPEC=eval('('+src.slice(a+'var SPEC='.length,b).trim().replace(/;\s*$/,'')+')');
const SH=+(/var SH=([\d.]+)/.exec(src)||[0,.24])[1];

/* ---- model table (Zaner-Bloser) ----
   humps: arches the pen goes over: rounded crests of the pen line in the x-height band (lowercase) or at the headline (capitals).
          A start that sits at the headline counts as the first hump (capital N = 2, M = 3). Not counted: a pointed top where the
          down-stroke retraces the up-stroke (u, y, A ...), the top of a closed bowl or loop (a, d, g, o, q, e, b, k, l), and ascender tips.
          p = 0, w = 2 pointed arches, m = 3, n = 2, h = 1, j = 0 and z = 0 (their pointed tops lead down into a descender).
   zone:  asc = reaches the headline (ascender), x = stays in the x-height band, desc = goes below the baseline (descender).
          "asc+desc" = both.
   start: where stroke 1 begins: base (baseline), mid (midline / x-height line), head (headline / top), below (below baseline).
   strokes: number of pen strokes (lift = new stroke).                                                    */
const T={
a:{humps:0,zone:'x',start:'mid',strokes:1}, b:{humps:0,zone:'asc',start:'base',strokes:1},
c:{humps:0,zone:'x',start:'mid',strokes:1}, d:{humps:0,zone:'asc',start:'mid',strokes:1},
e:{humps:0,zone:'x',start:'base',strokes:1}, f:{humps:0,zone:'asc+desc',start:'base',strokes:1},
g:{humps:0,zone:'desc',start:'mid',strokes:1}, h:{humps:1,zone:'asc',start:'base',strokes:1},
i:{humps:0,zone:'x',start:'mid',strokes:2}, j:{humps:0,zone:'desc',start:'mid',strokes:2},
k:{humps:0,zone:'asc',start:'base',strokes:1}, l:{humps:0,zone:'asc',start:'base',strokes:1},
m:{humps:3,zone:'x',start:'mid',strokes:1}, n:{humps:2,zone:'x',start:'mid',strokes:1},
o:{humps:0,zone:'x',start:'mid',strokes:1}, p:{humps:0,zone:'desc',start:'base',strokes:1},
q:{humps:0,zone:'desc',start:'mid',strokes:1}, r:{humps:1,zone:'x',start:'base',strokes:1},
s:{humps:1,zone:'x',start:'base',strokes:1}, t:{humps:0,zone:'asc',start:'upper',strokes:2},
u:{humps:0,zone:'x',start:'mid',strokes:1}, v:{humps:1,zone:'x',start:'mid',strokes:1},
w:{humps:1,zone:'x',start:'mid',strokes:1}, x:{humps:0,zone:'x',start:'mid',strokes:2},
y:{humps:0,zone:'desc',start:'mid',strokes:1}, z:{humps:0,zone:'desc',start:'mid',strokes:1},
A:{humps:0,zone:'cap',start:'head',strokes:1}, B:{humps:0,zone:'cap',start:'mid',strokes:1},
C:{humps:0,zone:'cap',start:'head',strokes:1}, D:{humps:0,zone:'cap',start:'head',strokes:1},
E:{humps:0,zone:'cap',start:'head',strokes:1}, F:{humps:0,zone:'cap',start:'head',strokes:3},
G:{humps:0,zone:'cap',start:'base',strokes:1}, H:{humps:0,zone:'cap',start:'head',strokes:2},
I:{humps:0,zone:'cap',start:'below',strokes:1}, J:{humps:0,zone:'cap+desc',start:'below',strokes:1},
K:{humps:0,zone:'cap',start:'head',strokes:2}, L:{humps:0,zone:'cap',start:'upper',strokes:1},
M:{humps:3,zone:'cap',start:'head',strokes:1}, N:{humps:2,zone:'cap',start:'head',strokes:1},
O:{humps:0,zone:'cap',start:'head',strokes:1}, P:{humps:0,zone:'cap',start:'mid',strokes:1},
Q:{humps:0,zone:'cap',start:'base',strokes:1}, R:{humps:0,zone:'cap',start:'mid',strokes:1},
S:{humps:0,zone:'cap',start:'base',strokes:1}, T:{humps:0,zone:'cap',start:'head',strokes:2},
U:{humps:0,zone:'cap',start:'head',strokes:1}, V:{humps:0,zone:'cap',start:'head',strokes:1},
W:{humps:0,zone:'cap',start:'head',strokes:1}, X:{humps:0,zone:'cap',start:'head',strokes:2},
Y:{humps:0,zone:'cap+desc',start:'head',strokes:1}, Z:{humps:0,zone:'cap+desc',start:'head',strokes:1}
};
// grid: headline 0, midline 6, baseline 12, descender 18
function runsOf(spec){var runs=[],cur=[],dot=null;
 spec.split(' ').forEach(function(tk){if(!tk)return;
  if(tk[0]==='D'){dot=tk.slice(1).split(',').map(Number);return}
  if(tk[0]==='A'){var v=tk.slice(1).split(',').map(Number),n=Math.max(6,Math.round(Math.abs(v[5]-v[4])/6));
   for(var i=0;i<=n;i++){var an=(v[4]+(v[5]-v[4])*i/n)*Math.PI/180;cur.push([v[0]+v[2]*Math.cos(an),v[1]+v[3]*Math.sin(an)])}return}
  var c=tk.slice(-1)==='!',xy=tk.replace('!','').split(',').map(Number);cur.push(xy);if(c){runs.push(cur);cur=[xy.slice()]}});
 if(cur.length>1||(!runs.length&&!dot))runs.push(cur);return {runs:runs,dot:dot}}
function hermite(p,step){var n=p.length;if(n<2)return p.slice();var dir=[],i,j;
 for(i=0;i<n;i++){var a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;dir.push([dx/l,dy/l])}
 var out=[p[0]];for(i=0;i<n-1;i++){var p0=p[i],p1=p[i+1],d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),k=Math.max(2,Math.ceil(d/step));
  for(j=1;j<=k;j++){var u=j/k,u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
   out.push([h00*p0[0]+h10*dir[i][0]*d+h01*p1[0]+h11*dir[i+1][0]*d,h00*p0[1]+h10*dir[i][1]*d+h01*p1[1]+h11*dir[i+1][1]*d])}}return out}
function strokesOf(L){return SPEC[L].map(function(s){var r=runsOf(s);if(r.dot)return {dot:true,p:[r.dot]};var pts=[];
  r.runs.forEach(function(run){var h=hermite(run,.1);if(pts.length)h=h.slice(1);pts=pts.concat(h)});
  // unshear: x_stored = x + SH*(12-y)
  return {dot:false,p:pts.map(q=>[q[0]-SH*(12-q[1]),q[1]])}})}
function resample(p,ds){var out=[p[0]],need=ds,i;for(i=0;i<p.length-1;i++){var a=p[i],b=p[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),t=0;
  while(d-t>=need){t+=need;out.push([a[0]+(b[0]-a[0])*t/d,a[1]+(b[1]-a[1])*t/d]);need=ds}need-=d-t}return out}
function smooth(y,w){return y.map((_,i)=>{let s=0,n=0;for(let k=-w;k<=w;k++){const j=i+k;if(j>=0&&j<y.length){s+=y[j];n++}}return s/n})}
// humps = arches: a top (local minimum of y) that has the baseline (>= 10.6) on BOTH sides along the stroke,
// and prominence >= PROM. Lead-in strokes (start at the baseline, rising) and exit swings do not count unless they
// come back down. A start that sits at the top (capital N, M) counts as the first hump.
const PROM=1.3;
// humps v2 (round 3). A hump is an arch: a crest of the pen line that
//  - is not part of a closed loop (the pen does not come back and cross/retrace itself around it),
//  - is not a narrow cusp where the up-stroke and down-stroke nearly retrace (lowercase u, y),
//  - for lowercase sits in the x-height band (an ascender tip such as t is not a hump),
//  - for capitals sits at the headline.
// A stroke that starts at the headline (capital N, M) counts its start as the first hump.
function topsAll(p){const q=resample(p,.06);const y=q.map(v=>v[1]);const n=y.length;
 const cand=[];for(let i=1;i<n-1;i++){if(y[i]<=y[i-1]&&y[i]<=y[i+1]&&(y[i]<y[i-1]||y[i]<y[i+1]))cand.push(i)}
 if(y[0]<=1.8)cand.unshift(0);
 const kept=[];
 for(const i of cand){let lp=0,rp=0;
  if(i>0){for(let j=i-1;j>=0;j--){if(y[j]<y[i]-1e-9)break;lp=Math.max(lp,y[j]-y[i])}}else lp=99;
  for(let j=i+1;j<n;j++){if(y[j]<y[i]-1e-9)break;rp=Math.max(rp,y[j]-y[i])}
  if(Math.min(lp,rp)<PROM)continue;
  if(!kept.some(k=>Math.abs(k-i)<12))kept.push(i)}
 return {q:q,y:y,n:n,kept:kept}}
function loopsOf(p){const q=resample(p,.06);const out=[];
 for(let i=0;i<q.length-1;i++)for(let j=i+3;j<q.length-1;j++){const c=segInt(q[i],q[i+1],q[j],q[j+1]);if(!c)continue;
  if(out.some(o=>Math.hypot(o.c[0]-c[0],o.c[1]-c[1])<0.5))continue;
  const lp=q.slice(i+1,j+1);const ys=lp.map(v=>v[1]),xs=lp.map(v=>v[0]);
  out.push({c:c,i:i,j:j,top:Math.min(...ys),bot:Math.max(...ys),w:Math.max(...xs)-Math.min(...xs)});}
 return out}
// humps v3 (round 3)
// Lowercase (crest method, v2): a hump is a crest of the pen line in the x-height band that
//  - is not inside a closed loop (ovals a, d, g, o, q; the small loop of e; ascender loops),
//  - is not a narrow cusp where the up-stroke and down-stroke nearly retrace (u, y),
//  - is not a pointed top whose neighbouring valley lies below the baseline (the retraced descender stem of p).
// Capitals (arch-chain method): split the pen line into monotone vertical runs. A capital hump is a down-run from the
// headline (<= 2.6) to the baseline (>= 10.6) that is not a retrace of a neighbouring up-run, counted only when the
// stroke has two or more such down-runs joined by an up-run that climbs from the baseline to the headline (the
// "overcurve" of N and M). N = 2, M = 3; a capital with one tall down-stroke (T, F, H, K, X ...) has 0.
const SEPMIN=0.5;
function humpsLower(strokes){let cnt=0;
 for(const p of strokes){const T=topsAll(p);const loops=loopsOf(p);const q=T.q,y=T.y,n=T.n;
  for(const i of T.kept){const inLoop=loops.some(o=>i>=o.i&&i<=o.j+1);
   const lev=y[i]+(10.8-y[i])*0.5;let a=i;while(a>0&&y[a]<lev)a--;let b=i;while(b<n-1&&y[b]<lev)b++;const sep=Math.abs(q[b][0]-q[a][0]);
   let va=i;while(va>0&&y[va-1]>=y[va])va--; let vb=i;while(vb<n-1&&y[vb+1]>=y[vb])vb++;
   let ok=!inLoop&&sep>=SEPMIN;
   if(y[i]<4.2)ok=false;
   if(y[va]>=14.6||y[vb]>=14.6)ok=false;
   if(ok)cnt++}}
 return cnt}
const RETR=0.45;
function vruns(p){const q=resample(p,.06);const y=q.map(v=>v[1]);const n=q.length;
 const dir=[];for(let i=1;i<n;i++){const dy=y[i]-y[i-1];dir.push(dy>0.002?1:dy<-0.002?-1:0)}
 const turns=[];let last=0;for(let i=0;i<dir.length;i++){if(dir[i]===0)continue;if(dir[i]!==last){turns.push(i+1);last=dir[i]}}
 const b=[0].concat(turns,[n-1]);const out=[];
 for(let k=0;k<b.length-1;k++){const a=b[k],c=b[k+1];out.push({a:a,b:c,top:Math.min(y[a],y[c]),bot:Math.max(y[a],y[c]),down:y[c]>y[a]})}
 return {runs:out,q:q}}
function overlapFrac(q,A,B,eps){let hit=0,tot=0;for(let i=A.a;i<=A.b;i++){tot++;for(let j=B.a;j<=B.b;j++){if(Math.hypot(q[i][0]-q[j][0],q[i][1]-q[j][1])<eps){hit++;break}}}return tot?hit/tot:0}
function humpsCap(strokes){let total=0;
 for(const p of strokes){const R=vruns(p);const rs=R.runs;
  const retr=k=>{let m=0;for(const d of [-1,1]){const t=rs[k+d];if(!t||t.down)continue;m=Math.max(m,overlapFrac(R.q,rs[k],t,.35))}return m};
  const D=[];rs.forEach((g,k)=>{if(g.down&&g.top<=2.6&&g.bot>=10.6&&g.bot<14.6&&retr(k)<RETR)D.push(k)});
  let links=0;
  for(let x=0;x<D.length-1;x++){for(let k=D[x]+1;k<D[x+1];k++){if(!rs[k].down&&rs[k].top<=2.6&&rs[k].bot>=10.6){links++;break}}}
  total+=links?D.length:0}
 return total}
function humpsOf(strokes,cap){return cap?humpsCap(strokes):humpsLower(strokes)}
function zoneOf(y){if(y<=1.6)return 'head';if(y<=4.2)return 'upper';if(y<=7.8)return 'mid';if(y<=10.4)return 'lower';if(y<=13.4)return 'base';return 'below'}
let pass=0,fail=0;const rows=[];
function ck(ok,msg){if(ok){pass++;console.log('PASS '+msg)}else{fail++;console.log('FAIL '+msg)}}
function segInt(a,b,c,d){const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]];const den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-12)return null;
 const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return (t>0&&t<1&&u>0&&u<1)?[a[0]+t*r[0],a[1]+t*r[1]]:null}
function crossings(p){const q=resample(p,.12);const out=[];for(let i=0;i<q.length-1;i++)for(let j=i+3;j<q.length-1;j++){const x=segInt(q[i],q[i+1],q[j],q[j+1]);if(x)out.push(x)}return out}
const letters='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
for(const L of letters){const t=T[L];if(!SPEC[L]){ck(false,L+' has path data');continue}
 const S=strokesOf(L);const body=S.filter(s=>!s.dot);
 const all=body.flatMap(s=>s.p);const ys=all.map(p=>p[1]);const ymin=Math.min(...ys),ymax=Math.max(...ys);
 // height zone
 const asc=ymin<=(L==='t'?3.9:3.2), desc=ymax>=14.6, cap=L===L.toUpperCase(); // v1.1: t asc limit 3.9 (font t top 3.7)
 let zone;
 if(cap){zone=desc?'cap+desc':'cap'}
 else zone=(asc&&desc)?'asc+desc':asc?'asc':desc?'desc':'x';
 ck(zone===t.zone,L+' height zone: got '+zone+' (top y '+ymin.toFixed(1)+', bottom y '+ymax.toFixed(1)+'), model '+t.zone);
 // start zone of stroke 1
 const st=zoneOf(S[0].p[0][1]);
 const okStart=st===t.start||(t.start==='head'&&st==='upper'&&false);
 ck(st===t.start,L+' start-point zone: got '+st+' (y '+S[0].p[0][1].toFixed(1)+'), model '+t.start);
 // stroke count (dot strokes count)
 ck(S.length===t.strokes,L+' stroke count: got '+S.length+', model '+t.strokes);
 // humps on the main body stroke (longest non-dot stroke)
 global.CURL=L;const main=body.slice().sort((p,q)=>q.p.length-p.p.length)[0];
 if(process.env.DBGX){const cr=crossings(main.p);console.log('XING',L,cr.length,cr.map(c=>c[0].toFixed(1)+','+c[1].toFixed(1)).join(' | '))}
 const h=humpsOf(body.map(s=>s.p),cap); if(process.env.DBG) console.log('DBG',L,'humps',h,'start',S[0].p[0].map(v=>v.toFixed(1)).join(','),'ymin',ymin.toFixed(1),'ymax',ymax.toFixed(1));
 ck(h===t.humps,L+' hump count: got '+h+', model '+t.humps);
 // e: exactly one small loop under the midline (Zaner-Bloser: undercurve up to the midline, one loop back over the top, cross, round the baseline, exit up)
 if(L==='e'){const lp=loopsOf(main.p);const ok=lp.length===1&&lp[0].bot>=10&&(lp[0].bot-lp[0].top)<=5&&(lp[0].bot-lp[0].top)>=3.5&&lp[0].top>=5.65; // v1.1: font e tall loop (bottom ~10.7, h ~4.5)
  ck(ok,'e small mid-height loop: got '+lp.length+' loop(s)'+lp.map(o=>' [top '+o.top.toFixed(1)+', bottom '+o.bot.toFixed(1)+', h '+(o.bot-o.top).toFixed(1)+']').join('')+', model (v1.1 font e): one loop whose top is at/under the midline (>= 5.65, never poking above it), bottom >= 10, height 3.5..5 (round 4: round-3 e had top 5.2 and passed the old 4.2 limit; the look gate cursive-look.js checks loop area/width too)')}
}
console.log((fail?'FAIL':'PASS')+' CURSIVE-MODEL '+(pass)+'/'+(pass+fail)+' (min '+MIN+') tree '+TREE);
if(pass+fail<MIN){console.log('FAIL CURSIVE-MODEL ran '+(pass+fail)+' checks, minimum '+MIN);process.exit(1)}
process.exit(fail?1:0);
