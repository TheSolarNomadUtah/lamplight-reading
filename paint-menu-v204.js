/* paint-menu-v204.js  (Lamplight v204, Paint upgrade)
   Paint's two-row Brush / Magic menu over the v203 toolbar. Every control that
   the app already had keeps the app's own handler (the same onclick / onchange /
   oninput text and data-tool101), title and on-state, so every later fix that
   listens for those buttons keeps working: the night/day ask (v199 A4), Color
   drift on/off (v199 A3) and its teach note (v203), the Pixel clear (v199),
   stamp previews (stamps-remake), the hidden night-glow duplicate (v199) and
   Spanish Brush/Eraser labels (v199). New controls (Magic row, picker, Redo,
   sub-options) use data-pb2 attributes.
   Every wrap has its own _lp204m* mark, keeps the previous function's own
   flags, records _lpPrev and walks the _lpPrev chain before wrapping again.
   Wraps are last-wins and re-asserted after load. This file never neutralizes
   renderPaintBar or any render function (LESSON 31 / v192): each wrap calls
   the previous one first.
   iOS 15 safe: no optional chaining, nullish coalescing, logical assignment,
   Array.at, Object.hasOwn, :has(), or 100dvh.
   v204 QA fixes (RC bab19e6): Magic strokes live only on the #pmagic overlay
   and in the module's own list; they are no longer pressed into the v192
   session copy (that copy is the brush picture). Leaving Paint commits a
   stroke in progress and finishes a growing tree or bolt; coming back, or
   turning the screen, replays every Magic stroke at the new size. The fridge
   picture is the same composite as Save PNG (new wrap _lp204mFr). */
(function(root){
'use strict';
var filling=0;

function $(id){return document.getElementById(id)}
function t(s){return (typeof gT==='function')?gT(s):s}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function studio(){return $('pstudio')}
function curLang(){try{return typeof LANG==='string'?LANG:'en'}catch(e){return 'en'}}
/* Short menu labels. When a short label has no translation in this language,
   use an existing translated key with the same meaning (no new strings). */
var ALT204={'Brush':'brush','Eraser':'eraser','Flow':'Flow field','Ribbon':'Rainbow ribbon','Fridge':'Fridge shelf','Redo':'',
  'Neon':'Neon trails (light that fades)'};
function L(s){
  var v=t(s), k, a;
  if(v!==s||curLang()==='en')return v;
  k=ALT204[s];if(!k)return v;
  a=t(k);if(a===k)return v;
  return a.charAt(0).toUpperCase()+a.slice(1);
}
/* Wraps: one mark per wrap, walk _lpPrev, keep the previous function's own flags. */
function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
  var prev=obj&&obj[name];
  if(typeof prev!=='function'||hasMark(prev,mark))return false;
  var next=make(prev);
  try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
  next[mark]=1;next._lpPrev=prev;obj[name]=next;
  return true;
}

function ensurePT(){}

/* Single switch / list entry for Fractal tree. Set SHOW_FRACTAL_TREE to
   false, or set the tree entry's show:false, to drop the button cleanly
   without other Magic-row changes. Default is on. */
var SHOW_FRACTAL_TREE=true;
/* r8 (2026-12-07): Ignacio (via QA): "Lets get rid of the lightning and tree brush. They still need work done so
   im not %100 I will add them later". ONE flag parks both: true = Fractal tree and Lightning are not in the Magic
   row and cannot be picked by tap, keyboard or ILPaintMenu.pickMagic; a current Magic of tree/lightning (a value kept
   from earlier in the session) falls back to None. Their drawing code stays in paint-brushes-v204.js, so strokes
   already drawn (and fridge pictures) still show. Set to false to bring both buttons back. */
var PAINT_PARKED_BRUSHES=true;
var PARKED_IDS={tree:1,lightning:1};
function parkedMagic(id){return !!PAINT_PARKED_BRUSHES&&!!PARKED_IDS[id]}
var MAGIC_ROW=[
  {id:'none',icon:'none',title:'None'},
  {id:'mirror',icon:'mirror',title:'Mirror'},
  {id:'mandala',icon:'mandala',title:'Mandala'},
  {id:'spiral',icon:'spiral',title:'Golden spiral'},
  {id:'tile',icon:'tile',title:'Tile'},
  {id:'nested',icon:'nested',title:'Nested worlds'},
  {id:'tree',icon:'tree',title:'Fractal tree',show:function(){return !!SHOW_FRACTAL_TREE&&!parkedMagic('tree')}},
  {id:'lightning',icon:'lightning',title:'Lightning',show:function(){return !parkedMagic('lightning')}}
];
function magicRowEntry(id){
  var i;
  for(i=0;i<MAGIC_ROW.length;i++)if(MAGIC_ROW[i].id===id)return MAGIC_ROW[i];
  return null;
}
function magicShown(id){
  var e=magicRowEntry(id);
  if(!e)return false;
  if(typeof e.show==='function')return !!e.show();
  if(e.show===false)return false;
  return true;
}
function setFractalTree(on){
  SHOW_FRACTAL_TREE=!!on;
  if(!SHOW_FRACTAL_TREE){
    try{
      if(typeof PT==='object'&&PT.magic==='tree'){
        PT.magic='';
        PT.sym=1;
        PT.mirror=false;
      }
    }catch(e){}
  }
  try{if(typeof renderPaintBar==='function')renderPaintBar()}catch(e){}
}
function fractalTreeEnabled(){return !!SHOW_FRACTAL_TREE&&magicShown('tree')}

function isNight(){
  try{return !!(typeof PT==='object'&&PT.dark)}catch(e){return false}
}

function icon(d,on,extra){
  var c=on?'#000':'#fff';
  return '<svg class="pb2-ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="'+c+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(extra||'')+d+'</g></svg>';
}

function ico(id,on){
  var c=on?'#000':'#fff';
  if(id==='brush')return icon('<path d="M7 16 L15 6 L18 9 L10 19 Z"/><path d="M7 16 L5 20 L9 18"/>',on);
  if(id==='chalk')return icon('<path d="M6 16 L16 6 L19 9 L9 19 Z"/><path d="M6 16 L4 20 L8 18"/>',on);
  if(id==='sparkle')return icon('<path d="M12 3 L13.2 9 L19 10 L13.2 11 L12 17 L10.8 11 L5 10 L10.8 9 Z"/><path d="M18 15 L18.6 17.2 L21 17.8 L18.6 18.4 L18 20.6"/>',on);
  if(id==='watercolor')return icon('<circle cx="9" cy="13" r="5" fill="'+c+'" opacity=".35" stroke="none"/><circle cx="15" cy="12" r="5.5" fill="'+c+'" opacity=".25" stroke="none"/><path d="M7 8 Q12 4 17 8"/>',on);
  if(id==='flow')return icon('<path d="M4 12 C7 8 9 16 12 12 C15 8 17 16 20 12"/>',on);
  if(id==='ribbon')return icon('<path d="M5 16 C8 8 11 8 12 12 C13 16 16 16 19 8"/>',on);
  if(id==='spray')return icon('<path d="M8 14 h6 v6 H8 Z"/><path d="M11 14 V9 H14"/><path d="M16 6 l1.2 -2 M18 8 l2 -1 M18 11 l2 .4"/>',on);
  if(id==='constellation')return icon('<circle cx="6" cy="8" r="1.4" fill="'+c+'" stroke="none"/><circle cx="14" cy="5" r="1.4" fill="'+c+'" stroke="none"/><circle cx="18" cy="13" r="1.4" fill="'+c+'" stroke="none"/><circle cx="9" cy="17" r="1.4" fill="'+c+'" stroke="none"/><path d="M6 8 L14 5 L18 13 L9 17 Z"/>',on);
  if(id==='pattern')return icon('<circle cx="7" cy="7" r="1.6" fill="'+c+'" stroke="none"/><circle cx="12" cy="7" r="1.6" fill="'+c+'" stroke="none"/><circle cx="17" cy="7" r="1.6" fill="'+c+'" stroke="none"/><circle cx="7" cy="12" r="1.6" fill="'+c+'" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="'+c+'" stroke="none"/><circle cx="17" cy="12" r="1.6" fill="'+c+'" stroke="none"/>',on);
  if(id==='stamp')return icon('<rect x="6" y="11" width="12" height="8" rx="1.5"/><path d="M8 11 V8 L12 5 L16 8 V11"/>',on);
  if(id==='glow')return icon('<circle cx="12" cy="12" r="3.2"/><path d="M12 3 V6 M12 18 V21 M3 12 H6 M18 12 H21 M5.6 5.6 L7.8 7.8 M16.2 16.2 L18.4 18.4 M18.4 5.6 L16.2 7.8 M7.8 16.2 L5.6 18.4"/>',on);
  if(id==='neon')return icon('<path d="M5 16 L9 8 L12 14 L15 7 L19 16"/><path d="M5 16 L19 16" opacity=".5"/>',on);
  if(id==='nightglow')return icon('<path d="M14 4 A7 7 0 1 0 20 14 A5.5 5.5 0 0 1 14 4 Z"/><path d="M16.8 6.2 L17.4 7.6 L18.9 8 L17.4 8.6 L16.8 10 L16.2 8.6 L14.7 8 L16.2 7.6 Z"/>',on);
  if(id==='eraser')return icon('<path d="M6 14 L13 7 L17 11 L10 18 H6 Z"/><path d="M8 16 L16 16"/>',on);
  if(id==='leave')return icon('<path d="M10 6 H7 A2 2 0 0 0 5 8 V16 A2 2 0 0 0 7 18 H10"/><path d="M11 12 H20 M16 8 L20 12 L16 16"/>',on);
  if(id==='undo')return icon('<path d="M8 10 H6 A4 4 0 1 0 10 18"/><path d="M8 6 L8 11 L13 11"/>',on);
  if(id==='night')return icon('<path d="M14 4 A7 7 0 1 0 20 14 A5.5 5.5 0 0 1 14 4 Z"/>',on);
  if(id==='day')return icon('<circle cx="12" cy="12" r="3.4"/><path d="M12 3 V6 M12 18 V21 M3 12 H6 M18 12 H21 M5.6 5.6 L7.8 7.8 M16.2 16.2 L18.4 18.4 M18.4 5.6 L16.2 7.8 M7.8 16.2 L5.6 18.4"/>',on);
  if(id==='clear')return icon('<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9 L15 15 M15 9 L9 15"/>',on);
  if(id==='save')return icon('<path d="M6 14 V18 H18 V14"/><path d="M12 5 V15 M8 11 L12 15 L16 11"/>',on);
  if(id==='lab')return icon('<path d="M9 4 H15 M10 4 V10 L6 19 H18 L14 10 V4"/>',on);
  if(id==='sing')return icon('<path d="M10 17 A3 3 0 1 1 8 14 V6 L18 4 V14 A3 3 0 1 1 16 12"/>',on);
  if(id==='fridge')return icon('<rect x="6" y="3.5" width="12" height="17" rx="1.5"/><path d="M6 11 H18 M15 7 V8.5"/>',on);
  if(id==='rainbow')return icon('<path d="M5 16 A7 7 0 0 1 19 16"/><path d="M7.5 16 A4.5 4.5 0 0 1 16.5 16"/><path d="M10 16 A2 2 0 0 1 14 16"/>',on);
  if(id==='drift')return icon('<path d="M5 12 H19"/><path d="M12 5 C15 8 9 11 12 14 C15 17 9 19 12 21"/>',on);
  if(id==='none')return icon('<circle cx="12" cy="12" r="7"/><path d="M8 12 H16"/>',on);
  if(id==='mirror')return icon('<path d="M12 4 V20"/><path d="M7 8 L11 12 L7 16"/><path d="M17 8 L13 12 L17 16"/>',on);
  if(id==='mandala')return icon('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 5 V8 M12 16 V19 M5 12 H8 M16 12 H19 M7 7 L9 9 M15 15 L17 17 M17 7 L15 9 M9 15 L7 17"/>',on);
  if(id==='spiral')return icon('<path d="M12 12 C13 12 13 11 12 11 C10 11 10 14 12 14 C15 14 15 9 12 9 C8 9 8 16 12 16 C17 16 17 7 12 7"/>',on);
  if(id==='tile')return icon('<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',on);
  if(id==='hex')return icon('<path d="M8.5 4 L12.1 6.1 L12.1 10.3 L8.5 12.4 L4.9 10.3 L4.9 6.1 Z"/><path d="M15.5 4 L19.1 6.1 L19.1 10.3 L15.5 12.4 L11.9 10.3 L11.9 6.1 Z"/><path d="M12 10.15 L15.6 12.25 L15.6 16.45 L12 18.55 L8.4 16.45 L8.4 12.25 Z"/>',on);
  if(id==='nested')return icon('<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3.6 C15 6.4 16.2 9.6 15.2 12.4"/>',on);
  if(id==='tree')return icon('<path d="M12 20 V13"/><path d="M12 13 L7 9 M12 13 L17 9 M12 10 L9 7 M12 10 L15 7"/>',on);
  if(id==='lightning')return icon('<path d="M13 3 L6 13 H12 L10 21 L18 10 H12 Z"/>',on);
  if(id==='hide')return icon('<path d="M4 12 C7 7 17 7 20 12 C17 17 7 17 4 12 Z"/><circle cx="12" cy="12" r="2.2"/><path d="M5 19 L19 5"/>',on);
  if(id==='redo')return icon('<path d="M16 10 H18 A4 4 0 1 1 14 18"/><path d="M16 6 L16 11 L11 11"/>',on);
  return icon('<circle cx="12" cy="12" r="6"/>',on);
}

function css(){
  var s=$('pb2css');
  if(!s){s=document.createElement('style');s.id='pb2css';document.head.appendChild(s)}
  s.textContent=
    '#pstudio.pb2>.pbar,#pstudio.pb2>.pbar101,'+
    '#pstudio.pb2.v193-compact>.pbar,#pstudio.pb2.v193-compact>.pbar101{'+
      'flex-wrap:wrap!important;overflow:visible!important;'+
      '-webkit-overflow-scrolling:auto;height:auto!important;max-width:100%;'+
      'white-space:normal;row-gap:3px;gap:3px;align-items:center}'+
    '#pstudio.pb2>.pbar>*,#pstudio.pb2>.pbar101>*,'+
    '#pstudio.pb2.v193-compact>.pbar>*,#pstudio.pb2.v193-compact>.pbar101>*{flex:0 1 auto;max-width:100%}'+
    '#pstudio.pb2 .pb2-row{display:flex;flex-wrap:wrap;align-items:center;gap:3px;width:100%;max-width:100%;overflow-x:hidden;overflow-y:visible}'+
    '#pstudio.pb2 .pb2-brush{width:100%;flex:1 0 100%}'+
    '#pstudio.pb2 .pb2-magic{width:auto;flex:1 1 auto;min-width:0}'+
    /* r8: with Fractal tree and Lightning parked the Magic row has 6 buttons; at 390/412 (56 px buttons) and 360 (compact)
       the 6th (Nested worlds) wrapped alone onto its own row. When the flag is on (studio class pb2-park6), screens
       361-429 px put the Magic row on a 3-column grid after its label: two even rows of 3. */
    '#pstudio.pb2.pb2-park6 .pb2-magic{display:grid;grid-template-columns:auto repeat(3,max-content);justify-content:start;align-items:center}'+
    '#pstudio.pb2.pb2-park6 .pb2-magic>.pb2-k{grid-row:1 / span 2}'+
    '@media (max-width:360px),(min-width:430px){#pstudio.pb2.pb2-park6 .pb2-magic{display:flex}#pstudio.pb2.pb2-park6 .pb2-magic>.pb2-k{grid-row:auto}}'+
    /* 320-360 icon-only compact: the old rule made Brush and Magic share one wrap; with 6 Magic buttons that left Nested
       worlds alone on the last row at 360. The Magic group now starts its own row: 3 + 3. */
    /* r9: that own Magic row cost one row of height: at 320x568 the paper below the bars was 240 px (< 256 needed; toolbar
       and qa5 failed). At 320-360 the icon-only strip now lays Brush and Magic buttons out together on a 6-column grid of
       44 px cells: 6 / 3 + 3 / 3 rows, so Magic is 3 + 3, Nested worlds is never alone, and the strip is 3 rows tall again
       (barsBottom 282, paper 286 at 320x568), as before r8. */
    '@media (max-width:360px){#pstudio.pb2.pb2-park6.pb2-compact:not(.paint-hide181)>.pbar101{display:grid!important;grid-template-columns:repeat(6,minmax(44px,1fr))!important;justify-content:stretch}'+
      /* r14 (QA note 3): the 6 columns grow to share the full width (cells stay >= 44 px), so at 340-360 no 76-96 px strip is left empty on the right */
      '#pstudio.pb2.pb2-park6.pb2-compact:not(.paint-hide181)>.pbar101 .pb2-row>button.pb2-btn{width:100%!important;max-width:none!important;justify-self:stretch}'+
      '#pstudio.pb2.pb2-park6.pb2-compact .pbar101>.pb2-magic{display:contents!important;flex:none!important;width:auto!important}'+
      /* :not(.paint-hide181): Hide tools hides the strip with display:none!important (v175-183.js); without :not the grid rule outranks it and the strip stays visible */
      /* the options strip (stamp / pattern choices) and any other non-button child keep a full-width row under the buttons */
      '#pstudio.pb2.pb2-park6.pb2-compact>.pbar101>.pb2-opts{grid-column:1 / -1;justify-self:start;width:calc(100vw - 8px)!important;max-width:none!important}'+
      '}'+
    '#pstudio.pb2 .pb2-chrome{width:100%;flex:1 0 100%;gap:3px}'+
    '#pstudio.pb2 .pb2-opts{flex:1 0 100%}'+
    '#pstudio.pb2 .pb2-k,#pstudio.pb2 .pb2-hint,#pstudio.pb2 .pb2-pal,#pstudio.pb2 label.pb2-k,#pstudio.pb2 .pb2-sel-val,#pstudio.pb2 .pb2-picker .pb2-k,#pstudio.pb2 .pb2-picker label{'+
      'color:#f4f0e6!important;opacity:1!important}'+
    '#pstudio.pb2 .pb2-k{font-size:.72rem;letter-spacing:.02em;font-weight:600;margin:0 2px 0 0;white-space:nowrap}'+
    /* QA item 6: 56 px tap targets wherever the layout has room (short screens use the compact rules below) */
    '#pstudio.pb2 button.pb2-btn{padding:2px 4px;min-height:56px;min-width:56px;width:auto;max-width:76px;box-sizing:border-box;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}'+
    '#pstudio.pb2 button.pb2-btn .pb2-ico{width:20px;height:20px;display:block}'+
    '#pstudio.pb2 button.pb2-btn .pfb199-ico{width:22px;height:22px;display:block;margin:0;padding:0}'+
    '#pstudio.pb2 button.pb2-btn .pfb199-ico svg{width:100%;height:100%;display:block}'+
    '#pstudio.pb2 button.pb2-btn .pb2-art-ico{width:22px;height:22px;display:block;margin:0;vertical-align:0}'+
    '#pstudio.pb2 button.pb2-btn .pb2-lab{display:block;font-size:.62rem;line-height:1.05;white-space:normal;overflow-wrap:break-word;word-break:normal;max-width:100%;text-align:center;overflow:visible}'+
    '#pstudio.pb2 button.pb2-soon{opacity:1;border-style:dashed;background:transparent}'+
    '#pstudio.pb2 button.pb2-soon .pb2-lab,#pstudio.pb2 button.pb2-soon .pb2-ico{opacity:.8}'+
    '#pstudio.pb2 .pb2-opts{display:flex;flex-wrap:wrap;gap:3px;width:100%;overflow-x:hidden}'+
    '#pstudio.pb2 .pb2-opts:empty{display:none}'+
    '#pstudio.pb2 .pcols{display:flex;flex-wrap:wrap;gap:3px;max-width:100%;overflow:hidden}'+
    '#pstudio.pb2 .pb2-palwrap{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;max-width:100%;flex:0 1 auto}'+
    '#pstudio.pb2 .pb2-pal{display:inline-flex;align-items:center;gap:4px;margin:0;white-space:nowrap}'+
    '#pstudio.pb2 .pb2-sel{position:relative;display:inline-flex;align-items:center;min-height:56px;min-width:7em;max-width:12em;background:#2a2f44;border:1px solid #5a5f78;border-radius:8px;padding:0 28px 0 10px;color:#f4f0e6;box-sizing:border-box}'+
    '#pstudio.pb2 .pb2-sel-val{color:#f4f0e6;font-weight:500;pointer-events:none;z-index:1;white-space:nowrap}'+
    '#pstudio.pb2 .pb2-sel select{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0!important;margin:0;cursor:pointer;font-size:16px}'+
    '#pstudio.pb2 .pb2-size{width:84px;flex:0 0 84px;max-width:100%;margin:0;position:relative;z-index:1;height:56px;min-height:56px}'+
    '#pstudio.pb2 .pb2-marks{display:flex;flex-wrap:wrap;gap:3px}'+
    '#pstudio.pb2 .pstamp101 button.pb2-btn{padding:0;min-width:56px;min-height:56px}'+
    '#pstudio.pb2 .paint-hidebtn181{position:fixed!important;right:8px;bottom:8px;z-index:9;margin:0}'+
    '#paint:not(.hidden){overflow-x:hidden;overflow-y:auto}'+
    '#pstudio.pb2 .pbar101{padding-bottom:8px}'+
    '#pstudio.pb2.pb2-hasopts .pbar101{padding-bottom:12px}'+
    '@media (max-width:480px){#pstudio.pb2 .pb2-opts{padding-right:8px;box-sizing:border-box}}'+
    '#pstudio #pmagic{pointer-events:none;z-index:2}'+
    /* the fridge dialog sits above both bars (they are z-index 6), so a real tap reaches its buttons */
    '#pstudio.pb2 #pfridge{z-index:11}'+
    /* short screens (iPod touch 320x568, phones turned sideways): QA item 5, every control stays ON screen (no
       sideways strip). Controls are 44 px, the rows wrap tightly, and on narrow screens the buttons show their
       pictures only (the name stays as title / aria-label) and Brush + Magic share one wrap, so at least 45% of
       the paper stays free. */
    '#pstudio.pb2.pb2-compact .pb2-chrome{flex-wrap:wrap;overflow:visible;touch-action:manipulation}'+
    '#pstudio.pb2.pb2-compact .pb2-chrome>*{flex:0 0 auto}'+
    '#pstudio.pb2.pb2-compact button.pb2-btn{min-height:44px;min-width:44px}'+
    '#pstudio.pb2.pb2-compact .pstamp101 button.pb2-btn{min-width:44px;min-height:44px}'+
    '#pstudio.pb2.pb2-compact .pb2-sel{min-height:44px}'+
    '#pstudio.pb2.pb2-compact .pb2-size{height:44px;min-height:44px}'+
    /* (beats the v193 compact padding/gap, which is !important too) */
    '#pstudio.pb2.pb2-compact>.pbar,#pstudio.pb2.pb2-compact>.pbar101{row-gap:2px!important;gap:2px!important;padding:2px 4px!important}'+
    '#pstudio.pb2.pb2-compact>.pbar101{padding:1px 4px 4px!important}'+
    '#pstudio.pb2.pb2-compact .pb2-row,#pstudio.pb2.pb2-compact .pb2-opts{gap:2px}'+
    '#pstudio.pb2.pb2-compact .pbar101,#pstudio.pb2.pb2-compact.pb2-hasopts .pbar101{padding-bottom:4px}'+
    /* icon-only strip: only for very narrow screens (320-360 px), where the labelled buttons do not fit on screen; from 361 px the labels stay */
    '@media (max-width:360px){'+
      '#pstudio.pb2.pb2-compact .pbar101>.pb2-brush,#pstudio.pb2.pb2-compact .pbar101>.pb2-magic{display:contents}'+
      '#pstudio.pb2.pb2-compact button.pb2-btn .pb2-lab{display:none}'+
      '#pstudio.pb2.pb2-compact button.pb2-btn{width:44px;max-width:44px;padding:0}'+
      /* the Brush / Magic words stay for screen readers; a gap marks where the Magic buttons start */
      '#pstudio.pb2.pb2-compact .pbar101>.pb2-brush>.pb2-k,#pstudio.pb2.pb2-compact .pbar101>.pb2-magic>.pb2-k{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:-1px;padding:0;border:0}'+
      /* r14 (QA note 2): no 8 px margin before the first Magic button (None). In the r9 grid it pushed the selected None 8 px right, over Mirror. */
    '}'+
    '#pstudio #pgd{z-index:3}'+
    '#pstudio.pb2 .pb2-hint{font-weight:500;white-space:normal;max-width:100%}'+
    '#pstudio.pb2{overflow:visible;max-width:100%}'+
    '#pstudio.pb2 .pb2-swatch-dot{width:22px;height:22px;border-radius:50%;display:block;border:2px solid #f4f0e6;box-sizing:border-box}'+
    '#pstudio.pb2 .pb2-picker{position:absolute;left:8px;right:8px;top:calc(var(--pbar0h, 58px) + var(--pbar101h, 0px) + 4px);z-index:12;background:#1a1d2b;border:1px solid #4a4f66;border-radius:10px;padding:8px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;box-shadow:0 8px 24px rgba(0,0,0,.45);max-height:40vh;overflow:auto}'+
    '#pstudio.pb2 .pb2-picker .pcols{max-width:100%;overflow:visible}'+
    '#pstudio.pb2 .pb2-picker .pc-name{color:#f4f0e6!important;}'+
    '#pstudio.pb2 .pb2-picker .pc.on .pc-name{color:#f4f0e6!important;}';
}

function btn(opts){
  var on=!!opts.on, dis=!!opts.disabled, cls='pb2-btn'+(on?' on':'')+(dis?' pb2-soon':'')+(opts.cls?' '+opts.cls:'');
  var a='type="button" class="'+cls+'"';
  if(opts.kind)a+=' data-pb2="'+esc(opts.kind)+'"';
  if(opts.id)a+=' data-pb2-id="'+esc(opts.id)+'"';
  if(opts.oc)a+=' onclick="'+esc(opts.oc)+'"';
  if(opts.t101)a+=' data-tool101="'+esc(opts.t101)+'"';
  if(opts.data)Object.keys(opts.data).forEach(function(k){a+=' data-'+k+'="'+esc(opts.data[k])+'"'});
  if(opts.title)a+=' title="'+esc(opts.ttl!=null?opts.ttl:opts.title)+'" aria-label="'+esc(opts.title)+'"';
  if(opts.pressed!=null)a+=' aria-pressed="'+(opts.pressed?'true':'false')+'"';
  if(dis)a+=' aria-disabled="true" disabled';
  var lab=opts.lab!=null?opts.lab:opts.title;
  return '<button '+a+'>'+(opts.art||ico(opts.icon||opts.id,on))+'<span class="pb2-lab">'+esc(lab)+'</span></button>';
}

function currentTool(){
  try{return PT.tool||'brush'}catch(e){return 'brush'}
}
function currentSym(){
  try{return +PT.sym}catch(e){return 1}
}
function waterOn(){var x=currentTool();return x==='watercolor'||x==='flow'||x==='ribbon'}
function glowOn(){var x=currentTool();return x==='glow'||x==='neon'}
/* A current Magic that is parked (tree/lightning) falls back to None (the default Magic), and the module stops
   treating new strokes as that Magic. Strokes already drawn stay in the module's list and are replayed as before. */
function dropParkedCurrent(){
  try{
    if(typeof PT!=='object'||!PT.magic||!parkedMagic(PT.magic))return false;
    PT.magic='';PT.sym=1;PT.mirror=false;
    return true;
  }catch(e){return false}
}
function magicKind(){
  try{
    if(typeof PT==='object'&&PT.magic){
      if(!magicShown(PT.magic)){/* hidden or parked: fall through */}
      else if(PT.magic==='tile'||PT.magic==='nested'||PT.magic==='tree'||PT.magic==='lightning')return PT.magic;
    }
  }catch(e){}
  var s=currentSym();
  if(s===-2)return 'spiral';
  if(s===12||s===16||s===24)return 'mandala';
  if(s===2||s===4||s===6||s===8||s===-1)return 'mirror';
  return 'none';
}

/* Used by the Watercolor / Glow sub-option buttons and by ILPaintMenu.pickBrush; row buttons run the app's own onclick. */
var T101={chalk:1,sparkle:1,watercolor:1,spray:1,constellation:1,pattern:1,stamp:1};
function pickBrush(id){
  try{
    if(T101[id]&&typeof paintPick101==='function'){paintPick101(id);return}
    PT.tool=id;
  }catch(e){}
  try{if(typeof renderPaintBar==='function')renderPaintBar()}catch(e){}
}

function pickNightGlow(){
  try{if(typeof paintNightGlow==='function')paintNightGlow();
  else pickBrush('glow')}catch(e){pickBrush('glow')}
}

function pickMagic(kind,value){
  ensurePT();
  try{
    if((kind==='tree'||kind==='lightning')&&!magicShown(kind))kind='none';
    if(kind==='tile'||kind==='nested'||kind==='tree'||kind==='lightning'){
      PT.sym=1;PT.mirror=false;PT.magic=kind;
      syncModule();
      if(root.PAINT_BRUSHES)PAINT_BRUSHES.setMagic(kind);
    }else{
      PT.magic='';
      if(kind==='none'){PT.sym=1;PT.mirror=false}
      else if(kind==='mirror'){
        PT.sym=(value!=null)?+value: (currentSym()===2||currentSym()===4||currentSym()===6||currentSym()===8||currentSym()===-1?currentSym():4);
        PT.mirror=PT.sym!==-1;
      }else if(kind==='mandala'){
        PT.sym=(value!=null)?+value: (currentSym()===12||currentSym()===16||currentSym()===24?currentSym():12);
        PT.mirror=true;
      }else if(kind==='spiral'){
        PT.sym=-2;
      }
    }
  }catch(e){}
  try{if(typeof guides==='function')guides()}catch(e){}
  try{if(typeof renderPaintBar==='function')renderPaintBar()}catch(e){}
}

function stampIds(){
  var ids=[];
  try{if(typeof PSTAMP_IDS101!=='undefined')ids=PSTAMP_IDS101.slice()}catch(e){}
  if(!ids.length)ids=['star','moon','leaf','flower','heart','fish','bird','lamp','cloud','tree'];
  return ids;
}
function palettes(){
  try{if(typeof PCOLS101==='object')return Object.keys(PCOLS101)}catch(e){}
  return ['classic'];
}
function patterns(){
  var ids=['dots','stripes','waves','checks','stars'];
  try{if(typeof PPAT101!=='undefined')ids=PPAT101.slice()}catch(e){}
  return ids;
}

function optionsHTML(){
  var tool=currentTool(), html='', i, on;
  if(waterOn()){
    html+=btn({kind:'opt',id:'watercolor',icon:'watercolor',title:t('Watercolor'),on:tool==='watercolor'});
    html+=btn({kind:'opt',id:'flow',icon:'flow',title:t('Flow field'),lab:L('Flow'),oc:OC.flow,on:tool==='flow'});
    html+=btn({kind:'opt',id:'ribbon',icon:'ribbon',title:t('Rainbow ribbon'),lab:L('Ribbon'),oc:OC.ribbon,on:tool==='ribbon'});
  }else if(glowOn()){
    html+=btn({kind:'opt',id:'glow',icon:'glow',title:t('Glow'),on:tool==='glow'});
    html+=btn({kind:'opt',id:'neon',icon:'neon',title:t('Neon trails (light that fades)'),lab:L('Neon'),oc:OC.neon,on:tool==='neon'});
    /* v199: the "Glow brush on night paper" button is a duplicate and stays hidden unless the flag asks for it */
    if(root.LAMP_PAINT_NIGHTGLOW_BTN)html+=btn({kind:'opt',id:'nightglow',icon:'nightglow',title:t('Glow brush on night paper'),lab:t('Night paper'),on:tool==='glow'&&isNight(),oc:'paintNightGlow()'});
  }else if(tool==='pattern'){
    var pats=patterns();
    var patOpts=[];
    for(i=0;i<pats.length;i++){
      patOpts.push({value:pats[i],label:t(pats[i].charAt(0).toUpperCase()+pats[i].slice(1)),selected:(typeof PT==='object'&&PT.pattern===pats[i])});
    }
    html+='<label class="pb2-k">'+esc(t('Pattern'))+' '+selHTML('pattern-sel',t('Pattern'),patOpts,OC.pattern)+'</label>';
  }else if(tool==='stamp'){
    /* the app's stamp row: stamps-remake draws the previews, labels and retires old ids */
    var ids=stampIds();
    html+='<span class="pstamp101 pb2-marks" role="group" aria-label="'+esc(t('Stamp'))+'">';
    for(i=0;i<ids.length;i++){
      on=typeof PT==='object'&&PT.stampId===ids[i];
      var nm=t(ids[i].charAt(0).toUpperCase()+ids[i].slice(1));
      html+='<button type="button" class="pb2-btn pb2-stamp'+(on?' on':'')+'" data-pb2="stamp-drawn" data-pb2-id="'+esc(ids[i])+'" data-stamp101="'+esc(ids[i])+'" onclick="'+esc(stampOC(ids[i]))+'" title="'+esc(nm)+'" aria-label="'+esc(nm)+'"'+(on?' aria-pressed="true"':'')+'>'+ico('stamp',on)+'<span class="pb2-lab">'+esc(nm)+'</span></button>';
    }
    html+='</span>';
  }
  var mk=magicKind(), sym=currentSym();
  if(mk==='mirror'){
    html+=btn({kind:'magic-opt',id:'2',data:{sym:'2'},icon:'mirror',title:t('Mirror ⟷'),lab:t('Mirror ⟷'),on:sym===2});
    html+=btn({kind:'magic-opt',id:'4',data:{sym:'4'},icon:'mirror',title:t('Mirror {n}').replace('{n}','4'),lab:'4',on:sym===4});
    html+=btn({kind:'magic-opt',id:'6',data:{sym:'6'},icon:'mirror',title:t('Mirror {n}').replace('{n}','6'),lab:'6',on:sym===6});
    html+=btn({kind:'magic-opt',id:'8',data:{sym:'8'},icon:'mirror',title:t('Mirror {n}').replace('{n}','8'),lab:'8',on:sym===8});
    html+=btn({kind:'magic-opt',id:'-1',data:{sym:'-1'},icon:'mirror',title:t('Mirror tunnel ∞'),lab:t('Mirror tunnel'),on:sym===-1});
  }else if(mk==='mandala'){
    html+=btn({kind:'magic-opt',id:'12',data:{sym:'12'},icon:'mandala',title:t('Mandala 12'),lab:'12',on:sym===12});
    html+=btn({kind:'magic-opt',id:'16',data:{sym:'16'},icon:'mandala',title:t('Mandala 16'),lab:'16',on:sym===16});
    html+=btn({kind:'magic-opt',id:'24',data:{sym:'24'},icon:'mandala',title:t('Mandala 24'),lab:'24',on:sym===24});
  }else if(mk==='tile'){
    var st=moduleState(), v=st&&st.variant||'square', ts=st&&st.tileSize||'m';
    html+=btn({kind:'magic-opt',id:'square',icon:'tile',title:t('Square'),lab:t('Square'),on:v==='square',pressed:v==='square'});
    html+=btn({kind:'magic-opt',id:'hex',icon:'hex',title:t('Hex'),lab:t('Hex'),on:v==='hex',pressed:v==='hex'});
    html+='<span class="pb2-k">'+esc(t('Tile size'))+'</span>';
    html+=btn({kind:'magic-opt',id:'s',icon:'tile',title:t('Small'),lab:'S',on:ts==='s',pressed:ts==='s'});
    html+=btn({kind:'magic-opt',id:'m',icon:'tile',title:t('Medium'),lab:'M',on:ts==='m',pressed:ts==='m'});
    html+=btn({kind:'magic-opt',id:'l',icon:'tile',title:t('Large'),lab:'L',on:ts==='l',pressed:ts==='l'});
  }else if(mk==='nested'){
    var stN=moduleState();
    html+=btn({kind:'magic-opt',id:'ring',icon:'nested',title:t('Ring'),lab:t('Ring'),on:!!(stN&&stN.ring),pressed:!!(stN&&stN.ring)});
    html+=btn({kind:'magic-opt',id:'alsoMirror',icon:'mirror',title:t('Also mirror'),lab:t('Also mirror'),on:!!(stN&&stN.alsoMirror),pressed:!!(stN&&stN.alsoMirror)});
  }else if(mk==='tree'||mk==='lightning'){
    var hint=moduleState()&&moduleState().hint;
    if(hint)html+='<span class="pb2-k pb2-hint">'+esc(t(hint))+'</span>';
  }
  return html;
}

function selHTML(kind, aria, opts, onch){
  var i, cur='', html;
  for(i=0;i<opts.length;i++){if(opts[i].selected)cur=opts[i].label}
  if(!cur&&opts.length)cur=opts[0].label;
  html='<span class="pb2-sel">';
  html+='<span class="pb2-sel-val">'+esc(cur)+'</span>';
  html+='<select data-pb2="'+esc(kind)+'"'+(onch?' onchange="'+esc(onch)+'"':'')+' aria-label="'+esc(aria)+'">';
  for(i=0;i<opts.length;i++){
    html+='<option value="'+esc(opts[i].value)+'"'+(opts[i].selected?' selected':'')+'>'+esc(opts[i].label)+'</option>';
  }
  html+='</select></span>';
  return html;
}

function colorLabel(name){
  var s=t(name==null?'':name);
  if(!s)return s;
  return s.charAt(0).toUpperCase()+s.slice(1);
}

function currentColor(){
  try{if(typeof PT==='object'&&PT.col)return PT.col}catch(e){}
  return '#333333';
}
function currentColorName(){
  try{
    var cols=[], i;
    if(typeof PCOL!=='undefined')cols=PCOL;
    for(i=0;i<cols.length;i++){
      if(cols[i][0]===PT.col)return colorLabel(cols[i][1]);
    }
  }catch(e){}
  return colorLabel('Color');
}
function pickerIsOpen(){
  try{return !!(typeof PT==='object'&&PT.pickerOpen)}catch(e){return false}
}
function setPickerOpen(on){
  try{if(typeof PT==='object')PT.pickerOpen=!!on}catch(e){}
}
function pickerHTML(){
  if(!pickerIsOpen())return '';
  var html='', i, cols=[], pals, on, c;
  try{if(typeof PCOL!=='undefined')cols=PCOL}catch(e){}
  html+='<div class="pb2-picker" role="dialog" aria-label="'+esc(t('Palette'))+'">';
  html+='<span class="pb2-k">'+esc(t('Palette'))+'</span>';
  pals=palettes();
  var palOpts=[];
  for(i=0;i<pals.length;i++){
    palOpts.push({value:pals[i],label:t(pals[i].charAt(0).toUpperCase()+pals[i].slice(1)),selected:(typeof PT==='object'&&PT.pal101===pals[i])});
  }
  html+='<span class="pb2-palwrap"><label class="pb2-k pb2-pal">'+esc(t('Palette'))+' '+selHTML('palette',t('Palette'),palOpts,'paintPal101(this.value)')+'</label></span>';
  html+='<span class="pcols">';
  for(i=0;i<cols.length;i++){
    c=cols[i]; on=typeof PT==='object'&&PT.col===c[0];
    html+='<button type="button" class="pc'+(on?' on':'')+'" data-pb2="swatch" data-pb2-id="'+esc(c[0])+'" onclick="'+esc(colOC(c[0]))+'" title="'+esc(t(c[1]))+'" aria-label="'+esc(colorLabel(c[1]))+'"><span class="pc-dot" style="background:'+esc(c[0])+'"></span><span class="pc-name">'+esc(colorLabel(c[1]))+'</span></button>';
  }
  html+='</span></div>';
  return html;
}

/* The app's own handlers, exactly as v203 renders them (renderPaintBar / paintBar101). */
var OC={
  leave:"show('hub')",
  brush:"PT.tool='brush';renderPaintBar()",
  rainbow:"PT.tool='rainbow';renderPaintBar()",
  glow:"PT.tool='glow';renderPaintBar()",
  neon:"PT.tool='neon';renderPaintBar()",
  flow:"PT.tool='flow';renderPaintBar()",
  ribbon:"PT.tool='ribbon';renderPaintBar()",
  eraser:"PT.tool='eraser';renderPaintBar()",
  size:"PT.size=+this.value",
  undo:"paintUndo()",
  paper:"PT.dark=!PT.dark;paintClear(true)",
  clear:"paintClear()",
  save:"paintSave()",
  lab:"toggleLab()",
  drift:"PT.trip=!PT.trip;document.getElementById('pstudio').classList.toggle('trip',PT.trip)",
  sing:"PT.sing=!PT.sing;renderPaintBar()",
  fridge:"fridgeOpen()",
  pattern:"PT.pattern=this.value"
};
/* Color drift keeps the v199 colour-wheel art (original art, same markup v199 inserts, so v199 does not add a second one). */
function driftArt(){
  try{
    var I=root.IL199FB&&IL199FB.icons;if(!I||!I.drift)return '';
    return '<span class="picture63 pfb199 pfb199-ico" data-lamp-art="drift199" role="img" aria-hidden="true"><svg class="lamp-art63" data-original-art="drift199" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false"><circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/><g class="art-ink63">'+I.drift+'</g></svg></span>';
  }catch(e){return ''}
}
/* Night/day paper keeps the app's own moon / sun art (art63), which follows the paper. */
function paperArt(){
  try{
    if(typeof lampArt63!=='function')return '';
    var k=isNight()?'moon':'sun';
    return '<span class="picture63 pb2-art pb2-art-ico" data-lamp-art="'+k+'" role="img" aria-hidden="true">'+lampArt63(k)+'</span>';
  }catch(e){return ''}
}
function pick101(id){return "paintPick101('"+id+"')"}
function colOC(hex){return "PT.col='"+hex+"';if(PT.tool==='eraser'||PT.tool==='stamp')PT.tool='brush';renderPaintBar()"}
function stampOC(id){return "PT.stampId='"+id+"';PT.tool='stamp';paintBar101()"}

function chromeHTML(){
  var html='', onRain, onDrift, onSing, col, name, open, tool=currentTool();
  col=currentColor();
  name=currentColorName();
  open=pickerIsOpen();
  html+='<div class="pb2-row pb2-chrome" role="toolbar" aria-label="'+esc(t('Paint'))+'">';
  html+=btn({kind:'leave',id:'leave',icon:'leave',title:t('Leave'),lab:t('Leave'),oc:OC.leave});
  html+='<button type="button" class="pb2-btn pb2-swatch-open'+(open?' on':'')+'" data-pb2="swatch-open" data-pb2-id="swatch-open" title="'+esc(name)+'" aria-label="'+esc(t('Palette')+': '+name)+'" aria-expanded="'+(open?'true':'false')+'" aria-haspopup="dialog">';
  html+='<span class="pc-dot pb2-swatch-dot" style="background:'+esc(col)+'"></span>';
  html+='<span class="pb2-lab">'+esc(name)+'</span></button>';
  onRain=tool==='rainbow';
  onDrift=typeof PT==='object'&&!!PT.trip;
  html+=btn({kind:'tool',id:'rainbow',icon:'rainbow',title:L('Rainbow'),ttl:t('rainbow'),oc:OC.rainbow,on:onRain});
  html+=btn({kind:'color-mode',id:'drift',icon:'drift',title:t('Color drift'),oc:OC.drift,on:onDrift,pressed:onDrift,art:driftArt()});
  html+='<input class="pb2-size" type="range" min="3" max="60" value="'+(typeof PT==='object'?PT.size:16)+'" title="'+esc(t('Brush size'))+'" aria-label="'+esc(t('Brush size'))+'" data-pb2="size" oninput="'+esc(OC.size)+'">';
  html+=btn({kind:'tool',id:'eraser',icon:'eraser',title:L('Eraser'),ttl:t('eraser'),lab:L('Eraser'),oc:OC.eraser,on:tool==='eraser'});
  html+=btn({kind:'undo',id:'undo',icon:'undo',title:t('Undo'),lab:t('Undo'),oc:OC.undo});
  html+=btn({kind:'redo',id:'redo',icon:'redo',title:L('Redo'),lab:L('Redo')});
  html+=btn({kind:'paper',id:'paper',icon:isNight()?'night':'day',title:t('Night/day paper'),lab:isNight()?t('Night'):L('Day'),oc:OC.paper,art:paperArt()});
  html+=btn({kind:'clear',id:'clear',icon:'clear',title:t('Clear'),lab:t('Clear'),oc:OC.clear});
  html+=btn({kind:'save',id:'save',icon:'save',title:t('Save picture'),lab:t('Save'),oc:OC.save});
  html+=btn({kind:'lab',id:'lab',icon:'lab',title:t('Color lab'),lab:t('Color lab'),oc:OC.lab});
  onSing=typeof PT==='object'&&!!PT.sing;
  html+='<button type="button" class="pb2-btn'+(onSing?' on':'')+'" data-pb2="sing" data-pb2-id="sing" onclick="'+esc(OC.sing)+'" title="'+esc(onSing?t('Singing brush: on'):t('Singing brush: off'))+'" aria-label="'+esc(onSing?t('Singing brush: on'):t('Singing brush: off'))+'" aria-pressed="'+(onSing?'true':'false')+'">'+ico('sing',onSing)+'<small class="pb2-lab">'+esc(onSing?t('On'):t('Off'))+'</small></button>';
  html+=btn({kind:'fridge',id:'fridge',icon:'fridge',title:t('Fridge shelf'),lab:L('Fridge'),oc:OC.fridge});
  html+='</div>';
  return html;
}

function brushHTML(){
  var tool=currentTool();
  var html='<div class="pb2-row pb2-brush" role="toolbar" aria-label="'+esc(L('Brush'))+'">';
  html+='<span class="pb2-k">'+esc(L('Brush'))+'</span>';
  html+=btn({kind:'tool',id:'brush',icon:'brush',title:L('Brush'),ttl:t('brush'),oc:OC.brush,on:tool==='brush'});
  ['chalk','sparkle','watercolor','spray','constellation','pattern','stamp'].forEach(function(id){
    var T0=id.charAt(0).toUpperCase()+id.slice(1);
    html+=btn({kind:'tool',id:id,icon:id,title:t(T0),oc:pick101(id),t101:id,on:id==='watercolor'?waterOn():tool===id});
  });
  html+=btn({kind:'tool',id:'glow',icon:'glow',title:t('Glow'),ttl:t('glow'),oc:OC.glow,on:glowOn()});
  html+='</div>';
  return html;
}

function magicHTML(){
  var mk=magicKind();
  var html='<div class="pb2-row pb2-magic" role="toolbar" aria-label="'+esc(t('Magic'))+'">';
  html+='<span class="pb2-k">'+esc(t('Magic'))+'</span>';
  var i,e,on;
  for(i=0;i<MAGIC_ROW.length;i++){
    e=MAGIC_ROW[i];
    if(!magicShown(e.id))continue;
    on=mk===e.id;
    html+=btn({kind:'magic',id:e.id,icon:e.icon||e.id,title:t(e.title),lab:e.title&&e.title.indexOf(' ')>=0?t(e.title):undefined,on:on,pressed:on&&(e.id==='tile'||e.id==='nested'||e.id==='tree'||e.id==='lightning')});
  }
  html+='</div>';
  return html;
}

function bindStudio(){
  var s=studio();if(!s||s._pb2bind)return;
  s._pb2bind=1;
  s.addEventListener('click',function(ev){
    var raw=ev.target, b=ev.target, n, inPicker;
    while(b&&b!==s&&!(b.getAttribute&&b.getAttribute('data-pb2')))b=b.parentNode;
    var kind=(b&&b!==s&&b.getAttribute)?b.getAttribute('data-pb2'):'';
    var id=(b&&b!==s&&b.getAttribute)?b.getAttribute('data-pb2-id'):'';
    if(kind==='swatch-open'){setPickerOpen(!pickerIsOpen());fillBars();return}
    if(kind==='swatch'){setPickerOpen(0);fillBars();return}
    if(pickerIsOpen()&&kind!=='swatch-open'&&kind!=='swatch'&&kind!=='palette'){
      inPicker=0; n=raw;
      while(n&&n!==s){
        if(n.classList&&n.classList.contains('pb2-picker')){inPicker=1;break}
        n=n.parentNode;
      }
      if(!inPicker){setPickerOpen(0);fillBars()}
    }
    if(!b||b===s)return;
    /* the app's own handler (inline onclick) already ran */
    if(b.getAttribute&&b.getAttribute('onclick'))return;
    if(b.disabled||kind==='magic-soon'){ev.preventDefault();return}
    if(kind==='tool'){pickBrush(id);return}
    if(kind==='opt'){
      if(id==='nightglow'){pickNightGlow();return}
      pickBrush(id);return;
    }
    if(kind==='magic'){pickMagic(id);return}
    if(kind==='magic-opt'){
      if(id==='12'||id==='16'||id==='24')pickMagic('mandala',id);
      else if(id==='square'||id==='hex'||id==='s'||id==='m'||id==='l'||id==='ring'||id==='alsoMirror')pickTileOpt(id);
      else pickMagic('mirror',id);
      return;
    }
    if(kind==='redo'){sharedRedo();return}
  });
  s.addEventListener('change',function(ev){
    var el=ev.target;if(!el||!el.getAttribute)return;
    var k=el.getAttribute('data-pb2');
  });
  s.addEventListener('input',function(ev){
    var el=ev.target;if(!el||!el.getAttribute)return;
    if(el.getAttribute('data-pb2')==='size'){try{if(root.PAINT_BRUSHES)PAINT_BRUSHES.setSize(+el.value)}catch(e){}}
  });
}

function setBarHeight(){
  var s=studio();if(!s)return;
  var b=s.querySelector('.pbar');
  var b2=s.querySelector('.pbar101');
  var h=Math.max(44, Math.ceil((b&&b.getBoundingClientRect().height)||44))+'px';
  var h2=Math.max(0, Math.ceil((b2&&b2.getBoundingClientRect().height)||0))+'px';
  if(s.style.getPropertyValue('--pbar0h')!==h)s.style.setProperty('--pbar0h',h);
  if(s.style.getPropertyValue('--pbh')!==h)s.style.setProperty('--pbh',h);
  if(s.style.getPropertyValue('--pbar101h')!==h2)s.style.setProperty('--pbar101h',h2);
}

/* Decide compact from the full (wrapped) height, so it never flips back and forth. */
function compactFit(){
  var s=studio();if(!s)return;
  var b1=s.querySelector('.pbar'), b2=s.querySelector('.pbar101');if(!b1||!b2)return;
  var ih=root.innerHeight||0, need=Math.min(300,ih*0.45)+8;
  var was=s.classList.contains('pb2-compact');
  if(was)s.classList.remove('pb2-compact');
  /* r14 (QA note 1): after a sideways turn and back, v193 can keep v193-compact, which makes the un-compacted bars a
     little shorter (421 instead of 434 px at 390x740). The paper left (319 px) then just clears `need` (308 px), so
     pb2-compact was never added back and the tall labelled strip stayed. Measure the natural stack without
     v193-compact, then put it back; v193 drops it by itself once the compact strip is short again. */
  var had193=s.classList.contains('v193-compact');
  if(had193)s.classList.remove('v193-compact');
  /* the second bar is placed from --pbar0h, which still holds the old height: add the two heights instead */
  var r1=b1.getBoundingClientRect(), bottom=Math.max(0,r1.top)+r1.height+b2.getBoundingClientRect().height;
  if(had193)s.classList.add('v193-compact');
  var want=ih>0&&r1.height>0&&(ih-bottom)<need;
  if(want)s.classList.add('pb2-compact');
  if(want!==was||want)setBarHeight();
}

var fitT=0;
function scheduleFit(){
  if(fitT)return;
  fitT=setTimeout(function(){fitT=0;try{if(studio()&&paintShown()){compactFit();ensureHide();setBarHeight()}}catch(e){}},60);
}
function paintShown(){var a=$('paint');return !!(a&&!a.classList.contains('hidden'))}

function ensureHide(){
  var s=studio();if(!s)return;
  try{if(typeof paintHideUI181==='function')paintHideUI181()}catch(e){}
  var hb=s.querySelector('.paint-hidebtn181');
  var bar=s.querySelector('.pbar101')||s.querySelector('.pbar');
  if(hb&&bar&&hb.parentNode!==bar)bar.appendChild(hb);
  /* If compact would have pinned Hide off-screen, keep it in the bar or bottom-right but always in view. */
  if(hb){
    var r=hb.getBoundingClientRect();
    if(r.bottom>root.innerHeight||r.right>root.innerWidth||r.top<0){
      hb.style.position='fixed';
      hb.style.right='8px';
      hb.style.bottom='8px';
      hb.style.zIndex='9';
      hb.style.margin='0';
    }
  }
}

function placePicker(s){
  var nodes=s.querySelectorAll('.pb2-picker'), i, n;
  for(i=0;i<nodes.length;i++){
    n=nodes[i];
    if(n&&n.parentNode)n.parentNode.removeChild(n);
  }
  if(!pickerIsOpen())return;
  var wrap=document.createElement('div');
  wrap.innerHTML=pickerHTML();
  if(wrap.firstChild)s.appendChild(wrap.firstChild);
}

function fillBars(){
  var s=studio();if(!s||filling)return;
  filling=1;
  try{
    ensurePT();
    dropParkedCurrent();
    css();
    s.classList.add('pb2');
    if(s.classList.toggle)s.classList.toggle('pb2-park6',!!PAINT_PARKED_BRUSHES);else if(PAINT_PARKED_BRUSHES)s.classList.add('pb2-park6');
    if(typeof PT==='object'&&PT.trip)s.classList.add('trip');
    var optHtml=optionsHTML();
    if(s.classList.toggle)s.classList.toggle('pb2-hasopts',optHtml!=='');
    else {if(optHtml)s.classList.add('pb2-hasopts');else s.classList.remove('pb2-hasopts')}
    var b1=s.querySelector('.pbar'), b2=s.querySelector('.pbar101');
    if(!b2){
      b2=document.createElement('div');
      b2.className='pbar101';
      if(b1&&b1.parentNode)b1.parentNode.insertBefore(b2,b1.nextSibling);
      else if(s.firstChild)s.insertBefore(b2,s.firstChild);
      else s.appendChild(b2);
    }
    if(!b1)return;
    var hide=s.querySelector('.paint-hidebtn181');
    b1.innerHTML=chromeHTML();
    b2.innerHTML=brushHTML()+magicHTML()+'<div class="pb2-opts">'+optHtml+'</div>';
    placePicker(s);
    bindStudio();
    if(hide)b2.appendChild(hide);
    try{ensureOverlay();syncModule()}catch(e){}
    setBarHeight();
    compactFit();
    ensureHide();
    setBarHeight();
  }finally{filling=0}
  scheduleFit();
}

function hookRenderPaint(){
  if(wrapFn(root,'renderPaint','_lp204mRP',function(prev){return function(){
    var r=prev.apply(this, arguments);
    try{fillBars()}catch(e){}
    return r;
  }})){try{if(typeof RENDER==='object'&&RENDER)RENDER.paint=root.renderPaint}catch(e){}}
}

function hookPaintBar101(){
  wrapFn(root,'paintBar101','_lp204mPB',function(prev){return function(){
    var r=prev.apply(this, arguments);
    try{fillBars()}catch(e){}
    return r;
  }});
}

/* Wrap renderPaintBar ONLY by calling the previous one first. Never replace it with refit-and-return. */
function hookRenderPaintBar(){
  wrapFn(root,'renderPaintBar','_lp204mRPB',function(prev){return function(){
    var r=prev.apply(this, arguments);
    try{fillBars()}catch(e){}
    return r;
  }});
}

function hookShow(){
  wrapFn(root,'show','_lp204mShow',function(prev){return function(id){
    if(id!=='paint'){try{settleMagic()}catch(e){}}
    var r=prev.apply(this, arguments);
    try{
      if(id!=='paint'){
        try{setPickerOpen(0)}catch(e){}
        var leak=document.querySelectorAll('.pb2-row, .pb2-btn, .pb2-picker, [data-pb2-leak]');
        var i,n;
        for(i=0;i<leak.length;i++){
          n=leak[i];
          if(!n.closest||!n.closest('#pstudio')){if(n.parentNode)n.parentNode.removeChild(n)}
        }
      }else{
        fillBars();
        refreshOverlay();
      }
    }catch(e){}
    return r;
  }});
}


/* ---- Curator Magic brushes (paint-brushes-v197.js), last-wins wrap ---- */
var act=[], actF=[], lampRedo=[];
function isNewMagic(){
  try{
    var m=typeof PT==='object'&&PT.magic;
    if((m==='tree'||m==='lightning')&&!magicShown(m))return false;
    return m==='tile'||m==='nested'||m==='tree'||m==='lightning';
  }catch(e){return false}
}
function moduleState(){
  try{if(root.PAINT_BRUSHES)return PAINT_BRUSHES.state()}catch(e){}
  return null;
}
function capDprNow(){
  var w=root.innerWidth,h=root.innerHeight,raw=Math.min(root.devicePixelRatio||1,1.5);
  try{if(typeof PT==='object'&&PT.dpr)raw=PT.dpr}catch(e){}
  if(Math.min(w,h)<=400&&h<=700)return Math.min(raw,1);
  return raw;
}
function paperHex(){
  try{return (typeof PT==='object'&&PT.dark)?'#0d0f1a':'#fffdf8'}catch(e){return '#0d0f1a'}
}
function brushColor(){
  try{
    if(typeof PT==='object'&&PT.tool==='rainbow')return 'hsl('+(PT.hue||0)+',90%,60%)';
    if(typeof PT==='object'&&PT.col)return PT.col;
  }catch(e){}
  return '#e6b454';
}
var ovFresh=false;
function ensureOverlay(){
  var s=studio(), cv=$('pcv'), g=$('pgd');
  if(!s||!cv)return null;
  var ov=$('pmagic');
  if(!ov){
    ovFresh=true;
    ov=document.createElement('canvas');
    ov.id='pmagic';
    ov.setAttribute('aria-hidden','true');
    if(g&&g.parentNode)g.parentNode.insertBefore(ov,g);
    else if(cv.parentNode)cv.parentNode.insertBefore(ov,cv.nextSibling);
  }
  if(ov.width!==cv.width||ov.height!==cv.height){
    ovFresh=true;
    ov.width=cv.width;ov.height=cv.height;
  }
  return ov;
}
function wrapModule(){
  var B=root.PAINT_BRUSHES;if(!B||B._lp204mod)return;
  function clearOv(){var o=$('pmagic');if(o)o.getContext('2d').clearRect(0,0,o.width,o.height)}
  function wrapClear(name){var f=B[name];if(typeof f!=='function')return;B[name]=function(){clearOv();return f.apply(B,arguments)}}
  wrapClear('undo');wrapClear('redo');wrapClear('clear');wrapClear('replay');wrapClear('resize');
  var cs=B.checkSeams;
  if(typeof cs==='function')B.checkSeams=function(){B.setPaper(paperHex());try{return cs.apply(B,arguments)}finally{B.setPaper('rgba(0,0,0,0)')}};
  B._lp204mod=1;
}
function syncModule(){
  if(!root.PAINT_BRUSHES)return;
  wrapModule();
  var B=PAINT_BRUSHES, ov=ensureOverlay(), g=$('pgd'), cv=$('pcv');
  if(!ov)return;
  var dpr=capDprNow();
  B.setDpr(dpr);
  try{if(typeof PT==='object')PT.dpr=dpr}catch(e){}
  B.attach({canvas:ov,guides:g,paper:'rgba(0,0,0,0)',reducedMotion:prefersReduced(),onChange:onModuleChange});
  try{if(B.setPaperDark)B.setPaperDark(!!(typeof PT==='object'&&PT.dark))}catch(e){}
  if(typeof PT==='object'){
    B.setColor(brushColor());
    B.setSize(PT.size||14);
    if((PT.magic==='tree'||PT.magic==='lightning')&&!magicShown(PT.magic)){}
    else if(PT.magic==='tile'||PT.magic==='nested'||PT.magic==='tree'||PT.magic==='lightning')B.setMagic(PT.magic);
  }
  /* A new or resized overlay is blank: replay every Magic stroke at this size. */
  var geo=B.geo?B.geo():null;
  if(cv&&B.fit&&(ovFresh||ov.width!==cv.width||ov.height!==cv.height||(geo&&geo.w&&(geo.w!==cv.width||geo.h!==cv.height)))){
    ovFresh=false;
    B.fit(cv.width,cv.height);
  }else if(cv&&!B.fit&&(ov.width!==cv.width||ov.height!==cv.height)){
    B.resize(cv.width,cv.height,true);
  }
}
function refreshOverlay(){
  try{if(studio()&&$('pcv')&&paintShown()){ensureOverlay();syncModule()}}catch(e){}
}
var rfT=[];
function scheduleRefresh(){
  var i;for(i=0;i<rfT.length;i++)clearTimeout(rfT[i]);
  rfT=[setTimeout(refreshOverlay,0),setTimeout(refreshOverlay,160),setTimeout(refreshOverlay,480)];
}
/* Keep the Magic picture: a stroke still under the finger is committed (one undo step) and a
   growing tree or bolt is finished, before Paint is left or the page is hidden. */
function settleMagic(){
  var B=root.PAINT_BRUSHES, cv=$('pcv');
  if(!B)return;
  try{
    if(B.isLive&&B.isLive()){B.pointerUp();noteMagicAction();if(cv)cv._pbPtr=null}
    if(B.settle)B.settle();
  }catch(e){}
}
function prefersReduced(){
  try{return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}
}
function onModuleChange(){
  try{if(window.IL192&&IL192.paintSnapshot){/* visible composite is handled on save/refit */}}catch(e){}
}
function pickTileOpt(id){
  if(!root.PAINT_BRUSHES)return;
  var B=PAINT_BRUSHES, beforeW, beforeH, cv=$('pcv');
  beforeW=cv&&cv.width; beforeH=cv&&cv.height;
  if(id==='square'||id==='hex')B.setTileVariant(id);
  else if(id==='s'||id==='m'||id==='l')B.setTileSize(id);
  else if(id==='ring'){var st=B.state();B.setRing(!st.ring)}
  else if(id==='alsoMirror'){var st2=B.state();B.setAlsoMirror(!st2.alsoMirror)}
  cv=$('pcv');
  if(cv&&(cv.width!==beforeW||cv.height!==beforeH)){
    /* S/M/L must not resize the paper. Restore if something did. */
    try{if(window.IL192&&IL192.paintRefit)IL192.paintRefit()}catch(e){}
  }
  try{if(typeof renderPaintBar==='function')renderPaintBar()}catch(e){}
}
function sharedUndo(){try{if(typeof paintUndo==='function')paintUndo()}catch(e){}}
function sharedRedo(){
  try{
    if(actF.length){
      var k=actF.pop();act.push(k);
      if(k==='m'){if(root.PAINT_BRUSHES)PAINT_BRUSHES.redo();return}
      lampRedoStep();return;
    }
    if(root.PAINT_BRUSHES&&PAINT_BRUSHES.canRedo())PAINT_BRUSHES.redo();
  }catch(e){}
}
function lampRedoStep(){
  if(!lampRedo.length)return;
  var u=lampRedo.pop(), cv=$('pcv');
  if(u&&cv)try{cv.getContext('2d').putImageData(u,0,0)}catch(e){}
}
function noteLampAction(){act.push('l');actF=[];lampRedo=[]}
function noteMagicAction(){act.push('m');actF=[]}

function posOn(cv,e){
  var b=cv.getBoundingClientRect();
  return[(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height];
}
function installPtr(){
  var cv=$('pcv');if(!cv)return;
  if(cv._pb2ptr)return;
  var down=cv.onpointerdown, move=cv.onpointermove, up=cv.onpointerup, cancel=cv.onpointercancel;
  cv.onpointerdown=function(e){
    if(isNewMagic()&&root.PAINT_BRUSHES){
      try{e.preventDefault()}catch(x){}
      try{cv.setPointerCapture(e.pointerId)}catch(x){}
      syncModule();
      var p=posOn(cv,e);
      PAINT_BRUSHES.pointerDown(p[0],p[1]);
      cv._pbPtr=e.pointerId;
      return;
    }
    if(down)return down.call(this,e);
  };
  cv.onpointermove=function(e){
    if(isNewMagic()&&root.PAINT_BRUSHES&&cv._pbPtr===e.pointerId){
      var p=posOn(cv,e);
      PAINT_BRUSHES.pointerMove(p[0],p[1]);
      return;
    }
    if(move)return move.call(this,e);
  };
  function endPtr(e){
    if(isNewMagic()&&root.PAINT_BRUSHES&&(cv._pbPtr===e.pointerId||cv._pbPtr==null)){
      /* only a stroke that is really in progress is one undo step (a late pointerup after
         Leave already committed it, so it must not add a phantom step) */
      var had=PAINT_BRUSHES.isLive?PAINT_BRUSHES.isLive():true;
      PAINT_BRUSHES.pointerUp();
      cv._pbPtr=null;
      if(had)noteMagicAction();
      return;
    }
    if(e.type==='pointerup'&&up)return up.call(this,e);
    if(e.type==='pointercancel'&&cancel)return cancel.call(this,e);
  }
  cv.onpointerup=endPtr;
  cv.onpointercancel=endPtr;
  cv._pb2ptr=1;
}
function compositeThen(fn){
  /* the tail of a just-lifted Tile/Nested stroke is drawn first */
  try{if(root.PAINT_BRUSHES&&PAINT_BRUSHES.flush)PAINT_BRUSHES.flush()}catch(x){}
  var cv=$('pcv'), ov=$('pmagic');
  if(!cv||!ov){if(fn)fn();return}
  var bak=document.createElement('canvas');
  bak.width=cv.width;bak.height=cv.height;
  bak.getContext('2d').drawImage(cv,0,0);
  cv.getContext('2d').drawImage(ov,0,0);
  try{if(fn)fn()}finally{
    try{cv.getContext('2d').drawImage(bak,0,0)}catch(e){}
  }
}

function hookPaintSetup(){
  wrapFn(root,'paintSetup','_lp204mSetup',function(prev){return function(){
    var r=prev.apply(this,arguments);
    try{
      var cv=$('pcv');if(cv)cv._pb2ptr=0;
      ensureOverlay();syncModule();installPtr();
    }catch(e){}
    return r;
  }});
}
function hookPushUndo(){
  wrapFn(root,'pushUndo','_lp204mPU',function(prev){return function(){
    var r=prev.apply(this,arguments);
    try{if(!isNewMagic())noteLampAction()}catch(e){}
    return r;
  }});
}
/* Undo is the app's own paintUndo() button. A Magic stroke on the overlay is undone by the module;
   anything else goes to the previous paintUndo (v192 snapshot, v199 Pixel clear and night/day undo). */
var undoPrev=null;
function hookPaintUndo(){
  wrapFn(root,'paintUndo','_lp204mUndo',function(prev){undoPrev=prev;return function(){
    var B=root.PAINT_BRUSHES;
    try{
      if(act.length){
        var k=act[act.length-1];
        if(k==='m'&&B){act.pop();actF.push('m');B.undo();return}
        act.pop();actF.push('l');
      }else if(B&&B.canUndo&&B.canUndo()&&!(typeof PT==='object'&&PT.undo&&PT.undo.length)){B.undo();return}
      var cv=$('pcv');
      if(cv&&typeof PT==='object'&&PT.undo&&PT.undo.length){
        try{lampRedo.push(cv.getContext('2d').getImageData(0,0,cv.width,cv.height))}catch(e){}
      }
    }catch(e){}
    return prev.apply(this,arguments);
  }});
}
function hookGuides(){
  wrapFn(root,'guides','_lp204mGd',function(prev){return function(){
    if(isNewMagic()&&root.PAINT_BRUSHES){
      try{PAINT_BRUSHES.drawGuides(true)}catch(e){}
      return;
    }
    return prev.apply(this,arguments);
  }});
}
/* Save keeps the app's own paintSave (file name, markDay and any later fix); the Magic overlay is
   painted onto the picture for that one call and the picture is put back right after. */
function hookPaintSave(){
  wrapFn(root,'paintSave','_lp204mSave',function(prev){return function(){
    var self=this, args=arguments, out;
    compositeThen(function(){out=prev.apply(self,args)});
    return out;
  }});
}
function hookPaintClear(){
  wrapFn(root,'paintClear','_lp204mClr',function(prev){return function(noAsk){
    var u=(typeof PT==='object'&&PT.undo)||[],n=u.length,top=u[n-1];
    var r=prev.apply(this,arguments);
    try{
      var u2=(typeof PT==='object'&&PT.undo)||[];
      var cleared=u2.length!==n||u2[u2.length-1]!==top;
      /* paintClear(true) is the night/day flip; only a Clear the child said Yes to wipes the Magic strokes
         (same test as the v199 Pixel clear: the app pushed an undo step). */
      if(root.PAINT_BRUSHES&&!noAsk&&cleared){PAINT_BRUSHES.clear();act.length=0;actF.length=0;lampRedo.length=0}
    }catch(e){}
    return r;
  }});
}
/* (QA fix) No _lp204mSnap wrap any more: the v192 session copy stays the brush picture only.
   Pressing the overlay into it froze a half-grown tree and drew Magic twice after a replay. */
/* The fridge picture is the same composite as Save PNG (brush picture + Magic overlay). */
function hookFridge(){
  wrapFn(root,'frShrink','_lp204mFr',function(prev){return function(){
    var self=this, args=arguments, out;
    compositeThen(function(){out=prev.apply(self,args)});
    return out;
  }});
}
function hookRefit(){
  function after(){try{ensureOverlay();syncModule()}catch(e){}}
  function mk(prev){return function(){var r=prev.apply(this,arguments);after();return r}}
  try{if(root.IL191&&typeof IL191.paintRefit==='function')wrapFn(IL191,'paintRefit','_lp204mRefitA',mk)}catch(e){}
  try{if(root.IL192&&typeof IL192.paintRefit==='function')wrapFn(IL192,'paintRefit','_lp204mRefitB',mk)}catch(e){}
}

function bootBrushes(){
  hookPaintSetup();
  hookPushUndo();
  hookPaintUndo();
  hookGuides();
  hookPaintSave();
  hookPaintClear();
  hookFridge();
  hookRefit();
  try{ensureOverlay();syncModule();installPtr()}catch(e){}
}

function boot(){
  hookRenderPaint();
  hookPaintBar101();
  hookRenderPaintBar();
  hookShow();
  bootBrushes();
  try{if(studio())fillBars()}catch(e){}
}

root.ILPaintMenu={
  version:'v204',
  fill:fillBars,
  pickBrush:pickBrush,
  pickMagic:pickMagic,
  tool:currentTool,
  magic:magicKind,
  isNewMagic:isNewMagic,
  sync:syncModule,
  undo:sharedUndo,
  redo:sharedRedo,
  overlay:function(){return $('pmagic')},
  setFractalTree:setFractalTree,
  fractalTreeEnabled:fractalTreeEnabled,
  magicShown:magicShown,
  MAGIC_ROW:MAGIC_ROW
};


if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
root.addEventListener('load',function(){boot();setTimeout(boot,0);setTimeout(boot,60)});
root.addEventListener('resize',function(){try{setBarHeight();compactFit();ensureHide();setBarHeight()}catch(e){}scheduleRefresh()});
try{if(root.visualViewport)root.visualViewport.addEventListener('resize',scheduleRefresh)}catch(e){}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')settleMagic()});
root.addEventListener('pagehide',settleMagic);
})(typeof window!=='undefined'?window:this);
