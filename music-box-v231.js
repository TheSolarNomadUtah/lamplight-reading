/* Lamplight Bedtime Glow Acoustic Timbre & Song-Craft Kit v1 (Curator, 2026-12-21). CC0: original code, no samples, no voice, no network.
   ES5, Web Audio (AudioContext or webkitAudioContext). Every note is rendered by pure JS (render()) into a buffer, then played through
   a master gain + low-pass + safety compressor, so Node (verify_render.js) hears exactly what the device renders. */
(function(root){
'use strict';
var SR=22050,PI2=6.283185307179586,BT={SR:SR,version:'bt1'};
var T=BT.TIMBRES={
 comb:{name:'Brass Music-Box Comb',kind:'add',peak:.7,attack:.010,dur:3.2,knock:.05,
  p:[[1,1,3],[2.004,.32,1.8],[3.012,.1,1.1],[4.03,.05,.8],[6.27,.06,.4]],body:[[250,1.6,.3],[520,1.3,.18]]},
 kalimba:{name:'Warm Wooden Kalimba',kind:'add',peak:.7,attack:.009,dur:2.6,knock:.22,
  p:[[1,1,1.6],[2.01,.12,.8],[5.4,.07,.3],[9.2,.02,.15]],body:[[300,1.8,.5],[640,1.2,.22]]},
 celesta:{name:'Felt Celesta',kind:'add',peak:.7,attack:.012,dur:3,knock:.02,
  p:[[1,1,2.4],[2,.3,1.5],[3.99,.09,1],[5.97,.03,.5]],body:[[400,1.2,.15]]},
 harp:{name:'Soft Harp Pluck',kind:'ks',peak:.7,attack:.012,dur:3.4,damp:.9955,bright:.2,body:[[200,1.5,.4]]},
 ambient:{name:'Gentle Rain, Wind and Low Drone',kind:'amb',peak:.3,attack:2,dur:8,rain:1,wind:.7,drone:.5}
};
BT.MODES={day:{fc:5200,q:.6,gain:.8,att:0,tempo:1},glow:{fc:1800,q:.5,gain:.5,att:.006,tempo:.85}};
BT.SCALES={penta:[0,2,4,7,9],sus:[0,2,5,7,9],lyd5:[0,2,4,6,9],hira:[0,2,3,7,8]};
BT.mtof=function(m){return 440*Math.pow(2,(m-69)/12)};
function rng(s){s=s>>>0||1;return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
function biq(type,fc,q,sr){var w=PI2*fc/sr,c=Math.cos(w),a=Math.sin(w)/(2*q),b0,b1,b2,a0=1+a;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0}else{b0=a;b1=0;b2=-a}
 return{b0:b0/a0,b1:b1/a0,b2:b2/a0,a1:-2*c/a0,a2:(1-a)/a0}}
function run(x,k){var y=new Float32Array(x.length),x1=0,x2=0,y1=0,y2=0,i,v;
 for(i=0;i<x.length;i++){v=k.b0*x[i]+k.b1*x1+k.b2*x2-k.a1*y1-k.a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
BT.lowpass=function(x,fc,q,sr){return run(x,biq('lp',fc,q||.7,sr||SR))};
function addBody(x,body){var out=new Float32Array(x.length),i,j,y;for(i=0;i<x.length;i++)out[i]=x[i];
 for(j=0;j<body.length;j++){y=run(x,biq('bp',body[j][0],body[j][1],SR));for(i=0;i<x.length;i++)out[i]+=y[i]*body[j][2]}return out}
function finish(x,tm,extraAtt,peak){var n=x.length,i,A=Math.max(.008,tm.attack+(extraAtt||0))*SR,F=.06*SR,m=0,dc=0,p=0,y=0,v,s;
 for(i=0;i<n;i++){s=i<A?.5-.5*Math.cos(Math.PI*i/A):1;if(i>n-F)s*=.5+.5*Math.cos(Math.PI*(i-(n-F))/F);x[i]*=s}
 for(i=0;i<n;i++){v=x[i];y=v-p+.995*y;p=v;x[i]=y;if(Math.abs(y)>m)m=Math.abs(y)}
 s=m>0?(peak||tm.peak)/m:1;for(i=0;i<n;i++)x[i]*=s;return x}
function additive(tm,f,glow){var n=Math.floor(SR*tm.dur),x=new Float32Array(n),j,i,r,a,t60,k,c,y1,y2,y0,d,pf=Math.pow(261.63/f,.35),R=rng(7);
 for(j=0;j<tm.p.length;j++){r=tm.p[j][0];if(f*r>9000)continue;a=tm.p[j][1];t60=Math.max(.25,tm.p[j][2]*pf);d=6.9078/(t60*SR);
  k=PI2*f*r/SR;c=2*Math.cos(k);y1=-Math.sin(k);y2=-Math.sin(2*k);
  for(i=0;i<n;i++){y0=c*y1-y2;y2=y1;y1=y0;x[i]+=a*y0*Math.exp(-d*i)}}
 if(tm.knock){var nz=new Float32Array(Math.floor(SR*.05));for(i=0;i<nz.length;i++)nz[i]=(R()*2-1)*Math.exp(-i/(SR*.012));
  nz=BT.lowpass(nz,700,.7);for(i=0;i<nz.length;i++)x[i]+=nz[i]*tm.knock*3}
 return x}
function karplus(tm,f){var S2=SR*2,n2=Math.floor(S2*tm.dur),x=new Float32Array(Math.floor(SR*tm.dur)),D=S2/f-.5,L=Math.ceil(D)+3,b=new Float32Array(L),R=rng(11),w=Math.ceil(D),i,p,v,pv=0,o,g=1-(1-tm.damp)*Math.pow(f/261.63,.5),lp=0,e,i0,fr,y1=0,y2;
 var q=Math.floor(w*.2),m=0;for(i=0;i<w;i++){e=R()*2-1;lp+=tm.bright*(e-lp);b[i]=(i<q?i/q:(w-i)/(w-q))+lp*.35;m+=b[i]}for(i=0;i<w;i++)b[i]-=m/w;
 for(i=0;i<n2;i++){p=w-D;if(p<0)p+=L;i0=Math.floor(p);fr=p-i0;v=b[i0%L]*(1-fr)+b[(i0+1)%L]*fr;
  o=.5*(v+pv)*g;pv=v;b[w%L]=o;w=(w+1)%L;if(i&1)x[i>>1]=.5*(o+y1);y1=o}
 return x}
function ambient(tm){var n=SR*tm.dur,m=SR,x=new Float32Array(n+m),R=rng(5),i,v,t,q,wl=0,r=0,rl;
 for(i=0;i<n+m;i++){t=i/SR;v=R()*2-1;rl=(r=r+.22*(v-r));
  q=.75+.15*Math.sin(PI2*t/4)+.1*Math.sin(PI2*t*3/8);
  wl+=(.012+.01*Math.sin(PI2*t/8))*(v-wl);
  x[i]=tm.rain*.55*q*rl+tm.wind*(.5+.5*Math.sin(PI2*t/8))*.7*wl*6+tm.drone*.08*(Math.sin(PI2*110*t)+.6*Math.sin(PI2*164.81*t)+.3*Math.sin(PI2*220.5*t))*(.8+.2*Math.sin(PI2*t/4))}
 var y=new Float32Array(n),h,mu=0;for(i=0;i<n;i++){y[i]=x[i];if(i<m){h=.5-.5*Math.cos(Math.PI*i/m);y[i]=x[i]*h+x[n+i]*(1-h)}mu+=y[i]}
 mu/=n;for(i=0;i<n;i++)y[i]-=mu;return y}
BT.render=function(name,midi,o){o=o||{};var tm=T[name],f=BT.mtof(midi),x;
 if(tm.kind==='amb'){x=ambient(tm);var m=0,i,s;for(i=0;i<x.length;i++)if(Math.abs(x[i])>m)m=Math.abs(x[i]);s=tm.peak/m;for(i=0;i<x.length;i++)x[i]*=s;return x}
 x=tm.kind==='ks'?karplus(tm,f):additive(tm,f);
 if(tm.body)x=addBody(x,tm.body);
 return finish(x,tm,o.glow?BT.MODES.glow.att:0)};
BT.parse=function(str){var t=str.split(' '),out=[],b=0,i,p;for(i=0;i<t.length;i++){p=t[i].split(':');if(p[0]==='r'){b+=+p[1]}else{out.push({t:b,m:+p[0],d:+p[1]});b+=+p[1]}}return out};
BT.snap=function(m,scale,root){var s=BT.SCALES[scale]||scale,best=m,bd=99,o,i,c;for(o=-2;o<=9;o++)for(i=0;i<s.length;i++){c=root%12+12*o+s[i];if(Math.abs(c-m)<bd){bd=Math.abs(c-m);best=c}}return best};
BT.degree=function(i,scale,root,low){var s=BT.SCALES[scale]||scale,n=s.length,o=Math.floor(i/n);return low+root%12+s[((i%n)+n)%n]+12*o};
BT.fromX=function(x,scale,root,low,count){x=Math.max(0,Math.min(.9999,x));return BT.degree(Math.floor(x*count),scale,root,low)};
BT.tapVelocity=function(y,glow){y=Math.max(0,Math.min(1,y));return(.35+.3*y)*(glow?.8:1)};
BT.ctx=null;
BT.init=function(){if(BT.ctx)return BT.ctx;var C=root.AudioContext||root.webkitAudioContext;if(!C)return null;var c=new C(),m=BT.MODES.day;
 BT.ctx=c;BT.cache={};BT.mode='day';BT.master=c.createGain();BT.lp=c.createBiquadFilter();BT.comp=c.createDynamicsCompressor();
 BT.lp.type='lowpass';BT.lp.frequency.value=m.fc;BT.lp.Q.value=m.q;BT.master.gain.value=m.gain;
 BT.comp.threshold.value=-14;BT.comp.knee.value=12;BT.comp.ratio.value=10;BT.comp.attack.value=.01;BT.comp.release.value=.25;
 BT.master.connect(BT.lp);BT.lp.connect(BT.comp);BT.comp.connect(c.destination);return c};
BT.setMode=function(mode,secs){var c=BT.init(),m=BT.MODES[mode]||BT.MODES.day,t=c.currentTime,k=(secs||2)/3;BT.mode=mode;
 BT.lp.frequency.setTargetAtTime(m.fc,t,k);BT.master.gain.setTargetAtTime(m.gain,t,k)};
BT.dim=function(level,secs){var c=BT.init();BT.master.gain.setTargetAtTime(Math.max(0,Math.min(.8,level)),c.currentTime,(secs||4)/3)};
BT.buffer=function(name,midi){var key=name+midi+BT.mode,c=BT.init(),b=BT.cache[key],x;
 if(!b){x=BT.render(name,midi,{glow:BT.mode==='glow'});b=c.createBuffer(1,x.length,SR);if(b.copyToChannel)b.copyToChannel(x,0,0);else b.getChannelData(0).set(x);BT.cache[key]=b}return b};
BT.note=function(name,midi,vel,when){var c=BT.init();if(!c)return null;if(c.state==='suspended'&&c.resume)c.resume();
 var s=c.createBufferSource(),g=c.createGain(),t=Math.max(when||0,c.currentTime);s.buffer=BT.buffer(name,midi);g.gain.value=Math.min(.85,vel==null?.6:vel);
 s.connect(g);g.connect(BT.master);s.start(t);return s};
BT.play=function(name,song,opt){opt=opt||{};var c=BT.init(),ev=BT.parse(song.notes),sec=60/(song.bpm*BT.MODES[BT.mode].tempo*(opt.tempo||1)),i=0,t0=c.currentTime+.15,h,stop=false;
 function tick(){if(stop)return;var now=c.currentTime;while(i<ev.length&&t0+ev[i].t*sec<now+.5){BT.note(name,ev[i].m,.5,t0+ev[i].t*sec);i++}
  if(i<ev.length)h=setTimeout(tick,120);else if(opt.onend)h=setTimeout(opt.onend,ev[i-1].d*sec*1000+1500)}
 tick();return{stop:function(){stop=true;clearTimeout(h)}}};
BT.ambient=function(on,secs){var c=BT.init();if(BT.amb&&BT.amb.on===on)return;secs=secs||3;
 if(on){var b=BT.cache.amb||(BT.cache.amb=(function(){var x=BT.render('ambient',60),q=c.createBuffer(1,x.length,SR);q.getChannelData(0).set(x);return q})()),s=c.createBufferSource(),g=c.createGain();
  s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(1,c.currentTime,secs/3);s.connect(g);g.connect(BT.lp);s.start(0);BT.amb={on:true,s:s,g:g}}
 else if(BT.amb){var a=BT.amb;a.g.gain.setTargetAtTime(0,c.currentTime,secs/3);setTimeout(function(){try{a.s.stop()}catch(e){}},secs*1000+300);BT.amb={on:false}}};
if(typeof module!=='undefined'&&module.exports)module.exports=BT;else root.BedtimeTimbres=BT;
})(this);


/* ---- Lamplight r115 Music Box & Sound integration (Builder, 2026-12-23) ----
   Curator's bedtime-timbres.js (CC0) is byte-for-byte above. Six verified public-domain songs from
   music-box-data-pd1-candidate.js (Brother John, By the Light of the Moon, Cherry Blossoms, Londonderry Air,
   Santa Lucia, Silent Night) join the English Music Box. Held: Arirang and Las Mananitas (Curator: "review",
   one more check needed) and Estrellita (held). English only: Spanish Music Box stays exactly as shipped.
   New sounds (English only): Brass Music-Box Comb, Soft Harp Pluck and Gentle Rain & Wind, rendered by the kit,
   plus the kit's Warm Wooden Kalimba and Felt Celesta for the gate/API. Default stays the shipped frozenglock5 bells.
   Strict ES5, no network, no storage writes, no voice. */
(function (root) {
'use strict';
var BT = (typeof module !== 'undefined' && module.exports && module.exports.TIMBRES) ? module.exports : root.BedtimeTimbres;
var NEW = [
{id:"frerejacques",g:1,t:{en:"Brother John (Fr\u00e8re Jacques)"},by:"Traditional French (melody anonymous)",yr:"about 1780; first printed 1811",bpm:66,grp:"folk",
 cr:"Traditional French melody (anonymous), about 1780, first printed 1811 (public domain). Notes by Lamplight from a public-domain source.",
 src:"Biblioth\u00e8que nationale de France, manuscript \"Recueil de timbres de vaudevilles\" (about 1775-1785); La Cl\u00e9 du Caveau, Paris, 1811",
 m:"C4:1 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4:1 F4 G4:2 G4:.5 A4 G4 F4 E4:1 C4 G4:.5 A4 G4 F4 E4:1 C4 C4 G3 C4:2 C4:1 G3 C4:2"},
{id:"auclair",g:1,t:{en:"By the Light of the Moon (Au clair de la lune)"},by:"Traditional French (melody anonymous)",yr:"18th century; printed 1870",bpm:60,grp:"lullabies",
 cr:"Traditional French melody (anonymous), 18th century; printed by Weckerlin, 1870 (public domain). Notes by Lamplight.",
 src:"Jean-Baptiste Weckerlin, Chansons et rondes enfantines, Paris, 1870, pp. 32-33",
 m:"G4:1 G4 G4 A4 B4:2 A4 G4:1 B4 A4 A4 G4:4 G4:1 G4 G4 A4 B4:2 A4 G4:1 B4 A4 A4 G4:4 A4:1 A4 A4 A4 E4:2 E4 A4:1 G4 F#4 E4 D4:4 G4:1 G4 G4 A4 B4:2 A4 G4:1 B4 A4 A4 G4:4"},
{id:"sakura",g:1,t:{en:"Cherry Blossoms (Sakura, Sakura)"},by:"Traditional Japanese (koto melody)",yr:"1888 collection",bpm:56,grp:"folk",
 cr:"Traditional Japanese koto melody, in the Tokyo Music School collection of 1888 (public domain). Notes by Lamplight.",
 src:"Ongaku Torishirabe-gakari (arr.), S\u014dkyokush\u016b (Collection of Koto Music), Tokyo Music School, 1888",
 m:"A4:1 A4 B4:2 A4:1 A4 B4:2 A4:1 B4 C5 B4 A4 B4:.5 A4 F4:2 E4:1 C4 E4 F4 E4 E4:.5 C4 B3:2 A4:1 B4 C5 B4 A4 B4:.5 A4 F4:2 E4:1 C4 E4 F4 E4 E4:.5 C4 B3:2 A4:1 A4 B4:2 A4:1 A4 B4:2 r:.5 E4:.5 F4:2 B4:.5 A4 F4:2.75 r:.25 E4:5"},
{id:"londonderry",g:1,t:{en:"Londonderry Air (melody only)"},by:"Traditional Irish air, published by George Petrie",yr:"1855",bpm:60,grp:"lullabies",
 cr:"Traditional Irish air, published by George Petrie, The Ancient Music of Ireland, 1855 (public domain). Melody only. Notes by Lamplight.",
 src:"George Petrie, The Ancient Music of Ireland, Dublin, 1855",
 m:"B4:.5 C5 D5 E5:1.5 D5:.5 E5 A5 G5 E5 D5 C5 A4:1 r:.5 C5:.5 E5 F5 G5:1.5 A5:.5 G5 E5 C5 E5 D5:2 r:.5 B4:.5 C5 D5 E5:1.5 D5:.5 E5 A5 G5 E5 D5 C5 A4 G#4 A4 B4 C5 D5 E5:1.5 F5:.5 E5 D5 C5 D5 C5:2 r:.5 G5:.5 A5 B5 C6:1.5 B5:.5 B5 A5 G5 E5 G5 E5 C5:1 r:.5 G5:.5 A5 B5 C6:1.5 B5:.5 B5 A5 G5 E5 D5:2 r:.5 G4:.5 G4 G4 E5:1.5 D5:.5 D5 C5 A4 C5 G4 E4 C4:1 r:.5 B3:.5 C4 D4 E4 A4 G4 E4 D4 C4 A3 B3 C4:2.5"},
{id:"santalucia",g:1,t:{en:"Santa Lucia (boat song of Naples)"},by:"Traditional Neapolitan song, published by Teodoro Cottrau",yr:"1849",bpm:66,grp:"lullabies",
 cr:"Traditional Neapolitan song, published by Teodoro Cottrau, 1849 (public domain). Notes by Lamplight from a CC0 source.",
 src:"Teodoro Cottrau, Santa Lucia, Naples, 1849",
 m:"F4:1 F4:1.5 A#4:.5 A#4 A4 A4:1.5 r:.5 D#4:1 D#4:1.5 G4:.5 G4:1 F4:1.5 r:.5 D4:1 G4:1.5 F4:.5 F4 E4 D#4:1.5 r:.5 D#4:1 D4 C4 G4 F4:1.5 r:.5 D5:1 C5 A#4 A4:.5 G4 C5:1.5 r:.5 C5:1 A#4 G4 E4:.5 F4 A#4:1.5 r:.5 D5:.5 A#4 A#4 F4 F4 D4 D#4 C5 C5:1.5 r:.5 C5:1 D5:1.5 C5:.5 C5:1.25 A#4:2"},
{id:"stille",g:1,t:{en:"Silent Night (Stille Nacht)"},by:"Franz Xaver Gruber",yr:"1818",bpm:52,grp:"lullabies",
 cr:"Franz Xaver Gruber (1787-1863), 1818 (public domain). Melody only. Notes by Lamplight from a CC0 source.",
 src:"Franz Xaver Gruber, Stille Nacht, heilige Nacht, Oberndorf, 1818",
 m:"G4:.75 A4:.25 G4:.5 E4:1.5 G4:.75 A4:.25 G4:.5 E4:1.5 D5:1 D5:.5 B4:1.5 C5:1 C5:.5 G4:1.5 A4:1 A4:.5 C5:.75 B4:.25 A4:.5 G4:.75 A4:.25 G4:.5 E4:1.5 A4:1 A4:.5 C5:.75 B4:.25 A4:.5 G4:.75 A4:.25 G4:.5 E4:1.5 D5:1 D5:.5 F5:.75 D5:.25 B4:.5 C5:1.5 E5 C5:.75 G4:.25 E4:.5 G4:.75 F4:.25 D4:.5 C4:3"}
];
var NEW_IDS = {}, CREDIT = {};
NEW.forEach(function (p) { NEW_IDS[p.id] = 1; CREDIT[p.id] = p.cr; });
var HELD = ['arirang', 'mananitas', 'estrellita'];

function lang() {
  try { if (typeof LANG === 'string' && LANG) return LANG; } catch (e) {}
  try { return document.documentElement.lang || 'en'; } catch (e2) { return 'en'; }
}
function english() { return lang() === 'en'; }
/* r137: the pre-Dec-25 Spanish freeze is lifted; Spanish gets the same Music Box sounds and songs as English. */
function fullLang() { var l = lang(); return l === 'en' || l === 'es'; }
function $$(id) { return document.getElementById(id); }
function hasMark(f, m) { var n = 0; while (typeof f === 'function' && n < 80) { if (f[m]) return true; f = f._lpPrev; n++; } return false; }
function wrapFn(obj, name, mark, make) {
  var prev = obj[name];
  if (typeof prev !== 'function') return false;
  if (hasMark(prev, mark)) return true;
  var next = make(prev);
  if (typeof next !== 'function') return false;
  try { Object.keys(prev).forEach(function (k) { if (k !== '_lpPrev') { try { next[k] = prev[k]; } catch (e) {} } }); } catch (e) {}
  next[mark] = 1; next._lpPrev = prev; obj[name] = next;
  return true;
}

/* songs: add once to the shared data (MusicBox.list reads it live) */
function addSongs() {
  var D = root.MusicBoxData;
  if (!D || !D.pieces) return;
  NEW.forEach(function (p) {
    var have = false;
    for (var i = 0; i < D.pieces.length; i++) if (D.pieces[i].id === p.id) have = true;
    if (!have) { var q = {}, k; for (k in p) if (k !== 'grp') q[k] = p[k]; D.pieces.push(q); }
    var G = D.groups;
    if (G && G[p.grp] && G[p.grp].indexOf(p.id) < 0) G[p.grp].push(p.id);
  });
}
addSongs();

var M = root.MusicBox;
if (M && typeof M.list === 'function') {
  wrapFn(M, 'list', '_lpMB231List', function (prev) {
    return function () {
      var l = prev.apply(this, arguments);
      if (fullLang()) return l;
      return l.filter(function (p) { return !NEW_IDS[p.id]; });
    };
  });
}

/* ---------- sound: kit timbres on the app's own audio context ---------- */
var TIMBRES = [
  {k: 'bells', name: 'Music box bells'},
  {k: 'comb', name: 'Brass comb'},
  {k: 'harp', name: 'Soft harp'}
];
var TIM = {bells: 1, comb: 1, harp: 1, kalimba: 1, celesta: 1};
var timbre = 'bells', rainOn = false;
var LIFT = 14;            /* frozenglock5 sounds 14 semitones above the written pitch; new timbres match it */
var NOTE_GAIN = 0.075, MASTER = 0.155;
var cache = {}, out = null, outCtx = null, live = [], job = null, rain = null;

function appCtx(o) {
  if (o && o.ctx) return o.ctx;
  try { if (typeof root.ac === 'function') { var c = root.ac(); if (c) return c; } } catch (e) {}
  try { if (root.AC) { if (root.AC.state === 'suspended') root.AC.resume(); return root.AC; } } catch (e2) {}
  return null;
}
function soundOn() {
  try { if (typeof root.lampSfxOn73 === 'function') return !!root.lampSfxOn73(); } catch (e) {}
  return root.LAMP_SFX !== false;
}
function glowNow() {
  try { var b = document.body; return !!(b && (b.classList.contains('bedtime') || b.classList.contains('candle') || b.classList.contains('night'))); } catch (e) { return false; }
}
function outBus(c) {
  if (out && outCtx === c) return out;
  out = c.createGain(); out.gain.value = 1;
  var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.5;
  out.connect(lp); lp.connect(c.destination);
  outCtx = c;
  return out;
}
function buf(c, name, midi, glow) {
  var key = name + ':' + midi + ':' + (glow ? 1 : 0) + ':' + c.sampleRate;
  if (cache[key]) return cache[key];
  var x = BT.render(name, midi, {glow: !!glow});
  var b = c.createBuffer(1, x.length, BT.SR || 22050);
  if (b.copyToChannel) b.copyToChannel(x, 0, 0); else b.getChannelData(0).set(x);
  cache[key] = b;
  return b;
}
function playNote(c, name, midi, vel, when, glow, dest) {
  var s = c.createBufferSource(), g = c.createGain();
  s.buffer = buf(c, name, midi, glow);
  g.gain.value = Math.max(0, Math.min(1, vel));
  s.connect(g); g.connect(dest || outBus(c));
  s.start(Math.max(when, c.currentTime));
  live.push(s);
  s.onended = function () { var i = live.indexOf(s); if (i >= 0) live.splice(i, 1); try { s.disconnect(); g.disconnect(); } catch (e) {} };
  return s;
}
function stopLive(c, fast) {
  var t = c ? c.currentTime : 0;
  live.forEach(function (s) { try { s.stop(t + (fast ? 0.06 : 0.15)); } catch (e) {} });
  live = [];
}
function preview(name) {
  var c = appCtx(); if (!c || !BT || !soundOn()) return;
  if (c.state === 'suspended' && c.resume) c.resume();
  var glow = glowNow();
  playNote(c, name, 72 + 2, NOTE_GAIN * MASTER * 4.2, c.currentTime + 0.02, glow);
  playNote(c, name, 76 + 2, NOTE_GAIN * MASTER * 3.6, c.currentTime + 0.22, glow);
}

/* our own scheduler mirrors music-box-v2 timing: t0 = now + .08, plan(), repeats, gap 2 beats */
var WD = {tempo: 0.85, repeats: 4, slow: 0.92, quiet: 0.708};
function plan(piece, o, k) {
  var bed = !!(o.bedtime || o.windDown), tempo = o.tempo || (bed ? WD.tempo : 1), gk = 1;
  if (o.windDown !== false && bed) { tempo *= Math.pow(WD.slow, k); gk = Math.pow(WD.quiet, k); }
  return {spb: 60 / ((piece.bpm || 80) * tempo), gk: gk};
}
function repeatsOf(o) { return (o.bedtime || o.windDown) && o.windDown !== false ? (o.repeats || WD.repeats) : (o.loop ? Infinity : 1); }
function visible(el) {
  if (!el) return true;
  if (!el.isConnected) return false;
  if (el.closest && el.closest('.hidden')) return false;
  return !(el.getClientRects && el.getClientRects().length === 0);
}
function endJob(reason) {
  if (!job) return;
  var j = job; job = null;
  clearInterval(j.timer); clearInterval(j.watch);
  stopLive(j.c, reason !== 'end');
  rainDim(false);
  try { if (reason !== 'end' && reason !== 'switch' && j.onStop) j.onStop(reason || 'off'); } catch (e) {}
  try { if (reason === 'end' && j.onEnd) j.onEnd(); } catch (e2) {}
}
function startJob(piece, o, name) {
  var c = appCtx(o); if (!c) return false;
  if (c.state === 'suspended' && c.resume) c.resume();
  var ev = M.events(piece), R = repeatsOf(o), k = 0, pl = plan(piece, o, 0), glow = glowNow() || !!(o.bedtime || o.windDown);
  var t0 = c.currentTime + 0.08, i = 0, gap = (o.gap == null ? 2 : o.gap), vol = (o.volume == null ? 1 : o.volume);
  var dest = outBus(c);
  job = {c: c, onStop: o.onStop || null, onEnd: o.onEnd || null, timer: 0, watch: 0};
  var J = job;
  rainDim(true);
  J.timer = setInterval(function () {
    if (job !== J) return;
    var now = c.currentTime, endT = t0 + ev.len * pl.spb, batch = [], batchT = null, cb = o.onNotes;
    function flush() { if (cb && batch.length) { try { cb(batch, batchT, pl.spb); } catch (e) {} } batch = []; batchT = null; }
    for (; i < ev.length; i++) {
      var e = ev[i], t = t0 + e.t * pl.spb;
      if (t >= now + 0.3) break;
      if (batchT != null && e.t !== batchT) flush();
      batchT = e.t; batch.push(e);
      var ns = (typeof e.n === 'number') ? [e.n] : e.n;
      for (var q = 0; q < ns.length; q++) playNote(c, name, ns[q] + LIFT, NOTE_GAIN * MASTER * 4.2 * e.v * pl.gk * vol * (ns.length > 1 ? 0.7 : 1), Math.max(t, now), glow, dest);
    }
    if (i >= ev.length) flush();
    if (i >= ev.length && now > endT) {
      if (k + 1 < R) { t0 = endT + gap * pl.spb; k++; pl = plan(piece, o, k); i = 0; try { o.onRepeat && o.onRepeat(k, pl.gk, R); } catch (e3) {} }
      else if (now > endT + 3) endJob('end');
    }
  }, 60);
  J.watch = setInterval(function () {
    if (job !== J) return;
    if (!soundOn()) return endJob('muted');
    var ok = true; try { ok = o.isActive ? !!o.isActive() : visible(o.host || null); } catch (e) { ok = false; }
    if (!ok) endJob('left');
  }, 100);
  return true;
}

/* rain & wind bed */
function rainStart() {
  var c = appCtx(); if (!c || !BT) return;
  if (rain && rain.c === c) return;
  if (c.state === 'suspended' && c.resume) c.resume();
  var x = BT.render('ambient', 60), b = c.createBuffer(1, x.length, BT.SR || 22050);
  b.getChannelData(0).set(x);
  var s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter();
  s.buffer = b; s.loop = true;
  lp.type = 'lowpass'; lp.frequency.value = glowNow() ? 1800 : 4200;
  g.gain.value = 0; g.gain.setTargetAtTime(glowNow() ? 0.08 : 0.12, c.currentTime, 1);
  s.connect(lp); lp.connect(g); g.connect(c.destination); s.start(0);
  rain = {c: c, s: s, g: g};
}
function rainStop(fast) {
  if (!rain) return;
  var r = rain; rain = null;
  try { r.g.gain.setTargetAtTime(0, r.c.currentTime, fast ? 0.08 : 0.8); } catch (e) {}
  setTimeout(function () { try { r.s.stop(); r.s.disconnect(); } catch (e) {} }, fast ? 400 : 3000);
}
function rainDim(playing) {
  if (!rain) return;
  try { rain.g.gain.setTargetAtTime((glowNow() ? 0.08 : 0.12) * (playing ? 0.55 : 1), rain.c.currentTime, 0.6); } catch (e) {}
}
function inBox() { return !!$$('mb186') && fullLang(); }

if (M && typeof M.play === 'function') {
  wrapFn(M, 'play', '_lpMB231Play', function (prev) {
    return function (id, o) {
      o = o || {};
      endJob('switch');
      var useKit = fullLang() && timbre !== 'bells' && TIM[timbre] && BT && o.sound !== false && soundOn() && inBox();
      var piece = useKit ? M.get(id) : null;
      if (!useKit || !piece) return prev.apply(this, arguments);
      try { prev.call(this, id, o); } catch (e) {}
      try { M.stop('switch'); } catch (e2) {}
      return startJob(piece, o, timbre);
    };
  });
  wrapFn(M, 'stop', '_lpMB231Stop', function (prev) {
    return function (reason) {
      var had = !!job;
      if (had) endJob(reason || 'off');
      var r = prev.apply(this, arguments);
      return had ? true : r;
    };
  });
  wrapFn(M, 'isPlaying', '_lpMB231IsPlaying', function (prev) {
    return function () {
      if (job && job.pieceId) return job.pieceId;
      return prev.apply(this, arguments);
    };
  });
}
/* remember the piece id for isPlaying */
var startJob0 = startJob;
startJob = function (piece, o, name) { var ok = startJob0(piece, o, name); if (ok && job) job.pieceId = piece.id; return ok; };

/* ---------- UI (English Music Box only) ---------- */
function css() {
  if ($$('mb231css')) return;
  var s = document.createElement('style'); s.id = 'mb231css';
  s.textContent =
    '#mb186 .mb231-sounds{margin:10px 0 4px}' +
    '#mb186 .mb231-lab{margin:0 2px 6px;font-weight:700;font-size:1.02em;color:inherit}' +
    '#mb186 .mb231-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '#mb186 .mb231-snd{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:6px 14px 6px 8px;border-radius:24px;border:2px solid #72583f55;background:#fffdf6;color:#3b2f22;font:inherit;cursor:pointer}' +
    '#mb186 .mb231-snd svg{width:34px;height:34px;flex:none;display:block}' +
    '#mb186 .mb231-snd[aria-pressed="true"]{box-shadow:inset 0 0 0 3px #E6B454;border-color:#B8862F;font-weight:700}' +
    'body.night #mb186 .mb231-snd,html[data-look-theme="dark"] #mb186 .mb231-snd,body.bedtime #mb186 .mb231-snd,html[data-look-theme="contrast"] #mb186 .mb231-snd{background:#241c16;border-color:#E6B45488;color:#f6efe0}' +
    'html[data-look-theme="contrast"] #mb186 .mb231-snd{background:#000;color:#fff;border-color:#fff}' +
    'html[data-look-theme="contrast"] #mb186 .mb231-snd[aria-pressed="true"]{box-shadow:inset 0 0 0 3px #FFD24A;border-color:#FFD24A}' +
    '@media print{#mb186 .mb231-sounds{display:none!important}}';
  document.head.appendChild(s);
}
function art(k, dark) {
  var ink = dark ? '#F6EFE0' : '#5a4330', gold = '#E6B454', wood = dark ? '#6b4a2e' : '#c4a06a';
  var head = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">';
  if (k === 'bells') return head + '<rect x="6" y="20" width="28" height="13" rx="3" fill="' + wood + '" stroke="' + ink + '" stroke-width="1.6"/><path d="M9 20a11 7 0 0 1 22 0z" fill="' + gold + '" stroke="' + ink + '" stroke-width="1.6"/><circle cx="20" cy="16" r="1.8" fill="' + ink + '"/><path d="M31 12l3-5" stroke="' + gold + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="5.5" r="2" fill="' + gold + '"/></svg>';
  if (k === 'comb') return head + '<rect x="5" y="8" width="30" height="6" rx="2" fill="' + wood + '" stroke="' + ink + '" stroke-width="1.5"/><path d="M9 14v15M13 14v12M17 14v17M21 14v11M25 14v14M29 14v10" stroke="' + gold + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="9" cy="30.5" r="1.6" fill="' + gold + '"/><circle cx="17" cy="32.5" r="1.6" fill="' + gold + '"/></svg>';
  return head + '<path d="M12 33C4 25 9 9 24 6c-6 6-6 12-2 17s1 9-10 10z" fill="' + wood + '" stroke="' + ink + '" stroke-width="1.6"/><path d="M14 31C24 24 27 15 25 7" stroke="' + gold + '" stroke-width="1.4" fill="none"/><path d="M17 30C26 24 29 16 27 8" stroke="' + gold + '" stroke-width="1.4" fill="none"/><path d="M27 4v9" stroke="' + ink + '" stroke-width="2" stroke-linecap="round"/></svg>';
}
function rainArt(dark) {
  var ink = dark ? '#F6EFE0' : '#5a4330';
  return '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M12 22a6 6 0 0 1 1-12 8 8 0 0 1 15 2 5 5 0 0 1 0 10z" fill="#9fb4c7" stroke="' + ink + '" stroke-width="1.5"/><path d="M14 26l-1.5 4M20 26l-1.5 4M26 26l-1.5 4M17 31l-1 3M23 31l-1 3" stroke="#6f9fd0" stroke-width="2" stroke-linecap="round"/><path d="M4 14h5M31 17h5" stroke="' + ink + '" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></svg>';
}
function isDark() {
  try { var t = document.documentElement.getAttribute('data-look-theme') || ''; if (/dark|contrast|night/i.test(t)) return true; var b = document.body; return !!(b && (b.classList.contains('night') || b.classList.contains('bedtime'))); } catch (e) { return false; }
}
function paintSounds(box) {
  var btns = box.querySelectorAll('[data-mb231-snd]'), i, b;
  for (i = 0; i < btns.length; i++) { b = btns[i]; b.setAttribute('aria-pressed', b.getAttribute('data-mb231-snd') === timbre ? 'true' : 'false'); }
  var r = box.querySelector('[data-mb231-rain]');
  if (r) { r.setAttribute('aria-pressed', rainOn ? 'true' : 'false'); var sp = r.querySelector('span'); if (sp) sp.textContent = rainOn ? 'Rain & wind: on' : 'Rain & wind: off'; }
}
function buildSounds() {
  var card = $$('mb186'); if (!card) return;
  if (fullLang()) css();
  var old = card.querySelector('[data-mb231="sounds"]');
  if (!fullLang()) { if (old) old.parentNode.removeChild(old); return; }
  if (old) { paintSounds(card); return; }
  var row = card.querySelector('.mb186-row'); if (!row) return;
  var dark = isDark();
  var d = document.createElement('div');
  d.className = 'mb231-sounds'; d.setAttribute('data-mb231', 'sounds'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Sound');
  var h = '<p class="mb231-lab" id="mb231lab">Sound</p><div class="mb231-row">';
  TIMBRES.forEach(function (x) {
    h += '<button type="button" class="mb231-snd" data-mb231-snd="' + x.k + '" aria-pressed="false">' + art(x.k, dark) + '<span>' + x.name + '</span></button>';
  });
  h += '<button type="button" class="mb231-snd" data-mb231-rain="1" aria-pressed="false">' + rainArt(dark) + '<span>Rain &amp; wind: off</span></button></div>';
  d.innerHTML = h;
  row.parentNode.insertBefore(d, row.nextSibling);
  d.addEventListener('click', onSoundTap);
  paintSounds(card);
}
var openedAt = 0;
function onSoundTap(ev) {
  var b = ev.target && ev.target.closest && ev.target.closest('button'); if (!b) return;
  if (!fullLang()) return;
  var k = b.getAttribute('data-mb231-snd');
  if (k) {
    var playing = null;
    try { playing = M.isPlaying(); } catch (e) {}
    timbre = TIM[k] ? k : 'bells';
    paintSounds($$('mb186'));
    if (playing) {
      var wind = $$('mb186wind'), wOn = wind && wind.getAttribute('aria-pressed') === 'true';
      try { M.stop('switch'); } catch (e2) {}
      try { if (root.IL186 && typeof root.IL186.start === 'function') root.IL186.start(playing); } catch (e4) {}
    } else if (timbre !== 'bells') preview(timbre);
    return;
  }
  if (b.getAttribute('data-mb231-rain')) {
    rainOn = !rainOn;
    if (rainOn) rainStart(); else rainStop(false);
    paintSounds($$('mb186'));
  }
}

var GROUP_OF = {}; NEW.forEach(function (p) { GROUP_OF[p.id] = p.grp; });
function regroupNew() {
  var list = $$('mb186list'); if (!list || !fullLang()) return;
  NEW.forEach(function (p) {
    var b = list.querySelector('[data-mb="' + p.id + '"]'); if (!b) return;
    var h = list.querySelector('h3[data-mb-group="' + p.grp + '"]'); if (!h) return;
    /* already inside its group? check the nearest heading before the button */
    var prev = b.previousElementSibling, hg = null;
    while (prev) { if (prev.tagName === 'H3') { hg = prev.getAttribute('data-mb-group'); break; } prev = prev.previousElementSibling; }
    if (hg === p.grp) return;
    /* insert after the last button of that group */
    var last = h, n = h.nextElementSibling;
    while (n && n.tagName !== 'H3') { if (n.getAttribute('data-mb') !== p.id) last = n; n = n.nextElementSibling; }
    if (last.nextSibling !== b) last.parentNode.insertBefore(b, last.nextSibling);
  });
}
function fixCredit() {
  var c = $$('mb186credit'); if (!c || !english()) return;
  var b = document.querySelector('#mb186list [data-mb].on,#mb186list [data-mb][aria-pressed="true"]');
  var id = b && b.getAttribute('data-mb');
  if (id && CREDIT[id] && c.textContent !== CREDIT[id]) c.textContent = CREDIT[id];
}
function stripSpanish() {
  if (fullLang()) return;
  var list = $$('mb186list'); if (!list) return;
  var bs = list.querySelectorAll('[data-mb]'), i, any = false;
  for (i = 0; i < bs.length; i++) if (NEW_IDS[bs[i].getAttribute('data-mb')]) { bs[i].parentNode.removeChild(bs[i]); any = true; }
  var s = $$('mb186') && $$('mb186').querySelector('[data-mb231]'); if (s) s.parentNode.removeChild(s);
  if (rainOn) { rainOn = false; rainStop(true); }
}
function boxVisible() { var c = $$('mb186'); if (!c) return false; try { if (document.hidden) return false; var s = document.getElementById('patterns'); if (s && s.classList.contains('hidden')) return false; return c.getClientRects().length > 0; } catch (e) { return true; } }
function leaveCheck() {
  if (rainOn && !boxVisible()) { rainOn = false; rainStop(true); }
  if (job && !boxVisible()) endJob('left');
}
function enhance() {
  try { addSongs(); stripSpanish(); regroupNew(); buildSounds(); fixCredit(); leaveCheck(); } catch (e) {}
}
var obs = null, tm = null;
function watch() {
  if (obs || typeof MutationObserver !== 'function') return;
  obs = new MutationObserver(function () {
    if (tm) clearTimeout(tm);
    tm = setTimeout(function () { tm = null; enhance(); }, 40);
  });
  try { obs.observe(document.body || document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'data-look-theme', 'lang']}); } catch (e) {}
}
wrapFn(root, 'patOpen106', '_lpMB231PatOpen', function (prev) {
  return function () { var r = prev.apply(this, arguments); setTimeout(enhance, 0); setTimeout(enhance, 120); return r; };
});
document.addEventListener('visibilitychange', function () { if (document.hidden) { if (rainOn) { rainOn = false; rainStop(true); } } });
root.addEventListener('pagehide', function () { if (rainOn) { rainOn = false; rainStop(true); } });

function boot() { watch(); enhance(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

root.MB231 = {
  version: 'r115', songs: NEW.map(function (p) { return p.id; }), held: HELD.slice(),
  timbre: function () { return timbre; }, setTimbre: function (k) { if (TIM[k]) timbre = k; return timbre; },
  rain: function () { return !!rain; }, job: function () { return !!job; }, kit: BT,
  preview: preview
};
})(typeof window !== 'undefined' ? window : this);
