/* luminous-companions-v225.js (r103): shared Luminous Stained Glass + Linked Constellation engine.
   Art Director locked Ripple Turtle looks (luminous_locked_v1): Fibonacci #000000 spirals and Organic Voronoi mosaic,
   each as full-face shell-matched Stained Glass and as its Linked Constellation (dome stars at pane centres + 10-star halo arch).
   The locked generator sources run verbatim inside one hidden, isolated frame that is always 1300x1000, because the
   generator samples panes with elementFromPoint (viewport-dependent). Results are cached as SVG strings.
   Registry: LAMP_LUMINOUS225.register(kind, spec). Ripple Turtle registers the locked 'ripple' pipeline; later companions
   register their own spec (canon art per stage, geometry) and reuse the same seed/duality looks, labels and picker.
   Looks are saved per profile in lamp_lumlook225@<pid> = {kind: lookId}; lamp_friends101 / lamp_il_look are never written. */
(function(root){
'use strict';
var ENGINE_SRC=/*__ENGINE_SRC__*/;
var MARK='_lpLum225';
var LOOKS=[
{id:'lum_fib_glass',kind:'fibG',fam:'fib',glass:true},
{id:'lum_fib_cons',kind:'fibC',fam:'fib',glass:false},
{id:'lum_vor_glass',kind:'vorG',fam:'vor',glass:true},
{id:'lum_vor_cons',kind:'vorC',fam:'vor',glass:false}
];
var TEXT={
en:{lum_fib_glass:'Stained glass \u00b7 Fibonacci spiral',lum_fib_cons:'Constellation \u00b7 Fibonacci spiral',lum_vor_glass:'Stained glass \u00b7 Voronoi mosaic',lum_vor_cons:'Constellation \u00b7 Voronoi mosaic',classic:'Classic',group:'Luminous looks for {name}'},
es:{lum_fib_glass:'Vidriera \u00b7 Espiral de Fibonacci',lum_fib_cons:'Constelaci\u00f3n \u00b7 Espiral de Fibonacci',lum_vor_glass:'Vidriera \u00b7 Mosaico Voronoi',lum_vor_cons:'Constelaci\u00f3n \u00b7 Mosaico Voronoi',classic:'Cl\u00e1sico',group:'Aspectos luminosos de {name}'}
};
var REG={};
var cache={};
var building=false,ready=false,failed=false;
var uidN=0;
function lookById(id){for(var i=0;i<LOOKS.length;i++)if(LOOKS[i].id===id)return LOOKS[i];return null;}
function lang(){var l='';try{l=String(document.documentElement.getAttribute('lang')||'')}catch(e){}if(!l){try{l=localStorage.getItem('lamp_lang')||''}catch(e){}}return /^es/i.test(l)?'es':'en';}
function label(id){var T=TEXT[lang()]||TEXT.en;return T[id]||TEXT.en[id]||id;}
function pid(){try{return typeof curPid==='function'?(curPid()||'device'):'device'}catch(e){return 'device'}}
function key(p){return 'lamp_lumlook225@'+(p||pid())}
function canonKind(k){try{if(typeof IL165==='object'&&IL165&&typeof IL165.canon==='function')return IL165.canon(k)}catch(e){}k=k==='shell'?'turtle':k;return k||''}
function readMap(p){var m=null;try{m=JSON.parse(localStorage.getItem(key(p))||'null')}catch(e){m=null}return (m&&typeof m==='object'&&!Array.isArray(m))?m:{};}
function savedLook(kind,p){var m=readMap(p),v=m[kind];return lookById(v)?v:'';}
function saveLook(kind,id,p){
var m=readMap(p);
if(id&&lookById(id))m[kind]=id;else delete m[kind];
try{if(Object.keys(m).length)localStorage.setItem(key(p),JSON.stringify(m));else localStorage.removeItem(key(p))}catch(e){}
}
/* ---- isolated frame ---- */
function buildAll(cb){
if(building||ready)return;building=true;
var f=document.createElement('iframe');
f.id='lum225Frame';f.setAttribute('aria-hidden','true');f.setAttribute('tabindex','-1');f.setAttribute('title','');
f.style.cssText='position:fixed;left:0;top:0;width:1300px;height:1000px;border:0;opacity:0;pointer-events:none;z-index:-1';
var done=false;
f.onload=function(){
if(done)return;done=true;
try{
var w=f.contentWindow,d=f.contentDocument;
var s=d.createElement('script');s.textContent=ENGINE_SRC+'\n;window.LOCKED.build();';d.body.appendChild(s);
var L=w.LOCKED;
for(var k in REG){var sp=REG[k];if(sp.pipeline==='ripple'){for(var i=0;i<LOOKS.length;i++){var lk=LOOKS[i];cache[k+'|'+lk.id]=extract(L.svg(lk.kind,300,lk.glass?300*68/88:300,'c'+i),lk);}}}
ready=true;
}catch(e){failed=true;try{console.warn('luminous225',e)}catch(x){}}
building=false;
setTimeout(function(){try{f.parentNode.removeChild(f)}catch(e){}},0);
if(ready){refreshAll();}
};
f.srcdoc='<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>';
(document.body||document.documentElement).appendChild(f);
}
/* Pull defs + drawing children out of a locked standalone <svg>. */
function extract(svgStr,lk){
var d=new DOMParser().parseFromString(svgStr,'image/svg+xml');
var svg=d.documentElement;
var vb=svg.getAttribute('viewBox')||(lk.glass?'6 28 88 68':'0 0 100 100');
return {vb:vb,inner:svg.innerHTML,glass:lk.glass};
}
function uniqIds(html,suf){
var ids=[],m,re=/\bid="([^"]+)"/g;
while((m=re.exec(html)))if(ids.indexOf(m[1])<0)ids.push(m[1]);
ids.sort(function(a,b){return b.length-a.length});
for(var i=0;i<ids.length;i++){var id=ids[i],u=id+suf;
html=html.split('id="'+id+'"').join('id="'+u+'"').split('url(#'+id+')').join('url(#'+u+')').split('url("#'+id+'")').join('url("#'+u+'")').split('href="#'+id+'"').join('href="#'+u+'"').split('xlink:href="#'+id+'"').join('xlink:href="#'+u+'"');}
return html;
}
/* Fragment placed inside an app <svg viewBox="0 0 100 100">. Glass keeps its locked 88:68 crop, centred. */
function fragment(kind,lookId,badge){
var c=cache[kind+'|'+lookId];if(!c)return '';
var lk=lookById(lookId),suf='_m'+(++uidN);
var inner=uniqIds(c.inner,suf);
var box;
if(lk.glass){var h=badge?80*68/88/88*100:68/88*100,w=badge?80/88*100:100;box={x:(100-w)/2,y:(100-h)/2,w:w,h:h};}
else box={x:0,y:0,w:100,h:100};
return '<g class="il119 lum225" data-il-kind="'+kind+'" data-il-look="'+lookId+'" data-lum225="'+lookId+'"><svg class="lum225-art" x="'+box.x.toFixed(3)+'" y="'+box.y.toFixed(3)+'" width="'+box.w.toFixed(3)+'" height="'+box.h.toFixed(3)+'" viewBox="'+c.vb+'" overflow="visible" preserveAspectRatio="xMidYMid meet">'+inner+'</svg></g>';
}
function wantsBuild(){var m=readMap();for(var k in m)if(REG[k]&&lookById(m[k]))return true;return false;}
function ensureBuilt(){if(!ready&&!building&&!failed)buildAll();}
function isEgg(html){return /data-il-stage="egg"|class="[^"]*\begg199\b/.test(String(html||''));}
function stageOf(html){var m=/data-il-stage="([a-z]+)"/.exec(String(html||''));return m?m[1]:'';}
function applyLook(kind,html){
kind=canonKind(kind);
var sp=REG[kind];if(!sp)return html;
var id=savedLook(kind);if(!id)return html;
if(isEgg(html))return html;
if(sp.stages&&sp.stages.indexOf(stageOf(html))<0)return html;
if(!ready){ensureBuilt();return html;}
var frag=fragment(kind,id,false);
return frag||html;
}
function hookArt(){
if(typeof root.friendArtInner101==='function'&&!root.friendArtInner101[MARK]){
var prevF=root.friendArtInner101;
var f=function(id,stage){var html=prevF.apply(this,arguments);try{return applyLook(id,html)}catch(e){return html}};
try{Object.keys(prevF).forEach(function(k){f[k]=prevF[k]})}catch(e){}
f[MARK]=1;root.friendArtInner101=f;
}
if(typeof IL119==='object'&&IL119&&typeof IL119.art==='function'&&!IL119.art[MARK]){
var prevA=IL119.art;
var a=function(kind,stage,opt){var html=prevA.apply(this,arguments);try{if(opt&&opt.look)return html;return applyLook(kind,html)}catch(e){return html}};
try{Object.keys(prevA).forEach(function(k){a[k]=prevA[k]})}catch(e){}
a[MARK]=1;IL119.art=a;
}
}
/* ---- picker ---- */
function activeKind(){var k='';try{if(typeof friendActive101==='function')k=friendActive101(pid())}catch(e){}return canonKind(k);}
function previewKindForPicker(){var k=activeKind();return REG[k]?k:'';}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function css(){
if(document.getElementById('lum225css'))return;
var s=document.createElement('style');s.id='lum225css';
s.textContent='.lumTiles225{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;margin-top:12px}'+
'.lumTiles225 button{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:56px;min-height:56px;width:100%;padding:8px;border-radius:16px;border:2px solid var(--soft,#d7cbb8);background:var(--card,#fffaf0);color:inherit;font:inherit;font-weight:700;box-sizing:border-box;text-align:center;cursor:pointer}'+
'.lumTiles225 button.on{border-color:var(--acc,#c9a45e);box-shadow:0 0 0 3px #e6b45444}'+
'.lumTiles225 svg.lum225-badge{width:88px;height:88px;max-width:100%;flex:none}'+
'.lumTiles225 .kline{display:block;line-height:1.2;width:100%;font-size:.92em;text-align:center;overflow-wrap:anywhere}'+
'.lumHead225{margin:12px 0 0;font-weight:700;text-align:center}'+
'svg:has(> g.lum225){overflow:visible}'+
'svg:has(g.lum225) .cm-rings{display:none}';   // companion-motion ripple ring is fitted to the canon shell circles; on luminous art it lands off-centre
(document.head||document.documentElement).appendChild(s);
}
function badgeSVG(kind,lookId){
var lk=lookById(lookId),night=!lk.glass;
var plate=night?'<circle class="lamp73-plate" cx="50" cy="50" r="47" fill="#14112F" stroke="#72583f" stroke-width="2"/>':'<circle class="lamp73-plate" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/>';
var art=ready?fragment(kind,lookId,true):'';
return '<svg class="lamp73-svg lum225-badge" viewBox="0 0 100 100" width="88" height="88" aria-hidden="true" focusable="false">'+plate+'<g class="lamp73-ink">'+art+'</g></svg>';
}
function syncPicker(host){
var tiles=host.querySelector('.lookTiles147');if(!tiles)return;
var kind=previewKindForPicker();
if(kind&&eggKind(kind))kind='';
var box=host.querySelector('[data-lum225-pick]');
if(!kind){if(box)box.parentNode.removeChild(box);var hd0=host.querySelector('[data-lum225-head]');if(hd0)hd0.parentNode.removeChild(hd0);return;}
ensureBuilt();
css();
var cur=savedLook(kind);
if(!box){
box=document.createElement('div');box.className='lumTiles225';box.setAttribute('data-lum225-pick',kind);box.setAttribute('role','group');
var head=document.createElement('p');head.className='soft lumHead225';head.setAttribute('data-lum225-head','1');
tiles.parentNode.insertBefore(head,tiles.nextSibling);head.parentNode.insertBefore(box,head.nextSibling);
}
var T=TEXT[lang()]||TEXT.en;
var nm='';try{nm=typeof friendKindName101==='function'?friendKindName101(kind):''}catch(e){}
var headEl=host.querySelector('[data-lum225-head]');if(headEl){var ht=T.group.replace('{name}',nm||'');if(headEl.textContent!==ht)headEl.textContent=ht;}
box.setAttribute('aria-label',T.group.replace('{name}',nm||''));
var sig=kind+'|'+lang()+'|'+cur+'|'+(ready?1:0);
if(box.getAttribute('data-sig')!==sig){
var h='';
for(var i=0;i<LOOKS.length;i++){var lk=LOOKS[i],on=cur===lk.id,lb=esc(label(lk.id));
h+='<button type="button" class="'+(on?'on':'')+'" data-lum225-look="'+lk.id+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+lb+'">'+badgeSVG(kind,lk.id)+'<span class="kline">'+lb+'</span></button>';}
box.innerHTML=h;box.setAttribute('data-sig',sig);
}
/* existing look tiles: when a luminous look is on, none of them is the current look */
var ex=tiles.querySelectorAll('[data-il-look147]');
for(var j=0;j<ex.length;j++){
var b=ex[j];
if(cur){if(!b.hasAttribute('data-lum225-was'))b.setAttribute('data-lum225-was',b.getAttribute('aria-pressed')||'false');b.classList.remove('on');b.setAttribute('aria-pressed','false');}
else if(b.hasAttribute('data-lum225-was')){var w=b.getAttribute('data-lum225-was');b.removeAttribute('data-lum225-was');b.setAttribute('aria-pressed',w);b.classList.toggle('on',w==='true');}
}
}
function syncAllPickers(){var hs=document.querySelectorAll('[data-look147]');for(var i=0;i<hs.length;i++)try{syncPicker(hs[i])}catch(e){}}
function refreshAll(){
try{if(typeof lampMountAll73==='function')lampMountAll73()}catch(e){}
try{if(typeof friendLine101==='function')friendLine101()}catch(e){}
try{if(typeof artRefresh63==='function')artRefresh63(document)}catch(e){}
syncAllPickers();
}
function rerenderPickers(){
try{var card=document.querySelector('[data-friends101]');
if(card&&typeof friendPickerHTML101==='function'&&typeof friendPickerAttach101==='function'){card.outerHTML=friendPickerHTML101(pid());friendPickerAttach101();}}catch(e){}
try{var look=document.getElementById('look');if(look&&!look.classList.contains('hidden')&&typeof renderLook==='function')renderLook()}catch(e){}
refreshAll();
}
function onClick(ev){
var t=ev.target;if(!t||!t.closest)return;
var b=t.closest('[data-lum225-look]');
if(b){ev.preventDefault();ev.stopPropagation();
var host=b.closest('[data-look147]');var kind=(host&&host.querySelector('[data-lum225-pick]')||{}).getAttribute?host.querySelector('[data-lum225-pick]').getAttribute('data-lum225-pick'):'';
if(!kind)return;
saveLook(kind,b.getAttribute('data-lum225-look'));ensureBuilt();rerenderPickers();return;}
var e=t.closest('[data-il-look147]');
if(e){var k2=previewKindForPicker();if(k2&&savedLook(k2)){saveLook(k2,'');setTimeout(rerenderPickers,0);}}
}
/* Bug 1 (QA r103): the base Looks card on Look & feel is added only by the renderLook after-hook in v147-164.js.
   That hook can be missing from the renderLook / RENDER.look chain on some loads (a later boot re-points renderLook at a
   RENDER.look wrapper installed before v147), so the whole Looks card is absent for that page's lifetime and the luminous
   tiles, which live inside it, never mount. Rebuild the same card from the base picker builder (friendPickerHTML101 carries
   the v147 Looks row) whenever Look & feel is rendered without it, and keep the after-hook on both renderLook and RENDER.look. */
var LOOKS147=['inner','constellation','glass'],LABELS147={inner:'Inner light',constellation:'Constellation',glass:'Stained glass'};
var ensuring=false;
function tr147(s){try{if(typeof gT==='function')return gT(s)}catch(e){}return s;}
function baseRow147(pid){
var row=null;
try{if(typeof friendPickerHTML101==='function'){var t=document.createElement('div');t.innerHTML=friendPickerHTML101(pid);row=t.querySelector('[data-look147]');if(row&&row.parentNode)row.parentNode.removeChild(row);}}catch(e){row=null;}
if(row&&row.querySelector('[data-il-look147]'))return row;
var kind='turtle',stage=1,cur='inner';
try{if(typeof friendActive101==='function')kind=canonKind(friendActive101(pid))||'turtle'}catch(e){}
if(kind!=='turtle'&&kind!=='owl'&&kind!=='moth')kind='owl';
try{if(typeof IL147==='object'&&IL147&&typeof IL147.load==='function')cur=IL147.load(pid)||'inner'}catch(e){}
try{var st=typeof friendState101==='function'?friendState101(kind,pid):null;if(st&&typeof lampViewStage74==='function')stage=lampViewStage74(st);else if(st&&st.stage)stage=st.stage}catch(e){}
var tiles='';
for(var i=0;i<LOOKS147.length;i++){var id=LOOKS147[i],on=cur===id,nm=esc(tr147(LABELS147[id])),inner='',lazy='';
if(id==='glass'||id==='constellation')lazy=' data-il-lazy-look="'+id+'" data-il-lazy-kind="'+kind+'" data-il-lazy-stage="'+stage+'"';
else{try{if(typeof IL119==='object'&&typeof IL119.art==='function')inner=IL119.art(kind,stage,{look:id})||''}catch(e){inner=''}}
tiles+='<button type="button" class="'+(on?'on':'')+'" data-il-look147="'+id+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+nm+'">'+
'<svg class="lamp73-svg" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false"'+lazy+'><circle class="lamp73-plate" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/><g class="lamp73-ink">'+inner+'</g></svg><span class="kline">'+nm+'</span></button>';}
row=document.createElement('div');row.className='lookPick147';row.setAttribute('data-look147','1');
row.innerHTML='<div class="lookTiles147">'+tiles+'</div><p class="soft">'+esc(tr147('These looks are for Shell, Owl, and Moth.'))+'</p>';
return row;
}
function bindRow147(host,pid){
if(!host||host._il147)return;host._il147=1;
host.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-il-look147]');if(!b)return;ev.preventDefault();
var id=b.getAttribute('data-il-look147');
function apply(){try{if(typeof IL147==='object'&&IL147&&typeof IL147.save==='function')IL147.save(id,pid)}catch(e){}
try{var card=document.querySelector('[data-friends101]');if(card&&typeof friendPickerHTML101==='function'&&typeof friendPickerAttach101==='function'){card.outerHTML=friendPickerHTML101(pid);friendPickerAttach101();}}catch(e){}
refreshAll();
try{var look=document.getElementById('look');if(look&&!look.classList.contains('hidden')&&typeof renderLook==='function')renderLook()}catch(e){}
try{ensureLookCard()}catch(e){}}
if(typeof IL159==='object'&&typeof IL159.ensure==='function'&&(id==='glass'||id==='constellation'))IL159.ensure(id).then(apply,apply);else apply();
});
}
function ensureLookCard(){
if(ensuring)return;
var root=document.getElementById('look');if(!root||!root.children.length)return;
if(root.querySelector('[data-look147]'))return;
ensuring=true;
try{
var pidx=pid();
var card=document.createElement('div');card.className='card';card.setAttribute('data-look147-card','1');card.setAttribute('data-lum225-restored','1');
var h=document.createElement('h3');h.className='kline';h.textContent=tr147('Looks');card.appendChild(h);
var row=baseRow147(pidx);card.appendChild(row);
var sfx=root.querySelector('[data-sfx73],[data-reveal76],[data-flame81-card],[data-flame81-picker]');
if(sfx)root.insertBefore(card,sfx);else root.insertAdjacentElement('afterbegin',card);
bindRow147(row,pidx);
try{if(typeof IL157==='object'&&typeof IL157.fillLookTiles==='function')IL157.fillLookTiles(card)}catch(e){}
try{if(typeof IL147==='object'&&typeof IL147.mark==='function')IL147.mark(card)}catch(e){}
}catch(e){}
ensuring=false;
}
function keepLookHook(){
try{
if(typeof renderLook==='function'&&!renderLook._lpLum225Look){var prev=renderLook;
var w=function(){var r=prev.apply(this,arguments);try{ensureLookCard()}catch(e){}return r};
try{Object.keys(prev).forEach(function(k){w[k]=prev[k]})}catch(e){}
w._lpLum225Look=1;renderLook=w;}
if(typeof RENDER==='object'&&RENDER&&typeof RENDER.look==='function'&&RENDER.look!==renderLook&&!RENDER.look._lpLum225Look){var prevR=RENDER.look;
var w2=function(){var r=prevR.apply(this,arguments);try{ensureLookCard()}catch(e){}return r};
try{Object.keys(prevR).forEach(function(k){w2[k]=prevR[k]})}catch(e){}
w2._lpLum225Look=1;RENDER.look=w2;}
}catch(e){}
}
/* Bug 2 (QA r103): while Ripple Turtle is still an egg, no luminous heading or tiles. */
function eggKind(kind){
try{if(typeof inEgg199==='function'&&inEgg199(kind,pid()))return true}catch(e){}
try{if(typeof viewStage148==='function'&&viewStage148(kind,pid())==='egg')return true}catch(e){}
try{var f=null;try{f=JSON.parse(localStorage.getItem('lamp_friends101@'+pid())||'null')}catch(x){f=null}
if(!f){try{f=JSON.parse(localStorage.getItem('lamp_friends101')||'null')}catch(x){f=null}}
var rec=f&&f[kind==='turtle'?'turtle':kind];if(rec&&rec.inEgg)return true;}catch(e){}
return false;
}
function start(){
/* Ripple Turtle: locked pipeline from Art Director luminous_locked_v1 (grown canon art only). */
REG.turtle={pipeline:'ripple',stages:null,name:'Ripple Turtle'};   // every hatched stage shows the locked grown look; eggs stay eggs
hookArt();
css();
keepLookHook();
document.addEventListener('click',onClick,true);
var pend=0;
function schedule(){if(pend)return;pend=1;setTimeout(function(){pend=0;keepLookHook();try{ensureLookCard()}catch(e){}syncAllPickers()},30);}
if(typeof MutationObserver==='function'){new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];var t=m.target;if(t&&t.closest&&(t.closest('[data-lum225-pick]')||t.closest('[data-lum225-head]')))continue;if(m.type==='attributes'){schedule();return;}var ch=m.addedNodes,j;for(j=0;j<ch.length;j++){var n=ch[j];if(n.nodeType===1&&n.hasAttribute&&(n.hasAttribute('data-lum225-pick')||n.hasAttribute('data-lum225-head')))continue;schedule();return;}if(m.removedNodes.length){schedule();return;}}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['lang']});}
if(wantsBuild())ensureBuilt();
try{ensureLookCard()}catch(e){}
schedule();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule);
root.addEventListener('load',schedule);
root.addEventListener('pageshow',schedule);
}
root.LAMP_LUMINOUS225={version:225,looks:LOOKS,register:function(kind,spec){REG[canonKind(kind)]=spec||{pipeline:'ripple',stages:['grown']};ready=false;},
specs:REG,saved:savedLook,save:saveLook,label:label,ready:function(){return ready},cache:cache,build:ensureBuilt,sync:syncAllPickers,fragment:fragment};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})(typeof window!=='undefined'?window:this);
