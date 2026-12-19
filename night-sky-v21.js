/* night-sky-v21.js (Lamplight test build night-sky-v21 / r71): Night Sky v2.1 CSS-only motion + real-magnitude starlight.
   Studio built it, Watchtower passed video QA, Ignacio approved it (Art Director relay, 2026-12-19). Needs night-sky-v21.css.
   What it does: the Star Friend page card (luStarHTML111 -> v112's skyStarHTML112) gets its 240x240 figure redrawn, from sky/constellations.min.json (q[i][2] = magnitude)
   with <g class="ns-fig ns-f1|2|3"> around the outline, lines, stars, gleams and star-name labels (not the sky rect, not the card text).
   Star size, base opacity, soft radial halo, astronomical tint and the anchor 4-point gleam all come from the real magnitude;
   capL() trims any gleam arm that would touch a neighbouring star and drops gleams shorter than 5 units.
   The 100x100 tiles, the Night Sky map figures and the companion-stage art are unchanged (static, they do not go through the card).
   Generic over whatever is in sky/constellations.min.json (no hard-coded list). Noctua (no lines) keeps the old art.
   ES5 only (iOS 15). No fetch, no storage, no voices, no new text. Wrap mark: _lpNightSky21 on luStarHTML111. If anything is missing the old art is kept. */
(function(root){
'use strict';
var MARK='_lpNightSky21';
var W=240,H=240,PAD=28,INK='#f6efe0',LINE='#e6b454';
var WARM=['antares','aldebaran','betelgeuse','arcturus','alphard','elnath'];
var COOL=['sirius','deneb','vega','regulus','rigel','altair','spica','mirzam','shaula','alnitak'];
var TINTS=['ns-t-gold','','','ns-t-cool'];

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
 var prev=obj&&obj[name];
 if(typeof prev!=='function')return false;
 if(hasMark(prev,mark))return true;
 var next=make(prev);
 try{var ks=Object.keys(prev);for(var i=0;i<ks.length;i++){try{next[ks[i]]=prev[ks[i]]}catch(e){}}}catch(e){}
 next[mark]=1;next._lpPrev=prev;obj[name]=next;
 return true;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function f2(n){return n.toFixed(2)}

/* Real-magnitude scaling: t = 0..1 from m = q[i][2] (Sirius -1.44 -> ~1, mag 4.5 -> ~0). Lower magnitude = brighter. */
function tOf(m){return Math.max(0,Math.min(1,(4.6-m)/(4.6+1.5)))}
function rOf(m){return 0.9+4.6*Math.pow(tOf(m),1.25)}
/* v2.1 neighbour clearance (Studio cap_snippet_v2_1.js): shorten a gleam arm so it stops before any star sitting on its axis; drop the gleam if shorter than 5 */
function hw(d,len,rn){return (0.1*len+0.7)*Math.pow(Math.max(0,1-d/len),2)+rn+0.6}
function capL(pos,p){
 var L=5+10.5*tOf(p.m);
 for(var i=0;i<pos.length;i++){var o=pos[i];if(o===p)continue;
  var dx=Math.abs(o.x-p.x),dy=Math.abs(o.y-p.y),rn=rOf(o.m);
  if(dx<=L&&dy<=hw(dx,L,rn))L=Math.min(L,dx-rn-1.2);
  if(dy<=L&&dx<=hw(dy,L,rn))L=Math.min(L,dy-rn-1.2);
 }
 return L;
}

/* v112 keeps its helpers private: read the figure list from SkyTonightUI.SKY112 (star cleanup already pruned it) */
function figOf(id){
 try{
  var S=root.SkyTonightUI&&root.SkyTonightUI.SKY112,c=S&&S.figs&&S.figs.c;
  if(!c)return null;
  for(var i=0;i<c.length;i++){var f=c[i],fid=(f&&f.i)?String(f.i).toLowerCase():(f&&!f.i?'noc':'');if(fid===id)return f}
 }catch(e){}
 return null;
}
function isMeta(id){try{return typeof STAR_META111==='object'&&!!STAR_META111[id]}catch(e){return false}}
function hashOf(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0}return Math.abs(h)}

/* star-name labels: same rule the page used before (named stars of magnitude 2.5 or brighter, plus Arneb) */
function labelsFor(id,q,rows){
 var out={},k,i;
 if(rows){
  for(k=0;k<rows.length;k++){if(rows[k]&&rows[k].name&&rows[k].mag<=2.5)out[k]=rows[k].name}
  return out;
 }
 var S=root.SkyTonightUI&&root.SkyTonightUI.SKY112,st=S&&S.stars;
 var cat=st&&st.q||[],nm=st&&st.nm||[],byIdx={};
 for(i=0;i<nm.length;i++){byIdx[nm[i][1]]=nm[i][0]}
 for(k=0;k<q.length;k++){
  var name='';
  for(i=0;i<cat.length;i++){
   if(Math.abs(cat[i][0]-q[k][0])<0.05&&Math.abs(cat[i][1]-q[k][1])<0.05){name=byIdx[i]||'';break}
  }
  if(name&&(q[k][2]<=2.5||name==='Arneb'))out[k]=name;
 }
 return out;
}

/* Star source. Companion friends (STAR_META111: Dragon, Phoenix, Lyre, Fly, animals) keep the star rows and lines the page already drew
   (Professor Pi's figure data: same HYG magnitudes and places as constellations.min.json; the Fly keeps its two outline stars).
   Every other constellation comes straight from sky/constellations.min.json (q[i] = [ra, dec, magnitude, x, y]). */
function srcOf(id){
 if(!figOf(id))return null; /* pruned or not loaded: keep the old art */
 var i;
 if(isMeta(id)&&typeof starFigureData111==='function'){
  var d=starFigureData111(id);
  if(d&&d.rows&&d.rows.length){var q=[];for(i=0;i<d.rows.length;i++){q.push([0,0,+d.rows[i].mag,+d.rows[i].x,+d.rows[i].y])}return {q:q,l:d.lines||[],rows:d.rows}}
 }
 var f=figOf(id);
 return f&&f.q?{q:f.q,l:f.l||[],rows:null}:null;
}
/* old = the card figure the page already drew: keeps its aria-label, size and reduce flag */
function build(id,old){
 id=String(id||'').toLowerCase();
 if(!id||id==='noc')return '';
 var vb=/<svg class="starSky111" viewBox="0 0 (\d+) (\d+)" width="([^"]*)" height="([^"]*)" role="img" aria-label="([^"]*)"/.exec(old);
 if(!vb||+vb[1]!==W||+vb[2]!==H)return '';
 var opt={width:vb[3],height:vb[4],label:vb[5],labels:true};
 var f=srcOf(id);
 if(!f||!f.q.length||!f.l.length)return '';
 var q=f.q,lns=f.l,i,k,p;
 var rd=/data-reduce="(\d)"/.exec(old),reduce=rd?rd[1]==='1':false,pad=PAD;
 var gid='nsHalo21'+id;
 var pos=[];
 for(k=0;k<q.length;k++){pos.push({x:pad+(+q[k][3]||0)*(W-2*pad),y:pad+(+q[k][4]||0)*(H-2*pad),m:+q[k][2],k:k})}
 var order=pos.slice().sort(function(a,b){return a.m-b.m||a.k-b.k});
 var heroN=q.length>=6?2:1,hero={};
 for(i=0;i<heroN&&i<order.length;i++){if(order[i].m<(i===0?3.6:2.6)||order[i].m<2.0)hero[order[i].k]=1}
 var labels=labelsFor(id,q,f.rows);
 /* lines: draw-in (starDraw111) then shimmer (nsLine): two delays, the second starts when the draw ends */
 var nL=lns.length,step=nL?Math.min(1.1,7/nL):0,lines='';
 for(i=0;i<nL;i++){
  var a=pos[lns[i][0]],b=pos[lns[i][1]];if(!a||!b)continue;
  var dl=reduce?0:i*step;
  lines+='<path class="starLine111" pathLength="1" d="M'+f2(a.x)+' '+f2(a.y)+' L'+f2(b.x)+' '+f2(b.y)+'" stroke="'+LINE+'" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" style="animation-delay:'+dl.toFixed(2)+'s,'+(dl+9.5).toFixed(2)+'s"/>';
 }
 var nb=0,nd=0,nh=0,stars='';
 for(i=0;i<pos.length;i++){
  p=pos[i];
  var t=tOf(p.m),r=rOf(p.m),core=0.55+0.45*Math.pow(t,0.6);
  var hr=r*2.0+5.5*t,ho=0.13+0.24*t;
  var tier=p.m<1.8?'ns-a':(p.m<=3.2?'ns-m':'ns-d');
  var g=tier==='ns-d'?'ns-s'+((nd++%4)+1):'ns-g'+((nb++%4)+1);
  var nm=(labels[p.k]||'').toLowerCase(),tint;
  if(WARM.indexOf(nm)>=0)tint='ns-t-amber';
  else if(COOL.indexOf(nm)>=0)tint='ns-t-cool';
  else if(hero[p.k]&&p.m<=2.3&&!nm)tint='ns-t-amber';
  else tint=TINTS[p.k%4];
  var gl='';
  if(p.m<1.8||hero[p.k]){
   var L=capL(pos,p);
   if(L>=5){
    var qq=0.1*L+0.7,x=p.x,y=p.y;
    gl='<path class="ns-gleam ns-c'+((nh++%3)+1)+'" fill="#fff6d8" d="M'+f2(x)+' '+f2(y-L)+'Q'+f2(x+qq)+' '+f2(y-qq)+' '+f2(x+L)+' '+f2(y)+'Q'+f2(x+qq)+' '+f2(y+qq)+' '+f2(x)+' '+f2(y+L)+'Q'+f2(x-qq)+' '+f2(y+qq)+' '+f2(x-L)+' '+f2(y)+'Q'+f2(x-qq)+' '+f2(y-qq)+' '+f2(x)+' '+f2(y-L)+'Z"/>';
   }
  }
  stars+='<g class="starDot111 '+tier+' '+g+(tint?' '+tint:'')+'"><circle cx="'+f2(p.x)+'" cy="'+f2(p.y)+'" r="'+f2(r)+'" fill="'+INK+'" opacity="'+f2(core)+'"/><circle cx="'+f2(p.x)+'" cy="'+f2(p.y)+'" r="'+f2(hr)+'" fill="url(#'+gid+')" opacity="'+f2(ho)+'"/>'+gl+'</g>';
 }
 var labs='';
 for(i=0;i<pos.length;i++){
  p=pos[i];
  if(labels[p.k])labs+='<text x="'+(p.x+4.2+4*tOf(p.m)).toFixed(1)+'" y="'+(p.y-3.2).toFixed(1)+'" font-size="8.6" fill="'+INK+'" opacity=".85">'+esc(labels[p.k])+'</text>';
 }
 /* companion outline (Dragon, Phoenix, Lyre, Fly...): same art the page drew before, now floating with the figure */
 var outline='';
 if(isMeta(id)&&typeof starCreatureOutline111==='function'&&typeof starFigureData111==='function'){
  try{var data=starFigureData111(id);if(data)outline=starCreatureOutline111(id,data,W,H,pad)||''}catch(e){outline=''}
 }
 var defs='<defs><radialGradient id="'+gid+'"><stop offset="0" stop-color="'+LINE+'" stop-opacity="1"/><stop offset=".45" stop-color="'+LINE+'" stop-opacity=".45"/><stop offset="1" stop-color="'+LINE+'" stop-opacity="0"/></radialGradient></defs>';
 var bg='<rect width="'+W+'" height="'+H+'" fill="#120e18" rx="0"/>';
 return '<svg class="starSky111" viewBox="0 0 '+W+' '+H+'" width="'+(opt.width||W)+'" height="'+(opt.height||H)+'" role="img" aria-label="'+opt.label+'">'+defs+
  '<g class="constel starTrace111'+(reduce?' reduce111':'')+'" data-starfig="'+esc(id)+'" data-reduce="'+(reduce?'1':'0')+'" data-lines="'+nL+'" data-nsv="21">'+bg+
  '<g class="ns-fig ns-f'+(hashOf(id)%3+1)+'">'+outline+lines+stars+labs+'</g></g></svg>';
}

/* the figure is the only <svg class="starSky111"> in the page string; swap it, leave everything else (title, facts, story, Back) as v112 wrote it */
function swap(id,html){
 if(typeof html!=='string')return html;
 var a=html.indexOf('<svg class="starSky111"');if(a<0)return html;
 var b=html.indexOf('</svg>',a);if(b<0)return html;
 var next=build(id,html.slice(a,b+6));
 return next?html.slice(0,a)+next+html.slice(b+6):html;
}
function install(){
 wrapFn(root,'luStarHTML111',MARK,function(prev){
  return function(id){
   var h=prev.apply(this,arguments);
   try{return swap(id,h)}catch(e){return h}
  };
 });
}
install();
root.NightSky21={tOf:tOf,rOf:rOf,capL:capL,swap:swap};
})(typeof window!=='undefined'?window:this);
