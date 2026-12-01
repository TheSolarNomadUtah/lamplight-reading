/* grow-modes-v199.js
   v199 hook — four new Grow a Fractal modes, loaded after v199.js.
   Precached in lamplight-v199. Wraps after the live Grow render functions
   (patGrowDraw106 / Step / Set still run; this file never no-ops them).
   The 15 seeds and the How many? level tower keep working in classic Grow.
   New ES strings live in /workspace/audit-growmodes/es-drafts-growmodes.json only
   (lang/es.json is frozen). Zero outside requests, no camera, no new audio,
   original art (no emoji). Watchtower 2026-11-29 fixes applied:
     tree: sliders + Plant + gentle wind (not a second Tree seed)
     fern: draw-your-own-leaf with 4 copy rules (existing Fern seed untouched)
     spiral: bundled public-domain photos + credits; no camera; most but not all
             sunflowers are Fibonacci (about 1 in 5 are not; Swinton 2016)
     halve: 1/2+1/4+...+1/64 = 63/64 only; no grain-measure (hekat) link, no
             sense labels, no Eye-of-Horus-as-fact.
*/
(function(root){
'use strict';
var GOLD='#E6B454', CR='#fff8ec', NK='#0d0f1a', INK='#2f2a24';
var MODE=null; /* 'tree'|'fern'|'spiral'|'halve' or null = classic 15 seeds */
var ST={windOn:0,windT:0,raf:0,plant:{segs:[],tips:0,gens:0,ang:28,len:0.28,shrink:0.68},
  fern:{leaf:[],rules:null,copies:0,stamps:[],points:null,pointN:0,kind:'dots',classic:1,focus:null},
  spiral:{id:'sunflower',marked:{},family:'cw',shown:0},
  halve:{n:0,zoom:0,focus:null},
  night:false};

var FIB=[1,1,2,3,5,8,13,21,34,55,89,144,233];
function isFib(n){return FIB.indexOf(n)>=0}
function fibNeighbors(a,b){
  var i,j;
  for(i=0;i<FIB.length;i++)if(FIB[i]===a)for(j=0;j<FIB.length;j++)if(FIB[j]===b)return Math.abs(i-j)===1;
  return false;
}

function t(s,o){
  var lang='en';
  try{if((typeof LANG==='string'&&LANG==='es')||(typeof lampLang==='function'&&lampLang()==='es')||/^es/.test(document.documentElement.lang||''))lang='es'}catch(e){}
  var r=s;
  if(lang==='es'&&ES[s])r=ES[s];
  else{try{if(typeof patT==='function'){var p=patT(s,o);if(p&&p!==s)return p}}catch(e){}}
  if(o)for(var k in o)r=String(r).split('{'+k+'}').join(o[k]);
  return r;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function G(){try{return (typeof PAT106==='object'&&PAT106&&PAT106.grow)||null}catch(e){return null}}
function unit(){try{return typeof PAT106==='object'&&PAT106?PAT106.unit:null}catch(e){return null}}
function inGrow(){return unit()==='grow'&&!!document.getElementById('patGrowCv')}
function night(){try{return typeof patNight==='function'&&!!patNight()}catch(e){return false}}
function reduced(){try{return(typeof patReduced==='function'&&patReduced())||(typeof lampReduced73==='function'&&lampReduced73())||(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function paper(){return night()?NK:CR}
function ink(){return night()?'#f4f0e6':INK}
function $id(id){return document.getElementById(id)}

/* Spanish drafts only (not written to lang/es.json). */
var ES={
  'More ways':'Otras formas',
  'Fractal tree':'Árbol fractal',
  'Copy-leaf fern':'Helecho de copias',
  'Count the spiral':'Cuenta la espiral',
  'Halving puzzle':'Rompecabezas de mitades',
  'Angle':'Ángulo',
  'Branch length':'Largo de rama',
  'Shrink':'Encoje',
  'Plant':'Plantar',
  'Wind':'Viento',
  'Wind is on':'Viento encendido',
  'Wind is off':'Viento apagado',
  'Each branch splits in 2, turns {a}°, and shrinks to {s}%.':
    'Cada rama se parte en 2, gira {a}° y se encoge al {s}%.',
  '{n} branch tips':' {n} puntas de rama'.trim(),
  '{n} branches drawn':'{n} ramas dibujadas',
  'Draw a leaf':'Dibuja una hoja',
  'Clear leaf':'Borrar la hoja',
  'Use a simple leaf':'Usar una hoja sencilla',
  'Copy the leaf':'Copiar la hoja',
  'Classic fern rules':'Reglas clásicas del helecho',
  'Four copy rules':'Cuatro reglas de copia',
  'Stem (squashed copy)':'Tallo (copia aplastada)',
  'Up the stem':'Hacia arriba por el tallo',
  'Left leaflet':'Foliolo izquierdo',
  'Right leaflet':'Foliolo derecho',
  'Shrink across':'Encoje a lo ancho',
  'Shrink up':'Encoje a lo alto',
  'Turn':'Giro',
  'Move across':'Mover a lo ancho',
  'Move up':'Mover a lo alto',
  '{n} copies drawn':'{n} copias dibujadas',
  '{n} points drawn':'{n} puntos dibujados',
  'The picture starts as a fern of many tiny points, using these 4 rules. Draw a leaf and tap Copy the leaf to reshape it.':
    'El dibujo empieza como un helecho de muchos puntos pequeños, con estas 4 reglas. Dibuja una hoja y pulsa Copiar la hoja para cambiar su forma.',
  'This piece is {f}.':'Esta pieza es {f}.',
  'Tap a small piece to see its size.':'Toca una pieza pequeña para ver su tamaño.',
  'The picture is made of smaller copies of your leaf, using exactly these 4 rules.':
    'El dibujo está hecho de copias más pequeñas de tu hoja, con exactamente estas 4 reglas.',
  'The Fern seed in the row above is the fixed fern, and it is unchanged.':
    'La semilla Helecho de la fila de arriba es el helecho fijo, y no cambia.',
  'The up-the-stem copy is used most often, so the fern fills in.':
    'La copia que sube por el tallo se usa más a menudo, para que el helecho se llene.',
  'Sunflower':'Girasol',
  'Pine cone':'Piña',
  'Spiral aloe':'Áloe espiral',
  'Count the arms that wind this way':'Cuenta los brazos que giran hacia este lado',
  'Clockwise':'Hacia la derecha',
  'Counterclockwise':'Hacia la izquierda',
  'Tap each arm to mark it.':'Toca cada brazo para marcarlo.',
  'Show the counts':'Mostrar las cuentas',
  'Hide the counts':'Ocultar las cuentas',
  'You marked {m} of {n}.':'Marcaste {m} de {n}.',
  '{n} arms wind clockwise.':'{n} brazos giran hacia la derecha.',
  '{n} arms wind counterclockwise.':'{n} brazos giran hacia la izquierda.',
  '{a} and {b} sit next to each other in the Fibonacci list.':
    '{a} y {b} están uno al lado del otro en la lista de Fibonacci.',
  '{a} and {b} are not neighbors in the Fibonacci list.':
    '{a} y {b} no son vecinos en la lista de Fibonacci.',
  'Most sunflower heads show a Fibonacci pair, but not all. In a large study, about 1 in 5 heads did not.':
    'En la mayoría de las cabezas de girasol se ve un par de Fibonacci, pero no en todas. En un estudio grande, unas 1 de cada 5 no lo mostraban.',
  'You can count the arms on a real pine cone, sunflower, or succulent in person. This app has no camera and stores nothing.':
    'Puedes contar los brazos en una piña, un girasol o una suculenta de verdad, en persona. Esta app no tiene cámara y no guarda nada.',
  'Photo credit:':'Crédito de la foto:',
  'A whole that never quite fills':'Un entero que nunca se llena del todo',
  'Add the next piece':'Añadir la pieza siguiente',
  'Take one piece back':'Quitar una pieza',
  'Halve again':'Volver a partir por la mitad',
  'Back to the whole':'Volver al entero',
  'These pieces add up to {s}, just one little piece short of a whole.':
    'Estas piezas suman {s}, solo una pieza pequeña menos que un entero.',
  'One little piece is still open. You can always halve again.':
    'Todavía queda una pieza pequeña abierta. Siempre puedes volver a partir por la mitad.',
  'The leftover can be halved again and again. Each new piece is smaller, and a finite list of halves never quite fills the whole.':
    'Lo que queda se puede partir por la mitad una y otra vez. Cada pieza nueva es más pequeña, y una lista finita de mitades nunca llena del todo el entero.',
  'Back to the 15 seeds':'Volver a las 15 semillas',
  'degrees':'grados'
};

/* ---------- photos (bundled, public domain / CC0, with credits) ---------- */
/* Spiral counts were taken from these pictures (LESSON 7), not from a remembered formula.
   Centers and pitches are in image coordinates 0..1. Tune if a crop changes. */
var PHOTOS=[
  {id:'sunflower', file:'grow-modes/photos/sunflower-new-mexico.webp',
    label:'Sunflower', kind:'sunflower',
    credit:'NathanScientific, Close-up sunflower head, New Mexico, U.S., 30 June 2020. Wikimedia Commons, CC0 (public-domain dedication). Cropped and resized for this preview.',
    source:'https://commons.wikimedia.org/wiki/File:Close-up_sunflower_head,_New_Mexico,_U.S.jpg',
    license:'CC0 1.0',
    /* disk center in the bundled crop (1280×981). Families counted on the packed disk. */
    cx:528/1280, cy:496/981,
    families:[
      {id:'cw',  dir:'clockwise',        n:21, pitch:1.15, phase:-0.35, r0:0.07, r1:0.30},
      {id:'ccw', dir:'counterclockwise', n:34, pitch:0.72, phase: 0.10, r0:0.07, r1:0.30}
    ],
    honest:'Most sunflower heads show a Fibonacci pair, but not all. In a large study, about 1 in 5 heads did not.'
  },
  {id:'pine', file:'grow-modes/photos/pine-cone.webp',
    label:'Pine cone', kind:'pine',
    credit:'RoRo, Pine cone detail 1. Wikimedia Commons, CC0 (public-domain dedication). Cropped and resized for this preview (the photographer’s hand is outside the crop).',
    source:'https://commons.wikimedia.org/wiki/File:Pine_cone_detail_1.jpg',
    license:'CC0 1.0',
    /* Side-on cone: tip and axis in normalized coords; families are helices on a taper. */
    tipx:0.70, tipy:0.90, basex:0.54, basey:0.16, rw:0.28,
    families:[
      {id:'cw',  dir:'clockwise',        n:8,  turns:2.15, phase:0.15},
      {id:'ccw', dir:'counterclockwise', n:13, turns:3.40, phase:0.02}
    ]
  },
  {id:'aloe', file:'grow-modes/photos/aloe-polyphylla.webp',
    label:'Spiral aloe', kind:'succulent',
    credit:'Daderot, Aloe polyphylla, Auckland Botanic Gardens, 7 October 2024. Wikimedia Commons, CC0 (public-domain dedication). Cropped and resized for this preview.',
    source:'https://commons.wikimedia.org/wiki/File:Aloe_polyphylla_-_Auckland_Botanic_Gardens_-_Auckland,_NZ_-_DSC08556.jpg',
    license:'CC0 1.0',
    cx:655/1280, cy:395/853,
    families:[
      {id:'cw',  dir:'clockwise',        n:8,  pitch:0.95, phase:-0.20, r0:0.05, r1:0.42},
      {id:'ccw', dir:'counterclockwise', n:13, pitch:0.58, phase: 0.40, r0:0.05, r1:0.42}
    ]
  }
];

function photoById(id){for(var i=0;i<PHOTOS.length;i++)if(PHOTOS[i].id===id)return PHOTOS[i];return PHOTOS[0]}

/* ---------- CSS (ink and card tokens; no inherited-on-dark-chrome trap, LESSON 33) ---------- */
function css(){
  if($id('gmpreviewcss'))return;
  var s=document.createElement('style');s.id='gmpreviewcss';
  s.textContent=
  '#patterns .gm-root{margin:8px 0 12px;color:var(--ink,'+INK+');font:inherit}'+
  '#patterns .gm-h{margin:8px 0 6px;text-align:center;font-size:1.02rem;color:var(--ink,'+INK+');font-weight:700}'+
  '#patterns .gm-ways{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}'+
  '@media(max-width:420px){#patterns .gm-ways{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '#patterns .gm-ways button{width:100%;min-height:72px;padding:8px 6px;border-radius:16px;border:2px solid rgba(128,118,100,.55);background:var(--card,'+CR+');color:var(--ink,'+INK+');font:inherit;font-size:.8rem;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}'+
  '#patterns .gm-ways button.on{border-color:'+GOLD+';box-shadow:0 0 0 2px '+GOLD+',0 0 12px rgba(230,180,84,.4)}'+
  '#patterns .gm-ways svg{width:36px;height:36px;display:block;color:var(--ink,'+INK+')}'+
  '#patterns .gm-stage{max-width:36rem;margin:8px auto 12px;padding:12px;border-radius:20px;background:var(--card,'+CR+');border:2px solid rgba(128,118,100,.45);color:var(--ink,'+INK+')}'+
  '#patterns .gm-stage h3{margin:0 0 8px;text-align:center;font-size:1.15rem;color:var(--ink,'+INK+')}'+
  '#patterns .gm-lead,#patterns .gm-note,#patterns .gm-credit,#patterns .gm-recipe{margin:6px 0;text-align:center;font-size:.92rem;color:var(--ink,'+INK+')} '+
  '#patterns .gm-credit{font-size:.78rem;line-height:1.35}'+
  '#patterns .gm-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}'+
  '#patterns .gm-btn{min-height:44px;min-width:44px;padding:8px 14px;border-radius:14px;border:2px solid rgba(128,118,100,.7);background:var(--card,'+CR+');color:var(--ink,'+INK+');font:inherit;font-size:.95rem}'+
  '#patterns .gm-btn.on{border-color:'+GOLD+';box-shadow:0 0 0 2px '+GOLD+'}'+
  '#patterns .gm-btn[aria-pressed="true"]{border-color:'+GOLD+';box-shadow:0 0 0 2px '+GOLD+'}'+
  '#patterns .gm-slider{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;margin:8px 0;color:var(--ink,'+INK+')}'+
  '#patterns .gm-slider label{font-size:.92rem;color:var(--ink,'+INK+')}'+
  '#patterns .gm-val{min-width:3.6rem;text-align:right;background:var(--card,'+CR+');color:var(--ink,'+INK+');border-radius:8px;padding:2px 6px;font-variant-numeric:tabular-nums}'+
  '#patterns .gm-slider input[type=range]{grid-column:1/-1;width:100%;height:32px;accent-color:'+GOLD+'}'+
  '#patterns .gm-count{margin:10px 0 0;text-align:center;font-size:1.05rem;color:var(--ink,'+INK+')}'+
  '#patterns .gm-count b{font-size:1.3rem}'+
  '#patterns .gm-cvwrap{position:relative;width:100%;max-width:28rem;margin:0 auto;}'+
  '#patterns .gm-cvwrap canvas{display:block;width:100%;height:auto;border-radius:16px;background:var(--card,'+CR+');touch-action:none}'+
  '#patterns.gm-mode-on #patGrowCv, #patterns.gm-mode-on .v198tower, #patterns.gm-mode-on .v198pal,'+
  '#patterns.gm-mode-on [data-gaf3breathe], #patterns.gm-mode-on [data-gaf3hold],'+
  '#patterns.gm-mode-on button[onclick*="patGrowStep106"], #patterns.gm-mode-on button[onclick*="patGrowNew106"],'+
  '#patterns.gm-mode-on button[onclick*="patGrowKeep106"], #patterns.gm-mode-on button[onclick*="patGrowSet106"],'+
  '#patterns.gm-mode-on #patGrowMsg, #patterns.gm-mode-on #patGrowHint, #patterns.gm-mode-on .g181-row,'+
  '#patterns.gm-mode-on button[onclick*="patGrowReset"], #patterns.gm-mode-on button[onclick*="patGrowTwist106"],'+ 
  '#patterns.gm-mode-on [data-grow-zoom-hint], #patterns.gm-mode-on .pat-row, #patterns.gm-mode-on .g3row{display:none!important}'+
  '#patterns.gm-mode-on [data-v198seed].on,#patterns.gm-mode-on [data-v198seed][aria-pressed="true"]{border-color:rgba(128,118,100,.55)!important;box-shadow:none!important}'+
  '#patterns .gm-rules{display:grid;gap:10px;margin:10px 0}'+
  '#patterns .gm-rule{border:2px solid rgba(128,118,100,.45);border-radius:16px;padding:8px 10px;background:var(--card,'+CR+');color:var(--ink,'+INK+')}'+
  '#patterns .gm-rule h4{margin:0 0 4px;font-size:.98rem;color:var(--ink,'+INK+')}'+
  '#patterns .gm-photos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 8px;padding:0;list-style:none}'+
  '#patterns .gm-photos button{width:100%;min-height:56px;padding:8px 6px;border-radius:14px;border:2px solid rgba(128,118,100,.55);background:var(--card,'+CR+');color:var(--ink,'+INK+');font:inherit;font-size:.85rem}'+
  '#patterns .gm-photos button.on{border-color:'+GOLD+';box-shadow:0 0 0 2px '+GOLD+'}'+
  '#patterns .gm-piece{font-size:.9rem}'+
  '#patterns .gm-sum{margin:8px 0 0;text-align:center;font-size:1.05rem;color:var(--ink,'+INK+')}'+
  '#patterns .gm-sum b{font-size:1.25rem}'+
  '#patterns .gm-backseeds{display:block;margin:10px auto 0;min-height:44px}'+
  '#patterns.gm-night .gm-root, #patterns.gm-night .gm-stage, #patterns.gm-night .gm-h, #patterns.gm-night .gm-lead, #patterns.gm-night .gm-note, #patterns.gm-night .gm-credit, #patterns.gm-night .gm-recipe, #patterns.gm-night .gm-count, #patterns.gm-night .gm-sum, #patterns.gm-night .gm-slider label, #patterns.gm-night .gm-val, #patterns.gm-night .gm-rule, #patterns.gm-night .gm-rule h4, #patterns.gm-night .gm-stage h3{color:#f4f0e6}'+
  '#patterns.gm-night .gm-ways button, #patterns.gm-night .gm-btn, #patterns.gm-night .gm-photos button{background:#252636;color:#f4f0e6;border-color:#5c574e}'+
  '#patterns.gm-night .gm-stage, #patterns.gm-night .gm-rule, #patterns.gm-night .gm-val{background:#252636;color:#f4f0e6}'+
  '@media(prefers-reduced-motion:reduce){#patterns .gm-stage{transition:none}}';

  document.head.appendChild(s);
}

var ICO={
  tree:'<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 40V24M22 24l-9-8M22 24l9-8M13 16l-5-5M13 16l2-7M31 16l5-5M31 16l-2-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  fern:'<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 40C20 28 18 18 12 6M21 30l-8-3M20 23l-8-5M18 15l-6-5M21 29l7-4M20 21l7-5M17 13l6-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  spiral:'<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 22c2 0 3 1.4 3 3s-2 4-5 4-6-3-6-7 4-9 9-9 11 4 11 11-6 13-13 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="22" cy="22" r="1.8" fill="currentColor"/></svg>',
  halve:'<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="16" fill="none" stroke="currentColor" stroke-width="2"/><path d="M22 6v32M22 22h16M22 22v16h11.3" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
};

/* ---------- chrome mount / strip (LESSON 30) ---------- */
function stopAllWork(){
  /* Cancel every grow-modes timer / observer / rAF. Safe to call from the hub. */
  stopWind();
  cancelPlantWork();
  if(ST._fernGen){try{root.cancelAnimationFrame(ST._fernGen)}catch(e){}ST._fernGen=0}
  if(ST._fernRaf){try{root.cancelAnimationFrame(ST._fernRaf)}catch(e){}ST._fernRaf=0}
  if(ST._spiralRaf){try{root.cancelAnimationFrame(ST._spiralRaf)}catch(e){}ST._spiralRaf=0}
  if(ST._armRaf){try{root.cancelAnimationFrame(ST._armRaf)}catch(e){}ST._armRaf=0}
  if(tidyT){try{root.clearTimeout(tidyT)}catch(e){}tidyT=0}
  if(mo){try{mo.disconnect()}catch(e){}mo=null}
  if(ST._seedMo){try{ST._seedMo.disconnect()}catch(e){}ST._seedMo=null}
}
function keepClassic(on){
  /* One remask of More ways text, then ask v199's LampKeep wrap to skip
     further walks while the 15 seeds are showing. */
  try{
    if(!root.LampKeep)return;
    if(on){
      root.LampKeep._skipClassic199=false;
      if(typeof root.LampKeep.run==='function')root.LampKeep.run();
      root.LampKeep._skipClassic199=true;
    }else{
      root.LampKeep._skipClassic199=false;
    }
  }catch(e){}
}
function strip(){
  stopAllWork();
  keepClassic(false);
  var el=$id('patterns');if(!el)return;
  /* Already off Grow and clean: do not scan the DOM on hub renders. */
  if(!el.classList.contains('gm-mode-on')&&!el.classList.contains('gm-night')&&!el.querySelector('[data-gmpreview]'))return;
  el.classList.remove('gm-mode-on','gm-night');
  el.querySelectorAll('[data-gmpreview]').forEach(function(n){if(n.parentNode)n.parentNode.removeChild(n)});
}
function hostRow(el){
  var host=el.querySelector('[data-gmpreview="ways"]');
  var seeds=el.querySelector('[data-v198seeds]');
  if(!host){
    host=document.createElement('div');host.className='gm-root';host.setAttribute('data-gmpreview','ways');
    if(seeds&&seeds.parentNode)seeds.parentNode.insertBefore(host,seeds.nextSibling);
    else{
      var cv=$id('patGrowCv');
      if(cv&&cv.parentNode)cv.parentNode.insertBefore(host,cv);
      else el.appendChild(host);
    }
  }else if(seeds&&host.previousElementSibling!==seeds){
    seeds.parentNode.insertBefore(host,seeds.nextSibling);
  }
  return host;
}
function mountWays(){
  if(!inGrow()){strip();return}
  css();
  preloadPhotos();
  var el=$id('patterns');if(!el)return;
  ST.night=night();
  el.classList.toggle('gm-night', !!ST.night);
  el.classList.toggle('gm-mode-on', !!MODE);
  var host=hostRow(el);
  var html='<p class="gm-h">'+esc(t('More ways'))+'</p>'+
    '<ul class="gm-ways" aria-label="'+esc(t('More ways'))+'">'+
    btnWay('tree',t('Fractal tree'),ICO.tree)+
    btnWay('fern',t('Copy-leaf fern'),ICO.fern)+
    btnWay('spiral',t('Count the spiral'),ICO.spiral)+
    btnWay('halve',t('Halving puzzle'),ICO.halve)+
    '</ul>';
  if(host._h!==html){host._h=html;host.innerHTML=html;
    host.querySelectorAll('[data-gmmode]').forEach(function(b){
      b.onclick=function(){setMode(b.getAttribute('data-gmmode'))}
    });
  }
  host.querySelectorAll('[data-gmmode]').forEach(function(b){
    var on=b.getAttribute('data-gmmode')===MODE;
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
  });
  bindSeeds(el);
  clearSeedHighlight(el);
  mountStage(el);
  if(MODE)root.requestAnimationFrame(function(){clearSeedHighlight($id('patterns'))});
  else keepClassic(true);
}
function seedSelected(b){return b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'}
function clearSeedHighlight(el){
  if(!el||!MODE)return;
  el.querySelectorAll('[data-v198seed]').forEach(function(b){
    if(seedSelected(b)){b.classList.remove('on');b.setAttribute('aria-pressed','false')}
  });
  watchSeedHighlight(el);
}
function watchSeedHighlight(el){
  if(ST._seedMo||!el)return;
  ST._seedMo=new MutationObserver(function(){
    if(!MODE)return;
    var host=$id('patterns');if(host)clearSeedHighlightQuiet(host);
  });
  var row=el.querySelector('[data-v198seeds]')||el;
  try{ST._seedMo.observe(row,{subtree:true,attributes:true,attributeFilter:['class','aria-pressed']})}catch(e){}
}
function clearSeedHighlightQuiet(el){
  if(!el||!MODE)return;
  el.querySelectorAll('[data-v198seed]').forEach(function(b){
    if(seedSelected(b)){b.classList.remove('on');b.setAttribute('aria-pressed','false')}
  });
}

function btnWay(id,label,ico){
  return '<li><button type="button" data-gmmode="'+id+'" aria-pressed="false">'+ico+'<span>'+esc(label)+'</span></button></li>';
}
function bindSeeds(el){
  el.querySelectorAll('[data-v198seed]').forEach(function(b){
    if(b._gmbound)return;b._gmbound=1;
    b.addEventListener('click',function(){if(MODE)leaveMode();},true);
  });
}
function leaveMode(){
  MODE=null;
  stopWind();
  unhookDraw();
  /* Observers and draw wrappers stay off while the 15 seeds are showing. */
  if(inGrow())mountWays();
  else strip();
}
function setMode(id){
  if(MODE===id){leaveMode();return}
  MODE=id;
  keepClassic(false);
  if(MODE!=='tree')stopWind();
  if(MODE==='fern'){if(!ST.fern.rules)ST.fern.rules=classicRules();if(!ST.fern.leaf.length)ST.fern.leaf=simpleLeaf();if(!ST.fern.points||!ST.fern.pointN)startClassicFern()}
  /* Hook the official drawer only while a More ways mode is actually open. */
  hookDraw();
  tidy();
  if(MODE==='tree')drawTree();
  if(MODE==='fern')drawFern();
  if(MODE==='spiral')drawSpiral();
  if(MODE==='halve')drawHalve();
}
function mountStage(el){
  var stage=el.querySelector('[data-gmpreview="stage"]');
  if(!MODE){if(stage&&stage.parentNode)stage.parentNode.removeChild(stage);return}
  if(!stage){
    stage=document.createElement('section');stage.className='gm-stage';stage.setAttribute('data-gmpreview','stage');
    var ways=el.querySelector('[data-gmpreview="ways"]');
    var cv=$id('patGrowCv');
    if(ways&&ways.parentNode)ways.parentNode.insertBefore(stage,ways.nextSibling);
    else if(cv&&cv.parentNode)cv.parentNode.insertBefore(stage,cv);
    else el.appendChild(stage);
  }
  var html='';
  if(MODE==='tree')html=treeHTML();
  else if(MODE==='fern')html=fernHTML();
  else if(MODE==='spiral')html=spiralHTML();
  else if(MODE==='halve')html=halveHTML();
  html+='<button type="button" class="gm-btn gm-backseeds" data-gmback="1">'+esc(t('Back to the 15 seeds'))+'</button>';
  var key=MODE+'|'+(MODE==='spiral'?ST.spiral.id+'|'+ST.spiral.shown:'')+'|'+(MODE==='halve'?ST.halve.n+'|'+ST.halve.zoom:'')+'|'+(MODE==='fern'&&ST.fern.classic?'C':'');
  if(stage._k!==key){stage._k=key;stage._h=html;stage.innerHTML=html;bindStage(stage)}
  else syncStage(stage);
}
function bindStage(stage){
  var b=stage.querySelector('[data-gmback]');if(b)b.onclick=function(){leaveMode()};
  if(MODE==='tree')bindTree(stage);
  if(MODE==='fern')bindFern(stage);
  if(MODE==='spiral')bindSpiral(stage);
  if(MODE==='halve')bindHalve(stage);
}
function syncStage(stage){
  if(MODE==='tree')syncTree(stage);
  if(MODE==='fern')syncFern(stage);
  if(MODE==='spiral')syncSpiral(stage);
  if(MODE==='halve')syncHalve(stage);
}

/* ---------- 1. Fractal tree ---------- */
function treeHTML(){
  var p=ST.plant;
  return '<h3>'+esc(t('Fractal tree'))+'</h3>'+
    '<p class="gm-recipe" data-gmrecipe="1">'+esc(treeRecipe())+'</p>'+
    sliderHTML('gm-ang',t('Angle'),Math.round(p.ang),15,45,1,'°')+
    sliderHTML('gm-len',t('Branch length'),Math.round(p.len*100),16,40,1,'%')+
    sliderHTML('gm-sh',t('Shrink'),Math.round(p.shrink*100),50,85,1,'%')+
    '<div class="gm-row">'+
      '<button type="button" class="gm-btn" data-gmplant="1">'+esc(t('Plant'))+'</button>'+
      '<button type="button" class="gm-btn" data-gmwind="1" aria-pressed="'+(ST.windOn?'true':'false')+'">'+esc(ST.windOn?t('Wind is on'):t('Wind is off'))+'</button>'+
    '</div>'+
    '<div class="gm-cvwrap"><canvas id="gmTreeCv" width="720" height="720" aria-label="'+esc(t('Fractal tree'))+'"></canvas></div>'+
    '<p class="gm-count" data-gmtreecount="1">'+treeCountText()+'</p>';
}
function sliderHTML(id,label,val,min,max,step,unit){
  return '<div class="gm-slider">'+
    '<label for="'+id+'">'+esc(label)+'</label>'+
    '<span class="gm-val" data-gmfor="'+id+'">'+esc(String(val)+(unit||''))+'</span>'+
    '<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" aria-valuemin="'+min+'" aria-valuemax="'+max+'" aria-valuenow="'+val+'" aria-label="'+esc(label)+'">'+
    '</div>';
}
function treeRecipe(){
  return t('Each branch splits in 2, turns {a}°, and shrinks to {s}%.',{a:String(Math.round(ST.plant.ang)),s:String(Math.round(ST.plant.shrink*100))});
}
function treeCountText(){
  var p=ST.plant;
  return '<b>'+esc(t('{n} branch tips',{n:String(p.tips)}))+'</b> · '+esc(t('{n} branches drawn',{n:String(p.segs.length)}));
}
function bindTree(stage){
  var a=$id('gm-ang'),l=$id('gm-len'),s=$id('gm-sh');
  function read(){
    ST.plant.ang=+a.value;ST.plant.len=(+l.value)/100;ST.plant.shrink=(+s.value)/100;
    syncTree(stage);
  }
  [a,l,s].forEach(function(inp){if(!inp)return;inp.addEventListener('input',read);inp.addEventListener('change',read)});
  var pl=stage.querySelector('[data-gmplant]');if(pl)pl.onclick=function(){plantTreeAndDraw(function(){syncTree(stage)})};
  var w=stage.querySelector('[data-gmwind]');if(w)w.onclick=function(){ST.windOn=!ST.windOn;if(ST.windOn&&!reduced())startWind();else stopWind();syncTree(stage);drawTree()};
  if(!ST.plant.segs.length)plantTreeAndDraw(function(){syncTree(stage)});
  else drawTree();
  syncTree(stage);
}
function syncTree(stage){
  var p=ST.plant;
  setVal(stage,'gm-ang',Math.round(p.ang)+'°');
  setVal(stage,'gm-len',Math.round(p.len*100)+'%');
  setVal(stage,'gm-sh',Math.round(p.shrink*100)+'%');
  var r=stage.querySelector('[data-gmrecipe]');if(r)r.textContent=treeRecipe();
  var c=stage.querySelector('[data-gmtreecount]');if(c)c.innerHTML=treeCountText();
  var w=stage.querySelector('[data-gmwind]');if(w){w.setAttribute('aria-pressed',ST.windOn?'true':'false');w.textContent=ST.windOn?t('Wind is on'):t('Wind is off')}
}
function setVal(stage,id,text){
  var n=stage.querySelector('[data-gmfor="'+id+'"]');if(n)n.textContent=text;
  var inp=$id(id);if(inp)inp.setAttribute('aria-valuenow',String(inp.value));
}
var TREE_SLICE_MS=7;
function cancelPlantWork(){
  if(ST._plantRaf){try{root.cancelAnimationFrame(ST._plantRaf)}catch(e){}ST._plantRaf=0}
  if(ST._treeDrawRaf){try{root.cancelAnimationFrame(ST._treeDrawRaf)}catch(e){}ST._treeDrawRaf=0}
}
function finishPlant(segs){
  var tips=0,i,starts={},gens=0;
  function key(x,y){return (Math.round(x*4000))+','+(Math.round(y*4000))}
  for(i=0;i<segs.length;i++)starts[key(segs[i].x,segs[i].y)]=1;
  for(i=0;i<segs.length;i++){
    if(!starts[key(segs[i].x2,segs[i].y2)])tips++;
    if(segs[i].gen>gens)gens=segs[i].gen;
  }
  var p=ST.plant;p.segs=segs;p.tips=tips;p.gens=gens+1;
}
function plantTreeAndDraw(done){
  /* Walk the tree and paint it in ≤7 ms slices so tree-plant stays
     under the 4× long-task limit. Wind still uses sync drawTree(). */
  cancelPlantWork();
  var tick=ST._plantTick=(ST._plantTick||0)+1;
  var p=ST.plant,ang=p.ang*Math.PI/180,len=p.len,sh=p.shrink,min=0.012,maxSeg=4000;
  var stack=[{x:0.5,y:0.92,a:-Math.PI/2,L:len,gen:0}],segs=[];
  function plantChunk(){
    ST._plantRaf=0;
    if(ST._plantTick!==tick)return;
    var start=performance.now(),n,x2,y2;
    while(stack.length&&segs.length<maxSeg){
      n=stack.pop();
      if(n.L<min)continue;
      x2=n.x+Math.cos(n.a)*n.L;y2=n.y+Math.sin(n.a)*n.L;
      segs.push({x:n.x,y:n.y,x2:x2,y2:y2,gen:n.gen,L:n.L});
      stack.push({x:x2,y:y2,a:n.a+ang,L:n.L*sh,gen:n.gen+1});
      stack.push({x:x2,y:y2,a:n.a-ang,L:n.L*sh,gen:n.gen+1});
      if((segs.length&7)===0&&performance.now()-start>TREE_SLICE_MS)break;
    }
    if(stack.length&&segs.length<maxSeg){ST._plantRaf=root.requestAnimationFrame(plantChunk);return}
    finishPlant(segs);
    var stage=document.querySelector('[data-gmpreview="stage"]');if(stage)syncTree(stage);
    drawTreeSliced(function(){if(stage)syncTree(stage);if(done)done()});
  }
  ST._plantRaf=root.requestAnimationFrame(plantChunk);
}
function drawTreeSliced(done){
  var tick=ST._treeDrawTick=(ST._treeDrawTick||0)+1,i=0,cleared=0;
  function chunk(){
    ST._treeDrawRaf=0;
    if(ST._treeDrawTick!==tick)return;
    var cv=$id('gmTreeCv');if(!cv){if(done)done();return}
    var x=cv.getContext('2d'),W=cv.width,H=cv.height,p=ST.plant,start=performance.now(),s,bend=windBend(),n=night();
    if(!cleared){
      x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
      x.fillStyle=paper();x.fillRect(0,0,W,H);
      x.lineCap='round';x.lineJoin='round';
      cleared=1;
    }
    while(i<p.segs.length){
      s=p.segs[i];
      var lean=bend*(1-s.y)*0.9;
      var x1=s.x+lean*0.5,y1=s.y,x2=s.x2+lean,y2=s.y2;
      var u=s.gen/Math.max(1,p.gens-1);
      x.strokeStyle=n?mixHex('#9ec9a8','#E6B454',u):mixHex('#1e3f2c','#4a3518',u);
      x.lineWidth=Math.max(1.35,(4.6-s.gen*0.32))*W/720;
      x.beginPath();x.moveTo(x1*W,y1*H);x.lineTo(x2*W,y2*H);x.stroke();
      i++;
      if((i&7)===0&&performance.now()-start>TREE_SLICE_MS)break;
    }
    if(i<p.segs.length)ST._treeDrawRaf=root.requestAnimationFrame(chunk);
    else if(done)done();
  }
  ST._treeDrawRaf=root.requestAnimationFrame(chunk);
}
function plantTree(){
  /* Keep a named entry for ILGrowModes.plant; work is sliced. */
  plantTreeAndDraw();
}
function windBend(){
  if(!ST.windOn||reduced())return 0;
  return 0.10*Math.sin((root.performance?performance.now():Date.now())/1400);
}
function drawTree(){
  var cv=$id('gmTreeCv');if(!cv)return;
  var x=cv.getContext('2d'),W=cv.width,H=cv.height,p=ST.plant,i,s,bend=windBend();
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  x.fillStyle=paper();x.fillRect(0,0,W,H);
  x.lineCap='round';x.lineJoin='round';
  var n=night();
  for(i=0;i<p.segs.length;i++){
    s=p.segs[i];
    /* Gentle wind leans already-planted branches (taller ones more). The Plant recipe is the slider rule; counts stay the same. */
    var lean=bend*(1-s.y)*0.9;
    var x1=s.x+lean*0.5,y1=s.y,x2=s.x2+lean,y2=s.y2;
    var u=s.gen/Math.max(1,p.gens-1);
    x.strokeStyle=n?mixHex('#9ec9a8','#E6B454',u):mixHex('#1e3f2c','#4a3518',u);
    x.lineWidth=Math.max(1.35,(4.6-s.gen*0.32))*W/720;
    x.beginPath();x.moveTo(x1*W,y1*H);x.lineTo(x2*W,y2*H);x.stroke();
  }
}
function mixHex(a,b,u){u=u<0?0:u>1?1:u;function h(c){c=c.replace('#','');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
  var A=h(a),B=h(b),o='#',i;for(i=0;i<3;i++)o+=('0'+Math.round(A[i]+(B[i]-A[i])*u).toString(16)).slice(-2);return o}
function startWind(){
  stopWind(true);
  if(reduced())return;
  ST.windOn=1;
  (function tick(){if(!ST.windOn||MODE!=='tree'||!inGrow()){ST.raf=0;return}drawTree();ST.raf=root.requestAnimationFrame(tick)})();
}
function stopWind(keepFlag){
  if(ST.raf){try{root.cancelAnimationFrame(ST.raf)}catch(e){}ST.raf=0}
  if(!keepFlag)ST.windOn=0;
}

/* ---------- 2. Copy-machine fern (4 rules; existing Fern seed untouched) ---------- */
function classicRules(){
  /* Exact Barnsley IFS (a,b,c,d,e,f). Friendly sliders show a rotate+scale view. */
  return [
    {name:'Stem (squashed copy)', a:0,    b:0,    c:0,    d:0.16, e:0, f:0,    sx:0,    sy:0.16, rot:0,    tx:0, ty:0},
    {name:'Up the stem',          a:0.85, b:0.04, c:-0.04,d:0.85, e:0, f:1.60, sx:0.85, sy:0.85, rot:-2.7, tx:0, ty:1.60},
    {name:'Left leaflet',         a:0.20, b:-0.26,c:0.23, d:0.22, e:0, f:1.60, sx:0.3,  sy:0.34, rot:49,   tx:0, ty:1.60},
    {name:'Right leaflet',        a:-0.15,b:0.28, c:0.26, d:0.24, e:0, f:0.44, sx:0.3,  sy:0.37, rot:-66,  tx:0, ty:0.44}
  ];
}
function simpleLeaf(){
  /* An original leaflet (x across, y up). Copies are scaled down onto the fern. */
  var i,p=[],n=24;
  for(i=0;i<=n;i++){
    var u=i/n,x=0.22*Math.sin(u*Math.PI),y=0.04+0.9*u;
    p.push({x:x,y:y});
  }
  for(i=n-1;i>=0;i--){
    var u=i/n,x=-0.22*Math.sin(u*Math.PI),y=0.04+0.9*u;
    p.push({x:x,y:y});
  }
  return p;
}
function ruleToMatrix(r){
  if(ST.fern.classic)return r;
  var th=r.rot*Math.PI/180,c=Math.cos(th),s=Math.sin(th);
  return {a:r.sx*c,b:-r.sx*s,c:r.sy*s,d:r.sy*c,e:r.tx,f:r.ty,name:r.name,sx:r.sx,sy:r.sy,rot:r.rot,tx:r.tx,ty:r.ty};
}
function applyRule(r,x,y){return {x:r.a*x+r.b*y+r.e, y:r.c*x+r.d*y+r.f}}
function fernHTML(){
  var rs=ST.fern.rules||classicRules();
  var cards='',i,r;
  for(i=0;i<4;i++){
    r=rs[i];
    cards+='<div class="gm-rule" data-gmruleno="'+i+'"><h4>'+esc(t(r.name))+'</h4>'+
      sliderHTML('gm-r'+i+'sx',t('Shrink across'),Math.round(r.sx*100),-80,100,1,'%')+
      sliderHTML('gm-r'+i+'sy',t('Shrink up'),Math.round(r.sy*100),-80,100,1,'%')+
      sliderHTML('gm-r'+i+'rot',t('Turn'),Math.round(r.rot),-120,120,1,'°')+
      sliderHTML('gm-r'+i+'tx',t('Move across'),Math.round(r.tx*100),-80,80,1,'')+
      sliderHTML('gm-r'+i+'ty',t('Move up'),Math.round(r.ty*50),-20,200,1,'')+
      '</div>';
  }
  return '<h3>'+esc(t('Copy-leaf fern'))+'</h3>'+
    '<p class="gm-lead">'+esc(t('The picture starts as a fern of many tiny points, using these 4 rules. Draw a leaf and tap Copy the leaf to reshape it.'))+'</p>'+
    '<p class="gm-note">'+esc(t('The Fern seed in the row above is the fixed fern, and it is unchanged.'))+'</p>'+
    '<p class="gm-note">'+esc(t('The up-the-stem copy is used most often, so the fern fills in.'))+'</p>'+
    '<div class="gm-row">'+
      '<button type="button" class="gm-btn" data-gmleaf="clear">'+esc(t('Clear leaf'))+'</button>'+
      '<button type="button" class="gm-btn" data-gmleaf="simple">'+esc(t('Use a simple leaf'))+'</button>'+
      '<button type="button" class="gm-btn" data-gmcopy="1">'+esc(t('Copy the leaf'))+'</button>'+
      '<button type="button" class="gm-btn" data-gmclassic="1">'+esc(t('Classic fern rules'))+'</button>'+
    '</div>'+
    '<p class="gm-h">'+esc(t('Draw a leaf'))+'</p>'+
    '<div class="gm-cvwrap"><canvas id="gmFernCv" width="720" height="900" aria-label="'+esc(t('Draw a leaf'))+'"></canvas></div>'+
    '<p class="gm-count" data-gmferncount="1">'+esc(t('{n} copies drawn',{n:String(ST.fern.copies)}))+'</p>'+
    '<p class="gm-h">'+esc(t('Four copy rules'))+'</p>'+
    '<div class="gm-rules">'+cards+'</div>';
}
function bindFern(stage){
  var i,keys=['sx','sy','rot','tx','ty'],deb;
  function read(){
    var rs=ST.fern.rules;ST.fern.classic=0;
    for(i=0;i<4;i++){
      rs[i].sx=($id('gm-r'+i+'sx').value)/100;
      rs[i].sy=($id('gm-r'+i+'sy').value)/100;
      rs[i].rot=+$id('gm-r'+i+'rot').value;
      rs[i].tx=($id('gm-r'+i+'tx').value)/100;
      rs[i].ty=($id('gm-r'+i+'ty').value)/50;
    }
    syncFern(stage);
    if(deb)clearTimeout(deb);
    deb=setTimeout(function(){
      if(ST.fern.kind==='leaf'&&ST.fern.leaf&&ST.fern.leaf.length>1)copyLeaf();
      else startClassicFern();
      drawFern();syncFern(stage);
    },180);
  }
  for(i=0;i<4;i++)keys.forEach(function(k){var inp=$id('gm-r'+i+k);if(inp){inp.addEventListener('input',read);inp.addEventListener('change',read)}});
  stage.querySelector('[data-gmleaf="clear"]').onclick=function(){ST.fern.leaf=[];ST.fern.stamps=[];ST.fern.classic=1;startClassicFern();drawFern();syncFern(stage)};
  stage.querySelector('[data-gmleaf="simple"]').onclick=function(){ST.fern.leaf=simpleLeaf();copyLeaf();drawFern();syncFern(stage)};
  stage.querySelector('[data-gmcopy]').onclick=function(){copyLeaf();drawFern();syncFern(stage)};
  stage.querySelector('[data-gmclassic]').onclick=function(){ST.fern.rules=classicRules();ST.fern.classic=1;stage._h='';startClassicFern();mountWays();drawFern()};
  bindFernDraw();
  if(!ST.fern.points||!ST.fern.pointN)startClassicFern();
  drawFern();
  syncFern(stage);
}
function syncFern(stage){
  var c=stage.querySelector('[data-gmferncount]');
  if(c)c.textContent=ST.fern.kind==='leaf'?t('{n} copies drawn',{n:String(ST.fern.copies)}):t('{n} points drawn',{n:String(ST.fern.pointN||ST.fern.copies||0)});
  var rs=ST.fern.rules,i;
  if(!rs)return;
  for(i=0;i<4;i++){
    setVal(stage,'gm-r'+i+'sx',Math.round(rs[i].sx*100)+'%');
    setVal(stage,'gm-r'+i+'sy',Math.round(rs[i].sy*100)+'%');
    setVal(stage,'gm-r'+i+'rot',Math.round(rs[i].rot)+'°');
    setVal(stage,'gm-r'+i+'tx',String(Math.round(rs[i].tx*100)));
    setVal(stage,'gm-r'+i+'ty',String(Math.round(rs[i].ty*50)));
  }
}
function bindFernDraw(){
  var cv=$id('gmFernCv');if(!cv||cv._gmbound)return;cv._gmbound=1;
  var down=false;
  function at(ev){
    var r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
    var ix=x*6.4-3.2, iy=(1-y)*10.6-0.2;
    return {x:ix,y:iy};
  }
  function start(ev){if(ev.button!=null&&ev.button!==0)return;down=true;ST.fern.leaf=[];ST.fern.stamps=[];ST.fern.kind='dots';ST.fern.leaf.push(at(ev));try{cv.setPointerCapture(ev.pointerId)}catch(e){}drawFern();ev.preventDefault()}
  function move(ev){if(!down)return;ST.fern.leaf.push(at(ev));drawFern();ev.preventDefault()}
  function end(){down=false}
  cv.addEventListener('pointerdown',start);cv.addEventListener('pointermove',move);
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
}
function applyPts(r,pts){var j,np=[];for(j=0;j<pts.length;j++)np.push(applyRule(r,pts[j].x,pts[j].y));return np}
function leafCenter(leaf){
  var j,cx=0,cy=0,n=leaf.length;for(j=0;j<n;j++){cx+=leaf[j].x;cy+=leaf[j].y}
  return {x:cx/n,y:cy/n};
}
function scaleLeafAt(leaf,at,s){
  var c=leafCenter(leaf),j,np=[];
  for(j=0;j<leaf.length;j++)np.push({x:at.x+(leaf[j].x-c.x)*s,y:at.y+(leaf[j].y-c.y)*s});
  return np;
}
function pickRule(rules,u){
  /* Barnsley frequencies: the stem copy is used most often so the fern fills. */
  if(u<0.01)return rules[0];
  if(u<0.86)return rules[1];
  if(u<0.93)return rules[2];
  return rules[3];
}
function fernRnd(state){state[0]=state[0]+0x6D2B79F5|0;var t=Math.imul(state[0]^state[0]>>>15,1|state[0]);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
var FERN_SLICE_MS=7,FERN_POINTS=60000,FERN_LEAVES=12000,FERN_LEAF_SCALE=0.028;
function startClassicFern(){
  ST.fern.kind='dots';ST.fern.stamps=[];ST.fern.classic=ST.fern.classic||1;
  var N=FERN_POINTS,pts=ST.fern.points=new Float32Array(N*2),i=0,p={x:0,y:0},seed=[1234567];
  var rules=(ST.fern.rules||classicRules()).map(ruleToMatrix);
  var tick=ST.fern.tick=(ST.fern.tick||0)+1;
  for(i=0;i<40;i++)p=applyRule(pickRule(rules,fernRnd(seed)),p.x,p.y);
  i=0;ST.fern.pointN=0;ST.fern.copies=0;
  if(ST._fernGen){try{root.cancelAnimationFrame(ST._fernGen)}catch(e){}ST._fernGen=0}
  if(ST._fernRaf){try{root.cancelAnimationFrame(ST._fernRaf)}catch(e){}ST._fernRaf=0}
  var painted=0;
  function chunk(){
    ST._fernGen=0;
    if(ST.fern.tick!==tick)return;
    var cv=$id('gmFernCv');if(!cv){ST._fernGen=root.requestAnimationFrame(chunk);return}
    var x=cv.getContext('2d'),W=cv.width,H=cv.height,start=performance.now();
    function toC(px,py){return {x:W*(px+3.2)/6.4, y:H*(1-(py+0.2)/10.6)}}
    if(!painted){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.fillStyle=paper();x.fillRect(0,0,W,H);painted=1}
    x.fillStyle=night()?'#e6c86a':'#1c4e30';
    while(i<N){
      p=applyRule(pickRule(rules,fernRnd(seed)),p.x,p.y);
      pts[i*2]=p.x;pts[i*2+1]=p.y;
      var q=toC(p.x,p.y);x.fillRect(q.x,q.y,1.35,1.35);
      i++;
      if((i&7)===0&&performance.now()-start>FERN_SLICE_MS)break;
    }
    ST.fern.pointN=i;ST.fern.copies=i;
    var stage=document.querySelector('[data-gmpreview="stage"]');if(stage)syncFern(stage);
    if(i<N)ST._fernGen=root.requestAnimationFrame(chunk);
    else drawFern();
  }
  ST._fernGen=root.requestAnimationFrame(chunk);
}
function copyLeaf(){
  /* Reshape the classic fern with many tiny copies of the child's leaf. */
  var leaf=ST.fern.leaf;if(!leaf||leaf.length<2)leaf=ST.fern.leaf=simpleLeaf();
  var rules=(ST.fern.rules||classicRules()).map(ruleToMatrix);
  var N=FERN_LEAVES,stamps=new Array(N),i=0,p={x:0,y:0},seed=[7654321];
  var tick=ST.fern.tick=(ST.fern.tick||0)+1;
  ST.fern.kind='leaf';ST.fern.stamps=stamps;ST.fern.copies=0;ST.fern.pointN=0;
  for(i=0;i<40;i++)p=applyRule(pickRule(rules,fernRnd(seed)),p.x,p.y);
  i=0;
  if(ST._fernGen){try{root.cancelAnimationFrame(ST._fernGen)}catch(e){}ST._fernGen=0}
  if(ST._fernRaf){try{root.cancelAnimationFrame(ST._fernRaf)}catch(e){}ST._fernRaf=0}
  var painted=0;
  function chunk(){
    ST._fernGen=0;
    if(ST.fern.tick!==tick)return;
    var cv=$id('gmFernCv');if(!cv){ST._fernGen=root.requestAnimationFrame(chunk);return}
    var x=cv.getContext('2d'),W=cv.width,H=cv.height,start=performance.now(),j,q,s;
    function toC(pt){return {x:W*(pt.x+3.2)/6.4, y:H*(1-(pt.y+0.2)/10.6)}}
    if(!painted){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.fillStyle=paper();x.fillRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';painted=1}
    while(i<N){
      p=applyRule(pickRule(rules,fernRnd(seed)),p.x,p.y);
      s=stamps[i]=scaleLeafAt(leaf,p,FERN_LEAF_SCALE);
      var u=i/N;
      x.strokeStyle=night()?mixHex('#8ecf9a','#E6B454',u):mixHex('#1a4a2c','#3d6a4a',u);
      x.lineWidth=Math.max(0.55,0.7*W/720);
      x.beginPath();q=toC(s[0]);x.moveTo(q.x,q.y);
      for(j=1;j<s.length;j++){q=toC(s[j]);x.lineTo(q.x,q.y)}
      x.stroke();
      i++;
      if((i&7)===0&&performance.now()-start>FERN_SLICE_MS)break;
    }
    ST.fern.copies=i;
    var stage=document.querySelector('[data-gmpreview="stage"]');if(stage)syncFern(stage);
    if(i<N)ST._fernGen=root.requestAnimationFrame(chunk);
    else drawFern();
  }
  ST._fernGen=root.requestAnimationFrame(chunk);
}
function drawFern(){
  var cv=$id('gmFernCv');if(!cv)return;
  if(ST._fernRaf){try{root.cancelAnimationFrame(ST._fernRaf)}catch(e){}ST._fernRaf=0}
  var x=cv.getContext('2d'),W=cv.width,H=cv.height,j,s,p;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  x.fillStyle=paper();x.fillRect(0,0,W,H);
  function toC(pt){return {x:W*(pt.x+3.2)/6.4, y:H*(1-(pt.y+0.2)/10.6)}}
  x.lineCap='round';x.lineJoin='round';
  var n=night(),tick=ST.fern.drawTick=(ST.fern.drawTick||0)+1;
  function finishLeaf(){
    var leaf=ST.fern.leaf;
    if(leaf&&leaf.length){
      var minX=leaf[0].x,maxX=leaf[0].x,minY=leaf[0].y,maxY=leaf[0].y;
      for(j=1;j<leaf.length;j++){if(leaf[j].x<minX)minX=leaf[j].x;if(leaf[j].x>maxX)maxX=leaf[j].x;if(leaf[j].y<minY)minY=leaf[j].y;if(leaf[j].y>maxY)maxY=leaf[j].y}
      var pad=16,bw=110,bh=130,sx=maxX-minX||1,sy=maxY-minY||1,sc=Math.min((bw-16)/sx,(bh-16)/sy);
      x.fillStyle=n?'rgba(20,18,28,.82)':'rgba(255,250,240,.92)';
      x.strokeStyle=GOLD;x.lineWidth=2;
      x.beginPath();x.roundRect?x.roundRect(pad,H-bh-pad,bw,bh,12):(x.rect(pad,H-bh-pad,bw,bh));x.fill();x.stroke();
      x.beginPath();
      for(j=0;j<leaf.length;j++){
        var px=pad+8+(leaf[j].x-minX)*sc, py=H-pad-8-(leaf[j].y-minY)*sc;
        if(j)x.lineTo(px,py);else x.moveTo(px,py);
      }
      x.closePath();x.fillStyle=GOLD;x.globalAlpha=0.2;x.fill();x.globalAlpha=1;x.strokeStyle=GOLD;x.lineWidth=2;x.stroke();
    }
  }
  if(ST.fern.kind!=='leaf'){
    var pts=ST.fern.points,pn=ST.fern.pointN||0,ix=0;
    x.fillStyle=n?'#e6c86a':'#1c4e30';
    function dotChunk(){
      ST._fernRaf=0;
      if(ST.fern.drawTick!==tick||$id('gmFernCv')!==cv)return;
      var start=performance.now();
      while(ix<pn){
        p=toC({x:pts[ix*2],y:pts[ix*2+1]});
        x.fillRect(p.x,p.y,1.35,1.35);
        ix++;
        if((ix&7)===0&&performance.now()-start>FERN_SLICE_MS)break;
      }
      if(ix<pn){ST._fernRaf=root.requestAnimationFrame(dotChunk);return}
      finishLeaf();
    }
    if(pn)dotChunk();else finishLeaf();
    return;
  }
  var stamps=ST.fern.stamps,ix=0,need=ST.fern.copies||0;
  function stampOne(i){
    s=stamps[i];if(!s||!s.length)return;
    var u=i/Math.max(1,need);
    x.strokeStyle=n?mixHex('#8ecf9a','#E6B454',u):mixHex('#1a4a2c','#3d6a4a',u);
    x.lineWidth=Math.max(0.55,0.7*W/720);
    x.beginPath();p=toC(s[0]);x.moveTo(p.x,p.y);
    for(j=1;j<s.length;j++){p=toC(s[j]);x.lineTo(p.x,p.y)}
    x.stroke();
  }
  function leafChunk(){
    ST._fernRaf=0;
    if(ST.fern.drawTick!==tick||$id('gmFernCv')!==cv)return;
    var start=performance.now(),end=need;
    while(ix<end){stampOne(ix++);if((ix&7)===0&&performance.now()-start>FERN_SLICE_MS)break}
    if(ix<end){ST._fernRaf=root.requestAnimationFrame(leafChunk);return}
    finishLeaf();
  }
  if(need)leafChunk();else finishLeaf();
}

/* ---------- 3. Count the spiral ---------- */
var PHOTO_IMG={},PHOTO_CACHE={};
var SPIRAL_W=640,SPIRAL_H=500;
function photoCacheKey(ph){return ph.id+':'+(night()?'n':'d')}
function buildPhotoCache(ph,im){
  var key=photoCacheKey(ph),c=document.createElement('canvas');
  c.width=SPIRAL_W;c.height=SPIRAL_H;
  var x=c.getContext('2d');
  x.fillStyle=paper();x.fillRect(0,0,SPIRAL_W,SPIRAL_H);
  var box=im?fitBox(im.width,im.height,SPIRAL_W,SPIRAL_H):{x:0,y:0,w:SPIRAL_W,h:SPIRAL_H};
  if(im)x.drawImage(im,box.x,box.y,box.w,box.h);
  PHOTO_CACHE[key]={cv:c,box:box};
  return PHOTO_CACHE[key];
}
function loadPhoto(ph,cb){
  if(PHOTO_IMG[ph.id]&&PHOTO_IMG[ph.id].complete){cb(PHOTO_IMG[ph.id]);return}
  var im=new Image();PHOTO_IMG[ph.id]=im;im.onload=function(){cb(im)};im.onerror=function(){cb(null)};
  im.src=ph.file;
}
function preloadPhotos(){
  if(ST._preloading)return;ST._preloading=1;
  var i=0;
  function next(){
    if(i>=PHOTOS.length)return;
    var ph=PHOTOS[i++];
    if(PHOTO_CACHE[photoCacheKey(ph)]){next();return}
    loadPhoto(ph,function(im){
      root.requestAnimationFrame(function(){if(im)buildPhotoCache(ph,im);next()});
    });
  }
  next();
}
function spiralHTML(){
  var ph=photoById(ST.spiral.id),fam=familyOf(ph,ST.spiral.family);
  var tabs='',i;
  for(i=0;i<PHOTOS.length;i++){
    tabs+='<li><button type="button" data-gmphoto="'+PHOTOS[i].id+'"'+(PHOTOS[i].id===ph.id?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+esc(t(PHOTOS[i].label))+'</button></li>';
  }
  return '<h3>'+esc(t('Count the spiral'))+'</h3>'+
    '<ul class="gm-photos" aria-label="'+esc(t('Count the spiral'))+'">'+tabs+'</ul>'+
    '<p class="gm-lead">'+esc(t('Tap each arm to mark it.'))+'</p>'+
    '<div class="gm-row">'+
      '<button type="button" class="gm-btn" data-gmfam="cw" aria-pressed="'+(ST.spiral.family==='cw'?'true':'false')+'">'+esc(t('Clockwise'))+'</button>'+
      '<button type="button" class="gm-btn" data-gmfam="ccw" aria-pressed="'+(ST.spiral.family==='ccw'?'true':'false')+'">'+esc(t('Counterclockwise'))+'</button>'+
    '</div>'+
    '<div class="gm-cvwrap"><canvas id="gmSpiralCv" width="640" height="500" aria-label="'+esc(t(ph.label))+'"></canvas></div>'+
    '<p class="gm-count" data-gmspcount="1">'+spiralCountText(ph,fam)+'</p>'+
    '<div class="gm-row">'+
      '<button type="button" class="gm-btn" data-gmshow="1">'+esc(ST.spiral.shown?t('Hide the counts'):t('Show the counts'))+'</button>'+
    '</div>'+
    '<div data-gmspresult="1">'+spiralResultHTML(ph)+'</div>'+
    '<p class="gm-note" data-gmhonest="1"'+(ph.honest?'':' hidden')+'>'+(ph.honest?esc(t(ph.honest)):'')+'</p>'+
    '<p class="gm-note">'+esc(t('You can count the arms on a real pine cone, sunflower, or succulent in person. This app has no camera and stores nothing.'))+'</p>'+
    '<p class="gm-credit" data-gmcredit="1">'+esc(t('Photo credit:'))+' '+esc(ph.credit)+'</p>';
}
function familyOf(ph,id){for(var i=0;i<ph.families.length;i++)if(ph.families[i].id===id)return ph.families[i];return ph.families[0]}
function markedKey(pid,fid,i){return pid+':'+fid+':'+i}
function spiralCountText(ph,fam){
  var m=0,i,n=fam.n;
  for(i=0;i<n;i++)if(ST.spiral.marked[markedKey(ph.id,fam.id,i)])m++;
  return t('You marked {m} of {n}.',{m:String(m),n:String(n)});
}
function spiralResultHTML(ph){
  if(!ST.spiral.shown)return '';
  var a=ph.families[0],b=ph.families[1],html='';
  html+='<p class="gm-count">'+esc(t('{n} arms wind clockwise.',{n:String((a.dir==='clockwise'?a:b).n)}))+' '+
        esc(t('{n} arms wind counterclockwise.',{n:String((a.dir==='counterclockwise'?a:b).n)}))+'</p>';
  var n1=a.n,n2=b.n;
  if(fibNeighbors(n1,n2))html+='<p class="gm-note">'+esc(t('{a} and {b} sit next to each other in the Fibonacci list.',{a:String(n1),b:String(n2)}))+'</p>';
  else html+='<p class="gm-note">'+esc(t('{a} and {b} are not neighbors in the Fibonacci list.',{a:String(n1),b:String(n2)}))+'</p>';
  return html;
}
function refreshSpiralChrome(stage){
  var ph=photoById(ST.spiral.id);
  stage.querySelectorAll('[data-gmphoto]').forEach(function(b){
    var on=b.getAttribute('data-gmphoto')===ph.id;
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
  });
  var ho=stage.querySelector('[data-gmhonest]');
  if(ho){if(ph.honest){ho.hidden=false;ho.textContent=t(ph.honest)}else{ho.hidden=true;ho.textContent=''}}
  var cr=stage.querySelector('[data-gmcredit]');
  if(cr)cr.textContent=t('Photo credit:')+' '+ph.credit;
  var cv=$id('gmSpiralCv');if(cv)cv.setAttribute('aria-label',t(ph.label));
  syncSpiral(stage);
}
function bindSpiral(stage){
  stage.querySelectorAll('[data-gmphoto]').forEach(function(b){b.onclick=function(){ST.spiral.id=b.getAttribute('data-gmphoto');ST.spiral.marked={};ST.spiral.shown=0;refreshSpiralChrome(stage);drawSpiral()}});
  stage.querySelectorAll('[data-gmfam]').forEach(function(b){b.onclick=function(){ST.spiral.family=b.getAttribute('data-gmfam');drawSpiral();syncSpiral(stage)}});
  var sh=stage.querySelector('[data-gmshow]');if(sh)sh.onclick=function(){ST.spiral.shown=!ST.spiral.shown;refreshSpiralChrome(stage);drawSpiral()};
  var cv=$id('gmSpiralCv');
  if(cv&&!cv._gmbound){cv._gmbound=1;cv.addEventListener('pointerdown',onSpiralTap)}
  drawSpiral();
}
function syncSpiral(stage){
  var ph=photoById(ST.spiral.id),fam=familyOf(ph,ST.spiral.family);
  var c=stage.querySelector('[data-gmspcount]');if(c)c.textContent=spiralCountText(ph,fam);
  stage.querySelectorAll('[data-gmfam]').forEach(function(b){var on=b.getAttribute('data-gmfam')===ST.spiral.family;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
  var r=stage.querySelector('[data-gmspresult]');if(r)r.innerHTML=spiralResultHTML(ph);
  var sh=stage.querySelector('[data-gmshow]');if(sh)sh.textContent=ST.spiral.shown?t('Hide the counts'):t('Show the counts');
}
function armPath(ph,fam,i,W,H){
  /* returns canvas points for arm i */
  var pts=[],k,r,th,x,y;
  if(ph.kind==='pine'){
    var tipx=ph.tipx*W,tipy=ph.tipy*H,bx=ph.basex*W,by=ph.basey*H;
    var vx=bx-tipx,vy=by-tipy,len=Math.sqrt(vx*vx+vy*vy)||1;
    var ux=vx/len,uy=vy/len,px=-uy,py=ux;
    var sign=fam.dir==='clockwise'?1:-1;
    for(k=0;k<=40;k++){
      var u=k/40;
      var rad=(0.04+0.92*u)*ph.rw*Math.min(W,H);
      th=fam.phase+sign*fam.turns*2*Math.PI*u + 2*Math.PI*i/fam.n;
      x=tipx+ux*u*len + Math.cos(th)*rad*px + Math.sin(th)*0; /* radius in perpendicular */
      /* use perpendicular only: */
      x=tipx+ux*u*len + Math.cos(th)*rad*px;
      y=tipy+uy*u*len + Math.cos(th)*rad*py;
      pts.push({x:x,y:y});
    }
    return pts;
  }
  var cx=ph.cx*W,cy=ph.cy*H,R=Math.min(W,H);
  var sign=fam.dir==='clockwise'?1:-1;
  for(k=0;k<=50;k++){
    var u=k/50;
    r=(fam.r0+(fam.r1-fam.r0)*u)*R*2; /* r0/r1 are half-fractions of min side? stored as fraction of width */
    r=(fam.r0+(fam.r1-fam.r0)*u)*W;
    th=fam.phase + 2*Math.PI*i/fam.n + sign*fam.pitch*Math.log((u+0.08)/0.08);
    pts.push({x:cx+r*Math.cos(th), y:cy+r*Math.sin(th)});
  }
  return pts;
}
function onSpiralTap(ev){
  var cv=$id('gmSpiralCv');if(!cv)return;
  var r=cv.getBoundingClientRect(),sx=cv.width/r.width,sy=cv.height/r.height;
  var x=(ev.clientX-r.left)*sx,y=(ev.clientY-r.top)*sy;
  var ph=photoById(ST.spiral.id),fam=familyOf(ph,ST.spiral.family),i,best=-1,bd=1e9,j,d,pts;
  for(i=0;i<fam.n;i++){
    pts=armPath(ph,fam,i,cv.width,cv.height);
    for(j=0;j<pts.length;j++){
      d=(pts[j].x-x)*(pts[j].x-x)+(pts[j].y-y)*(pts[j].y-y);
      if(d<bd){bd=d;best=i}
    }
  }
  if(best>=0&&bd<28*28){
    var k=markedKey(ph.id,fam.id,best);
    ST.spiral.marked[k]=!ST.spiral.marked[k];
    drawSpiral();
    var stage=document.querySelector('[data-gmpreview="stage"]');if(stage)syncSpiral(stage);
  }
}
function drawSpiral(){
  if(ST._spiralRaf){try{root.cancelAnimationFrame(ST._spiralRaf)}catch(e){}ST._spiralRaf=0}
  ST._spiralRaf=root.requestAnimationFrame(function(){ST._spiralRaf=0;drawSpiralNow()});
}
function drawSpiralNow(){
  var cv=$id('gmSpiralCv');if(!cv)return;
  var ph=photoById(ST.spiral.id);
  function blit(cache){
    if(!$id('gmSpiralCv')||photoById(ST.spiral.id).id!==ph.id)return;
    var x=cv.getContext('2d');
    x.setTransform(1,0,0,1,0,0);
    x.drawImage(cache.cv,0,0);
    if(ST._armRaf){try{root.cancelAnimationFrame(ST._armRaf)}catch(e){}ST._armRaf=0}
    ST._armRaf=root.requestAnimationFrame(function(){ST._armRaf=0;drawSpiralArms(cv,ph,cache)});
  }
  var cache=PHOTO_CACHE[photoCacheKey(ph)];
  if(cache){blit(cache);return}
  loadPhoto(ph,function(im){
    root.requestAnimationFrame(function(){
      if(!im){var x=cv.getContext('2d');x.fillStyle=paper();x.fillRect(0,0,cv.width,cv.height);x.fillStyle=ink();x.font='16px system-ui';x.fillText(ph.label,20,40);return}
      blit(buildPhotoCache(ph,im));
    });
  });
}
function drawSpiralArms(cv,ph,cache){
  if(!$id('gmSpiralCv')||$id('gmSpiralCv')!==cv)return;
  if(photoById(ST.spiral.id).id!==ph.id)return;
  var x=cv.getContext('2d'),box=cache.box,iw=box.w,ih=box.h;
  var fam=familyOf(ph,ST.spiral.family),i,pts,j,col;
  x.lineCap='round';x.lineJoin='round';
  for(i=0;i<fam.n;i++){
    var on=!!ST.spiral.marked[markedKey(ph.id,fam.id,i)]||ST.spiral.shown;
    if(!on)continue;
    pts=armPath(ph,fam,i,iw,ih);
    for(j=0;j<pts.length;j++){pts[j].x+=box.x;pts[j].y+=box.y}
    col=fam.dir==='clockwise'?'#b03020':'#143a8a';
    if(night())col=fam.dir==='clockwise'?'#ffb08a':'#9fd0ff';
    x.strokeStyle=col;x.lineWidth=ST.spiral.shown&&!ST.spiral.marked[markedKey(ph.id,fam.id,i)]?6:9;
    x.globalAlpha=ST.spiral.shown&&!ST.spiral.marked[markedKey(ph.id,fam.id,i)]?0.9:1;
    x.beginPath();x.moveTo(pts[0].x,pts[0].y);
    for(j=1;j<pts.length;j++)x.lineTo(pts[j].x,pts[j].y);
    x.stroke();x.globalAlpha=1;
    var mid=pts[Math.floor(pts.length*0.55)];
    x.fillStyle=col;x.beginPath();x.arc(mid.x,mid.y,14,0,6.2832);x.fill();
    x.fillStyle='#fff8ec';x.font='bold 16px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText(String(i+1),mid.x,mid.y);
  }
}
function fitBox(iw,ih,W,H){
  var s=Math.min(W/iw,H/ih);var w=iw*s,h=ih*s;return {x:(W-w)/2,y:(H-h)/2,w:w,h:h};
}

/* ---------- 4. Halving puzzle (fraction math only) ---------- */
function halveHTML(){
  var n=ST.halve.n,sum=n?((Math.pow(2,n)-1)+'/'+Math.pow(2,n)):'0',next=n<6?(1+'/'+Math.pow(2,n+1)):'';
  return '<h3>'+esc(t('Halving puzzle'))+'</h3>'+
    '<p class="gm-lead">'+esc(t('A whole that never quite fills'))+'</p>'+
    '<div class="gm-cvwrap"><canvas id="gmHalveCv" width="720" height="720" aria-label="'+esc(t('Halving puzzle'))+'"></canvas></div>'+
    '<p class="gm-sum" data-gmhsum="1">'+(n?esc(t('These pieces add up to {s}, just one little piece short of a whole.',{s:sum})).replace(sum,'<b>'+esc(sum)+'</b>'):'<b>0</b>')+'</p>'+
    (n>=6?'<p class="gm-note">'+esc(t('One little piece is still open. You can always halve again.'))+'</p>':'')+
    (ST.halve.zoom?'<p class="gm-note">'+esc(t('The leftover can be halved again and again. Each new piece is smaller, and a finite list of halves never quite fills the whole.'))+'</p>':'')+
    (n>=5?'<p class="gm-note">'+esc(t('Tap a small piece to see its size.'))+'</p>':'')+
    '<p class="gm-count" data-gmhfocus="1">'+(ST.halve.focus?esc(t('This piece is {f}.',{f:ST.halve.focus})):'')+'</p>'+
    '<div class="gm-row">'+
      '<button type="button" class="gm-btn" data-gmhadd="1">'+esc(n>=6?t('Halve again'):t('Add the next piece'))+'</button>'+
      '<button type="button" class="gm-btn" data-gmhback="1">'+esc(ST.halve.zoom?t('Back to the whole'):t('Take one piece back'))+'</button>'+
    '</div>';
}
function bindHalve(stage){
  var add=stage.querySelector('[data-gmhadd]');
  if(add)add.onclick=function(){
    if(ST.halve.n<6){ST.halve.n++;ST.halve.zoom=0}
    else ST.halve.zoom=Math.min(6,ST.halve.zoom+1);
    stage._h='';mountWays();drawHalve();
  };
  var back=stage.querySelector('[data-gmhback]');
  if(back)back.onclick=function(){
    if(ST.halve.zoom){ST.halve.zoom=0}
    else if(ST.halve.n>0)ST.halve.n--;
    stage._h='';mountWays();drawHalve();
  };
  var cv=$id('gmHalveCv');
  if(cv&&!cv._gmbound){cv._gmbound=1;cv.addEventListener('pointerdown',function(ev){
    var hit=halveHit(ev);
    if(hit&&hit.small){
      ST.halve.focus=hit.label;
      var st=document.querySelector('[data-gmpreview="stage"]');if(st)syncHalve(st);
      ev.preventDefault();return;
    }
    if(ST.halve.n<6){ST.halve.n++;ST.halve.zoom=0}
    else ST.halve.zoom=Math.min(6,ST.halve.zoom+1);
    var st=document.querySelector('[data-gmpreview="stage"]');if(st){st._h='';mountWays()}
    drawHalve();
  })}
  drawHalve();
  syncHalve(stage);
}
function syncHalve(stage){
  if(!stage)stage=document.querySelector('[data-gmpreview="stage"]');
  if(!stage)return;
  var f=stage.querySelector('[data-gmhfocus]');
  if(f)f.textContent=ST.halve.focus?t('This piece is {f}.',{f:ST.halve.focus}):'';
}
function pieceRects(nShow, zoom){
  /* A unit square, halved left/right then the remaining rectangle, and so on.
     Piece 0: left half. 1: top of remaining half. 2: left of remaining quarter... alternating. */
  var pieces=[],rem={x:0,y:0,w:1,h:1},i,horiz=true,p;
  for(i=0;i<6+zoom;i++){
    if(horiz){p={x:rem.x,y:rem.y,w:rem.w/2,h:rem.h};rem={x:rem.x+rem.w/2,y:rem.y,w:rem.w/2,h:rem.h}}
    else{p={x:rem.x,y:rem.y,w:rem.w,h:rem.h/2};rem={x:rem.x,y:rem.y+rem.h/2,w:rem.w,h:rem.h/2}}
    p.den=Math.pow(2,i+1);pieces.push(p);horiz=!horiz;
  }
  return {pieces:pieces,rem:rem};
}
var HALVE_LABEL_MIN=90;
function halveLayout(){
  var cv=$id('gmHalveCv');if(!cv)return null;
  var W=cv.width,H=cv.height,pad=W*0.1,z=ST.halve.zoom,n=ST.halve.n,data=pieceRects(n,z);
  var S=W-2*pad,ox=pad,oy=pad;
  if(z){
    var base=pieceRects(6,0),L=base.rem,scale=0.92/Math.max(L.w,L.h);
    ox=pad-(L.x*S*scale)+(S-L.w*S*scale)/2;
    oy=pad-(L.y*S*scale)+(S-L.h*S*scale)/2;
    S=S*scale;
  }
  return {cv:cv,W:W,H:H,z:z,n:n,data:data,S:S,ox:ox,oy:oy,show:z?6+z:n};
}
function halveHit(ev){
  var L=halveLayout();if(!L)return null;
  var r=L.cv.getBoundingClientRect();
  var x=(ev.clientX-r.left)/r.width*L.W,y=(ev.clientY-r.top)/r.height*L.H;
  var u=(x-L.ox)/L.S,v=(y-L.oy)/L.S,i,p,side;
  for(i=L.show-1;i>=0;i--){
    p=L.data.pieces[i];
    if(u>=p.x&&u<=p.x+p.w&&v>=p.y&&v<=p.y+p.h){
      side=Math.min(p.w,p.h)*L.S;
      return {kind:'piece',i:i,label:'1/'+p.den,small:side<HALVE_LABEL_MIN};
    }
  }
  var rem=L.z?L.data.rem:pieceRects(L.n,0).rem;
  if((L.n>0||L.z)&&u>=rem.x&&u<=rem.x+rem.w&&v>=rem.y&&v<=rem.y+rem.h){
    side=Math.min(rem.w,rem.h)*L.S;
    return {kind:'rem',label:'1/'+Math.pow(2,(L.z?6+L.z:L.n)),small:side<HALVE_LABEL_MIN};
  }
  return null;
}
function drawHalveLabel(x,cx,cy,text,fs,onDark){
  x.font='bold '+fs+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  var tw=x.measureText(text).width,pw=tw+10,ph=fs+8;
  /* High-contrast pill so the fraction always meets 4.5:1 against its own backing. */
  x.fillStyle=onDark?'#fff8ec':'#1a1610';
  var rx=cx-pw/2,ry=cy-ph/2;
  if(x.roundRect){x.beginPath();x.roundRect(rx,ry,pw,ph,6);x.fill()}
  else x.fillRect(rx,ry,pw,ph);
  x.fillStyle=onDark?'#1a1610':'#fff8ec';
  x.fillText(text,cx,cy);
}

function drawHalve(){

  var cv=$id('gmHalveCv');if(!cv)return;
  var x=cv.getContext('2d'),W=cv.width,H=cv.height,pad=W*0.1;
  var z=ST.halve.zoom,n=ST.halve.n,data=pieceRects(n,z);
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  x.fillStyle=paper();x.fillRect(0,0,W,H);
  var S=W-2*pad,ox=pad,oy=pad;
  if(z){
    /* zoom into the leftover of the 63/64 stage (the last 1/64 of the unit square) */
    var base=pieceRects(6,0),L=base.rem,scale=0.92/Math.max(L.w,L.h);
    ox=pad-(L.x*S*scale)+(S-L.w*S*scale)/2;
    oy=pad-(L.y*S*scale)+(S-L.h*S*scale)/2;
    S=S*scale;
  }
  function rect(p,fill,stroke){
    x.fillStyle=fill;x.strokeStyle=stroke;x.lineWidth=2;
    x.beginPath();x.rect(ox+p.x*S,oy+p.y*S,p.w*S,p.h*S);x.fill();x.stroke();
  }
  /* the whole */
  rect({x:0,y:0,w:1,h:1}, night()?'#16141c':'#efe7d4', night()?'#d8c8a0':'#5a5040');
  var pal=night()?['#c9a24a','#d07a4a','#6aa36a','#5a8aaa','#a57ab0','#c46a6a']:
                  ['#E6B454','#C45A3A','#3D6A62','#4a6b8a','#7a4e7e','#8a4a3a'];
  var show=z?6+z:n,i,p,cx,cy,label,fs;
  for(i=0;i<show;i++){
    p=data.pieces[i];
    rect(p,pal[i%pal.length], night()?'#fff8ec':'#2f2a24');
    if(Math.min(p.w,p.h)*S>=HALVE_LABEL_MIN){
      label='1/'+p.den;cx=ox+(p.x+p.w/2)*S;cy=oy+(p.y+p.h/2)*S;
      fs=Math.max(13,Math.min(26,Math.min(p.w,p.h)*S*0.28));
      drawHalveLabel(x,cx,cy,label,fs,lumHex(pal[i%pal.length])<0.45);
    }
  }
  /* leftover gap */
  var rem=z?data.rem:pieceRects(n,0).rem;
  if(n>0||z){
    x.setLineDash([5,4]);
    x.strokeStyle=GOLD;x.lineWidth=2.2;
    x.strokeRect(ox+rem.x*S,oy+rem.y*S,rem.w*S,rem.h*S);
    x.setLineDash([]);
    if(Math.min(rem.w,rem.h)*S>=HALVE_LABEL_MIN){
      var rlab='1/'+Math.pow(2,(z?6+z:n));
      fs=Math.max(13,Math.min(22,Math.min(rem.w,rem.h)*S*0.28));
      drawHalveLabel(x,ox+(rem.x+rem.w/2)*S,oy+(rem.y+rem.h/2)*S,rlab,fs,night());
    }
  }
}
function lumHex(c){c=c.replace('#','');var r=parseInt(c.slice(0,2),16)/255,g=parseInt(c.slice(2,4),16)/255,b=parseInt(c.slice(4,6),16)/255;
  function f(v){return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
  return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}

/* ---------- observers, hooks, boot (call prev always; never neutralize Grow drawers) ---------- */
var mounting=0, mo=null, tidyT=0;
function tidy(){
  if(mounting)return;
  if(!inGrow()){strip();return}
  mounting=1;
  if(mo)try{mo.disconnect()}catch(e){}
  try{mountWays()}finally{
    mounting=0;
    /* Re-observe only while a mode is open. Classic 15-seed draws must
       not pay for a grow-modes MutationObserver. */
    if(MODE)watch();
  }
}
function tidySoon(){
  if(tidyT)return;
  tidyT=root.setTimeout(function(){tidyT=0;try{tidy()}catch(e){}},0);
}
function watch(){
  /* Observe #patterns only while the Grow screen is actually open. */
  if(!inGrow()){if(mo){try{mo.disconnect()}catch(e){}mo=null}return}
  var el=$id('patterns');if(!el||mo||typeof MutationObserver!=='function')return;
  mo=new MutationObserver(function(muts){
    try{
      if(!inGrow()){if(tidyT){clearTimeout(tidyT);tidyT=0}strip();return}
      /* Classic 15-seed draws paint inside #patterns. Do not remount
         More ways on those mutations or official grow-perf long tasks
         pick up mountWays. */
      if(!MODE){
        var i,m,n,hot=0;
        for(i=0;i<muts.length&&!hot;i++){
          m=muts[i];
          if(m.target&&m.target.getAttribute&&m.target.getAttribute('data-gmpreview'))hot=1;
          if(m.addedNodes){for(n=0;n<m.addedNodes.length;n++){if(m.addedNodes[n].getAttribute&&m.addedNodes[n].getAttribute('data-gmpreview'))hot=1}}
        }
        if(!hot)return;
      }
      tidySoon();
    }catch(e){}
  });
  mo.observe(el,{childList:true,subtree:true});
}
function hookOpen(){
  if(typeof root.patOpen106==='function'&&!root.patOpen106._gmprev){
    var po=root.patOpen106;
    root.patOpen106=function(){
      var r=po.apply(this,arguments);
      try{
        if(!inGrow()){
          MODE=null;
          unhookDraw();
          strip();
        }else{
          /* Show the More ways buttons only. Do not wrap patGrowDraw106
             or observe #patterns until a mode button is tapped. */
          mountWays();
        }
      }catch(e){}
      return r;
    };
    root.patOpen106._gmprev=1;
  }
}
function hookDraw(){
  /* Outermost wrapper, installed only while a More ways mode is open.
     Always call prev (v198's drawer). Never leave this wrap on the
     classic 15-seed path. */
  if(typeof root.patGrowDraw106==='function'&&!root.patGrowDraw106._gmprev){
    var pd=root.patGrowDraw106;
    var f=function(){
      var r=pd.apply(this,arguments);
      try{
        if(!inGrow()||!MODE){unhookDraw();if(!inGrow())strip()}
        else tidySoon();
      }catch(e){}
      return r;
    };
    f._gmprev=1;f._gmprevFn=pd;f._v198=pd._v198;f._base=pd._base||pd;
    root.patGrowDraw106=f;
  }
}
function unhookDraw(){
  var f=root.patGrowDraw106;
  if(f&&f._gmprev&&f._gmprevFn)root.patGrowDraw106=f._gmprevFn;
}
function onLeave(){stopWind();if(!inGrow()){MODE=null;unhookDraw();strip()}}
function hookOnly(){
  hookOpen();
  /* hookDraw is installed in setMode, removed in leaveMode / unhookDraw. */
}
function boot(){
  hookOnly();
  try{
    if(inGrow()){
      if(MODE){hookDraw();watch();tidy()}
      else mountWays();
    }
    /* Off Grow: no observers, no timers, no DOM scans, no draw wrapper.
       This file is also lazy-loaded from v199.js, so it should not even
       parse on the hub. */
  }catch(e){}
}
['pagehide','visibilitychange'].forEach(function(n){
  document.addEventListener(n,function(){if(document.hidden||n==='pagehide')stopWind()});
});
root.addEventListener('resize',function(){
  try{
    if(!inGrow())return;
    if(MODE==='tree')drawTree();
    if(MODE==='fern')drawFern();
    if(MODE==='spiral')drawSpiral();
    if(MODE==='halve')drawHalve();
  }catch(e){}
});
boot();

root.ILGrowModes={
  version:'preview',
  mode:function(m){if(m===undefined)return MODE;if(m===null||m==='null'||m===''){leaveMode();return MODE}setMode(m);return MODE},
  photos:function(){return PHOTOS.map(function(p){return {id:p.id,n:[p.families[0].n,p.families[1].n],credit:p.credit,file:p.file}})},
  counts:function(){return {tree:{tips:ST.plant.tips,branches:ST.plant.segs.length,recipe:treeRecipe(),ang:ST.plant.ang,shrink:ST.plant.shrink,len:ST.plant.len},fern:{copies:ST.fern.copies,points:ST.fern.pointN||0,kind:ST.fern.kind,rules:(ST.fern.rules||[]).length,classic:!!ST.fern.classic},spiral:{id:ST.spiral.id,shown:!!ST.spiral.shown},halve:{n:ST.halve.n,zoom:ST.halve.zoom}}},
  plant:function(){plantTreeAndDraw();return ST.plant.tips},
  copyLeaf:function(){copyLeaf();drawFern();return ST.fern.copies},
  stopWind:stopWind
};
})(window);
