(function(){
'use strict';
var MARK='_lpYwPill207';
if(window[MARK])return;
function appLang(){
try{
var open=window.LANG_OPEN86||['en','es'];
var pid='p1';try{var P=JSON.parse(localStorage.getItem('lamp_profiles')||'null');if(P&&P.cur)pid=P.cur}catch(e){}
var k=localStorage.getItem('lamp_lang@'+pid)||localStorage.getItem('lamp_lang_device');
if(!(k&&open.indexOf(k)>=0))k=(navigator.language||'en').slice(0,2).toLowerCase();
return k==='es'?'es':'en';
}catch(e){return 'en'}
}
var LANG=appLang();
try{localStorage.setItem('yw_lang',LANG)}catch(e){}
window[MARK]={lang:LANG};window._lpYwLook207=1;
var CSS=
'#back{font-family:Georgia,"Times New Roman",serif!important;font-size:16px!important;font-weight:400!important;line-height:1.5!important;'+
'color:var(--ink)!important;background:var(--chip)!important;border:1px solid #d8cdb8!important;border-radius:10px!important;padding:8px 14px!important;'+
'text-decoration:none!important;cursor:pointer;min-height:56px;min-width:56px;justify-content:center}'+
'#lang,#theme{display:none!important}'+
'#hn::placeholder{color:var(--soft)!important;opacity:1!important}'+
'html.dark #wheel .sl[fill-opacity="0.62"]{fill-opacity:.85!important}'+
'#ywfh207{position:fixed;z-index:9999;top:10px;inset-inline-start:10px;width:48px;height:48px;border-radius:50%;padding:0;margin:0;'+
'display:none;align-items:center;justify-content:center;background:var(--chip);border:1px solid var(--line);box-shadow:0 2px 8px #0004;cursor:pointer}'+
'#ywfh207.on{display:flex}'+
'#ywfh207{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}'+'#ywfh207 svg{width:28px;height:28px;display:block}'+
'@media (max-width:640px){#ywfh207{top:auto;bottom:56px}main{padding-bottom:112px}}';
var LOOKS={warm:['#f6f1e7','#2f2a24','#fffdf8','#4e6b5c'],sepia:['#efe1c6','#4a3524','#f7ecd6','#8a5a2b'],dark:['#1d1f24','#e8e4da','#2a2d34','#4e7a5e'],contrast:['#000000','#ffffff','#111111','#ffd400'],pastel:['#e9f1f7','#1f2a44','#fdf9ec','#4a6fa5'],mint:['#e7f4ec','#203a2c','#f6fbf7','#3f8a62']};
function appLook(){
var L={};try{L=JSON.parse(localStorage.getItem('lamp_look')||'{}')||{}}catch(e){L={}}
var name=LOOKS[L.theme]?L.theme:'warm',t=LOOKS[name];
var hex=function(c){return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)};
var bg=hex(L.bg)?L.bg:t[0],ink=hex(L.fg)?L.fg:t[1],card=hex(L.bg)?L.bg:t[2];
var dark=parseInt(bg.slice(1,3),16)+parseInt(bg.slice(3,5),16)+parseInt(bg.slice(5,7),16)<384;
return {name:name,bg:bg,ink:ink,card:card,acc:t[3],dark:dark}
}
function rgba(h,a){return 'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')'}
function mix(a,b,k){var o='#';for(var i=1;i<7;i+=2){var v=Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k);o+=('0'+v.toString(16)).slice(-2)}return o}
function applyAppLook(){
var K=appLook(),h=document.documentElement,st=h.style;
var was=h.classList.contains('dark');
h.classList.toggle('dark',K.dark);
h.setAttribute('data-theme',K.dark?'dark':'light');
h.setAttribute('data-lp-look',K.name);
st.setProperty('--bg',K.bg);st.setProperty('--ink',K.ink);st.setProperty('--card',K.card);st.setProperty('--chip',K.card);
st.setProperty('--soft',mix(K.ink,K.bg,0.15)); /* 0.15 keeps soft text >= 4.5:1 on every look bg (0.28 gave 3.7 on sepia) */
st.setProperty('--line',mix(K.ink,K.bg,0.62));
st.setProperty('--nightshade',K.dark?'rgba(0,0,0,.45)':'rgba(18,14,24,.35)');
if(K.dark)st.setProperty('--gold',K.name==='contrast'?'#ffd400':'#e6b454');else st.setProperty('--gold',K.name==='warm'?'#8a5a00':mix(K.ink,'#8a5a00',0.35));
st.colorScheme=K.dark?'dark':'light';
try{localStorage.removeItem('yw_theme')}catch(e){}
if(was!==K.dark&&document.readyState!=='loading'){try{if(typeof wheel==='function')wheel();if(typeof orbit==='function')orbit()}catch(e){}}
}
applyAppLook();
function addCSS(){if(document.getElementById('ywPill207css'))return;var s=document.createElement('style');s.id='ywPill207css';s.setAttribute('data-mark',MARK);s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
addCSS();
function stripArrow(){var b=document.getElementById('back');if(!b)return;var t=(b.textContent||'').replace(/^\s*\u2190\s*/,'');if(t!==b.textContent)b.textContent=t}
function hideLang(){var l=document.getElementById('lang');if(l){l.setAttribute('tabindex','-1');l.setAttribute('aria-hidden','true')}}
var FH=null;
function floating(){
var home=document.getElementById('home');if(!home)return;
if(!FH){
FH=document.createElement('button');FH.type='button';FH.id='ywfh207';FH.setAttribute('data-mark',MARK);
var art=home.querySelector('svg');if(art){var c=art.cloneNode(true);c.removeAttribute('width');c.removeAttribute('height');FH.appendChild(c)}
FH.addEventListener('click',function(){home.click()});
document.body.appendChild(FH);
}
var lab=home.getAttribute('aria-label')||'Home';FH.setAttribute('aria-label',lab);FH.title=lab;
var top=document.querySelector('.top');
var off=!top||top.getBoundingClientRect().bottom<0;
FH.classList.toggle('on',off);
if(!off&&document.activeElement===FH)FH.blur();
}
function hideTheme(){var t=document.getElementById('theme');if(t){t.setAttribute('tabindex','-1');t.setAttribute('aria-hidden','true')}}
function sync(){addCSS();applyAppLook();stripArrow();hideLang();hideTheme();floating()}
function start(){
sync();
var b=document.getElementById('back');
if(b&&window.MutationObserver)new MutationObserver(stripArrow).observe(b,{childList:true,characterData:true,subtree:true});
addEventListener('scroll',floating,{passive:true});addEventListener('resize',floating);
addEventListener('pageshow',function(e){
if(e.persisted&&(appLang()!==document.documentElement.lang||appLook().dark!==document.documentElement.classList.contains('dark')))location.reload();
sync()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
