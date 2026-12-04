/* numbers-fix.js — Pi's v199-corrected number fixes (audit 22:19 MST, 2026-12-02).
   Last-wins wrap over frozen v165-174.js and v112.js. Local preview only —
   not a version bump, not in the service-worker precache.
   When this lands in v200, fold these wraps into v200.js (or precache this file)
   and bump the cache name then.
   1. Sunflower: measured lookup (v198 PAR, with 21 → 5 & 8). 610 stays 55 & 89.
      IL171.fibArms and IL154.fibArms (fixUI) point at the table; re-applied
      after IL171.publish(). refreshMsg and v198 msgs() are overwritten on
      #patGrowMsg so the child sees the table.
      Once the cap line is shown (390: 377 seeds, 34 and 55; 1280: 987 seeds, 55 and 89),
      further Grow taps do not raise the depth or the How many? count, and the Grow
      button is disabled with a dimmed soft-theme look (washed accent on the card,
      ink text). Pi's table and the fibArms lock are unchanged.
   2. Great Red Spot is left at the v199 / NASA wording ("more than 300 years").
   3. RR Lyrae / stars.json is left at v199 (screen is unreachable).
   4. Thuban / Vega Look Up EN, plus the Grown-ups Sky Tonight paragraphs
      (Vega 6°, Alderamin about 2°, Thuban almost at the pole around 2800 BCE).
   No lang/es.json edits. New ES lives in /workspace/audit-numbers/es-drafts-numbers.json. */
(function(root){
'use strict';

if(typeof root.LAMP_NUMBERS_FIX==='undefined') root.LAMP_NUMBERS_FIX=true;
function on(){return root.LAMP_NUMBERS_FIX!==false}

var TABLE={13:[5,8],21:[5,8],34:[8,13],55:[13,21],89:[13,21],144:[21,34],233:[21,34],377:[34,55],610:[55,89],987:[55,89]};
var KEYS=[13,21,34,55,89,144,233,377,610,987];
/* Off-table n: nearest lower key is fine for the helper. n < 13 has no lower
   key and must not invent a spiral pair (depth 0 is one seed). Past 987,
   v198 correctly prints only the packing line — the on-screen wrap does not
   invent a pair either. */

function fibArmsFixed(n){
  n=n|0;
  if(TABLE[n])return{a:TABLE[n][0],b:TABLE[n][1],n:n,from:n,approx:false};
  var k=null,i;
  for(i=0;i<KEYS.length;i++)if(KEYS[i]<=n)k=KEYS[i];
  if(k!=null)return{a:TABLE[k][0],b:TABLE[k][1],n:n,from:k,approx:true};
  return null;
}

function t(s,o){return typeof root.gT==='function'?root.gT(s,o):(typeof root.patT==='function'?root.patT(s,o):s)}
function langES(){
  try{
    if(typeof root.LANG==='string'&&root.LANG==='es')return true;
    if(typeof root.skyLang112==='function'&&root.skyLang112()==='es')return true;
  }catch(e){}
  return false;
}

function lockFib(obj){
  if(!obj||typeof obj!=='object')return;
  try{
    Object.defineProperty(obj,'fibArms',{
      configurable:true,
      enumerable:true,
      get:function(){return fibArmsFixed},
      set:function(){/* IL171.publish() reassigns the old closed-over helper; keep the table */}
    });
  }catch(e){
    try{obj.fibArms=fibArmsFixed}catch(e2){}
  }
}

function publishFib(){
  if(!on())return;
  var i,names=['IL154','IL155','IL169','IL170','IL171'];
  for(i=0;i<names.length;i++)lockFib(root[names[i]]);
  hookIL171Install();
}

function hookIL171Install(){
  var il=root.IL171;
  if(!il||typeof il.install!=='function'||il.install._numbersFix)return;
  var prev=il.install;
  function wrapped(){
    var r=prev.apply(this,arguments);
    publishFib();
    return r;
  }
  wrapped._numbersFix=1;
  wrapped._base=prev;
  il.install=wrapped;
}

function copiesOf(g){
  try{
    if(root.IL171&&typeof root.IL171.copies==='function')return root.IL171.copies(g);
    if(root.IL170&&typeof root.IL170.copies==='function')return root.IL170.copies(g);
    if(root.IL154&&typeof root.IL154.copies==='function')return root.IL154.copies(g);
  }catch(e){}
  return 0;
}
function capOf(g){
  try{
    if(root.IL171&&typeof root.IL171.capOf==='function')return root.IL171.capOf(g&&g.shape,g);
  }catch(e){}
  return 8;
}
function isGoldSun(g){
  var ang=g&&g.angle||0;
  var GOLDANG=360*(1-1/((1+Math.sqrt(5))/2));
  return Math.abs(ang-137.5)<0.6||Math.abs(ang-GOLDANG)<0.8;
}

function growState(){
  try{if(typeof PAT106==='object'&&PAT106)return PAT106.grow}catch(e){}
  try{if(root.PAT106)return root.PAT106.grow}catch(e){}
  return null;
}
function sunflowerAtCap(g){
  g=g||growState();
  if(!g||g.shape!=='sunflower'||g._rest||!isGoldSun(g))return false;
  return (g.depth||0)>=capOf(g);
}
function clampSunflower(){
  var g=growState(),cap,changed=false;
  if(!g||g.shape!=='sunflower'||g._rest||!isGoldSun(g))return false;
  cap=capOf(g);
  if((g.depth||0)>cap){g.depth=cap;changed=true}
  if(g._d198!=null&&g._d198>cap){g._d198=cap;changed=true}
  return changed;
}
function dimGrowCss(){
  if(typeof document==='undefined')return;
  if(document.getElementById('numbers-fix-dim'))return;
  var el=document.createElement('style');
  el.id='numbers-fix-dim';
  el.textContent=
    '#patterns button.p:disabled,'+
    '#patterns button[onclick*="patGrowStep106"]:disabled{'+
      'background:var(--card);'+
      'color:var(--ink);'+
      'border-color:var(--soft);'+
      'background:color-mix(in srgb,var(--acc) 28%,var(--card));'+
      'border-color:color-mix(in srgb,var(--acc) 45%,var(--card));'+
      'opacity:1;'+
      'cursor:default;'+
      'box-shadow:none;'+
    '}';
  (document.head||document.documentElement).appendChild(el);
}
function growButtons(){
  var el=document.getElementById('patterns');if(!el)return[];
  return Array.prototype.filter.call(el.querySelectorAll('button'),function(b){
    var on=b.getAttribute('onclick')||'';
    var txt=(b.textContent||'').trim();
    return /patGrowStep106/.test(on)||/^(Grow|Crecer)$/i.test(txt);
  });
}
function syncGrowBtn(){
  var at=false,btns,i;
  dimGrowCss();
  try{at=sunflowerAtCap()}catch(e){}
  btns=growButtons();
  for(i=0;i<btns.length;i++){
    if(at){btns[i].disabled=true;btns[i].setAttribute('aria-disabled','true')}
    else{btns[i].disabled=false;btns[i].removeAttribute('aria-disabled')}
  }
}

function applySunflowerMsg(){
  if(!on())return;
  var g=growState();
  if(!g||g.shape!=='sunflower')return;
  if(clampSunflower()&&!applySunflowerMsg._drawing){
    applySunflowerMsg._drawing=1;
    try{if(typeof patGrowDraw106==='function')patGrowDraw106()}finally{applySunflowerMsg._drawing=0}
    g=growState();
  }
  var el=document.getElementById('patGrowMsg');
  if(!((g.depth||0)>0)||g._rest){syncGrowBtn();return}
  if(!isGoldSun(g)){syncGrowBtn();return}
  var n=copiesOf(g);
  /* Only labelled sizes (the SUN / PAR keys) get a pair on screen. */
  if(!TABLE[n]){syncGrowBtn();return}
  var fa=fibArmsFixed(n);
  if(!fa){syncGrowBtn();return}
  var line=t('The spirals you can count: {a} and {b}.',{a:String(fa.a),b:String(fa.b)})+' '+t('At this turn the seeds pack tight.');
  var cap=capOf(g),atCap=(g.depth||0)>=cap&&!g._rest;
  if(atCap){
    var capLine=t('That is as far as this seed grows.');
    if(line.indexOf(capLine)<0)line=line+' '+capLine;
  }
  if(g.msg!==line)g.msg=line;
  if(el&&el.textContent!==line){
    el._nfLock=1;
    el.textContent=line;
    el._nfLock=0;
  }
  syncGrowBtn();
}

function watchGrowMsg(){
  var el=document.getElementById('patGrowMsg');
  if(!el||el._nfWatch)return;
  el._nfWatch=1;
  var obs=new MutationObserver(function(){
    if(el._nfLock)return;
    applySunflowerMsg();
  });
  obs.observe(el,{childList:true,characterData:true,subtree:true});
  applySunflowerMsg();
}

/* v200 merge: look for our wrap anywhere in the chain (_lpPrev), not only at the top. gu-notes.js also wraps
   patGrowDraw106/patOpen106; with a top-only check the 400 ms re-hook and gu-notes wrapped each other forever. */
function hasMark(f,mark){for(var i=0;f&&i<64;i++){if(f[mark])return true;f=f._lpPrev}return false}
function hook(name,wrap){
  var prev=root[name];
  if(typeof prev!=='function'||hasMark(prev,'_numbersFix'))return prev;
  var next=wrap(prev);
  next._numbersFix=1;
  next._base=prev._base||prev;
  next._lpPrev=prev;
  root[name]=next;
  return next;
}

function hookOneGrow(name){
  hook(name,function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{publishFib();ensureGrowWatch();applySunflowerMsg()}catch(e){}
      return r;
    };
  });
}
function hookGrow(){
  hookOneGrow('patGrowDraw106');
  hook('patGrowStep106',function(prev){
    return function(){
      try{
        if(on()&&sunflowerAtCap()){
          applySunflowerMsg();
          return;
        }
      }catch(e){}
      var r=prev.apply(this,arguments);
      try{
        if(clampSunflower()){try{if(typeof patGrowDraw106==='function')patGrowDraw106()}catch(e2){}}
        publishFib();ensureGrowWatch();applySunflowerMsg();
      }catch(e){}
      return r;
    };
  });
  hookOneGrow('patGrowSet106');
  hookOneGrow('patOpen106');
  hookOneGrow('patGrowDrawOn106');
}
function ensureGrowWatch(){
  hookGrow();
  watchGrowMsg();
  applySunflowerMsg();
}
function startGrowGuard(){
  if(startGrowGuard._on)return;startGrowGuard._on=1;
  try{
    var obs=new MutationObserver(function(){try{publishFib();ensureGrowWatch()}catch(e){}});
    obs.observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  root.setInterval(function(){if(on())try{publishFib();ensureGrowWatch()}catch(e){}},400);
}

/* ---- Thuban / Vega (EN only; ES stays until drafts are approved) ---- */
var EN_THUBAN_OLD='The North Star is Thuban, in the Dragon. Around 2700 BCE it stood about 0.75 degrees from the pole.';
var EN_THUBAN_NEW='The North Star is Thuban, in the Dragon. Around 2800 BCE Thuban was almost exactly at the pole.';
var EN_VEGA_OLD='The North Star is Vega, in the Lyre. Around the year 14,000 it comes about 5 degrees from the pole — not as close as Polaris is today.';
var EN_VEGA_NEW='The North Star is Vega, in the Lyre. Around the year 14,000 it comes about 6 degrees from the pole — not as close as Polaris is today.';
var EN_VEGA_ADULT_OLD='Vega, at its closest around 14,000 CE, stays about 5 degrees from the pole and is not as close as Polaris is today.';
var EN_VEGA_ADULT_NEW='Vega, at its closest around 14,000 CE, stays about 6 degrees from the pole and is not as close as Polaris is today.';
var EN_ADULT_113_OLD='Around the year 7500, the closest well-known pole star is Alderamin, in Cepheus, about 2.36 degrees from the pole — closer than Deneb then. Thuban, around 2700 BCE, stood about 0.75 degrees from the pole.';
var EN_ADULT_113_NEW='Around the year 7500, the closest well-known pole star is Alderamin, in Cepheus, about 2 degrees from the pole — closer than Deneb then. Around 2800 BCE Thuban was almost exactly at the pole.';

function fixNorthCopy(r){
  if(!r||langES())return r;
  var long=r.long||'';
  if(long===EN_THUBAN_OLD||long.indexOf('Around 2700 BCE it stood about 0.75 degrees')>=0){
    r={short:r.short,label:r.label,long:EN_THUBAN_NEW};
  }else if(long===EN_VEGA_OLD||(long.indexOf('Vega')>=0&&long.indexOf('about 5 degrees')>=0)){
    r={short:r.short,label:r.label,long:EN_VEGA_NEW};
  }
  return r;
}

function applyNorthDOM(){
  if(!on()||langES())return;
  var el=document.querySelector('[data-skynorth112]');
  if(!el)return;
  var jd=null,copy,ui,fn;
  try{
    ui=root.SkyTonightUI&&root.SkyTonightUI.UI112;
    if(ui&&ui.jd!=null)jd=ui.jd;
    fn=root.SkyTonightUI&&root.SkyTonightUI.skyNorthCopy112;
    if(typeof fn!=='function')fn=origNorth||root.skyNorthCopy112;
    if(typeof fn==='function'&&jd!=null){
      copy=fixNorthCopy(fn.call(root,jd));
      if(copy&&copy.long&&el.textContent!==copy.long)el.textContent=copy.long;
    }else{
      var txt=el.textContent||'';
      if(txt===EN_THUBAN_OLD||txt.indexOf('Around 2700 BCE it stood about 0.75 degrees')>=0)el.textContent=EN_THUBAN_NEW;
      else if(txt===EN_VEGA_OLD||(txt.indexOf('Vega')>=0&&txt.indexOf('about 5 degrees')>=0))el.textContent=EN_VEGA_NEW;
    }
  }catch(e){}
}

function applyAdultSky(){
  if(!on()||langES())return;
  var card=document.querySelector('[data-skyhelp112]');
  if(!card)return;
  var nodes=card.querySelectorAll('p.soft,p,[data-skyhelp113]');
  var i,n,txt;
  for(i=0;i<nodes.length;i++){
    n=nodes[i];
    txt=n.textContent||'';
    if(txt.indexOf(EN_VEGA_ADULT_OLD)>=0)txt=txt.replace(EN_VEGA_ADULT_OLD,EN_VEGA_ADULT_NEW);
    if(txt===EN_ADULT_113_OLD||(txt.indexOf('about 2.36 degrees')>=0&&txt.indexOf('Thuban')>=0)){
      txt=EN_ADULT_113_NEW;
    }else{
      if(txt.indexOf('about 2.36 degrees')>=0)txt=txt.replace(/about 2\.36 degrees/g,'about 2 degrees');
      if(txt.indexOf('Thuban, around 2700 BCE, stood about 0.75 degrees from the pole.')>=0){
        txt=txt.replace('Thuban, around 2700 BCE, stood about 0.75 degrees from the pole.','Around 2800 BCE Thuban was almost exactly at the pole.');
      }
    }
    if(txt!==(n.textContent||''))n.textContent=txt;
  }
}

var origNorth=null;
function wrapSkyNorth(){
  if(!on())return;
  var src=root.skyNorthCopy112;
  if(typeof src!=='function')return;
  if(src._numbersFix){origNorth=src._base||origNorth;return}
  origNorth=src;
  function wrapped(jd){
    var r=origNorth.apply(this,arguments);
    try{if(on())r=fixNorthCopy(r)}catch(e){}
    return r;
  }
  wrapped._numbersFix=1;
  wrapped._base=origNorth;
  root.skyNorthCopy112=wrapped;
  if(root.SkyTonightUI)root.SkyTonightUI.skyNorthCopy112=wrapped;
}

function afterSky(){try{applyNorthDOM()}catch(e){}}

function hookSky(){
  wrapSkyNorth();
  ['skyOpen112','skyClose112','skyRedraw112','skyPreset112','skySlideAges112',
   'skySlideNight112','skySetSpan112','skySetCity112','skySetView112','skyLoad112'
  ].forEach(function(name){
    hook(name,function(prev){
      return function(){
        var r=prev.apply(this,arguments);
        if(r&&typeof r.then==='function')r.then(afterSky).catch(function(){});
        afterSky();
        return r;
      };
    });
  });
  hook('luRender83',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      afterSky();
      return r;
    };
  });
}

function hookAdults(){
  function wrapAdults(prev){
    if(typeof prev!=='function'||prev._numbersFix)return prev;
    var next=function(){
      var r=prev.apply(this,arguments);
      try{applyAdultSky()}catch(e){}
      return r;
    };
    next._numbersFix=1;
    return next;
  }
  if(typeof root.renderAdults==='function')root.renderAdults=wrapAdults(root.renderAdults);
  if(root.RENDER&&typeof root.RENDER.adults==='function')root.RENDER.adults=wrapAdults(root.RENDER.adults);
  hook('show',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{if(id==='adults')applyAdultSky();if(id==='patterns'){watchGrowMsg();applySunflowerMsg()}if(id==='lookup')afterSky()}catch(e){}
      return r;
    };
  });
}

function install(){
  if(!on()||install._on)return;install._on=1;
  publishFib();
  hookGrow();
  hookSky();
  hookAdults();
  dimGrowCss();
  startGrowGuard();
  watchGrowMsg();
  applyAdultSky();
  afterSky();
}

root.NUMBERS_FIX={
  version:'preview-v199-corrected',
  table:TABLE,
  fibArms:fibArmsFixed,
  publishFib:publishFib,
  install:install,
  applySunflowerMsg:applySunflowerMsg,
  applyNorthDOM:applyNorthDOM,
  applyAdultVega:applyAdultSky,
  applyAdultSky:applyAdultSky
};

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
else install();
setTimeout(install,0);
})(typeof window!=='undefined'?window:this);
