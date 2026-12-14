/* Lamplight v209 "Draw a song" (test copy, 2026-12-13; NOT for ship until Ignacio says so).
   Council idea from 4 Dec 2026 (Infinity Lullaby, "kids make the song"). A new tile in the Music Box list, after Infinity Lullaby.
   A kid traces a loop or a path with a finger or mouse. The path becomes 8 to 24 notes on a gentle pentatonic scale
   (C D E G A, two octaves): height picks the note, path length picks how many notes, drawing speed and corners pick the rhythm.
   It plays with the Music Box's own bell voice (MusicBox.play, frozenglock5) and glows as beads along the drawn line with a pen head moving note by note.
   The last song is saved per child in LS key lamp_drawsong209 (PKEYS), merged so keys it does not own survive.
   Sample-free, no fetch, no new sound or voice. Wrap mark _lpDrawSong209 on patOpen106. Spanish drafts: es-drafts-v209.json (Spanish is frozen). */
(function(root){
'use strict';
var MARK='_lpDrawSong209', MARK_NAV='_lpDrawSong209nav', KEY='lamp_drawsong209', UNIT='mbox';
var VW=600, VH=400;            /* virtual size used to measure paths, whatever the screen shape */
var MINLEN=150, STEP=40, NMIN=8, NMAX=24, BPM=66, GAIN=1.7, MAXPTS=240;
var DEG=[60,62,64,67,69,72,74,76,79,81];   /* C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 (score key; the Music Box voice sounds it a whole tone higher) */
var S={mode:'idle',raw:[],pts:null,song:null,cum:null,L:0,playing:false,done:false,tok:0,raf:0,startPerf:0,endT:0,T:null,lit:0,sw:0,openedAt:0,sc:1};
var obs=null, obsTimer=0, obsTries=0;

function $$(id){return document.getElementById(id)}
function t(s){
  try{if(typeof root.patT==='function')return root.patT(s)}catch(e){}
  try{if(typeof root.gT==='function')return root.gT(s)}catch(e){}
  return s;
}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function night(){try{return !!(typeof root.patNight==='function'&&root.patNight())}catch(e){return false}}
function reduced(){try{return !!(typeof root.patReduced==='function'&&root.patReduced())}catch(e){return false}}
function bedtime(){try{return !!(document.body&&(document.body.classList.contains('bedtime')||document.body.classList.contains('candle')))}catch(e){return false}}
function sfxOn(){try{return typeof root.lampSfxOn73==='function'?!!root.lampSfxOn73():true}catch(e){return true}}
function now(){return (typeof performance!=='undefined'?performance.now():Date.now())}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
  var prev=obj[name];
  if(typeof prev!=='function')return false;
  if(hasMark(prev,mark))return true;
  var next=make(prev);
  if(typeof next!=='function')return false;
  try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
  next[mark]=1;next._lpPrev=prev;obj[name]=next;
  return true;
}

/* ---------- the path -> melody rule (pure, same input gives the same notes) ---------- */
/* pts: [[x,y,tms],...] with x,y in 0..1000 of the drawing area (y down) and t in ms from the first point. */
function at(P,cum,L,s){
  s=clamp(s,0,L);var lo=0,hi=cum.length-1,m;
  while(hi-lo>1){m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}
  var d=cum[hi]-cum[lo],f=d>0?(s-cum[lo])/d:0;
  return [P[lo][0]+(P[hi][0]-P[lo][0])*f,P[lo][1]+(P[hi][1]-P[lo][1])*f,P[lo][2]+(P[hi][2]-P[lo][2])*f];
}
function prep(pts){
  if(!pts||pts.length<2)return null;
  var P=[],cum=[0],i,q;
  for(i=0;i<pts.length;i++){
    q=pts[i];
    if(!q||q.length<3||!isFinite(q[0])||!isFinite(q[1])||!isFinite(q[2]))return null;
    P.push([q[0]*VW/1000,q[1]*VH/1000,+q[2]]);
  }
  for(i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return {P:P,cum:cum,L:cum[cum.length-1]};
}
function compose(pts){
  var Q=prep(pts);if(!Q||!(Q.L>=MINLEN))return null;
  var P=Q.P,cum=Q.cum,L=Q.L,N=clamp(Math.round(L/STEP),NMIN,NMAX),step=L/N,del=step/2,i,info=[],ymin=1e9,ymax=-1e9;
  for(i=0;i<P.length;i++){if(P[i][1]<ymin)ymin=P[i][1];if(P[i][1]>ymax)ymax=P[i][1]}
  for(i=0;i<N;i++){
    var s=(i+.5)*step,a=at(P,cum,L,s-del),b=at(P,cum,L,s),c=at(P,cum,L,s+del);
    var v1x=b[0]-a[0],v1y=b[1]-a[1],v2x=c[0]-b[0],v2y=c[1]-b[1],l1=Math.hypot(v1x,v1y),l2=Math.hypot(v2x,v2y),k=0;
    if(l1>1e-6&&l2>1e-6)k=Math.acos(clamp((v1x*v2x+v1y*v2y)/(l1*l2),-1,1));
    var dt=c[2]-a[2];
    info.push({s:s,x:b[0],y:b[1],k:k,sp:dt>0?(2*del)/dt:0});
  }
  /* speed only counts when it really varied (a steady hand or a pointer test drag gives flat speed) */
  var sp=info.map(function(o){return o.sp}),useSp=sp.every(function(v){return v>0});
  var med=1;
  if(useSp){
    var srt=sp.slice().sort(function(p,q){return p-q});
    med=srt[srt.length>>1];
    var p10=srt[Math.floor(srt.length*.1)],p90=srt[Math.min(srt.length-1,Math.floor(srt.length*.9))];
    if(!(med>0)||(p90-p10)/med<.5)useSp=false;
  }
  var cy=(ymin+ymax)/2,span=Math.max(ymax-ymin,VH*.35),top=cy-span/2,beat=0,notes=[],m=[];
  for(i=0;i<N;i++){
    var o=info[i],deg=clamp(Math.floor((1-(o.y-top)/span)*DEG.length),0,DEG.length-1);
    var r=useSp?clamp(o.sp/med,.5,2):1,lg=(1/r)*(1+o.k/Math.PI);
    var dur=i===N-1?2:(lg>1.35?1.5:(lg<.8?.5:1));
    notes.push({i:i,nx:o.x/VW,ny:o.y/VH,s:o.s/L,deg:deg,midi:DEG[deg],dur:dur,beat:beat});
    m.push(DEG[deg]+':'+dur);beat+=dur;
  }
  return {n:N,len:Math.round(L),beats:beat,notes:notes,m:m.join(' '),speed:useSp};
}
/* raw: [[x,y,tms]] floats (x,y 0..1) -> whole-number points, at most MAXPTS, evenly spaced along the line */
function canonical(raw){
  if(!raw||raw.length<2)return null;
  var P=raw.map(function(q){return [q[0]*VW,q[1]*VH,q[2]]}),cum=[0],i;
  for(i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  var L=cum[cum.length-1];if(!(L>0))return null;
  var K=clamp(Math.ceil(L/3),2,MAXPTS),out=[],t0=P[0][2];
  for(i=0;i<=K;i++){
    var q=at(P,cum,L,i*L/K);
    out.push([Math.round(q[0]/VW*1000),Math.round(q[1]/VH*1000),Math.max(0,Math.round(q[2]-t0))]);
  }
  return out;
}

/* ---------- saving (per child, merged so keys it does not own are kept) ---------- */
function store(){try{return typeof LS!=='undefined'&&LS&&LS.get&&LS.set?LS:null}catch(e){return null}}
function parseSave(raw){
  if(!raw)return null;
  var o;try{o=JSON.parse(raw)}catch(e){return null}
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  return o;
}
function validPts(p){
  if(!Array.isArray(p)||p.length<2||p.length>MAXPTS+8)return false;
  for(var i=0;i<p.length;i++){var q=p[i];if(!Array.isArray(q)||q.length<3)return false;for(var j=0;j<3;j++)if(typeof q[j]!=='number'||!isFinite(q[j]))return false;if(q[0]<0||q[0]>1000||q[1]<0||q[1]>1000||q[2]<0)return false}
  return true;
}
function load(){
  var s=store();if(!s)return null;
  var o;try{o=parseSave(s.get(KEY))}catch(e){o=null}
  if(!o||o.v!==1||!validPts(o.p))return null;
  return o.p;
}
function save(pts){
  var s=store();if(!s)return false;
  try{
    var o=parseSave(s.get(KEY))||{};
    o.v=1;o.p=pts;o.at=Date.now();
    s.set(KEY,JSON.stringify(o));
    return true;
  }catch(e){return false}
}
try{if(typeof PKEYS!=='undefined'&&PKEYS.indexOf(KEY)<0)PKEYS.push(KEY)}catch(e){}

/* ---------- look ---------- */
function css(){
  if($$('lp209css'))return;
  var s=document.createElement('style');s.id='lp209css';
  s.textContent=
    '.lp209-tile{grid-column:1/-1;display:flex;align-items:center;gap:14px;min-height:76px;margin-top:2px}'+
    '.lp209-tile svg{flex:0 0 auto;width:56px;height:56px;display:block}'+
    '.lp209-tile .lp209-tt{display:block;font-weight:700}'+
    '.lp209-tile small{display:block}'+
    '.lp209 .lp209-stage{position:relative;border-radius:16px;overflow:hidden;background:#fff2d8;box-shadow:inset 0 0 0 2px #72583f22;margin:8px 0}'+
    'body.night .lp209 .lp209-stage,html[data-look-theme="dark"] .lp209 .lp209-stage,body.bedtime .lp209 .lp209-stage{background:#1C1624;box-shadow:inset 0 0 0 2px #E6B45444}'+
    '.lp209 canvas{display:block;width:100%;height:auto;max-width:100%;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'+
    '.lp209 canvas:focus-visible{outline:3px solid #E6B454;outline-offset:-3px}'+
    '.lp209 .lp209-status{min-height:1.5em;margin:6px 2px}'+
    '.lp209 .lp209-row button{min-height:56px;min-width:56px;padding:10px 20px;font-size:1.05em}'+
    '.lp209 .lp209-row button[hidden]{display:none}'+
    /* _lpDrawSongFab209: keep every Draw a song control clear of the floating Home button (#fhome, v20: inset-inline-start 10px, 44px wide, so it ends at 54px).
       QA on 0724357: at 320/360 #fhome covered the left ~11px of Stop and Try a loop. The card starts 20px in, so 46px inline-start padding
       puts the content at 66px or more (controls were at 43px). Home stays visible and tappable. */
    '#lp209ds.lp209{padding-inline-start:46px}';
  document.head.appendChild(s);
}
function colors(){
  var d=night();
  return {
    bg:d?'#1C1624':'#fff2d8', ink:d?'#E8E4DA':'#72583f', gold:'#E6B454',
    glow:d?'rgba(230,180,84,.22)':'rgba(230,180,84,.38)', line:d?'rgba(232,228,218,.62)':'rgba(114,88,63,.62)',
    beadOff:d?'#2A2230':'#fffdf6', beadOffEdge:d?'rgba(230,180,84,.85)':'#72583f', pen:'#fff8d0', dark:d
  };
}
function litColor(deg,dark){  /* low notes a little deeper amber, high notes a little paler gold */
  var f=deg/(DEG.length-1),l=Math.round((dark?62:56)+f*(dark?22:20)),h=Math.round(36+f*14);
  return 'hsl('+h+',86%,'+l+'%)';
}
function tileSvg(){
  var c=colors(),ink=c.ink,gold=c.gold;
  var plate=c.dark?'#2A2230':'#fff2d8';
  var pts=[[35.6,36.5],[25,50],[35.6,63.5],[64.4,63.5],[75,50]];
  var beads=pts.map(function(p,i){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.6" fill="'+(i<3?gold:plate)+'" stroke="'+ink+'" stroke-width="1.5"/>'}).join('');
  return '<svg viewBox="0 0 100 100" width="56" height="56" aria-hidden="true" focusable="false">'+
    '<circle cx="50" cy="50" r="47" fill="'+plate+'" stroke="'+ink+'" stroke-width="2"/>'+
    '<path d="M25 50C25 32 45 32 50 50C55 68 75 68 75 50C75 32 55 32 50 50C45 68 25 68 25 50Z" fill="none" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>'+
    beads+
    '<circle cx="64.4" cy="36.5" r="6.6" fill="#fff8d0" stroke="'+ink+'" stroke-width="1.8"/>'+
    '<circle cx="64.4" cy="36.5" r="10.5" fill="none" stroke="'+gold+'" stroke-width="1.6" opacity=".7"/>'+
    '</svg>';
}

/* ---------- the tile in the Music Box list ---------- */
function makeTile(){
  var b=document.createElement('button');
  b.type='button';b.className='mb186-song lp209-tile';b.setAttribute('data-lp209tile','1');
  b.innerHTML=tileSvg()+'<span><span class="lp209-tt">'+esc(t('Draw a song'))+'</span><small>'+esc(t('Trace a line and hear it sing.'))+'</small></span>';
  b.addEventListener('click',function(){
    if(now()-(+b.getAttribute('data-at')||0)<350)return;   /* ignore the tap that opened the Music Box (LESSON 11) */
    openScreen();
  });
  b.setAttribute('data-at',String(Math.round(now())));
  return b;
}
function ensureTile(){
  var list=$$('mb186list');
  if(!list)return true;
  if(list.getAttribute('data-mbg')!=='1')return false;   /* the Music Box regroups first (music-songs-v204.js) */
  if(list.querySelector('[data-lp209tile]'))return true;
  css();
  var tile=makeTile(),inf=list.querySelector('[data-mb="infinity"]');
  if(inf&&inf.parentNode===list)list.insertBefore(tile,inf.nextSibling);else list.appendChild(tile);
  return true;
}
function schedule(){
  if(obsTimer)return;
  obsTimer=setTimeout(function(){
    obsTimer=0;
    var ok=true;try{ok=ensureTile()}catch(e){}
    if(!ok&&obsTries<30){obsTries++;schedule()}else if(ok)obsTries=0;
  },60);
}
function watch(){
  if(obs)return;
  var host=document.body||document.documentElement;
  if(!host||typeof MutationObserver!=='function')return;
  obs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){if(muts[i].addedNodes&&muts[i].addedNodes.length){obsTries=0;schedule();return}}
  });
  try{obs.observe(host,{childList:true,subtree:true})}catch(e){}
}

/* ---------- the screen ---------- */
function active(){
  try{var el=$$('lp209ds'),p=$$('patterns');return !!(el&&el.isConnected&&p&&!p.classList.contains('hidden')&&typeof PAT106!=='undefined'&&PAT106.unit===UNIT)}catch(e){return false}
}
function setStatus(txt){var el=$$('lp209st');if(el)el.textContent=txt}
function showButtons(){
  var has=!!S.song,pl=$$('lp209play'),rd=$$('lp209redo');
  if(pl){pl.hidden=!has;pl.textContent=S.playing?t('Stop'):t('Play again');pl.setAttribute('aria-pressed',S.playing?'true':'false')}
  if(rd)rd.hidden=!has;
}
function openScreen(){
  css();
  var el=$$('patterns');if(!el)return;
  try{if(root.MusicBox)root.MusicBox.stop('switch')}catch(e){}
  try{PAT106.unit=UNIT}catch(e){}
  S.mode='idle';S.raw=[];S.playing=false;S.done=false;S.tok++;S.lit=0;S.song=null;S.pts=null;S.cum=null;
  if(S.raf){cancelAnimationFrame(S.raf);S.raf=0}
  var narrow=(root.innerWidth||1280)<=620,h=narrow?600:400,k=Math.min(2,Math.max(1,root.devicePixelRatio||1));
  S.sc=k;
  el.innerHTML='<div class="card math-card mb186 lp209" id="lp209ds">'+
    '<button type="button" class="mb186-back" data-lp209="back" id="lp209back">'+esc('← '+t('Music Box'))+'</button>'+
    '<h2>'+esc(t('Draw a song'))+'</h2>'+
    '<p class="soft mb186-intro">'+esc(t('Trace a loop or a path. Higher lines sing higher notes, and a longer line makes a longer song.'))+'</p>'+
    '<div class="lp209-stage"><canvas id="lp209cv" tabindex="0" width="'+Math.round(VW*k)+'" height="'+Math.round(h*k)+'" aria-label="'+esc(t('Drawing area. Trace a loop or a path with your finger or mouse.'))+'" data-lp209-mode="idle" data-lp209-lit="0"></canvas></div>'+
    '<p class="soft lp209-status" id="lp209st" role="status" aria-live="polite"></p>'+
    '<div class="mb186-row lp209-row">'+
      '<button type="button" class="p" id="lp209play" data-lp209="play" hidden aria-pressed="false">'+esc(t('Play again'))+'</button>'+
      '<button type="button" id="lp209redo" data-lp209="redo" hidden>'+esc(t('Draw again'))+'</button>'+
      '<button type="button" id="lp209try" data-lp209="try">'+esc(t('Try a loop'))+'</button>'+
    '</div>'+
    '<p class="soft mb186-credit">'+esc(t('Your song plays with the Music Box bells and stays on this device.'))+'</p>'+
    '</div>';
  if(typeof root.turtlePlace105==='function')try{root.turtlePlace105('patterns')}catch(e){}
  bind();
  var saved=load(),song=saved&&compose(saved);
  if(song){S.pts=saved;S.song=song;var Q=prep(saved);S.cum=Q.cum;S.L=Q.L;S.mode='ready';setStatus(t('Your song is ready.'))}
  else setStatus(t('Trace a loop or a path with your finger.'));
  showButtons();paint(null);
}
function bind(){
  var cv=$$('lp209cv'),b;
  cv.addEventListener('pointerdown',onDown);
  cv.addEventListener('pointermove',onMove);
  cv.addEventListener('pointerup',onUp);
  cv.addEventListener('pointercancel',onUp);
  cv.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sample()}});
  [['back',goBack],['play',onPlayTap],['redo',drawAgain],['try',sample]].forEach(function(x){
    b=document.querySelector('#lp209ds [data-lp209="'+x[0]+'"]');if(b)b.addEventListener('click',x[1]);
  });
}
function goBack(){
  stopPlay(true);
  try{if(typeof root.patOpen106==='function')root.patOpen106('mbox')}catch(e){}
}
function pos(e){
  var cv=$$('lp209cv'),r=cv.getBoundingClientRect();
  return [clamp((e.clientX-r.left)/Math.max(1,r.width),0,1),clamp((e.clientY-r.top)/Math.max(1,r.height),0,1)];
}
function onDown(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();
  stopPlay(true);
  var q=pos(e);
  S.mode='drawing';S.done=false;S.raw=[[q[0],q[1],now()]];
  try{$$('lp209cv').setPointerCapture(e.pointerId)}catch(x){}
  setStatus('');showButtons();paint(null);
}
function onMove(e){
  if(S.mode!=='drawing')return;
  e.preventDefault();
  var q=pos(e),last=S.raw[S.raw.length-1];
  if(Math.hypot((q[0]-last[0])*VW,(q[1]-last[1])*VH)<1.5)return;
  if(S.raw.length<6000)S.raw.push([q[0],q[1],now()]);
  paint(null);
}
function onUp(e){
  if(S.mode!=='drawing')return;
  try{$$('lp209cv').releasePointerCapture(e.pointerId)}catch(x){}
  var q=pos(e),last=S.raw[S.raw.length-1];
  if(e.type==='pointerup'&&(q[0]!==last[0]||q[1]!==last[1]))S.raw.push([q[0],q[1],now()]);
  finishStroke(S.raw);
}
function finishStroke(raw){
  var pts=canonical(raw),song=pts&&compose(pts);
  if(!song){
    S.raw=[];
    if(S.song){S.mode='ready'}else{S.mode='idle'}
    setStatus(t('That line was a little short. Try a longer one.'));
    showButtons();paint(null);return;
  }
  S.pts=pts;S.song=song;var Q=prep(pts);S.cum=Q.cum;S.L=Q.L;S.raw=[];S.mode='ready';
  save(pts);showButtons();
  play();
}
function sample(){
  stopPlay(true);
  var pts=[],K=120,i;   /* a gentle figure-eight, drawn at a steady pace */
  for(i=0;i<=K;i++){var a=i/K*Math.PI*2;pts.push([.5+.34*Math.sin(a),.5+.24*Math.sin(2*a),i*28])}
  finishStroke(pts);
}
function drawAgain(){
  stopPlay(true);
  S.mode='idle';S.raw=[];S.song=null;S.pts=null;S.cum=null;S.done=false;S.lit=0;
  setStatus(t('Trace a loop or a path with your finger.'));
  showButtons();paint(null);
  var cv=$$('lp209cv');if(cv)try{cv.focus({preventScroll:true})}catch(e){}
}
function onPlayTap(){
  if(S.playing){stopPlay(true);return}
  play();
}

/* ---------- playing ---------- */
function play(){
  if(!S.song)return;
  stopPlay(false);
  var tok=++S.tok,tempo=bedtime()?.85:1,spb=60/(BPM*tempo),song=S.song,M=root.MusicBox,ok=false;
  S.T=song.notes.map(function(n){return n.beat*spb});
  S.endT=(song.beats)*spb+.5;
  S.lit=0;S.done=false;S.playing=true;S.mode='playing';
  if(sfxOn()&&M&&M.play){
    try{M.setVoice('frozenglock5')}catch(e){}
    var piece={id:'drawsong',t:{en:'Draw a song'},by:'You',bpm:BPM,g:GAIN,m:song.m};
    try{
      ok=M.play(piece,{voice:'frozenglock5',tempo:tempo,host:$$('lp209ds'),isActive:active,
        onStop:function(r){if(S.tok===tok&&r!=='switch')endPlay(tok,false)},
        onEnd:function(){}});
    }catch(e){ok=false}
  }
  S.startPerf=now()+80;
  setStatus(ok?t('Listen to your song.'):t('Sounds are off, so the beads glow quietly.'));
  showButtons();paint(-1);
  S.raf=requestAnimationFrame(frame);
}
function frame(){
  S.raf=0;
  if(!S.playing)return;
  if(!active()){endPlay(S.tok,false);return}
  var tt=(now()-S.startPerf)/1000;
  if(tt>=S.endT){finishPlay();return}
  paint(tt);
  S.raf=requestAnimationFrame(frame);
}
function finishPlay(){
  S.playing=false;S.done=true;S.mode='ready';
  if(S.raf){cancelAnimationFrame(S.raf);S.raf=0}
  S.lit=S.song?S.song.n:0;
  setStatus(t('Your song is ready.'));showButtons();paint(null);
}
/* stops what is showing; stopAudio also stops the Music Box voice */
function endPlay(tok,stopAudio){
  if(tok!==S.tok)return;
  if(stopAudio){try{if(root.MusicBox&&root.MusicBox.isPlaying()==='drawsong')root.MusicBox.stop('off')}catch(e){}}
  if(!S.playing)return;
  S.playing=false;S.done=false;S.mode=S.song?'ready':'idle';S.lit=0;
  if(S.raf){cancelAnimationFrame(S.raf);S.raf=0}
  if($$('lp209ds')){setStatus(S.song?t('Your song is ready.'):'');showButtons();paint(null)}
}
function stopPlay(audio){
  var wasPlaying=S.playing;
  S.tok++;   /* late callbacks of the old play are ignored */
  if(audio){try{if(root.MusicBox&&root.MusicBox.isPlaying()==='drawsong')root.MusicBox.stop('off')}catch(e){}}
  if(S.raf){cancelAnimationFrame(S.raf);S.raf=0}
  S.playing=false;
  if(wasPlaying){S.done=false;S.lit=0;S.mode=S.song?'ready':'idle';if($$('lp209ds')){setStatus(S.song?t('Your song is ready.'):'');showButtons();paint(null)}}
}

/* ---------- drawing the canvas ---------- */
function px(nx,ny,w,h){return [nx*w,ny*h]}
function strokePath(x,P,w,h,ptsN,wid,col){
  x.beginPath();
  for(var i=0;i<ptsN.length;i++){var q=px(ptsN[i][0]/1000,ptsN[i][1]/1000,w,h);if(i)x.lineTo(q[0],q[1]);else x.moveTo(q[0],q[1])}
  x.lineWidth=wid;x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';x.stroke();
}
/* tt: seconds since the song started (can be negative just before the first note); null = not playing */
function paint(tt){
  var cv=$$('lp209cv');if(!cv)return;
  var x=cv.getContext('2d'),k=S.sc||1,w=VW,h=cv.height/k,c=colors(),red=reduced(),i,lit=0;
  x.setTransform(k,0,0,k,0,0);
  x.clearRect(0,0,w,h);x.fillStyle=c.bg;x.fillRect(0,0,w,h);
  var drawing=S.mode==='drawing'&&S.raw.length>1;
  var pts=drawing?S.raw.map(function(q){return [q[0]*1000,q[1]*1000]}):(S.song&&S.pts);
  if(pts&&pts.length>1){
    strokePath(x,null,w,h,pts,24,c.glow);
    strokePath(x,null,w,h,pts,7,c.line);
  }else if(!S.song&&S.mode!=='drawing'){
    /* a faint loop to show where to start */
    x.save();x.setLineDash([2,12]);x.lineCap='round';x.lineWidth=5;x.strokeStyle=c.dark?'rgba(232,228,218,.35)':'rgba(114,88,63,.3)';
    x.beginPath();x.ellipse(w/2,h/2,w*.26,h*.22,0,0,Math.PI*2);x.stroke();x.restore();
  }
  if(S.song&&!drawing){
    var notes=S.song.notes,sc=1.6;
    for(i=0;i<notes.length;i++){
      var n=notes[i],bx=n.nx*w,by=n.ny*h,r=(6.5+(n.dur-.5)*3.2)*sc,on=false,age=-1;
      if(tt!=null&&tt>=0&&S.T)on=S.T[i]<=tt,age=tt-S.T[i];
      else if(tt==null&&S.done)on=true,age=9;
      if(on)lit++;
      if(on){
        if(!red&&age<.9){
          x.beginPath();x.arc(bx,by,r+(18*age/.9)*sc,0,Math.PI*2);x.strokeStyle='rgba(230,180,84,'+(.75*(1-age/.9)).toFixed(3)+')';x.lineWidth=3;x.stroke();
        }
        x.beginPath();x.arc(bx,by,r+3*sc,0,Math.PI*2);x.fillStyle=c.glow;x.fill();
        x.beginPath();x.arc(bx,by,r,0,Math.PI*2);x.fillStyle=litColor(n.deg,c.dark);x.fill();
        x.lineWidth=2;x.strokeStyle=c.ink;x.stroke();
      }else{
        x.beginPath();x.arc(bx,by,r,0,Math.PI*2);x.fillStyle=c.beadOff;x.fill();
        x.lineWidth=2;x.strokeStyle=c.beadOffEdge;x.stroke();
      }
    }
    if(tt!=null&&S.playing&&S.T){
      /* the pen head: sits on the bead that just sounded and slides toward the next one while it rings */
      var j=0;while(j+1<notes.length&&S.T[j+1]<=tt)j++;
      var s0=notes[j].s,s1=j+1<notes.length?notes[j+1].s:s0,f=0;
      if(tt<0)j=0;
      if(!red&&j+1<notes.length&&tt>=S.T[j])f=clamp((tt-S.T[j])/(S.T[j+1]-S.T[j]),0,1);
      var sp=(tt<0?notes[0].s:s0+(s1-s0)*f)*S.L,Pn=pathPts(),p=at(Pn,S.cum,S.L,sp),pxp=p[0]/VW*w,pyp=p[1]/VH*h;
      var g=x.createRadialGradient(pxp,pyp,2,pxp,pyp,24*sc);
      g.addColorStop(0,c.dark?'rgba(255,243,196,.55)':'rgba(230,180,84,.55)');g.addColorStop(1,'rgba(230,180,84,0)');
      x.beginPath();x.arc(pxp,pyp,24*sc,0,Math.PI*2);x.fillStyle=g;x.fill();
      x.beginPath();x.arc(pxp,pyp,10.5*sc,0,Math.PI*2);x.lineWidth=3;x.strokeStyle='rgba(230,180,84,.95)';x.stroke();
      x.beginPath();x.arc(pxp,pyp,8.5*sc,0,Math.PI*2);x.fillStyle=c.pen;x.fill();x.lineWidth=3;x.strokeStyle=c.dark?c.gold:c.ink;x.stroke();
    }
  }
  S.lit=lit;
  cv.setAttribute('data-lp209-lit',String(lit));
  cv.setAttribute('data-lp209-mode',S.mode);
}
var _Pn=null,_PnFor=null;
function pathPts(){
  if(_PnFor!==S.pts){var Q=prep(S.pts);_Pn=Q?Q.P:[[0,0,0],[0,0,0]];_PnFor=S.pts}
  return _Pn;
}

/* ---------- boot ---------- */
wrapFn(root,'patOpen106',MARK,function(prev){
  return function(u){
    var r=prev.apply(this,arguments);
    try{if(u==='mbox'||$$('mb186')){obsTries=0;schedule()}}catch(e){}
    return r;
  };
});
/* Leaving Patterns for any other screen (Home, Games, ...) takes the Draw screen out of the page, so nothing of it is left behind. */
wrapFn(root,'showCore10_97',MARK_NAV,function(prev){
  return function(id){
    var r=prev.apply(this,arguments);
    try{if(id!=='patterns'){var el=$$('lp209ds');if(el){stopPlay(true);if(el.parentNode)el.parentNode.removeChild(el)}}}catch(e){}
    return r;
  };
});
function boot(){
  css();watch();
  try{if($$('mb186')){obsTries=0;schedule()}}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

root.LP209={version:209,mark:MARK,key:KEY,compose:compose,canonical:canonical,openScreen:openScreen,
  last:function(){return S.song},
  state:function(){return {mode:S.mode,playing:S.playing,lit:S.lit,n:S.song?S.song.n:0,raf:!!S.raf}},
  NMIN:NMIN,NMAX:NMAX,BPM:BPM,GAIN:GAIN,DEG:DEG};
})(typeof window!=='undefined'?window:globalThis);
