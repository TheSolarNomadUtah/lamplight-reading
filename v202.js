(function(root){
'use strict';
var MARK='_lp202';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(name,make){var prev=root[name];if(typeof prev!=='function'||hasMark(prev,MARK))return false;
var next=make(prev);next[MARK]=1;next._lpPrev=prev;root[name]=next;return true}
function endSound(n){try{if(typeof sfx==='function')sfx(n)}catch(e){}}
function practice(){try{return typeof pPractice71==='function'&&!!pPractice71()}catch(e){return false}}
function hookEnd(){
wrapG('gSave',function(prev){return function(key,stars){
var r=prev.apply(this,arguments);
try{if(typeof key==='string'&&/^(rx|mel)_/.test(key)&&!practice()){
if(key.indexOf('mel_')===0&&typeof MS==='object'&&MS.solo&&MS.solo.pid68!==undefined&&MS.solo.pid68!==curPid())return r;
try{SFX_SAVED=1}catch(e){}
var s=Number(stars)||0;endSound(s>=3?'sparkle_star':s>=1?'chime_correct':'try_again')}}catch(e){}
return r}});
wrapG('pComplete71',function(prev){return function(key){
var r=prev.apply(this,arguments);
try{if(typeof key==='string'&&/^(rx|mel)_/.test(key))endSound('chime_correct')}catch(e){}
return r}});
}
function hookInst(){
wrapG('instLoad',function(prev){return function(u){
var c=typeof ac==='function'?ac():null;if(!c)return Promise.resolve(null);
return fetch(u).then(function(r){
if(!r.ok)throw 0;var ct=(r.headers&&r.headers.get('content-type')||'').toLowerCase();if(ct.indexOf('text/html')>=0)throw 0;
try{if('caches' in root){var cl=r.clone();caches.open('lamplight-extra').then(function(k){return k.put(u,cl)}).catch(function(){})}}catch(e){}
return r.arrayBuffer()})
.then(function(a){return new Promise(function(ok,no){var p=c.decodeAudioData(a,ok,no);if(p&&typeof p.catch==='function')p.catch(function(){})})})
.then(function(b){INSTB[u]=b;return b}).catch(function(){return null})}});
root.addEventListener('online',function(){
try{if(BELL_P&&BELL_SM.some(function(m){return !INSTB['audio/inst/bells/'+m+AEXT]}))BELL_P=null}catch(e){}
try{if(PIANO_P&&PIANO_SM.some(function(m){return !INSTB['audio/inst/piano/'+m+AEXT]}))PIANO_P=null}catch(e){}
try{if(DRUM_P&&DRUM_SM.some(function(k){return !INSTB['audio/inst/drums/'+k+AEXT]}))DRUM_P=null}catch(e){}});
}
function navRows(n){var tops={},k=0;var bs=n.querySelectorAll('button');for(var i=0;i<bs.length;i++){var r=bs[i].getBoundingClientRect();if(!r.width)continue;var t=Math.round(r.top);if(!tops[t]){tops[t]=1;k++}}return k}
function navFit(){
var n=document.querySelector('header nav');if(!n)return;
n.classList.remove('nav202');if(navRows(n)<=1)return;
n.classList.add('nav202');if(navRows(n)>1)n.classList.remove('nav202')}
function hookNav(){
if(!document.getElementById('nav202css')){var st=document.createElement('style');st.id='nav202css';
st.textContent='header nav.nav202 button{padding-left:8px;padding-right:8px;gap:3px}#adults .card p,#about .card p{overflow-wrap:break-word}';(document.head||document.documentElement).appendChild(st)}
var n=document.querySelector('header nav');
if(n&&!n._mo202&&typeof MutationObserver==='function'){n._mo202=new MutationObserver(function(){navFit()});n._mo202.observe(n,{childList:true,subtree:true,characterData:true})}
navFit();
}
root.addEventListener('resize',function(){navFit()});
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(navFit).catch(function(){})}catch(e){}
function pidOf(){try{if(typeof curPid==='function')return curPid()||''}catch(e){}try{if(typeof pid124==='function')return pid124()||''}catch(e){}return ''}
function rawFriends(pid){try{var key='lamp_friends101@'+(pid||pidOf());
if(typeof RAW==='object'&&RAW&&typeof RAW.get==='function'&&typeof safeJSON==='function')return safeJSON(RAW.get(key),null);
var raw=localStorage.getItem(key);return raw?JSON.parse(raw):null}catch(e){return null}}
function stageOf(kind,pid){
try{if(typeof friendState101==='function'){var s=friendState101(kind,pid);if(s&&(s.stage|0)>=3)return s.stage|0}}catch(e){}
try{var raw=rawFriends(pid);if(raw&&raw[kind]&&(raw[kind].stage|0)>=3)return raw[kind].stage|0}catch(e){}
return 0}
function earnVoronoi(){
try{if(root.IL124&&typeof root.IL124.earn==='function'){root.IL124.earn('voronoi');return}}catch(e){}
try{var key='lamp_earn124@'+pidOf(),o={},raw;
if(typeof RAW==='object'&&RAW&&typeof RAW.get==='function'){raw=RAW.get(key);o=raw?(typeof safeJSON==='function'?safeJSON(raw,{}):JSON.parse(raw||'{}')):{};if(!o||typeof o!=='object')o={};o.voronoi=true;RAW.set(key,JSON.stringify(o));return}
raw=localStorage.getItem(key);o=raw?JSON.parse(raw):{};if(!o||typeof o!=='object')o={};o.voronoi=true;localStorage.setItem(key,JSON.stringify(o))}catch(e){}}
var GC=['glowcap','glowcap_m','glowcap_f'];
function glowcapGrown(){for(var i=0;i<GC.length;i++)if(stageOf(GC[i])>=3)return true;return false}
function patchGrowMap(){var g=(root.IL138&&root.IL138.grow)||null;if(g&&typeof g==='object'){g.glowcap='voronoi';if(!g.glowcap_m)g.glowcap_m='voronoi';if(!g.glowcap_f)g.glowcap_f='voronoi'}}
var granting=false;
function grant202(){
if(granting)return;granting=true;
try{patchGrowMap();
try{var gr=root.IL138&&root.IL138.grant;if(typeof gr==='function'){for(var i=0;gr&&gr[MARK]&&i<64;i++)gr=gr._lpPrev;if(typeof gr==='function')gr.call(root.IL138)}}catch(e){}
if(glowcapGrown())earnVoronoi()}
finally{granting=false}}
function hookGrant(){
patchGrowMap();
var il=root.IL138;
if(il&&typeof il.grant==='function'&&!hasMark(il.grant,MARK)){var prev=il.grant,next=function(){var r=prev.apply(this,arguments);try{if(glowcapGrown())earnVoronoi()}catch(e){}return r};next[MARK]=1;next._lpPrev=prev;il.grant=next}
if(typeof root.grantGrowth138==='function')wrapG('grantGrowth138',function(prev){return function(){var r;try{r=prev.apply(this,arguments)}catch(e){}grant202();return r}});
else{var g=function(){grant202()};g[MARK]=1;root.grantGrowth138=g}
wrapG('lampMoment73',function(prev){return function(){var r=prev.apply(this,arguments);try{grant202()}catch(e){}return r}});
wrapG('patOpen106',function(prev){return function(unit){if(unit==='quilt')try{grant202()}catch(e){}var r=prev.apply(this,arguments);if(unit==='quilt')try{grant202()}catch(e){}return r}});
var pq=root.PatternQuilt130;
if(pq&&typeof pq.entries==='function'&&!hasMark(pq.entries,MARK)){var pe=pq.entries,ne=function(){try{grant202()}catch(e){}return pe.apply(this,arguments)};ne[MARK]=1;ne._lpPrev=pe;pq.entries=ne;root.quiltEntries130=ne}
}
function jarQuarters(fill){var n=Number(fill);if(!isFinite(n)||n<=0)return 0;if(n>0&&n<1)return Math.max(0,Math.min(4,n*4));return Math.max(0,Math.min(4,n))}
function jarGeom(fill){var top=16,height=108,bottom=top+height,q=jarQuarters(fill),waterH=q*(height/4);
return {top:top,height:height,bottom:bottom,fill:q,waterH:waterH,waterY:bottom-waterH,pct:q*25,halfY:bottom-height/2,quarterY:bottom-height/4}}
function fracState(){try{if(typeof PAT106==='object'&&PAT106)return PAT106.frac}catch(e){}return null}  // PAT106 is a top-level const (not window.PAT106)
function normalizeFrac(){var f=fracState();if(f&&f.fill!=null)f.fill=jarQuarters(f.fill)}
function hookJar(){
wrapG('patJarGeom107',function(){return function(fill){return jarGeom(fill)}});
wrapG('patJarDraw106',function(prev){return function(){try{normalizeFrac()}catch(e){}return prev.apply(this,arguments)}});
wrapG('patJarPour106',function(prev){return function(){try{normalizeFrac()}catch(e){}return prev.apply(this,arguments)}});
}
function install(){hookEnd();hookInst();hookGrant();hookJar();try{grant202()}catch(e){}try{hookNav()}catch(e){}}
root.LP202={version:202,install:install,grant:grant202,jarGeom:jarGeom,jarQuarters:jarQuarters,stageOf:stageOf,navFit:navFit};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
root.addEventListener('load',function(){install()});
})(window);
