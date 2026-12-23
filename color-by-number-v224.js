/* color-by-number-v224.js (r100) - Lamplight Color by Number Studio.
   Strictly ES5, zero dependencies, zero outside requests, offline-friendly.
   Two modes: Stained Glass (glowing windows, normal and Big) and 48x48 Art (storybook scenes).
   Full EN + ES bilingual UI inline (lang/es.json untouched).
   Soft Bedtime Glow Web Audio chimes respecting lampSfxOn73().
   Progress saved in localStorage under lamp_cbn_v1 only. Idempotent mark: _lpCbn224. */
(function(root){
'use strict';
var MARK='_lpCbn224';
if(root[MARK])return;
root[MARK]=1;

var doc=root.document;
var N=48;
var TAU=Math.PI*2;
var STORE_KEY='lamp_cbn_v1';

var FILL_NIGHT='#3b353f',BACK_NIGHT='#1f1c22',FILL_DAY='#f6edd6',PANE_NIGHT='#3b353f',PANE_DAY='#f3e8cb';
var NUMS=['1','2','3','4','5','6','7','8','9'];
var LETS=['A','B','C','D','E','F','G','H','I'];
var MATH=['1+0','1+1','2+1','2+2','3+2','3+3','4+3','5+3','5+4'];

var ES={
  'Color by Number':'Colorea por n\u00famero',
  'Stained glass & glowing art':'Vitrales y arte luminoso',
  'Stained Glass':'Vitral',
  '48x48 Art':'Arte 48\u00d748',
  'Home':'Inicio',
  'Back':'Volver',
  'Lantern Rose':'Rosa de linterna',
  'Starlit Owl':'B\u00faho estrellado',
  'Butterfly Garden':'Jard\u00edn de mariposas',
  'Lighthouse Cove':'Faro en la cala',
  'Firefly Owl':'B\u00faho y luci\u00e9rnagas',
  'Starry Campfire':'Fogata estrellada',
  'Reading Nook':'Rinc\u00f3n de lectura',
  'Big':'Grande',
  'Sun & Moon':'Sol y Luna',
  'Sailboat Bay':'Bah\u00eda del velero',
  'Tulip Garden':'Jard\u00edn de tulipanes',
  'Friendly Turtle':'Tortuga amiga',
  'Starry Mandala':'Mandala estrellado',
  'Mountain Sunrise':'Amanecer en la monta\u00f1a',
  'Whale Song':'Canci\u00f3n de ballena',
  'Peacock Garden':'Jard\u00edn del pavo real',
  'Hot Air Balloon':'Globo aerost\u00e1tico',
  'Sunset Lighthouse':'Faro al atardecer',
  'Moonlit Fox':'Zorro a la luz de la luna',
  'Coral Reef':'Arrecife de coral',
  'Zoom in to see the numbers':'Acerca para ver los n\u00fameros',
  'Paint':'Pintar',
  'Pan':'Mover',
  'Fit':'Ajustar',
  'Find Next':'Buscar',
  'Reset':'Reiniciar',
  'Numbers':'N\u00fameros',
  'Letters':'Letras',
  'Math':'Sumas',
  'Zoom in':'Acercar',
  'Zoom out':'Alejar',
  'Completed!':'\u00a1Completado!',
  'Your picture is glowing!':'\u00a1Tu dibujo brilla!',
  'Next Board':'Siguiente',
  'Play Again':'Otra vez',
  'Pick a color chip, then tap or drag across matching pieces.':'Elige un color y toca o arrastra sobre las piezas iguales.',
  'Pinch or tap + to zoom in':'Pellizca o toca + para acercar',
  'done':'listo'
};

function isEs(){
  try{
    if(typeof curLang==='function'&&curLang()==='es')return true;
    if(typeof LANG==='string'&&LANG==='es')return true;
  }catch(e){}
  return false;
}
function tr(s){
  if(isEs()&&ES.hasOwnProperty(s))return ES[s];
  return s;
}
function esc(s){
  return String(s==null?'':s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
  });
}
function $(id){return doc.getElementById(id);}
function clamp(v,lo,hi){return v<lo?lo:(v>hi?hi:v);}
function isNight(){
  try{
    var de=doc.documentElement,b=doc.body;
    var th=de&&de.getAttribute('data-look-theme');
    if(th==='dark'||th==='contrast')return true;
    if(b&&(b.classList.contains('night76')||b.classList.contains('bedtime')))return true;
    if(doc.querySelector('.lamp76-night'))return true;
  }catch(e){}
  return false;
}
function reducedMotion(){
  try{return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}
}
function sfxEnabled(){
  try{return typeof lampSfxOn73==='function'?!!lampSfxOn73():true;}catch(e){return true;}
}

/* ---------- Soft Bedtime Glow Web Audio chimes ---------- */
var _actx=null;
var PENT=[261.63,293.66,329.63,392.00,440.00,523.25,587.33,659.25,783.99];
var _lastChime=0;
function getAudio(){
  try{
    if(typeof ac==='function'){
      var a=ac();
      if(a)return a;
    }
  }catch(e){}
  try{
    var C=root.AudioContext||root.webkitAudioContext;
    if(!C)return null;
    if(!_actx)_actx=new C();
    if(_actx.state==='suspended')_actx.resume();
    return _actx;
  }catch(e2){return null;}
}
function playChime(colorIdx){
  if(!sfxEnabled())return;
  var now=Date.now();
  if(now-_lastChime<65)return;
  _lastChime=now;
  var ctx=getAudio();
  if(!ctx)return;
  try{
    var t=ctx.currentTime;
    var osc=ctx.createOscillator();
    var g=ctx.createGain();
    osc.type='sine';
    var freq=PENT[colorIdx%PENT.length]||392;
    osc.frequency.setValueAtTime(freq,t);
    var peak=isNight()?0.025:0.045;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(peak,t+0.015);
    g.gain.exponentialRampToValueAtTime(0.0001,t+0.28);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t+0.3);
  }catch(e){}
}
function playCompleteChord(){
  if(!sfxEnabled())return;
  var ctx=getAudio();
  if(!ctx)return;
  var notes=[261.63,329.63,392.00,523.25,659.25];
  var peak=isNight()?0.022:0.038;
  var i;
  for(i=0;i<notes.length;i++){
    (function(idx,f){
      try{
        var t=ctx.currentTime+idx*0.09;
        var osc=ctx.createOscillator();
        var g=ctx.createGain();
        osc.type='triangle';
        osc.frequency.setValueAtTime(f,t);
        g.gain.setValueAtTime(0.0001,t);
        g.gain.exponentialRampToValueAtTime(peak,t+0.03);
        g.gain.exponentialRampToValueAtTime(0.0001,t+0.95);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t+1.0);
      }catch(e){}
    })(i,notes[i]);
  }
}

/* ---------- Color & math helpers ---------- */
var _rgbCache={};
function hexRgb(h){
  if(_rgbCache[h])return _rgbCache[h];
  var v=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  _rgbCache[h]=v;
  return v;
}
function mixHex(h,t,to){
  var c=hexRgb(h);
  return 'rgb('+Math.round(c[0]+(to-c[0])*t)+','+Math.round(c[1]+(to-c[1])*t)+','+Math.round(c[2]+(to-c[2])*t)+')';
}
function wcagLum(r,g,b){
  function lin(u){u/=255;return u<=0.03928?u/12.92:Math.pow((u+0.055)/1.055,2.4);}
  return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
}
function wcagFg(h){
  var c=hexRgb(h),L=wcagLum(c[0],c[1],c[2]);
  var cDark=(L+0.05)/(0.004+0.05),cLight=(1.0+0.05)/(L+0.05);
  return cDark>=cLight?'#120e0a':'#ffffff';
}
function mkRng(seed){
  var a=seed>>>0;
  return function(){
    a=(a+0x6d2b79f5)>>>0;
    var t=a;
    t=Math.imul?Math.imul(t^(t>>>15),t|1):((t^(t>>>15))*(t|1))|0;
    t^=t+(Math.imul?Math.imul(t^(t>>>7),t|61):((t^(t>>>7))*(t|61))|0);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function hash2(a,b){
  var v=Math.sin(a*127.1+b*311.7)*43758.5453;
  return v-Math.floor(v);
}
function labelFor(lm,i){
  return lm==='let'?LETS[i]:(lm==='math'?MATH[i]:NUMS[i]);
}
function nearestColor(prgb,r,g,b){
  var best=0,bd=1e12,k,dr,dg,db,d;
  for(k=0;k<prgb.length;k++){
    dr=r-prgb[k][0];dg=g-prgb[k][1];db=b-prgb[k][2];
    d=dr*dr*2+dg*dg*4+db*db*3;
    if(d<bd){bd=d;best=k;}
  }
  return best;
}

/* ---------- Palettes ---------- */
var PAL_GLASS_ROSE=['#26338a','#6a4fc2','#d9467a','#f08a24','#ffc933','#fff1c4','#1fa6a0','#6cc24a','#f2655a'];
var PAL_GLASS_OWL=['#172052','#3b3d8f','#7a4fb0','#c87a38','#f4a836','#ffe699','#237d8c','#59b89c','#e06377'];
var PAL_GLASS_BUTTERFLY=['#1e3a6e','#5b46b3','#d63e7b','#f27a2e','#ffca3a','#fff2bd','#1ea896','#66bf4a','#f05d5e'];
var PAL_GLASS_LIGHTHOUSE=['#14274e','#27528a','#248ea6','#52b8b8','#e8524a','#f08e36','#ffd24c','#fff4cc','#7d8fa8'];

var PAL_OWL=['#15153d','#4a3c8c','#1b4d4a','#8a5a3a','#f4e1b5','#ffc94a','#ee7d2e','#c9ea6a','#e0607e'];
var PAL_CAMP=['#12163a','#352e73','#1a4c42','#6b442b','#f7e5b7','#ffd04d','#f07829','#d94436','#5fa876'];
var PAL_NOOK=['#1b1d45','#4c3f7a','#2c6158','#8c5634','#f5e2ba','#f5bd42','#d96b38','#c74d68','#87a86b'];var PAL_BALLOON=['#1d2d6b','#3f78d8','#8fd3f0','#fff3c4','#e8493e','#ffc425','#2f9e55','#8bd650','#7a4a2b'];
var PAL_LIGHT=['#1b1b4d','#5a3fa0','#e8466a','#ff8a2a','#ffc425','#fff3c4','#e8493e','#1a6fa8','#3b2b3f'];
var PAL_FOX=['#0d1033','#2a2f7a','#1d5a4a','#fff3c4','#ff8a2a','#cfd8ff','#2a9d6a','#3b2b3f','#ffc425'];
var PAL_REEF=['#0b2a5e','#1d78b8','#3cc0d6','#fff3c4','#ff8a2a','#ffc425','#e8607a','#7a4fb0','#2fa84f'];

/* ---------- Board definitions ---------- */
var GLASS_BOARDS=[
  {id:'glass_rose',name:'Lantern Rose',mode:'glass',pal:PAL_GLASS_ROSE,fn:buildGlassRose},
  {id:'glass_owl',name:'Starlit Owl',mode:'glass',pal:PAL_GLASS_OWL,fn:buildGlassOwl},
  {id:'glass_butterfly',name:'Butterfly Garden',mode:'glass',pal:PAL_GLASS_BUTTERFLY,fn:buildGlassButterfly},
  {id:'glass_lighthouse',name:'Lighthouse Cove',mode:'glass',pal:PAL_GLASS_LIGHTHOUSE,fn:buildGlassLighthouse},
  {id:'glass_sunmoon',name:'Sun & Moon',mode:'glass',pal:['#1b2a6b','#4a3fa8','#e8466a','#ff8a2a','#ffc425','#fff3c4','#1fa6b0','#6cc24a','#f7a6c8'],n:77,d:'8LQAMpqLhkIJEJ1eHOCK+WM2oNySMFwM1y;2PI6MyIMy4SD0SDA;6USuSH4SJAU9eWpIV4oUMW;2O9oMy4MzcLTKLTONv0PccQAiOr+SEUSD0;7GwoF56EOGFK2IvcJS6GqC;5Vv8TxKTZsUKMU6aYemY2iX5+;5YZCUuYXLMaX2a7OZCo;1UFuSHESH4UMWWEqWDw;7OpYMekMfSNzqSIKSH2O7C;6cwYbt0aZ4amYfTMfemeuW;0d1ecy4aLCczsfcIgXyfPW;0ZSkWvyWweXgaYEwZNCatQbpObQi;0UNuSDASDuWwgWvy;0h9ug7GfPYgX0kIckHo;0h86g6Sgiaf+SfmogvEkHokGy;7KgsMekKCQGeAJG4MfS;1T42SGQSHEVrqVfgUjSVfYVrQWPgWniW/G;7LdiNnmMHOJS6IvcN0S;2Bz8AA+AB8CSUCGgCqmDmYFeYDmMCFU;1ZJ+W/IWbiXLwWPoWDsaMibscbgCZbs;1iMEgBWfRwkK8kKG;0iisgX0fcGg8QhUYfEahUyhUshs2kJQkIc;0aQcX5qYSUaLAcy2beQ;0UOeSDuSEaU5AWA8XhEWkoVcaWMc;7P+SSIKNnoN0SSJA;6dTuaZCbt0e6agCAf12cpQ;0eAsfagcmGbeScy4fbWg7I;1YOeWDsWQqa9GaAe;3JK8FgWFseIVEKlcMpqLU+IsmHMO;3EFaCSyCrYDn0FgYHMQF3yFfW;3OnQQlUNYwNA+LU8MpqPpu;8EHWGFQEA4AQ0DRiF58;3EQ4GagFGYDmYCqgCSyFfWGPIHvM;3OmmNLuLr6NAWNYwQlUQY4PoeNv0;3JJGGaeHvMKLiLr6NXwKjEISs;0iIAf9Ufx8gh6guGh2akGykGA;2FXOHJMDYkDlWEhqHh2;6hQmgB6e6cfeokLWkK8;6ZXUaZCV4oWpGal6bty;6iNWkLWfeofTMkMA;1cW6bsaaMga9EcpQfRufpU;1emubgCbsaf1YgZKgMuhIwe4Yd8W;0db2bdMatQcaCfOggKQe14fx6;5WTYaVaXhCWA8UJATxKX5+YRg;4EP6AYUDmMGya;2HoOEtqGyYFSSFeaISsLTOLTIJCsKKeHV0;0ab0a5SYo8Xs4XhCaVaY1aX5qbeQcmK;4OoOMFuSHsSHiPR8;4LM2MCAJCsMzcMyI;0dPKbQibpOfx6f9U;5cV2aX2cEIeUYgkchUUfcIczsa7Q;8ESeDb0EMKBj6EM6GFQGEsIJGIVCFseD/6;6XroU9caycaZ4WpG;4HrSJdWGEsGF8HaAJ1e;5I+UFrmHAMIsmKM2MRAJoG;8B2eBv8ADuAEwEM6;2JH0HJMHh2KKeMCA;5IBkKLiHjKGPIFfSFrmJcE;5LaSKXmJcEMdANY2NYmMoM;1ijigYygNYkKGkJQh44i1Mh5EhtMhI8;7BreAEwAFeEaIFh4DRi;7BsAAFeAGAFK2EOI;2CKkAAAAA+CFUAYUDlUDYk;8Q4QO5uMpuNB0PR8RXKSHUSGQ;0TUMSFaSGQWa+UKMTZo;4BpoCHSADQADuEMK;2RPEPoeQlEQlcPFwSGQSGEQl0RJUSFgSE4Q84QMk;2BQ+CekB6iBu0ACcADQB7QC3qDz4CfQ;8OQuNmSM2oO7CSH2SHs;0TG0SEaSFaTZoTlKUs+;4QqaSEUOr+Qw2SE4;4BESAB8ACcBu0CSU;4XOqXUYW8gVcaWkoXhCXs4ZNAXso;4RbwRJUQl0SGESFg;4gQGgJ2f9+e16fyGgiaguSh2Yg6K;4ha6hUshI0gMwhI8htMh5Ei1Ih48;4VxeVrQVfYUjUVfgWDwWPoXLsWPg'},
  {id:'glass_sailboat',name:'Sailboat Bay',mode:'glass',pal:['#14306b','#2f6fd0','#3cc0d6','#fff3c4','#e8493e','#ffc425','#ff8a3d','#f7a6c8','#7a4fb0'],n:76,d:'8HTKG1AG1Me5Me5A;2CmiAEoBM0Dc8ElIGdoEw6EwoG1EG1AQCiQCeFswEYYDEMBwIADw;7W3MVQqVFUXKOZamYeMYFwY1gaVg;5V8YZC+W+GTBoTCMXXAZDE;1iMofpqfFsfqeg+si3OkLYkKgjCch6Q;7itIfmYhG4h3YhfsgjykIYkHI;3NqoMD+KwKN9OQBkQAu;3N3wQBkN9OLhML5yQCe;3c4mcmIa6AaWQbSsdXIfDQfnAeqk;4O0+M2SMfCQzyQy+;1GMAElKD16FuYIumI6U;4RluQAGRsaRsAXImSDgP/K;4WuSUvoUwcY5GYsS;5ZJqXK+XLqcokZPE;0aH8cSEaBgXxWXx8cSs;1CDOElIDc8BM0AEoAFaCVkD16;4KsUJpsHyCJqgMfCM2S;4SxoQy+QzyUwcUvo;6ClKACYADCDbqE7sEvK;8dnQascagweF2fxyflQ;3JLAFsuL5yLhOIUa;8D3eGByEhQAAuABIGCI;8gcOd50d6AfOUkHIkGsflw;4aq6b4wYsSY5Gdls;6ha+fcefQ6fpChVYjBekJskJIgwg;8S5aPCgPC2PzISDgT76VD6VDg;5VA6TCMTC+XLqXK+;8GTYEUuEVOF1wJZ+JZk;8JIULSiJB6GBwGCILfC;0VbOTQcTpQXx8XxWXBQUkm;2iX+j9ojBehJWg9if1oh6QjCckKg;8X+SVDgVD6YEsagyasc;0Nh6Pf0OLiLXULX4PUi;6HR6E7sIIeKkIEvK;5gE0gKieqifnAfDQd7Kerqgvyh3ghfE;8LkOJZkJZ+LGgPC2PCg;5bX0fycdV4bFkZNeYRwaiKa6AcmIeqk;7BzuABIABuD+cEucEt6;5ZsWYFwYeMZyucnYerqd7McnAa6kaWI;8OBIPO4LSiLfCPPoP/iP/K;8anMYQuYdMatkclwd6Ad50asy;0JZMHaeHnOLX4LXSIuo;3LOwKkIIgeLhON9M;7LlWJbKMn8PDoJas;1dT+fFuc1oaNSaZmdCQfeefqS;7HQqEt6EucHvGJbKJas;0eQugakdaUcSEcSsgPW;0B36EB8CVkAFaAGADqm;6FaKEvqDPoEAUF4wH8a;8iUAflQfxykGskGA;7JtmJPIHvEH7sKwKMb6;8BymAAAAAuEVOEUu;6iWYgXwf/yg8ikJIkIY;7UOoVQqRsERtUTBiTAcVFS;6B1wADCAP0BwIEAUDPo;7FxAEiaDyaD/CH7sHvG;6dSQajmccgdwmfQ6fcccbs;0RqoPr4PUiTpQTQeRkW;0iNYgamgPWkMAkLYi3O;7B0WABuACYD/CDya;6a1SXWQaXmcbscnWbHEZmo;4HTiEwoEkyFVMHyCJpsG1MGpA;3OmKP/iMQAQAu;5UbgTAcTBoWyE;6ex+f/we3scnYcbufceg8i;8Xa2RsARsEYdMYc0XggU34T78XIo;0FcmEB+DqmHzSHOgFuY;4eDUhJWfFIe5Mb4wdlqgNq;2L0EJRmNyeZocdxC;4Q2aQAGQBWRtoRsa;1LFAIikLvYOLkOXYLW2I6U;4Q3oQBWQCiRu0Rto;1XTEaZgaNSUYYUkoXBQYJa;1RSEOXYOXkRMSUYkUYY;6SXiTBiRtURuwTC2;2eOyglQeswdwmcokTC+TC2RuwRu0e5Ae5I'},
  {id:'glass_tulips',name:'Tulip Garden',mode:'glass',pal:['#1c3f94','#4f83e8','#e83a6a','#ff7aa8','#ffc425','#fff3c4','#2a9d4a','#86d95a','#ff8a2a'],n:78,d:'1NU4Q/uPfOOiyNmkJGEI6sNbM;7PByR7gPfMQ/wOXUMfGNb4RAeQ/ySgUTEaS4C;1CB2DPiADEAEOBkeE8aEAI;1O/0NxGMRmNx8Q/GQ94;1iLMhIcgM0fc0i12kKEkI8;8YY8XuKW+kWamXjYZ/+aj6Z/eZ+2a6uaioZmw;3Ly2McSKkQJn0JPyKMOKBEJpCKBULJeLVaMRkMpkNxKNM8;0bwKeeScx6YdeYd8eq+eqseGkduY;1B3MAEOAFIDp6GGUDRQBwi;6SCwTP8Sf0TEMTEaSgUQ/yRAeO8IPUiVViVhOTQ2;1fLKfcydMkdlqf1mi14ipw;7LRQGeQGqkI7WJTaJTMNb4MfGI6sIuyHmQ;0R9YPmoPnMR30Sb6UT+UTY;6SAUQ94Q/KRvaSTyTP8TOQSSM;2WfcScAScKUVEUJWYGEYd+YFAUU8;0e7ods8clYc9sdhuep6fyWhGggVY;1Y+QX7iXLiW0IXwcbI+a8OZPy;7dgKdNucRwbt8ZRgZR2b6ScSkdCqd+eeKqfe4fSYe6UfGQ;0aDSXgsXg+YFAYRedWAc92dJucNYZAu;3R/WQAsQNYSSCT+AUJY;1ZXKX8eW0+ZFebh4bI+;1FO4E8YB8eEZCG16HM6;0WqIUTYUT+W8mXsuZAwY0I;1BceAB4ADEDDiDPgCrOC2mB6M;0JhKL3WI2oIGuGyoGCgGC4Lr0;1VaQTPkTQMW0+X8eXAK;0U+eUH8SP6UU8UtAXhAXgs;3R+sSQAP0UQAsUJYUVE;0NQiKt0KiMNK8PnIPyo;6IDuHM6Gp6IuyJdSIhO;0iUAgVYhGeh2ci+oji0ji8kHCkGA;8fh6b2eausbGwbqmcCqdvedv2g8ghgWhHid7e;7U22TQMTQ2ZR2ZFcYJS;0PJgPPGNK8M/UP0MR3y;3EpcIfQGPiDCiCrODPkGb+GbmIHWIfaI3qJb0;6cK8dMkcEea8Obh6dls;7iBAkK8feYfS0kLq;6Gw6H/AGScGGqAFqAGAH/U;1it4hrehHkhgKhIckI8kH4;1VM2WaiTOQTO0XXkYTmXjY;2Vv6YGEUJWUJ6Tl+UKUWym;0gREf+Wf+yfa0eqseq+kH4kHCji8jLAiC4izKiPSg7Cg6e;0BymAAAAMoCpIDNCEhIFRQFQ4;1ikekKEi12id2ieCe6UkK8;2Nd2SP2RT4P0MMDALr0QAiP0UR3+SQAScG;1LD+LVeJdSJGEN+o;0bK2Y0IZAucleds8;2OOiQAiLr0NZAQBK;0CYAABgAB4GC4GCgEiQDN6DBy;7OEULVaM2MPfMRvePqkNx8MRk;1VBcTO0TPkW0IXLi;0K0oKiMIqGJCQI2oL3WMDAM/SNK6;0I7wFQ4FRQGxgIF2IqGKuMK50;7EHOBkaCg8E96GeSHaQHaKGRsD04;7BToAFIAFqGGqGeeGSOFWCGGUDp6;6ec4cqocqwkMAkLqeKqd+edao;8e+ag8gdv2dkUb4Uaj4aAAcEef00;3FOIDPkEYQIVMKNYJpEIVEGogGb+;6WjkVhOVVicqwcqocSkb6S;2IOgGb8GogIhGKBEKMk;4bxwZ/MaLwcEWdkUdv0;2IN+IHWGbmGb8KMkKMOIfa;4bxObqmZ+2Z/Mdv0dvecCq;4E/WGBYEhIDxECRICRgCpsEiQFSYFeIEJ0DxiEhcF1m;4IMMGxgGBYF1oHJ8HiOGyUFeKFSYGyoHisJCoJCQIqE;6KViH/CH/UPUiO8IJTMJTa;7fX6ip6hJsf1mdxodNwfSSgyGh6G;1FxEB6MCqkDCiDmqGDgIHO;1eZKcCid7egjehTmhre;0BPYAAkANiC1uCRgCdG;5Fj2FdiEJcDxmEh8F2OHKUHiKGx0;2PXUNZASGKUKWTZ+R5+QNYQBK;1ZgWbqeYd8X6MZyy;1Kp4IfSKkQMQQL34;8igujWuh2cgugguqiC6jLAji+;8eMAdJuc92d6MfygfyUep6dhu;4e8keqUd6SduYeSofa0f+yfyg;4hxCguqg7CiPSizQinEh22'},
  {id:'glass_turtle',name:'Friendly Turtle',mode:'glass',pal:['#0f3b73','#1d78b8','#3cc4d0','#2a8f4e','#8bd650','#ffc425','#ff8a3d','#fff3c4','#e8607a'],n:82,d:'4UQSUVuQ9cQ+EUi8XvMXuk;4HTGGbkEXWDbWCTiCT0C36EASE8cGEcG0kHAwFUsDcYFI6IVgJdoJdiII8H8eHAgF4WFIMEL2ELoFToHL+IIaIIQI4GIH4;4JwYKN0JRsIJsGd6GqMHmeKa8M3EM24MGe;3KfUIUMH8wJFcNyONx2Oh8OJuM1iKM2KMk;4QgiQaENx2NyWQ/GTbSTay;4YByX7UVTGVTmYgWa8ia8C;4M7EM0mKMaKM2NZoP10P1U;4blgbTAY20Y3Ub4CegOefy;6TuqWEoUYWRYEShEVhk;3eOmgwweIMbT8Z/mZzya8Ca8afpMglA;6XrmWEoVhkZqQaB+Zd0Zpa;0OpaLuUMqwM3ELjENniP36TQQTQAOK+;1B2QADWAEQDc0EAyEY2ElAI5uKByJpoIVgFI6B76CTu;1GtQEuiEXSFHcHXuJEIJoCITI;6LdiJq0JfIJHIJfkNcONzkLjC;1CMeABwACcEXQEui;5V+GT/QUMKXYqZc6Y4YX8QVTmVTe;2B+2AAAAA+CRUC1QEJcDMi;1iWAkHwh3YiPmhTmgLUfDmfz8kIm;2dzSbQibE2cBGb1QdJse1+f96flQ;2BzwAA+ABwE6kFGKEuAC1sCReCRU;1h/kkJei1QglCfROd9OehUfFSf1ikKQ;6PyQRYEP36NzkNcOShE;8fwohKafGGeuIdZ6daOeKqfrAh7SiHI;4QqwQkWOUMOUkQ9OTNYTNA;4Xz8XtiVdYVdwYGaaWkaWM;2YKWVzoV0CX4sZ84aIybE2bQi;3bk0aiSaKkYGaXWOW+MWyWXukXu2YrGY20bTAczWdvMcm0;2NRqQAANjSKjIKjgPEQQMW;2S5eQ60Q7USb0V0CVzo;5SNgT/QTbKTbSQ/GPeyO7IRXqUMK;2IY2KjIJCoFeME6QE6kKjg;3NGaOUQLUCJcCIgOKMkKMaM0mOtCP08OUk;2K0wMmqI2KI2mKXGNjUNi+;2P5kRHWNi+NjSPn8QMCS0ESn2;2iJIeqge24gjKg7KhrWkHwkHOfycfak;2S6gQAAQMUQ8aSEuVFMVEuS0E;2iIkfB6e2AfySfyckHOkGmf94;2OkwMmGMaoNW8Q7WQ60;1BpCACcADWCTuCTiDDYEvYEXQ;2VWYWAESn2S0GUsqVcyX48X4q;0BeuAEQAFQChsChIDc0;5cK2fdKa8aa8iY4WZQ2alCcpM;1iWofz8gkUgwojBMjNUkJekIm;2aDQb1OatGZ82X4sX4+ZxmcN2cZudVw;2FjODMiEJYHVyHVsIFwIFW;0iYQf1ihKekK+kKQ;2hj4flQf94kGmkGA;2XbOZxkXg4VEuVFMWleYFmZZ8;4dHkfSGe5wdNOalCY40Z1IcpyeuI;2KoEIFWIFwI14JOAJOMMaoMmG;3UPOSoySc0TNATNYRJQSdmUhwWyWXKMVdwVdYWNa;5MkQJReLiSO7IPqyNyWNyO;6dImZqQfHKfS6eKqdaKb56cGSbKMaB+;6BsAAFQAGAEOsEOcC6ECts;2bkEe2kcyIcN0ZxmZZ8e24;8EgKFt6ChcC6EECaFuqGSo;1elGZyCaiUcm0fPogLYf/KgXI;2G4EI2MHuAHVyEJYFRyFR+Et+E6II2m;1KRsJcAMEEOIQO4OITI;3QHOP0+OtAOtEP1UP10N9oOV4QaESeiSeaQ+EQ9cSFkSFgRJOQlK;3URCYrEXu2XvMUi8S2gSSiTayTbKVTeVTGX7UZ/yZ/kY3U;6Gk6Ft+GSoFuqEOcEOsJfkJHIH/CG2yG2OGeE;8D7aEY2DowC44ChcFt6;3fiQdjKczWefyeUOgwwgYMfPq;6ixkkLoiHMh7ShXQfS6fHKkMA;8arwaNOZdaZp6bKMcGSbtm;0YzCaNMZE4WEeTQATQOUYWWouZpa;0GXgItsElAFt+GeEGd6HZw;7eAGdVucZucZ+dWSe2ifyifySe1+;8e/idBKe5wfSAfGGhKagNsfdW;7HSOE7mELoEX8FIMHAgH8eHwKGz4;6i8+hWiiHMkLokK+;8IEyG2QG2yH/CJTKJe0Hme;7DrmDNSCRSCReDNyEV+FR+FRyEVe;6Cl+B7yB76D0cFUsHAwG0kGEcE8cDoMC36;4hnAgZCjNUjNQgwo;7hBWg7KgLIf/OgjchTmiDoiPihrU;7IL6HtsHVsHV4HuAI2MJOMJOAI14;0cj4bhib56daKdZ6;7a++asyaIyaI6atGbdOcBOcBGbc6;0F+GFf0Fr+FH6EvyEv8FIEGQQGoQGoG'},
  {id:'glass_mandala',name:'Starry Mandala',mode:'glass',pal:['#1c1f5e','#5a3fb8','#e8466a','#ff8a2a','#ffc425','#fff3c4','#1fa6b0','#6cc24a','#f7a6c8'],n:116,big:1,d:'0d/Scwyb1MeqAgKAe1sgV2f9U;0igqep+guykHMj6ohSKguUgJ+;0G3cEUuEVGGx2JaAJBg;2csmb18cCGaWwa7Acnac/ScDIbe8bquc+4eHMfPOdKU;2HTYHkmHMuII4ItEIhSHNIGE0E8yHBsIWEIJ6J1QJRA;2cu8coGa78aYAcFOb5UdNYfRKd8ydAwbsebgMcEMdAW;0B3SDdMAEwAFYC52DRqDpyEls;0BzgAAwABkCeCD90BtC;0ik2euKgOsgykhvAkLWkK6gaG;4SByPTASUaU78TDs;4R+MSPqPQERIUU5A;0i5Sgu0hfEjMAjwijxEkJIkHM;4c5ya7AbTYa78gYa;0BmiEUuAAAAAwB5ECdABUwCo8DMwDxEEVG;1IkSJN+Fd0HumK6w;1ekaed+cOCeq6hfE;1FPcFhGCs8FuCH9+;1cLwcdaZRQa+CeuM;4HSMJQED/sJRAI4o;0e00eiKcqIdy8gPWgnAe6kgau;4KdeIGsJ/+Lf0N78;4ZsAcCAWNWYqAaWs;4KgAN+qLiAJ1UIKA;4ZuiaMCYsMWQEcFU;1YKkWj6V0WZNIa46;1DUgCp+A+aEXGFqw;1g3ef06ehQhiCjNm;1L1aK+4JTGNoGOXq;6LwgNiaJN+K6wOTG;6g1ahfGee4fzqjMG;6DWkEYWA/6Cs6FtI;6YPeZRQV46Wpma+C;0a+sP+uVnsZMeb1KcwyP+q;1P5ASDENiaOTGSDo;1h+SjMGfzqgYYjw8;1CNsAbEA/6EYWDzo;1UG+V46SIYSI8Wpm;6UBsSDESDoV0WWj6;6CNAA+aAbEDzoEXG;6h++gYYf06jNmjw8;6P+SOXqNoGSI8SIY;6bjca46ZNIcOAed8;6FkQFR0Cp+FqwH6o;6e/uehQcRYe6MhiC;6IEaH+AFuEJTGK+4;2LEmOi0MSeIKEKy2MrSNPMMe4MquOW8;2ZK8VsAV4MXkiXwwXAwXlGZdScFYX8a;0BSsAayACuAEwDRKBweAns;2ZHYVpMX5icB8ZZKXguW80XtIXhSWBG;2PZoOi0OW+O7IO7UN/SNPIMrSPT4SIYPTA;2UyYSPqU5AVpMWBGVQ4VQsWMuW84XguU4I;2HRCHKoFquE68GbSHLQITeIr2JoCJz4Ie+;2U2iVsAU78SUaU80XlGXAwWQqVUYVUMV4O;2FleDzmIsCJcAIfyIH0G/oGPWGPOEu6;0BsAAFYAGAEmwEaaDqMDSUC6ABZsChy;0HU8JTGHyqHCkEmeEmwI7e;0igAf9UgVyg5shSAiyUhqOkGskGA;2PVeSDoPPMMy8P0A;2elofDQdvId7Sc/ScncgYYgL4;2FmYDzmEAIFIwGc4GQuHMuHkk;2emigYacoEdAWd8qdwwe5Cf1A;3N2QOsCLf0OUyQA4;3YYWYqAVp+Wycai2;3LzqNZkJpKLiAOiC;3YZwWzIVrOYsMaj+;0ilekLWifGiTIi3QhjEg/QgbIgPWkMA;8Te+SEeSFKUJkVdI;8QqgSEeOsAQA4SFK;8Ke+I4eJdINZkNBK;8KegJcAI4eNBKNY4;8ZU+au4WycXK2bTi;8ZVcXK2WzIawAbTi;8ThcULISG2SHiVgA;8Qs+QCcOu4SHiSG2;3LyQLf2KL4JoCNY4OUw;3WTqVdKUJkV2AYd+W9g;3N4WOWALuCNOgOu2QCc;3WVwVfMULIV4CYgI;0KJgI7eUNWUNSOkUJfI;0iwWid4gmIkK6kKM;0b0YcqIZd6Z2Sdy8;0EzkEhIDxGFRcDxQDZcC1GBtCD92Gx4;2MVCLeyLTYNj4PEEPoAPDwOT0MneMnON7WM++;0E4CExuDpwD2AFWUD2KEaeHao;0KP4JZ+M+UPmsP+qJBg;4QToQZYPdgQB8RuYTamS2SRKAQ9uRhu;4RzqQxaRVsTCATOSS2WTyoUugUKESdo;0A34ABkACuAayA+UCSEB56;2KQ8LSyI2oHWsIS6IGsLTY;0Yz+ZR4XNsUlUUNWZ2S;0jf6kJIjxEjlgid0kKM;6PLCPQ0N8yNw4QBcQxY;6VA+UKkTaoU7MWPOWbI;7VAAU5wTZ0UKIWaUWOK;7PMAQB4NxsN92PSQQyM;6THiSFKSFkTZ2Uts;6V8eWmUUWKUucXK2;6OPiNBKNlsP12Pdk;6REeQyKPeUSG2SGc;7RDMSFKPc0QxaSFk;7OPMNk0NBKPdkP1a;7V80UucUWmWnMXK2;7TI0TamSGcSG2UvM;5NpgM/OMbQMneOT0O30O3oN7W;5We+WMuVQsVQ4V1EW9QXhSXtIXI6;5HdgHLQGbOGPWG/oIH0Ir0IroITe;5ctCb2ube8cDIdLUd7SdvGc+4;5He+HAsGQuGc6HNIIVSItEII4;5cugcEMbgMbgYb4idAwdwyd8qdMY;5NtCNOwMquMe4NDGN/SO7UO7IOW8;5WigV4MVUMVUYWQqXMyXwwXki;5R/+RJsRKATCUTCA;4DTGDMwC08BUyC1GDZcDxQFRaDxG;4g0AgtqgV2e1sgWAg6WhSKiyUheE;4DYADRqC52BZsCt8DeWD2KFWUD2A;4g46gykgawe6mga6g/QhXEi3OhW6'},
  {id:'glass_mountains',name:'Mountain Sunrise',mode:'glass',pal:['#1f1b4e','#4a3fa8','#e8466a','#ff8a2a','#ffc425','#fff3c4','#1fa6b0','#2a9d4a','#7aa0e8'],n:123,big:1,d:'7DvaApEB9SEZ4GqAGp2F5eBwy;3HF8EXOEX4FIAGQCHwgJcOIT4;2B0SABoACgCS4D+kB58;3ClOACgADCDDoD/sEX2EXO;2ihuiPUgXUiEKkIgkHo;7gTies4eJEfFQeVYgl4iSGieChtqipyiFa;3iWge3ogAKgkMhIokJCkIg;7eEWc10b54cSafq8gCc;6Q5cR7QPG6PHiSgGSri;3W4eVeYWywYHcajQczSbTGYHCXW2XKsZ+0WOM;2a0WYdsYF0bG4c/AcOU;6Xp+YHaXLgVfcWoEaAoaYaZ0KZEGYT4;3Op+MTiMruWdYX9mYVkWFGOLy;2JVcLrkH68HXcJD2MD2;0WqAVPiVQSYQyYQC;0TpgSPCSb0VQSVPi;7FcOEB0ECKEmQEmcH/CIWsHmuGeQHyeGqA;7ilGgCcgC0hLAhLMkLskLG;3NS4KMMNBAMdEM1QOJMQNWTN0VGSVqWVqQUiAUt8PdEPpMOVCN80;3J6qJQOHwgLhOLVaJpGKZWLtiM1M;0BagAAAAAwDNSCoc;5R/SR2+RVYS1oSPC;0Z2qYQCYQyahKbpAa4g;5d1od7Sb3Uczwdj0egUf0cgMM;6XqgWoEV4GWQoZFIZpCZQyZ0m;6jICiREip0htsjmukK0kJo;0Qc+PCgO3ORrsR2+;0NogL1+Ma0O3OPCg;7D60CISBwgCgoB80F5eFVGF5MFg0;0KoQKVuI2AJmWMa0L1+;1Xm8aVIWAaWA0X5e;7JwmGp6HmcIioIKqLvGL64LWyK+kIWEIuKIiQG2A;5KeaAliMFCM1GNBA;5Zs8jXWXKsXu+YrE;0EbACocDNSEtiGNUF0+;4OayIRwOVCPpM;4VwAb1AUiAV2S;0gDofBKeRafN8heUhdk;1MhGJyYMPgOHgOHG;8BGIDD8AD4AEwBw2CgsBwc;7fL0eVYdBseh8eWGgOeg98;6Ng8PG6K+SLWyPHg;0DwcFimEmcEmQDGADGMAFsAGAFi6;0gVMeuyevGkMAkLshLMhLAfqwfq8;7CbsEB0CJWAFIAFMBNYAFgAFsDGMDGAECK;0ir+hdkheUkGwkGA;7a3eXw6XxIb56c12b5YZo+ZFI;8S88RuYRWwSfOWbgWbc;6U1sVreR7MSHYTbuV4IWn+;2YkWYF0WOMaW4bG2;7iMiiqIg98gaekLGkK0jmu;8P8SRuYQOENNsNmIOWWRWu;1a/2aVWYpuc+cc+G;1FAMEtwDZyDaMHK0HKe;1Vi+X5cWAyScaSouXtk;1fIifaMc+Gc+cgvEguq;1Ol0MDeMbsRgiRUOOfi;2LmMMP4I30J0IN80;1I84J+qHKeHK0Lfi;1C7eAAwABEDl0E5yE5k;1c3yaVUdKIfaMfZ+a5O;1HQME5kE50G+cJyoJOS;1hMgfZ+faOgiokHEkGw;7LRaLXKL7MLvGIKuH/CJfSJfEKPMKPaND4;1P5oOHGOHeRsURrs;6c6+eg0dYobIgbtAeVafFQeJE;8M8WNyKKZ2K+SOi0OWW;1T2SSb0ScaWAyWAa;7gS6gkMes4iFa;8LPsJpGJRcJdiKBkKZ2NmINNuKZW;2EdACS2IH2EKo;6UGESrkSgGWQoV4I;8HrYJpkJRYFg0F5MFVIIt4;4QrsSpuQNWOhOQB4SeM;8P8yRWuOWUOi0QzKSfQ;4UESSpuSeMUisWmwU6M;1N6IKneKnwP4oP4SM3wND4;1Q6oP4SP4oUxcUxG;2OySMnuOIeRg0Rgi;2U/USpAWByXhiSou;4WVEWywUWqVHKWbeX7cX7S;4OPkOhQMpQMFkPR+QN8;6d2YdXycEGdkqes4foeegU;2f5kiEIgLQcDKc/Ud7Serm;8GKwGESFIiFUyJRYJpEH8mH9AHM8;0GY6KPMJfEJfSFimFi6Knw;0agQZp+ZqQevGeuybKObKAaZ4aaG;1VzcUxGUxcZqQZp+XloXxk;5bZobrQZPYajwbHycEGc/y;6baQbHyajwZ0EaMYawWa8ebgkdkq;5SYWPd6Pd+QyKVHKUuyS2QQx8;2GU4CeCHXaH68;1CLuABEABoBt6AliCSADaMDZy;1iJCkHEguqgvEh3Qi/SjXYibWkHo;7ZXwXloaaGaZ4bKAbKOcSab56ZRc;2d0yc++hrOcOU;7D6WD/sCUSFUyEX8E7+D/y;5F+KF3+EX8E8gGQUHM8HxCH8k;4SyYSIaYhcZdcSIK;3BdoDPwADIAD4DD8;4OFmLXGLvUSIaSIK;7aq8awWZQ6b5YcRS;7JwIJ1iIWEK+kLWe;0H/iGZYIFyIdyI18KVuF0+;0GrqEtiJOSId2GZW;0cS4ascbc8eRafBK;2QG6Rg0OUePdERVY;2UDkSpAS1oUt8V1u;0crUa5MfN8edcb1A;6HTwFVIG2AIiQIV+It4;5ZVqZDWYTYYT4ZcKaju;7WWwXw6Rj8RkEXxI;6c7Wb5CcRSb5acpyd+Ceh8dBseJa;7MZGLu4L7MRkERj8QDu;1MZeY5eUMwL7WMTiOLyYVi;3jHIh40h48kJokJI;4KfIHwgJRALhaLhO;6Ai4Bk0AEwAFIB9WB9SApE;4A5QADCADIDb0Dnw;5hm4hIqiRgiRC;1HgiGeQHasIiq;4i66kJChIqhgykJI;1AjWBNYAFMAFg'},
  {id:'glass_whale',name:'Whale Song',mode:'glass',pal:['#0b2a5e','#1d5fb0','#3cc0d6','#fff3c4','#6b5bd2','#ffc425','#ff8a3d','#e8607a','#6cc24a'],n:123,big:1,d:'4bY0V1qWN4XuOZauZO2avObfkfPSfPOcCcbSUZ+QYSE;4fUwhqmgWcfOKeSYbqYfbSiy+im2;1CCSADuAEMA0YDc4HZUIhgIVaFs6EMiCf+;1CAyABwACwDPWEXSEXMCSQAx+;0GLgIhgHZUEZAEliFhuFh6HB4IKEIWMJGS;0SaUUYMTP6Q/sRj4RMAQb8N/gNboQ0ST0yUMiTcWTQM;7fkWb5YcRgcRudyOhW0jOwi2gh6WgmYgCGe56eiEdNk;7Er2BBECtsGqWH+WH+IIWIHB4Ft8FVqENeDpkCVGBY8;1hOyfoSfcmf0sf02kJgj88icqhsmgwU;0Q5WTn+SroR7KPS2NykNm0OjKPHOP3eRXw;1iXikJgf02f1YiFwkKO;1dSubICcE6f1Yfo4eUsd8g;1hlofDQfnggv0kIOkH4g7G;0fXogxgdxGdx0eiEe56gCGgaWhKY;1fJ0e3Scngf0Ug8Wg72;0C/CAEMAE2BBCBY8CVGD1mEBeEliEZACgu;1dSAfoScbebfobr2a8Ad8gd8YeUYfck;1E02GCoDCYCSQEXQGzY;1aGWbICZD+W/wXYEaMqcE8;0KIAIheJGQKOOK+WLiiLioNm0NykLiGKx4;1XbuauSZB0WxaUVQTBCTBMUtgV1yV1qYSE;4R/2S1sQNSPpgQZ6RiKTyWTyC;2Vh2UHWTv2UgEXUgXH2;7V+GW/yTPwTP2UYOVUWVsUWQeXYcXkG;1BRMC3QACwADuCf+CHyCHiDDW;0ikMgxghKWh6Wi2gjOskK2kKO;4ZhQX6qXjAY3iavqbTybf8brma7SZa4;4iUgj6KjWCguMgWGgWchqmi+8kGk;6dIea90buIbWifrQfrEei4eig;4WIeWmQTl8TyWUikXi8X6q;2YuYXH2XUgZY2Z80as8aga;4TImUWeTmURWIRusVHMU6w;6Bf+AFeAGAEmwEmkDqaDqG;4KeoIgMIsgJ02KlAMFKMo8L4mJoM;6iBYkLegm6gnOfrEfrQkMA;6HI2JG4FuYFuwEmkEmwI7eIi6;2fTmeRCdheguMheMheEgJY;6MBqLXOKPQKnwNcONnq;3K04IegJO4MbaNXMKKe;2UO6VQ0T8gTAaSE2UVQWNY;4RPKQAmPdAQNSSpqTBK;7ThcWnqTbKR7CR7QTDwWzy;2SJSQKsP+4RriTv0UHW;2St+Tv0RfiQvwQ76TAaT8gUgC;4P8KRWIQN2N9uNyCRisRug;4cTYZk0Z9AbFSgWagWGb1IZ80;2ZrOZY0YEqYE2Xg0XtAZlibFsb1abFS;3ZJwbTyavqYTiV3SWPmWzwaYCbT+;4LzaKM8J1UNyCN9wMRM;3NgMMRyMGIQ++Qyk;2C6uAAAAAUDBAEhGEgw;1iuUkIOg72g8WhUUiEaiomicqkJA;3GW0C36DEMFs6HZOHxCHk2FIYEMG;3IzUHw6HNOMGIMRy;2i5WkGkji2hHEhHKjjykH4;4UbuTBMSpkTByTx+WaOWZ6WByVpwUtg;2cS+agaas8dheeRC;2dD+bpabFsdWaeqWfOK;4K2GI3kJoMMEoMokMEA;2J34IdaIRsJOAJyWKiiLSIL2KL1+;4WtGXi8UumVHMWbYY3kY3e;0YmgXkGXYcWEgXY2Yg4YhOY5SZpQZpIY46YsuZQuaM6Z0k;4Im0GQMGEQGoaGoiGEiJ1UKM6I4iH8g;2az+ahmZZgZB2bGWcaadKWbRu;2ROSQv4PP8PQISE0TAY;6POONnqNcOQowQ0Q;6YbuW1MXB0ZqQaB4ZFi;0cXMdxIbI0Z0kaM8bVWb5ccFYdNkdxy;1OmMLryL3+N8QTBKTBCQASOH+;2VimUgET8iV08XtAXs2WkmWka;4Nq6L4mMo+PpeQNQPc+Mog;1H1OGCoGzYJboL3+Lr0LHuKXuKLkHW2;4H1wFrSGz2Hj8IsOJoOI3mHvc;5PZkRj4OvKOvSNzMNzQMS2MTSNbUOvqQb8RYA;3IYKH5oG9qGx6HWMIeiKKcI12;5VakTQMTcWUYmWQ6XY+YhUYg4XM0WEgWEYVsUVUWT0K;8KgcKOOI6SH+IH+OI6gJq4LvQMTMLXCKasLWqLiiK+W;6VPOW1MT0yUBUXB0;2XbSZZeXg+Vc4WNYWxaZB0;2BnaAA4ABaCp2DZyDBmDZgDBY;0NU8Ny2LWmKaoLXCMTMMS2NnOOvSOvM;4ODcMFGNxuQN4PpeMo+;8arWaA2ZQuYsuY46ZpIZpQYhOYhYalsaxmcRmcRgbVW;3MUsLqILSIKiiNXMNvINu4M+g;2EzkEVEDNCDBaEVqE52Gx8G9uGNiF1iEtW;6SOwQ0SQowUBUT0y;4DtyDPaCrWCHiCHyC4IDD6EwOEkGFIEGQQGEG;2P5WRrgQjIPzIOq4Ni0NvGQ7y;2EcMEt8DZwCp0DmaFGgGasGag;0i9EkK2jOsjCygmygm6kLe;2G3WEgwEhGF1SGBgGlqIRsIda;2N0gL1+L2KM+gNi0O26O2wQK2QKs;4OOiMD+MogPc+QAm;2OxkNvGMzUPP+Qv8Q70;0BTeAE2AFeDqGDp+BNG;2Ba4AAUAA4DBYDNC;2GgOG98FF0Eh4GaiIqoHWM;4FNiFfSDzQC3WGEGFr2Gz0;2IY4GaiGasHW2KLkJnAIqo;3SA4V3SQykQ++R7GSHCTbKWPm;8a4EYtaaB4ZqQbWibuYbiAaxu;2NduPP+MzULTwOH+PcM;8J9EJe2Ii6IvaKnwKPQLjO;7EsMC5uDp+DqaFuwFuWGeU;2hv0f9UheIiaKjWCj6KkGSkGA;7fksd+Qeieei4gnOgmyhKy;3K1UMbaJa6KXuLHy;2A3wABaAN0BWGDCYDmaDCCCF+BhyBts;0XTIY5eX9IXA6WQ6UMiT0y;0IQkJq0IKSFuYJG4;0b/2aloa90eigcFm;3IOSGbyFr2GEIGoSIUiIsgIgMHj8;4XQSWZ6WaOXuoZO2Zau;1O0sLJ+OWsQbARvIRvE;3eymeUYd8Yd8keUsfc4f04f0sfck;7FmSFIEEkKFIYGEiGoiGoaGEO;3Ps+POwO2wO26PzIQXKQjEQK6;3FLSEtGEhSF1iGBW;3XOmWwaWkmX42YEq;3D3sDZgDBiDNsEV6EtyEVq;0HGIGn8GcGHkUHwK;3CL2CFuBhyCeCDB+;3hyehsWhIaiEqiom'},
  {id:'glass_peacock',name:'Peacock Garden',mode:'glass',pal:['#1a1450','#3b2fa0','#1fa6b0','#2a9d4a','#ffc425','#fff3c4','#1d5fb0','#e8466a','#86d95a'],n:129,big:1,d:'4R+kLHiLH0M0gNYoOgyPEmQAmRIuUJSVFmVd6WyMXuSXuMZOGY1wXtaV1IUhMUs4V04V0wVQiUUWTYWTwmSoaTMGSP0RTsQ7uRgOQYCQv6PzmO3eOTgOToPcCPoYN7yMbi;6R/aQAmOssOtAPRURh8SqISqMUWiUKOU6QVeIVd0VFmUJSTBC;4Hp2LT2K72K7yJbaIHMGzKGnWG/qE7QDPKDbiEX6CroBXkBL2B8KC4aE8yGc4G0sFsOHAcIUiIseIUEJcUKkeLseLsMM0e;4chUY2GXuQYeUYqsaLGb3Ubfmb3ydMIegWdYcdwwfRKhVeiRijBei1Ihgwf0egwag8GfPodLWdjKdW6cCgauSZOKZOO;0hlodi4f/ugL4kIWkHsfO0fO6fzAfzEee6eTGd66;0csAbRYZx6bSQcCidi6duycagcacdimeGceeufO4faofCI;0CwkAByACaDnMELGGDIEWa;0h88fCGfa2kHskG2g6SgiegKYf+K;0d/YcMsbpcfCIfyGep4ep0fx+gJ6fxS;0YXKVEeV0wV04VQ6XhWXtcZx4bFYXso;0VuGXr8UTYTXyVEeX4q;0Z2oXr8X4qa5WbpccMs;0B/uAA4AByEKYEiMCdS;0iH+fxSf90gh2guGiCYiCcheYkG2kGA;0N0wMOCLqqO3WQLQPak;1CzKAEYAEwCVeDRsE9qE9M;1hcQfdmfeIg+ohiukKykKY;0MhMO3WLemJ++KLOKvYMniO32OToOTgPDg;0BymAAAAA4CdSDNOCFACE8DZGDw+Dko;0KEAH5UH54LeoMOC;1eEOfeGbtob5+dmkhKs;1cvcbI4a9WbtofeGfdm;1GAMExoDFsGGoGquIisIie;0F7SDYkEVSFdgF1qG92H54H5U;0I8aHt2Gx0HKYJ/ELSk;1Hf6E9ME9qIieJecJR6;0IAyJzAG+WEiOEKYF3EGPIG/GIHOITKKjW;0iv6kJgjNWjl0fFKfRkkKY;0BeYADiAEYE9MFI2AoAA/s;1YzUbJYXAwW1IZFsbh4btm;1LdGIicIisLXcNbkNPIJSa;0FX8Gx0EVaD9mDlgDZSCdQCdWEiOHKY;0iuckIWgX6ic0jNWkJg;0RZKPakQLQTjyUTY;1JlSGesI7eLL2LXaI6wIWq;1bQKb56YtoZGKbWidmm;2JuyL4OLseK8gKAaIUEJoiIUiHwqHMmFsOGokG00F44E8wE80GpGGo6HYqKZWJ1IKBAKlAL5QJ0kKwgMoo;2adkYSSXicaXQYTUZngaLsaX4Zz6c0Odkudk6fRMfRIeU8dYkdkYegWdAOccGb3yajWb3UavMZO4Yem;0QpeP/OO3aPDgPzmQj0QwAQYCRgOQ7uR3wSz8TMGSoaTwmTYcTkUUUWVEgTj0;1YmuWcGXAeXAwa9WbI4;0VZaUW2TzQUjaV32WQEY4gZQSXYCWbc;0Bc+ACaADiA/sBvYDbI;0O0UP2GNyAM2SK96LWQN+sOWmPqmQas;6REUP1yQCWULCUWiS2OTagQyERV+;1LQgJR6JecNPINO2Nyq;1M94LXcLL2Rw8PseOYCNnm;1XTmY5uYhkWpGV5SUlSShEZGK;6SA+QCWQasPqoRLIS3aUXaTzQULC;2SCmPr8QQaRw2TFCUBCUk4Ukw;2SCEPr0Pr8UkwUASS38Q/qQPq;0c7AfFKZQSY4gfRk;0GLOFI2E9MLWQK96;8iNaga0gnakMAkLg;8CEED2EAFgAGADqm;6VaeUACTcIUASUksW1IXAeWQU;8FQoEOCD2EDqmI7e;6OpYNO2NbkOLuPr6P3uQzsQnkP3W;8fA6gOuf2obWigna;8BfeAEwAFgECGEOA;8ixAkKygCqgOykLg;6Pk8PemNyqNa4QPcRLG;6UpyS3YUACW0aV32Uja;6SBkRLIQPeQnoRXsS38TcGT/+TDe;7LDSMFSKlAKBAJ1IKZYJdOItOItWJdoK90LJoKxcMFm;7ZJoYHSYHmZb4ZD8ZQMawgbgebgWawGZz8aX4aLsZng;6IDAHYqGdGJdoItWItOJdOKZW;6cKWc0OZz6awGbgWbgeawgdw+;6LOwMooJ0gL5QLtCMQ+NBEN9S;6Y9CXicWOqXKwX66YfKYTUaXQ;7M7QPRQOVKOJUM1CL4+LtGMFSNlkOJkOJYPRqP1uQBi;7XQ+U6MUKOUWeU6mWCsWC4WnEYHSYfOYTCXWyWCoV2a;6Mt2M/wL3uL3+M0WN8kO4mO4SN78;6XboXJcWNUVRWVRqWN8XWGYSCYRy;6IZgIHWHjYHvsJEGKMSK8QKv+Jbk;6bwucCqaucZaaZOoZ+6bHGcbIcm4;6FOeCTwB74C4QFIqF4qF4gFIOEYC;6e+wfEieUkeUufE+g9SiFUiRMh5AhI0;6FBiEvYELYEXsFsEHMUHwUHkAGPo;6fJ4fb0d7kcngcbwc/8egMf0QgAA;6VbAWpGUksUBCTFCSg8SVCUlSV5S;6O18NnoOYCPseSVCSU8RMuQQaPr6;6OPwOJYOJkNlkMFUOiCPqC;6VxAWCsUi2VrOYHUWnEWC4;6L/8KxeLJoK90JdqM2SNOC;6YB8Zb6W/qXYCawiZQMZD8;2M7yMRYMFmKxeNaGOWA;2XRgX7UV3QWzqZb6YHm;2N26Os2MooN9SOVKPFO;2WUUVd+VGOV2aWOqXic;5DrODw8DZGCE8CFADNOD9mEJaFdkFdgEJO;5gQGgV0f9+ep0ep4fyGgieguSiCciCYguG;5GUuGacGCmEucEugF2uGnGGy6IHEIHAGyu;5eAueGcdumcaccagdiueTGee6fzEfzAeeu;5Qe8QM2Pc2PdAQNQRJaR5aR5SRVE;5TfcTNWSdUSReTBuT94Ut4UtuT9e;3JKaJoeIgKIseIUiHkgGEUHkq;3bBYajScoKeIUcoAb3ybfmbrW;4SAKQyCTagSqIRt+;3VXAXhWVE2Us4UhMV1I;3Ox6MniOT4PoYPD2;3KpeMDgJ/SK72LHi;3Zf8YFgZB2ZOOaJ+;2CZgBXkCHkEX4CHW;2hyuf0ciE4i1IiEq;2BF+A/oAoAC4aBX8;2jHojNUi1ghVejl0;3FZQD/IGDcG/qFfI;3exegL0erUdLWeHc;2GJOHLIFfGGzmGnQ;2eBMc+wdjEdXWerS;3C9cDDMCHWEX4Dbi;3hOehIMgwaf0ciEq;2JhWIHKJbaKvwJ/U;2acKZaMauScCeaKA;2PXwOVaP2GP1uPRq;2U0qV2qU6mUWeUW2;6QfwQBiP1yRuA;5F92FfqFT0GcCGn4;5eN4dvsdj2esEe36;5NeKM/+MoENAMN8WOIO;5WrsWZiWBiWNuXJ4Xh4XVu;5JJ0IroIfwJoAJ/6Jny;5bAyaimaKmaWwbS8bq8bew;5D6ODcCDQKEYaEkQEAG;5gS8gw6gMyfowf0+g9G;0Q3MQM8QlCQlIQBCP08P1EQ9URVM;0T3sTNcTliTloTBiS1cS1kT90UVs;3MuiL4OMooOs2OgwNYo;3XcUYSSWyMVp8Vd+Xic'}
];
var ART_BOARDS=[
  {id:'art_owl',name:'Firefly Owl',mode:'art',pal:PAL_OWL,fn:buildArtOwl},
  {id:'art_campfire',name:'Starry Campfire',mode:'art',pal:PAL_CAMP,fn:buildArtCampfire},
  {id:'art_nook',name:'Reading Nook',mode:'art',pal:PAL_NOOK,fn:buildArtNook},
  {id:'art_balloon',name:'Hot Air Balloon',mode:'art',pal:PAL_BALLOON,fn:buildArtBalloon},
  {id:'art_lighthouse',name:'Sunset Lighthouse',mode:'art',pal:PAL_LIGHT,fn:buildArtLighthouse},
  {id:'art_fox',name:'Moonlit Fox',mode:'art',pal:PAL_FOX,fn:buildArtFox},
  {id:'art_reef',name:'Coral Reef',mode:'art',pal:PAL_REEF,fn:buildArtReef}
];
function makeBoard(id,kind,idx,palette){
  var total=[0,0,0,0,0,0,0,0,0];
  var i;
  for(i=0;i<idx.length;i++)total[idx[i]]++;
  return {
    id:id,kind:kind,n:idx.length,idx:idx,
    filled:new Uint8Array(idx.length),
    fillT:new Float64Array(idx.length),
    total:total,done:[0,0,0,0,0,0,0,0,0],
    palette:palette,doneAt:0,sites:[],iv:[],cent:[]
  };
}

/* ---------- Voronoi Stained Glass Engine ---------- */
function clipHalf(poly,a,b,c){
  var out=[],len=poly.length,i,p,q,dp,dq,t;
  for(i=0;i<len;i++){
    p=poly[i];q=poly[(i+1)%len];
    dp=a*p[0]+b*p[1]-c;
    dq=a*q[0]+b*q[1]-c;
    if(dp<=0)out.push(p);
    if((dp<0&&dq>0)||(dp>0&&dq<0)){
      t=dp/(dp-dq);
      out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
    }
  }
  return out;
}

function buildVoronoiBoard(id,sites,pal){
  var n=sites.length,idx=new Uint8Array(n),i,j,k;
  for(i=0;i<n;i++)idx[i]=sites[i][2];
  var b=makeBoard(id,'glass',idx,pal);
  for(i=0;i<n;i++){
    var poly=[[0,0],[N,0],[N,N],[0,N]];
    var xi=sites[i][0],yi=sites[i][1];
    for(j=0;j<n;j++){
      if(j===i)continue;
      var xj=sites[j][0],yj=sites[j][1];
      poly=clipHalf(poly,xj-xi,yj-yi,(xj*xj+yj*yj-xi*xi-yi*yi)/2);
      if(poly.length<3)break;
    }
    var area=0,gx=0,gy=0,p,q,cr;
    for(k=0;k<poly.length;k++){
      p=poly[k];q=poly[(k+1)%poly.length];
      cr=p[0]*q[1]-q[0]*p[1];
      area+=cr;gx+=(p[0]+q[0])*cr;gy+=(p[1]+q[1])*cr;
    }
    var cx=area!==0?gx/(3*area):xi;
    var cy=area!==0?gy/(3*area):yi;
    var rin=1e9,rmax=0,iv=[],ex,ey,el,dist,dx,dy,d;
    for(k=0;k<poly.length;k++){
      p=poly[k];q=poly[(k+1)%poly.length];
      ex=q[0]-p[0];ey=q[1]-p[1];el=Math.sqrt(ex*ex+ey*ey)||1;
      dist=Math.abs(ex*(cy-p[1])-ey*(cx-p[0]))/el;
      if(dist<rin)rin=dist;
      dx=cx-p[0];dy=cy-p[1];d=Math.sqrt(dx*dx+dy*dy)||1;
      if(d>rmax)rmax=d;
      iv.push(p[0]+(dx/d)*0.3,p[1]+(dy/d)*0.3);
    }
    b.iv.push(iv);
    b.cent.push([cx,cy,rin===1e9?1:rin,rmax]);
    b.sites.push([xi,yi]);
  }
  return b;
}

/* Designed windows (r100): each pane is a stored polygon (6-bit base64, 0.125 grid): colour, label point, outline */
var B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function v3(s,k){
  var v=B64.indexOf(s.charAt(k))*4096+B64.indexOf(s.charAt(k+1))*64+B64.indexOf(s.charAt(k+2));
  return [Math.floor(v/385)/8,(v%385)/8];
}
function buildGlassData(sp){
  var a=sp.d.split(';'),n=a.length,idx=new Uint8Array(n),i,k,s,L,P,p,q,m,d,dx,dy,ex,ey,t,rin,rmax,iv;
  for(i=0;i<n;i++)idx[i]=+a[i].charAt(0);
  var b=makeBoard(sp.id,'glass',idx,sp.pal);
  b.flat=1;b.big=!!sp.big;b.polys=[];
  for(i=0;i<n;i++){
    s=a[i];L=v3(s,1);P=[];iv=[];rin=1e9;rmax=0;
    for(k=4;k<s.length;k+=3)P.push(v3(s,k));
    m=P.length;
    for(k=0;k<m;k++){
      p=P[k];q=P[(k+1)%m];
      ex=q[0]-p[0];ey=q[1]-p[1];
      t=clamp(((L[0]-p[0])*ex+(L[1]-p[1])*ey)/(ex*ex+ey*ey||1),0,1);
      dx=L[0]-p[0]-ex*t;dy=L[1]-p[1]-ey*t;
      d=Math.sqrt(dx*dx+dy*dy);if(d<rin)rin=d;
      dx=L[0]-p[0];dy=L[1]-p[1];d=Math.sqrt(dx*dx+dy*dy);if(d>rmax)rmax=d;
    }
    t=Math.min(0.3,rin*0.45);
    for(k=0;k<m;k++){
      p=P[k];dx=L[0]-p[0];dy=L[1]-p[1];d=Math.sqrt(dx*dx+dy*dy)||1;
      iv.push(p[0]+dx/d*t,p[1]+dy/d*t);
    }
    b.polys.push(P);b.iv.push(iv);b.cent.push([L[0],L[1],rin,rmax]);b.sites.push(L);
  }
  return b;
}
function inPoly(P,x,y){
  var k,m=P.length,j=m-1,c=false;
  for(k=0;k<m;k++){
    if((P[k][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[k][0])*(y-P[k][1])/(P[j][1]-P[k][1])+P[k][0])c=!c;
    j=k;
  }
  return c;
}

/* 1) Lantern Rose Window (~81 panes) */
function buildGlassRose(){
  var r=mkRng(11);
  var sites=[[24,24,5]];
  var rings=[[5.0,8,0.2],[10.2,14,0.1],[15.4,20,0.35],[20.6,26,0.05]];
  var ri,k,rad,cnt,ang,rr,col;
  for(ri=0;ri<rings.length;ri++){
    rad=rings[ri][0];cnt=rings[ri][1];
    for(k=0;k<cnt;k++){
      ang=rings[ri][2]+(k/cnt)*TAU+(r()-0.5)*0.14;
      rr=rad+(r()-0.5)*1.1;
      col=ri===0?(k%2===0?4:3):(ri===1?(k%2===0?2:8):(ri===2?(k%2===0?6:7):(k%2===0?1:0)));
      sites.push([24+Math.cos(ang)*rr,24+Math.sin(ang)*rr,col]);
    }
  }
  var corner=[[3.4,3.4,5],[11,2.4,0],[2.4,11,0]];
  var q,cx,cy;
  for(q=0;q<4;q++){
    for(k=0;k<corner.length;k++){
      cx=q%2===0?corner[k][0]:N-corner[k][0];
      cy=q<2?corner[k][1]:N-corner[k][1];
      sites.push([cx+(r()-0.5)*0.8,cy+(r()-0.5)*0.8,corner[k][2]]);
    }
  }
  return buildVoronoiBoard('glass_rose',sites,PAL_GLASS_ROSE);
}

/* 2) Starlit Owl Cathedral Window (~69 panes) */
function buildGlassOwl(){
  var r=mkRng(23);
  var sites=[];
  function add(x,y,c,jit){
    var j=jit||0.5;
    sites.push([clamp(x+(r()-0.5)*j,1.5,N-1.5),clamp(y+(r()-0.5)*j,1.5,N-1.5),c]);
  }
  /* Owl eyes, beak, face, ears */
  add(20.2,18.2,5,0.2);add(27.8,18.2,5,0.2);
  add(24,21.5,4,0.2);
  add(24,14.8,3,0.4);add(17.5,14.2,3,0.4);add(30.5,14.2,3,0.4);
  add(16.2,10.8,4,0.3);add(31.8,10.8,4,0.3);
  add(16.2,19.5,8,0.3);add(31.8,19.5,8,0.3);
  /* Owl glowing belly & chest feathers */
  add(24,26.5,5,0.3);add(20.5,27.5,4,0.4);add(27.5,27.5,4,0.4);
  add(24,31.5,5,0.4);add(20.2,32.8,4,0.4);add(27.8,32.8,4,0.4);
  /* Owl wings */
  add(14.5,24.5,3,0.4);add(33.5,24.5,3,0.4);
  add(13.8,29.5,3,0.4);add(34.2,29.5,3,0.4);
  add(15.5,34.5,3,0.4);add(32.5,34.5,3,0.4);
  /* Branch & pine foliage along bottom */
  var x;
  for(x=4;x<=44;x+=5.7){
    add(x,38.8,3,0.5);
    add(x,44.2,x%2<1?6:7,0.8);
  }
  /* Crescent moon & stars in upper arch */
  add(9.5,8.5,5,0.3);add(7.0,12.8,4,0.3);
  add(38.5,8.0,5,0.3);add(41.2,14.0,5,0.3);add(24,5.5,5,0.3);
  /* Cathedral arch & twilight sky panes */
  var ringPts=[
    [4,4,0],[15,4,1],[33,4,1],[44,4,0],
    [4,18,0],[9.5,18.5,2],[38.5,18.5,2],[44,18,0],
    [4,25,1],[9.2,25.5,2],[38.8,25.5,2],[44,25,1],
    [4,32,6],[9.2,32.5,7],[38.8,32.5,7],[44,32,6],
    [11,9,2],[36,11.5,2],[20,9.2,1],[28,9.2,1],
    [11.5,14.5,1],[36.5,14.5,1]
  ];
  var k;
  for(k=0;k<ringPts.length;k++)add(ringPts[k][0],ringPts[k][1],ringPts[k][2],0.7);
  return buildVoronoiBoard('glass_owl',sites,PAL_GLASS_OWL);
}

/* 3) Butterfly Garden Window (~71 panes) */
function buildGlassButterfly(){
  var r=mkRng(37);
  var sites=[];
  function add(x,y,c,j){
    sites.push([clamp(x+(r()-0.5)*(j||0.4),1.5,N-1.5),clamp(y+(r()-0.5)*(j||0.4),1.5,N-1.5),c]);
  }
  function sym(dx,y,c,j){
    var jx=(r()-0.5)*(j||0.35),jy=(r()-0.5)*(j||0.35);
    sites.push([clamp(24-dx+jx,1.5,N-1.5),clamp(y+jy,1.5,N-1.5),c]);
    sites.push([clamp(24+dx-jx,1.5,N-1.5),clamp(y+jy,1.5,N-1.5),c]);
  }
  /* Body & head */
  add(24,16.5,1,0.2);add(24,21.5,1,0.2);add(24,26.8,1,0.2);add(24,31.5,0,0.2);
  /* Antenna tips */
  sym(3.5,11.2,4,0.2);
  /* Upper luminous wings (symmetrical!) */
  sym(5.5,17.2,4,0.25);sym(10.5,14.2,2,0.3);sym(15.8,12.8,8,0.3);
  sym(19.5,16.2,3,0.3);sym(12.2,18.8,5,0.25);sym(17.5,20.8,2,0.3);
  sym(7.0,21.8,3,0.25);sym(13.5,23.2,8,0.3);
  /* Lower wings */
  sym(6.0,27.2,4,0.25);sym(11.8,28.5,1,0.3);sym(16.2,29.5,2,0.3);
  sym(9.2,33.2,5,0.25);sym(14.5,34.5,3,0.3);
  /* Sun & sky panes above */
  add(24,5.5,5,0.3);
  sym(7.5,6.2,6,0.5);sym(14.5,5.5,6,0.5);sym(20.5,6.2,0,0.5);
  sym(21.5,11.2,0,0.5);sym(22.0,24.8,6,0.5);sym(21.5,32.5,6,0.5);
  /* Meadow & flowers below */
  add(24,38.5,7,0.5);add(24,44.2,7,0.5);
  sym(6.5,39.5,7,0.5);sym(13.5,40.2,8,0.4);sym(20.0,39.2,7,0.5);
  sym(5.5,44.8,6,0.5);sym(12.0,44.8,7,0.5);sym(19.5,44.5,6,0.5);
  return buildVoronoiBoard('glass_butterfly',sites,PAL_GLASS_BUTTERFLY);
}

/* 4) Lighthouse Cove Window (~70 panes) */
function buildGlassLighthouse(){
  var r=mkRng(53);
  var sites=[];
  function add(x,y,c,j){
    sites.push([clamp(x+(r()-0.5)*(j||0.45),1.5,N-1.5),clamp(y+(r()-0.5)*(j||0.45),1.5,N-1.5),c]);
  }
  /* Lighthouse tower (left-center x=14) */
  add(14,10.5,4,0.2); /* red roof cap */
  add(14,14.8,7,0.2); /* bright lantern glass */
  add(14,19.5,7,0.25);add(14,24.2,4,0.25);add(14,29.0,7,0.25);add(14,33.5,4,0.25);
  /* Rocky cove base */
  add(5.5,35.5,8,0.5);add(11.5,37.8,8,0.5);add(18.5,36.8,8,0.5);add(6.5,41.5,8,0.5);add(14.5,42.5,8,0.5);
  /* Sweeping golden light beam (rightward from x=14,y=14.8) */
  add(20.5,14.2,7,0.3);add(26.8,13.5,6,0.3);add(33.5,12.8,6,0.4);add(41.5,12.0,5,0.4);
  add(21.2,18.2,6,0.3);add(28.5,18.6,6,0.3);add(36.2,19.0,5,0.4);add(43.2,19.2,5,0.4);
  /* Moon & starry twilight sky */
  add(38.5,5.5,7,0.3);
  var skyPts=[
    [4.5,5,0],[11,4.5,0],[19,5,1],[26.5,5.5,1],[32.5,5.5,0],[44.5,5.5,0],
    [4.5,11.5,0],[9.2,12,1],[4.5,18,1],[9.2,19,1],
    [4.5,24.5,1],[9.2,25,1],[4.5,30.2,2],[9.2,30.5,2],
    [19.5,9.5,1],[26.5,8.8,1],[33.5,8.2,0],
    [20.2,24,1],[26.5,24.5,1],[33,24.8,1],[39.5,24.5,0],[44.5,24.5,0]
  ];
  var k;
  for(k=0;k<skyPts.length;k++)add(skyPts[k][0],skyPts[k][1],skyPts[k][2],0.55);
  /* Sailboat & curved ocean wave panes */
  add(34.5,29.5,7,0.25); /* sail */
  add(34.5,33.5,4,0.25); /* hull */
  var wavePts=[
    [20.5,29.8,2],[27.5,29.8,2],[41.5,29.8,2],[45.5,30.2,1],
    [22.5,35.2,3],[28.5,35.5,2],[40.5,35.2,3],[45.5,35.5,2],
    [21.5,40.5,2],[28.0,40.2,3],[34.5,40.2,2],[41.0,40.5,3],[45.5,40.5,1],
    [6.0,45.5,1],[13.5,45.8,2],[21.5,45.5,1],[29.0,45.5,2],[36.5,45.5,3],[44.0,45.5,1]
  ];
  for(k=0;k<wavePts.length;k++)add(wavePts[k][0],wavePts[k][1],wavePts[k][2],0.55);
  return buildVoronoiBoard('glass_lighthouse',sites,PAL_GLASS_LIGHTHOUSE);
}

/* ---------- 48x48 Offscreen Art Quantizer ---------- */
function smoothMajority(idx,purity,minPurity){
  var src=new Uint8Array(idx.length),i;
  for(i=0;i<idx.length;i++)src[i]=idx[i];
  var x,y,dx,dy,xx,yy,c,best;
  for(y=0;y<N;y++){
    for(x=0;x<N;x++){
      i=y*N+x;
      if(purity[i]>=minPurity)continue;
      var cnt=[0,0,0,0,0,0,0,0,0];
      for(dy=-1;dy<=1;dy++){
        for(dx=-1;dx<=1;dx++){
          xx=x+dx;yy=y+dy;
          if(xx<0||yy<0||xx>=N||yy>=N)continue;
          cnt[src[yy*N+xx]]++;
        }
      }
      best=0;
      for(c=1;c<9;c++)if(cnt[c]>cnt[best])best=c;
      if(best!==src[i]&&cnt[best]>=4)idx[i]=best;
    }
  }
}

function quantizeOffscreen(id,pal,drawFn){
  var S=4,W=N*S;
  var cv=doc.createElement('canvas');
  cv.width=W;cv.height=W;
  var g=cv.getContext('2d');
  if(!g)return makeBoard(id,'grid',new Uint8Array(N*N),pal);
  g.scale(S,S);
  var helpers={
    ell:function(x,y,rx,ry,col,rot){
      g.fillStyle=col;g.beginPath();
      if(g.ellipse){g.ellipse(x,y,rx,ry,rot||0,0,TAU);}
      else{g.save();g.translate(x,y);g.rotate(rot||0);g.scale(rx,ry);g.arc(0,0,1,0,TAU);g.restore();}
      g.fill();
    },
    poly:function(pts,col){
      var k;
      g.fillStyle=col;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
      for(k=1;k<pts.length;k++)g.lineTo(pts[k][0],pts[k][1]);
      g.closePath();g.fill();
    },
    cell:function(x,y,col){g.fillStyle=col;g.fillRect(x,y,1,1);},
    star:function(x,y,col){
      g.fillStyle=col;
      g.fillRect(x,y,1,1);g.fillRect(x-1,y,1,1);g.fillRect(x+1,y,1,1);g.fillRect(x,y-1,1,1);g.fillRect(x,y+1,1,1);
    },
    pine:function(x,b,h,w,col){
      var k,top,bot,ww;
      g.fillStyle=col;
      for(k=0;k<3;k++){
        top=b-h+k*h*0.27;bot=top+h*0.42;ww=w*(0.55+0.28*k);
        g.beginPath();g.moveTo(x,top);g.lineTo(x-ww,bot);g.lineTo(x+ww,bot);g.closePath();g.fill();
      }
      g.fillRect(x-0.5,b-h*0.2,1,h*0.2+1);
    }
  };
  drawFn(g,pal,helpers);
  var data=g.getImageData(0,0,W,W).data;
  var prgb=[],k;
  for(k=0;k<pal.length;k++)prgb.push(hexRgb(pal[k]));
  var idx=new Uint8Array(N*N),pur=new Float32Array(N*N);
  var cx,cy,sx,sy,p,c,best;
  for(cy=0;cy<N;cy++){
    for(cx=0;cx<N;cx++){
      var cnt=[0,0,0,0,0,0,0,0,0];
      for(sy=0;sy<S;sy++){
        for(sx=0;sx<S;sx++){
          p=((cy*S+sy)*W+cx*S+sx)*4;
          cnt[nearestColor(prgb,data[p],data[p+1],data[p+2])]++;
        }
      }
      best=0;
      for(c=1;c<9;c++)if(cnt[c]>cnt[best])best=c;
      idx[cy*N+cx]=best;
      pur[cy*N+cx]=cnt[best]/(S*S);
    }
  }
  smoothMajority(idx,pur,0.7);
  return makeBoard(id,'grid',idx,pal);
}

/* Art 1: Firefly Lantern Owl */
function buildArtOwl(){
  return quantizeOffscreen('art_owl',PAL_OWL,function(g,P,H){
    var x,k;
    g.fillStyle=P[0];g.fillRect(0,0,N,N);
    g.fillStyle=P[1];g.beginPath();g.moveTo(0,N);
    for(x=0;x<=N;x++)g.lineTo(x,19+2.3*Math.sin(x*0.3)+1.3*Math.sin(x*0.85+1));
    g.lineTo(N,N);g.closePath();g.fill();
    H.ell(8.5,8.5,7.6,7.6,P[1],0);
    var stars=[[17,3],[24,2],[31,6],[40,3],[45,9],[4,16],[29,13],[14,8],[21,11]];
    for(k=0;k<stars.length;k++)H.cell(stars[k][0],stars[k][1],P[4]);
    H.star(36,6,P[4]);H.star(2,3,P[4]);H.star(43,17,P[4]);
    g.save();
    g.beginPath();g.rect(0,0,N,N);g.arc(10.9,7.4,3.7,0,TAU,true);g.clip('evenodd');
    H.ell(8.2,8.4,4.5,4.5,P[4],0);
    g.restore();
    H.ell(36,28.4,6.4,6.9,P[6],0);
    H.pine(3,44,19,4,P[2]);H.pine(9.5,44,13,3.2,P[2]);H.pine(0.5,44,12,2.8,P[2]);
    H.pine(45,44,21,4.2,P[2]);H.pine(39.5,44,12,3.2,P[2]);H.pine(33,44,10,3,P[2]);
    H.pine(27,44,8,2.5,P[2]);H.pine(15,44,7,2.3,P[2]);
    g.fillStyle=P[2];g.beginPath();g.moveTo(0,N);g.lineTo(0,42.5);
    for(x=0;x<=N;x++)g.lineTo(x,42.5+1.6*Math.sin(x*0.28));
    g.lineTo(N,N);g.closePath();g.fill();
    g.lineCap='round';g.strokeStyle=P[3];
    g.lineWidth=1.9;g.beginPath();g.moveTo(-1,36.2);g.quadraticCurveTo(20,34.4,42,36.4);g.stroke();
    g.lineWidth=1.7;g.beginPath();g.moveTo(49,15.2);g.quadraticCurveTo(41,15.4,34.5,17.6);g.stroke();
    g.lineWidth=0.8;g.beginPath();g.moveTo(36,17.4);g.lineTo(36,19.8);g.stroke();
    g.beginPath();g.arc(36,21.2,1.5,0,TAU);g.stroke();
    H.poly([[33.8,24.4],[38.2,24.4],[37.2,22.6],[34.8,22.6]],P[3]);
    H.ell(36,28.4,3.3,4.4,P[5],0);H.ell(36,28.6,1.3,2.4,P[4],0);
    g.fillStyle=P[3];g.fillRect(33.4,32.4,5.2,1.3);
    H.ell(9.3,26.2,2.4,6.4,P[6],0.12);H.ell(24.7,26.2,2.4,6.4,P[6],-0.12);
    H.ell(17,25.2,8,8.8,P[3],0);H.ell(17,28.3,5,5.6,P[4],0);
    var marks=[[13,26],[16,26],[19,26],[14,28],[17,28],[20,28],[13,30],[16,30],[19,30]];
    for(k=0;k<marks.length;k++)H.cell(marks[k][0],marks[k][1],P[3]);
    H.ell(17,18.6,7.6,6.3,P[3],0);
    H.poly([[10.8,13.8],[11.6,10.6],[14.4,12.8]],P[3]);
    H.poly([[23.2,13.8],[22.4,10.6],[19.6,12.8]],P[3]);
    H.ell(13.9,18.8,3.3,3.3,P[4],0);H.ell(20.1,18.8,3.3,3.3,P[4],0);
    H.ell(14.1,19,1.8,1.8,P[0],0);H.ell(19.9,19,1.8,1.8,P[0],0);
    H.cell(13,18,P[4]);H.cell(19,18,P[4]);
    H.poly([[16.1,21.2],[17.9,21.2],[17,23.4]],P[6]);
    H.ell(11.4,22.4,1.3,1.3,P[8],0);H.ell(22.6,22.4,1.3,1.3,P[8],0);
    g.fillStyle=P[6];g.fillRect(13.8,33.3,2.6,1.4);g.fillRect(18.6,33.3,2.6,1.4);
    var flies=[[5,27],[28,21],[44,13],[22,5],[3,20],[27,39]];
    for(k=0;k<flies.length;k++){
      var fx=flies[k][0],fy=flies[k][1];
      H.cell(fx-1,fy,P[5]);H.cell(fx+1,fy,P[5]);H.cell(fx,fy-1,P[5]);H.cell(fx,fy+1,P[5]);H.cell(fx,fy,P[7]);
    }
  });
}

/* Art 2: Starry Campfire */
function buildArtCampfire(){
  return quantizeOffscreen('art_campfire',PAL_CAMP,function(g,P,H){
    var x,k;
    g.fillStyle=P[0];g.fillRect(0,0,N,N);
    g.fillStyle=P[1];g.beginPath();g.moveTo(0,N);
    for(x=0;x<=N;x++)g.lineTo(x,18+2.5*Math.sin(x*0.22));
    g.lineTo(N,N);g.closePath();g.fill();
    /* Moon & stars */
    H.ell(38,9,6.5,6.5,P[1],0);
    g.save();g.beginPath();g.rect(0,0,N,N);g.arc(40.5,8,3.4,0,TAU,true);g.clip('evenodd');
    H.ell(37.8,9,4.2,4.2,P[4],0);g.restore();
    var stars=[[5,4],[12,7],[20,3],[27,8],[32,4],[45,14],[16,13],[28,14]];
    for(k=0;k<stars.length;k++)H.cell(stars[k][0],stars[k][1],P[4]);
    H.star(9,11,P[4]);H.star(24,5,P[4]);
    /* Pine forest silhouette */
    H.pine(4,36,20,4.5,P[2]);H.pine(11,35,15,3.8,P[2]);H.pine(18,35,12,3.2,P[2]);
    H.pine(44,36,21,4.6,P[2]);H.pine(37,35,14,3.6,P[2]);H.pine(30,35,11,3.0,P[2]);
    /* Forest clearing ground */
    g.fillStyle=P[2];g.fillRect(0,34,N,14);
    H.ell(26,39,14,6.5,P[8],0);
    /* Warm tent on the left */
    H.poly([[2,38],[11.5,21],[21,38]],P[7]);
    H.poly([[7.5,38],[11.5,26.5],[15.5,38]],P[5]);
    H.poly([[9.5,38],[11.5,30],[13.5,38]],P[4]);
    /* Fire glow halo */
    H.ell(31,34,9.5,8.5,P[6],0);
    /* Logs & stones */
    H.poly([[23,41],[39,37.5],[39.5,40],[23.5,43.5]],P[3]);
    H.poly([[23.5,37.5],[39.5,41],[39,43.5],[23,40]],P[3]);
    /* Dancing flames */
    H.poly([[25,38],[27.5,28],[31,32],[33.5,25],[37,38]],P[7]);
    H.poly([[27,38],[29.2,30],[31.2,33],[33,28.5],[35.5,38]],P[6]);
    H.poly([[28.8,38],[31,31.5],[33.5,38]],P[5]);
    H.ell(31.2,36,1.8,2.2,P[4],0);
    /* Rising golden sparks */
    var sparks=[[29,22],[33,20],[30,17],[35,23],[27,24],[32,14]];
    for(k=0;k<sparks.length;k++)H.cell(sparks[k][0],sparks[k][1],P[5]);
  });
}

/* Art 3: Cozy Reading Nook */
function buildArtNook(){
  return quantizeOffscreen('art_nook',PAL_NOOK,function(g,P,H){
    var k;
    /* Warm paneled wall */
    g.fillStyle=P[1];g.fillRect(0,0,N,N);
    /* Arched night window on left-center */
    g.fillStyle=P[3];g.fillRect(4,6,18,22);
    g.fillStyle=P[0];g.fillRect(5.5,7.5,15,19);
    H.ell(13,12,7.5,6.5,P[0],0);
    /* Moon & stars outside window */
    H.ell(10,12,2.6,2.6,P[4],0);H.ell(11.4,11.3,2.2,2.2,P[0],0);
    H.cell(16,10,P[4]);H.cell(18,14,P[4]);H.cell(8,19,P[4]);H.cell(15,18,P[5]);
    /* Window mullions */
    g.fillStyle=P[3];g.fillRect(12.4,7,1.2,20);g.fillRect(5,16.5,16,1.2);
    /* Bookshelf on right */
    g.fillStyle=P[3];g.fillRect(28,5,17,32);
    g.fillStyle=P[0];g.fillRect(29.5,7,14,7.5);g.fillRect(29.5,16.5,14,7.5);g.fillRect(29.5,26,14,8.5);
    /* Colorful books */
    var books=[
      [30,8.5,2.5,6,P[7]],[33,9.5,2.2,5,P[5]],[35.6,8,2.6,6.5,P[8]],[38.8,9,2.8,5.5,P[6]],
      [30,18,2.8,6,P[2]],[33.2,17.5,2.4,6.5,P[7]],[36.2,19,2.5,5,P[5]],[39.2,18,3,6,P[4]],
      [30,27.5,3,7,P[6]],[33.5,28.5,2.6,6,P[8]],[36.8,27,3,7.5,P[2]],[40.2,29,2.4,5.5,P[5]]
    ];
    for(k=0;k<books.length;k++){
      g.fillStyle=books[k][4];g.fillRect(books[k][0],books[k][1],books[k][2],books[k][3]);
    }
    /* Wooden floor & cozy rug */
    g.fillStyle=P[3];g.fillRect(0,37,N,11);
    H.ell(24,43,19,4.2,P[2],0);H.ell(24,43,13,2.5,P[8],0);
    /* Hanging glowing lantern */
    g.fillStyle=P[3];g.fillRect(23.3,0,1.4,9);
    H.ell(24,13.5,5.5,5.5,P[6],0);
    H.ell(24,13.5,3.2,3.8,P[5],0);
    H.ell(24,13.5,1.5,2.0,P[4],0);
    /* Cozy armchair */
    H.ell(14,32,8.5,7.2,P[7],0);
    g.fillStyle=P[7];g.fillRect(6,31,16,10);
    H.ell(7.5,34,2.8,4.2,P[6],0);H.ell(20.5,34,2.8,4.2,P[6],0);
    g.fillStyle=P[5];g.fillRect(8.5,34.5,11,3.5);
    /* Curled sleeping cat on chair */
    H.ell(14,34,3.4,2.2,P[4],0);H.ell(16.8,33,1.8,1.8,P[4],0);
    H.cell(16,31,P[4]);H.cell(18,31,P[4]);
  });
}

/* Art 4: Hot Air Balloon over Hills */
function buildArtBalloon(){
  return quantizeOffscreen('art_balloon',PAL_BALLOON,function(g,P,H){
    var x,k;
    function hill(y0,amp,f,ph,col){
      g.fillStyle=col;g.beginPath();g.moveTo(0,N);
      for(x=0;x<=N;x++)g.lineTo(x,y0+amp*Math.sin(x*f+ph));
      g.lineTo(N,N);g.closePath();g.fill();
    }
    function tree(tx,ty,r){H.ell(tx,ty,r,r*1.2,P[6],0);g.fillStyle=P[8];g.fillRect(tx-0.5,ty+r*0.9,1,2.2);}
    function balloon(cx,cy,s,c1,c2,c3){
      g.save();g.beginPath();g.moveTo(cx-2.6*s,cy+11.5*s);
      g.bezierCurveTo(cx-15*s,cy+8*s,cx-14*s,cy-13*s,cx,cy-13*s);
      g.bezierCurveTo(cx+14*s,cy-13*s,cx+15*s,cy+8*s,cx+2.6*s,cy+11.5*s);
      g.closePath();g.clip();
      for(k=-5;k<5;k++){g.fillStyle=k%2===0?c1:(((k+5)>>1)%2?c2:c3);g.fillRect(cx+(k+0.5)*3.2*s-1.6*s,cy-14*s,3.2*s,28*s);}
      g.restore();
      g.fillStyle=P[8];g.fillRect(cx-2.4*s,cy+15.6*s,4.8*s,3.2*s);
      g.lineWidth=0.9;g.strokeStyle=P[8];g.beginPath();
      g.moveTo(cx-2.6*s,cy+11.5*s);g.lineTo(cx-2.2*s,cy+15.6*s);g.moveTo(cx+2.6*s,cy+11.5*s);g.lineTo(cx+2.2*s,cy+15.6*s);g.stroke();
    }
    g.fillStyle=P[0];g.fillRect(0,0,N,N);
    g.fillStyle=P[1];g.fillRect(0,9,N,N);
    g.fillStyle=P[2];g.fillRect(0,22,N,N);
    H.ell(8,8,4.2,4.2,P[5],0);
    H.ell(36,4.6,5,1.6,P[3],0);H.ell(40,3.6,3.2,1.7,P[3],0);
    H.ell(8,27,6,2,P[3],0);H.ell(12.5,25.6,3.4,2,P[3],0);
    balloon(40,17.5,0.3,P[4],P[5],P[5]);
    balloon(24,14.5,1,P[4],P[3],P[5]);
    hill(35,2.2,0.2,0.5,P[7]);
    hill(40,2.6,0.16,2.5,P[6]);
    tree(8,35,1.8);tree(13,34.2,1.5);tree(39,34,1.9);tree(44,35.5,1.4);
    g.fillStyle=P[7];g.beginPath();g.moveTo(14,N);g.bezierCurveTo(17,44,28,43,34,41.5);g.lineTo(36,41.5);g.bezierCurveTo(30,45,22,47,22,N);g.closePath();g.fill();
    tree(5,43,2.2);tree(42,45,2.4);
    for(k=0;k<5;k++)H.cell(3+k*9+(k%2)*2,45+(k%2),P[5]);
  });
}

/* Art 5: Sunset Lighthouse */
function buildArtLighthouse(){
  return quantizeOffscreen('art_lighthouse',PAL_LIGHT,function(g,P,H){
    var k,ya,yb,wa,wb;
    function half(y){return 3.9+(y-16)*0.115;}
    g.fillStyle=P[0];g.fillRect(0,0,N,N);
    g.fillStyle=P[1];g.fillRect(0,9,N,N);
    g.fillStyle=P[2];g.fillRect(0,18,N,N);
    g.fillStyle=P[3];g.fillRect(0,25,N,N);
    H.cell(6,3,P[5]);H.cell(14,6,P[5]);H.cell(41,4,P[5]);H.cell(22,3,P[5]);H.star(28,6,P[5]);H.cell(3,12,P[5]);
    H.ell(11,31,7.4,7.4,P[4],0);
    g.fillStyle=P[7];g.fillRect(0,31,N,N);
    g.fillStyle=P[0];g.fillRect(0,38.5,N,N);
    for(k=0;k<4;k++)H.ell(11,32.3+k*1.9,6.8-k*1.3,0.62,P[4],0);
    H.ell(5,35.6,3.6,0.55,P[5],0);H.ell(19,34.4,3,0.55,P[5],0);
    for(k=0;k<5;k++)H.ell(6+k*7.5,42+(k%2)*3.2,3,0.6,P[7],0);
    g.fillStyle=P[5];
    g.beginPath();g.moveTo(30.5,12.2);g.lineTo(2,9.6);g.lineTo(2,15.2);g.closePath();g.fill();
    g.beginPath();g.moveTo(36.5,12.2);g.lineTo(48,10.2);g.lineTo(48,14.6);g.closePath();g.fill();
    H.poly([[16,N],[20,43],[27,39.8],[34,38.4],[43,39.4],[48,38],[48,N]],P[8]);
    H.ell(23,44.6,3,0.7,P[5],0);H.ell(40,45.6,3.4,0.7,P[5],0);
    H.poly([[33.5-half(37.5),37.5],[33.5-half(16),16],[33.5+half(16),16],[33.5+half(37.5),37.5]],P[5]);
    for(k=0;k<3;k++){
      ya=19+k*6.2;yb=ya+3.1;
      H.poly([[33.5-half(ya),ya],[33.5+half(ya),ya],[33.5+half(yb),yb],[33.5-half(yb),yb]],P[6]);
    }
    g.fillStyle=P[8];g.fillRect(33.5-half(37.5)-0.8,36.6,2*half(37.5)+1.6,1.9);
    g.fillStyle=P[6];g.fillRect(33.5-4.9,14.2,9.8,2);
    H.poly([[33.5-3.4,14.2],[33.5-3.4,9.4],[33.5+3.4,9.4],[33.5+3.4,14.2]],P[4]);
    g.fillStyle=P[8];g.fillRect(33.5-0.5,9.8,1,4);
    H.poly([[33.5-4.4,9.4],[33.5,4.2],[33.5+4.4,9.4]],P[6]);
    g.fillStyle=P[8];g.fillRect(33,2.6,1,2);
    g.fillStyle=P[0];g.fillRect(32.4,32,2.2,4.6);g.fillRect(32.9,25.6,1.3,2);
  });
}

/* Art 6: Moonlit Fox in the Pines */
function buildArtFox(){
  return quantizeOffscreen('art_fox',PAL_FOX,function(g,P,H){
    var k;
    g.fillStyle=P[0];g.fillRect(0,0,N,N);
    g.fillStyle=P[1];g.fillRect(0,15,N,N);
    H.ell(34,11,8,8,P[1],0);
    H.ell(34,11,6.2,6.2,P[3],0);
    H.ell(32,9.2,1.2,1.2,P[5],0);H.ell(36,13,1.5,1.5,P[5],0);
    var st=[[6,4],[14,9],[22,3],[44,5],[45,20],[3,16],[18,16],[26,10]];
    for(k=0;k<st.length;k++)H.cell(st[k][0],st[k][1],P[8]);
    H.star(9,12,P[8]);H.star(42,26,P[8]);
    /* pines */
    H.pine(5,36,24,5,P[2]);H.pine(11,36,17,4,P[2]);
    H.pine(43,36,25,5.2,P[2]);H.pine(37,36,16,4,P[2]);
    H.pine(1,36,14,3,P[6]);H.pine(47,36,12,3,P[6]);
    /* snow ground */
    g.fillStyle=P[5];g.beginPath();g.moveTo(0,N);g.lineTo(0,37);
    for(k=0;k<=N;k++)g.lineTo(k,37+1.6*Math.sin(k*0.2+1));
    g.lineTo(N,N);g.closePath();g.fill();
    /* fox tail (curls to the right) */
    g.fillStyle=P[4];g.beginPath();g.moveTo(25,40);g.bezierCurveTo(34,44,41,40,40,31);g.bezierCurveTo(37,36,31,35,24,35);g.closePath();g.fill();
    g.fillStyle=P[3];g.beginPath();g.moveTo(40,31);g.bezierCurveTo(37.5,36,35,37.2,33.5,37.4);g.bezierCurveTo(37,38.5,40.5,36,40,31);g.closePath();g.fill();
    /* body */
    H.ell(20,36,6.4,8,P[4],0.1);
    H.ell(18.5,38.5,3.2,5.6,P[3],0.1);
    /* legs */
    g.fillStyle=P[7];g.fillRect(16.2,42.2,2.6,2.6);g.fillRect(21.4,42.2,2.6,2.6);
    /* head, looking up at the moon */
    H.poly([[13.6,24],[14.4,17],[18.6,22]],P[4]);
    H.poly([[24.6,24],[24.4,17],[20.2,22]],P[4]);
    H.poly([[14.4,18.8],[14.7,17],[16,20]],P[7]);H.poly([[24,18.8],[23.9,17],[22.6,20]],P[7]);
    H.ell(19,26.5,6,5,P[4],0);
    H.poly([[13.2,28],[19,24],[24.8,28],[19,33]],P[3]);
    H.poly([[16.6,29.4],[21.4,29.4],[19,33.2]],P[4]);
    /* round 2 (Ignacio t925u): two matching dark eyes + a cute dark nose on the cream muzzle */
    g.fillStyle=P[7];
    g.fillRect(16,26,1,1);g.fillRect(22,26,1,1);
    g.fillRect(19,29,1,1);
  });
}

/* Art 7: Coral Reef */
function buildArtReef(){
  return quantizeOffscreen('art_reef',PAL_REEF,function(g,P,H){
    var k;
    g.fillStyle=P[2];g.fillRect(0,0,N,N);
    g.fillStyle=P[1];g.fillRect(0,12,N,N);
    g.fillStyle=P[0];g.fillRect(0,31,N,N);
    /* light rays */
    g.fillStyle=P[2];
    g.beginPath();g.moveTo(8,12);g.lineTo(12,12);g.lineTo(22,31);g.lineTo(15,31);g.closePath();g.fill();
    g.beginPath();g.moveTo(30,12);g.lineTo(33,12);g.lineTo(42,31);g.lineTo(36,31);g.closePath();g.fill();
    /* sand + coral */
    g.fillStyle=P[5];g.beginPath();g.moveTo(0,N);g.lineTo(0,43);
    for(k=0;k<=N;k++)g.lineTo(k,43+1.4*Math.sin(k*0.3));
    g.lineTo(N,N);g.closePath();g.fill();
    function branch(x,b,h,col){
      g.fillStyle=col;g.fillRect(x-1.2,b-h,2.4,h+1);
      H.poly([[x,b-h*0.5],[x-5,b-h*0.9],[x-4,b-h*1.15],[x+0.6,b-h*0.7]],col);
      H.poly([[x,b-h*0.62],[x+5,b-h],[x+4,b-h*1.25],[x-0.6,b-h*0.82]],col);
      H.ell(x,b-h,1.7,1.7,col,0);
    }
    branch(7,46,13,P[6]);branch(14,46.5,8,P[7]);branch(41,46,14,P[7]);branch(34,46.5,9,P[6]);
    /* fan coral */
    H.ell(25,44,6.5,4.8,P[7],0);
    H.ell(25,44.6,4.2,2.6,P[6],0);
    /* seaweed */
    g.lineWidth=2;g.lineCap='round';g.strokeStyle=P[8];
    g.beginPath();g.moveTo(19,46);g.quadraticCurveTo(15,40,19,34);g.quadraticCurveTo(23,29,19,24);g.stroke();
    g.beginPath();g.moveTo(46,46);g.quadraticCurveTo(43,40,46,35);g.stroke();
    /* clownfish */
    H.poly([[34,23.5],[42,17.5],[42,29.5]],P[4]);
    H.ell(26,23.5,10.5,6.8,P[4],0);
    H.poly([[18,17.5],[24,14.5],[30,16.5],[28,19.5],[22,19.5]],P[5]);
    H.poly([[22,28.5],[27,30],[30,28.5],[27,26.5]],P[5]);
    g.fillStyle=P[3];g.fillRect(20.4,17.4,3.1,12.2);g.fillRect(28.4,17.8,2.9,11.6);
    H.poly([[34,23.5],[42,17.5],[42,29.5]],P[4]);
    g.fillStyle=P[0];g.fillRect(19.6,17.4,0.9,12.2);g.fillRect(23.5,17.4,0.9,12.2);
    H.ell(18.6,21.6,2.6,2.6,P[3],0);H.ell(18.2,21.8,1.4,1.4,P[0],0);
    H.cell(16,26,P[0]);H.cell(17,26.7,P[0]);
    /* yellow friend */
    H.poly([[9,11],[5,8],[5,14]],P[5]);H.ell(13,11,5.4,3.4,P[5],0);
    H.cell(15.5,10,P[0]);H.cell(16.5,10,P[3]);
    /* bubbles */
    var bb=[[3,3,1.3],[8,5,1.9],[42,7,2.2],[37,3.5,1.2],[45,14,1.4],[30,9,1.1]];
    for(k=0;k<bb.length;k++)H.ell(bb[k][0],bb[k][1],bb[k][2],bb[k][2],P[3],0);
  });
}

/* ---------- Persistence (localStorage lamp_cbn_v1 only) ---------- */
function dropOldFractal(){
  var st=loadStore(),k,ch=false;
  for(k in st){if(k==='_customFractal'||k.indexOf('frac_')===0){delete st[k];ch=true;}}
  if(ch)saveStore(st);
}
function loadStore(){
  try{
    var raw=root.localStorage.getItem(STORE_KEY);
    if(!raw)return {};
    var obj=JSON.parse(raw);
    return (obj&&typeof obj==='object')?obj:{};
  }catch(e){return {};}
}
function saveStore(obj){
  try{root.localStorage.setItem(STORE_KEY,JSON.stringify(obj));}catch(e){}
}
function encodeBits(filled){
  var bytes=Math.ceil(filled.length/8),str='',i,b,bit;
  for(i=0;i<bytes;i++){
    b=0;
    for(bit=0;bit<8;bit++){
      if(i*8+bit<filled.length&&filled[i*8+bit])b|=(1<<bit);
    }
    str+=String.fromCharCode(b);
  }
  try{return root.btoa(str);}catch(e){return '';}
}
function decodeBits(b64,filled){
  if(!b64)return;
  try{
    var str=root.atob(b64),i,b,bit,idx;
    for(i=0;i<str.length;i++){
      b=str.charCodeAt(i);
      for(bit=0;bit<8;bit++){
        idx=i*8+bit;
        if(idx<filled.length&&(b&(1<<bit)))filled[idx]=1;
      }
    }
  }catch(e){}
}
function hydrateBoardProgress(b){
  var st=loadStore();
  var rec=st[b.id];
  if(!rec||!rec.bits)return;
  decodeBits(rec.bits,b.filled);
  var i,allDone=true;
  for(i=0;i<9;i++)b.done[i]=0;
  for(i=0;i<b.n;i++){
    if(b.filled[i])b.done[b.idx[i]]++;
    else allDone=false;
  }
  if(allDone&&b.n>0)b.doneAt=Date.now()-3000;
}
function persistBoardProgress(b){
  var st=loadStore();
  st[b.id]={bits:encodeBits(b.filled)};
  saveStore(st);
}

/* ---------- Engine State ---------- */
var E={
  mode:'glass',
  boardId:'glass_rose',
  labelMode:'num',
  active:0,
  tool:'paint',
  space:false,
  lastDrawnLabels:0,
  cache:{},
  w:0,h:0,dpr:1,
  view:{s:10,x:0,y:0},
  goal:{s:10,x:0,y:0},
  autoFit:true,
  hint:null,
  pointers:{},
  ptrCount:0,
  last:null,
  lastB:null,
  painting:false,
  panning:false,
  pinch:null,
  raf:0,
  open:false,
  cv:null,
  ctx:null,
  dirtySave:false,
  ro:null
};

function modeBoards(m){return m==='art'?ART_BOARDS:GLASS_BOARDS;}
function findSpec(id){
  var all=GLASS_BOARDS.concat(ART_BOARDS),i;
  for(i=0;i<all.length;i++)if(all[i].id===id)return all[i];
  return GLASS_BOARDS[0];
}
function getBoard(id){
  if(E.cache[id])return E.cache[id];
  var sp=findSpec(id),b=sp.fn?sp.fn():buildGlassData(sp);
  hydrateBoardProgress(b);
  E.cache[id]=b;
  return b;
}
function curBoard(){return getBoard(E.boardId);}

function boardStats(b){
  var tot=0,dn=0,i;
  for(i=0;i<9;i++){tot+=b.total[i];dn+=b.done[i];}
  return {done:dn,total:tot,pct:tot?Math.round(dn*100/tot):0};
}
function hexContrast(h,fill){
  var a=hexRgb(h),f=hexRgb(fill);
  var l1=wcagLum(a[0],a[1],a[2]),l2=wcagLum(f[0],f[1],f[2]);
  return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
}
function hexHsl(h){
  var c=hexRgb(h),r=c[0]/255,g=c[1]/255,b=c[2]/255;
  var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,hh=0,sat=0;
  if(d>0){
    sat=d/(1-Math.abs(2*l-1));
    if(mx===r)hh=((g-b)/d+6)%6;else if(mx===g)hh=(b-r)/d+2;else hh=(r-g)/d+4;
    hh*=60;
  }
  return {h:hh,s:sat,l:l};
}
/* A bright, well-populated colour to start on (never dark navy on a dark sheet, never gold on the gold shimmer) */
function pickStartColor(b){
  if(b.start!=null&&b.total[b.start]-b.done[b.start]>0)return b.start;
  var night=isNight(),fill=night?FILL_NIGHT:FILL_DAY;
  var minN=b.kind==='glass'?4:40;
  var best=-1,bs=-1,i,hex,rem,ct,hs,sc,hue;
  for(i=0;i<9;i++){
    rem=b.total[i]-b.done[i];
    if(rem<minN)continue;
    hex=b.palette[i];
    ct=hexContrast(hex,fill);
    hs=hexHsl(hex);
    hue=hs.h;
    sc=Math.min(1,ct/(night?3:2.2))*Math.min(1,hs.s*1.25);
    if(ct<(night?2.6:1.8))sc*=0.35;
    if(!night&&hs.l<0.25)sc*=0.6;
    if(hue>=28&&hue<=62)sc*=0.55;
    sc*=0.7+0.3*Math.min(1,rem/(b.kind==='glass'?10:b.n*0.08));
    if(sc>bs){bs=sc;best=i;}
  }
  if(best<0)return firstIncompleteColor(b,0);
  return best;
}
function boardStarted(b){
  var i;
  for(i=0;i<9;i++)if(b.done[i]>0)return true;
  return false;
}
function startColorFor(b){
  if(boardStarted(b))return firstIncompleteColor(b,0);
  return pickStartColor(b);
}
function firstIncompleteColor(b,startFrom){
  var i,c;
  for(i=0;i<9;i++){
    c=(startFrom+i)%9;
    if(b.total[c]>b.done[c])return c;
  }
  return startFrom;
}

/* ---------- Viewport math ---------- */
function fitView(instant){
  if(!E.w||!E.h)return;
  var pad=E.w<460?14:22;
  var s=Math.min((E.w-pad*2)/N,(E.h-pad*2)/N);
  if(s<2)s=2;
  var x=(E.w-N*s)/2,y=(E.h-N*s)/2;
  E.goal={s:s,x:x,y:y};
  if(instant)E.view={s:s,x:x,y:y};
  E.autoFit=true;
}
function clampGoal(){
  var sMin=Math.min(E.w,E.h)/(N*1.35);
  var sMax=Math.max(48,Math.min(E.w,E.h)/4.5);
  E.goal.s=clamp(E.goal.s,Math.max(2,sMin),sMax);
  var bw=N*E.goal.s,bh=N*E.goal.s;
  if(bw<=E.w)E.goal.x=(E.w-bw)/2;
  else E.goal.x=clamp(E.goal.x,E.w-bw-24,24);
  if(bh<=E.h)E.goal.y=(E.h-bh)/2;
  else E.goal.y=clamp(E.goal.y,E.h-bh-24,24);
}
function zoomAt(factor,px,py){
  E.autoFit=false;
  var bx=(px-E.goal.x)/E.goal.s;
  var by=(py-E.goal.y)/E.goal.s;
  E.goal.s*=factor;
  clampGoal();
  E.goal.x=px-bx*E.goal.s;
  E.goal.y=py-by*E.goal.s;
  clampGoal();
}
function screenToBoard(sx,sy){
  return {x:(sx-E.view.x)/E.view.s,y:(sy-E.view.y)/E.view.s};
}

/* ---------- Painting & Hit-testing ---------- */
function hitIndex(b,bx,by){
  if(bx<0||by<0||bx>=N||by>=N)return -1;
  if(b.kind==='grid'){
    var cx=Math.floor(bx),cy=Math.floor(by);
    if(cx<0||cy<0||cx>=N||cy>=N)return -1;
    return cy*N+cx;
  }
  var best=-1,bd=1e12,i,dx,dy,d;
  if(b.polys){for(i=b.n-1;i>=0;i--)if(inPoly(b.polys[i],bx,by))return i;}
  for(i=0;i<b.sites.length;i++){
    dx=bx-b.sites[i][0];dy=by-b.sites[i][1];
    d=dx*dx+dy*dy;
    if(d<bd){bd=d;best=i;}
  }
  return best;
}

function fillPiece(b,i,now){
  if(i<0||i>=b.n)return false;
  if(b.filled[i])return false;
  if(b.idx[i]!==E.active)return false;
  b.filled[i]=1;
  b.fillT[i]=now;
  b.done[E.active]++;
  E.dirtySave=true;
  playChime(E.active);
  var st=boardStats(b);
  if(st.done===st.total&&!b.doneAt){
    b.doneAt=now;
    persistBoardProgress(b);
    E.dirtySave=false;
    playCompleteChord();
    updateUI();
    return true;
  }
  if(b.done[E.active]>=b.total[E.active]){
    E.active=firstIncompleteColor(b,(E.active+1)%9);
    updateUI();
  }else{
    updateProgressOnly();
  }
  return true;
}

function paintAt(sx,sy,now){
  var b=curBoard();
  var pt=screenToBoard(sx,sy);
  if(b.kind==='grid'&&E.lastB){
    var dx=pt.x-E.lastB.x,dy=pt.y-E.lastB.y;
    var steps=Math.max(1,Math.ceil(Math.sqrt(dx*dx+dy*dy)*2));
    var s,px,py;
    for(s=1;s<=steps;s++){
      px=E.lastB.x+(dx*s)/steps;
      py=E.lastB.y+(dy*s)/steps;
      fillPiece(b,hitIndex(b,px,py),now);
    }
  }else{
    fillPiece(b,hitIndex(b,pt.x,pt.y),now);
  }
  E.lastB=pt;
}

function findNextHint(){
  if(!E.w||!E.h)resizeCanvas();
  if(!E.w||!E.h)return;
  sanitizeView();
  var b=curBoard();
  if(b.done[E.active]>=b.total[E.active]){
    E.active=firstIncompleteColor(b,0);
    updateUI();
  }
  var i,found=-1;
  for(i=0;i<b.n;i++){
    if(!b.filled[i]&&b.idx[i]===E.active){found=i;break;}
  }
  if(found<0)return;
  var bx,by;
  if(b.kind==='grid'){
    bx=(found%N)+0.5;by=Math.floor(found/N)+0.5;
  }else{
    bx=b.cent[found][0];by=b.cent[found][1];
  }
  var targetS=b.kind==='grid'?Math.max(E.goal.s,24):Math.max(E.goal.s,Math.min(E.w,E.h)/(N*(b.big?0.4:0.65)));
  E.autoFit=false;
  E.goal.s=targetS;
  E.goal.x=E.w/2-bx*E.goal.s;
  E.goal.y=E.h/2-by*E.goal.s;
  clampGoal();
  E.hint={bx:bx,by:by,at:Date.now()};
}

/* ---------- Canvas Drawing ---------- */
function tracePane(ctx,iv){
  var len=iv.length/2,k,ax,ay,bx,by,mx,my;
  if(len<3)return;
  var lx=iv[(len-1)*2],ly=iv[(len-1)*2+1];
  var fx=iv[0],fy=iv[1];
  ctx.beginPath();
  ctx.moveTo((lx+fx)/2,(ly+fy)/2);
  for(k=0;k<len;k++){
    ax=iv[k*2];ay=iv[k*2+1];
    bx=iv[((k+1)%len)*2];by=iv[((k+1)%len)*2+1];
    mx=(ax+bx)/2;my=(ay+by)/2;
    ctx.quadraticCurveTo(ax,ay,mx,my);
  }
  ctx.closePath();
}

function traceFlat(ctx,iv){
  var k;
  ctx.beginPath();ctx.moveTo(iv[0],iv[1]);
  for(k=2;k<iv.length;k+=2)ctx.lineTo(iv[k],iv[k+1]);
  ctx.closePath();
}

function drawGrid(ctx,b,now){
  var night=isNight();
  var v=E.view,s=v.s;
  var reveal=b.doneAt?clamp((now-b.doneAt)/1600,0,1):0;
  var pulse=reducedMotion()?0:now*0.0042;
  ctx.save();
  ctx.translate(v.x,v.y);
  ctx.scale(s,s);
  ctx.fillStyle=night?FILL_NIGHT:FILL_DAY;
  ctx.fillRect(0,0,N,N);
  var y,x,i,age,t;
  for(y=0;y<N;y++){
    for(x=0;x<N;x++){
      i=y*N+x;
      if(b.filled[i]){
        ctx.fillStyle=b.palette[b.idx[i]];
        ctx.fillRect(x-0.02,y-0.02,1.04,1.04);
        age=now-b.fillT[i];
        if(age<600){
          t=age/600;
          ctx.fillStyle='rgba(255,218,100,'+((1-t)*0.55).toFixed(3)+')';
          ctx.fillRect(x,y,1,1);
        }
      }else if(b.idx[i]===E.active){
        var sh=reducedMotion()?0.42:(0.28+0.22*Math.sin(pulse+(x+y)*0.45));
        ctx.fillStyle='rgba(255,196,52,'+sh.toFixed(3)+')';
        ctx.fillRect(x,y,1,1);
      }
    }
  }
  /* Grid lines fade away smoothly on completion */
  var lineAlpha=(1-reveal)*(s>=8?0.24:0.12);
  if(lineAlpha>0.01){
    ctx.strokeStyle=night?'rgba(230,210,170,'+lineAlpha.toFixed(3)+')':'rgba(90,65,36,'+lineAlpha.toFixed(3)+')';
    ctx.lineWidth=1/s;
    ctx.beginPath();
    for(x=0;x<=N;x++){ctx.moveTo(x,0);ctx.lineTo(x,N);}
    for(y=0;y<=N;y++){ctx.moveTo(0,y);ctx.lineTo(N,y);}
    ctx.stroke();
  }
  ctx.restore();

  /* Cell labels (hide cleanly when zoomed too far out!) */
  var math=E.labelMode==='math';
  var minS=math?19:13;
  var drawn=0;
  if(s>=minS&&!b.doneAt){
    var fs=clamp(s*(math?0.34:0.52),8,18);
    ctx.font='700 '+fs.toFixed(1)+'px system-ui,-apple-system,sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillStyle=night?'rgba(250,235,180,0.92)':'rgba(74,50,24,0.9)';
    var x0=Math.max(0,Math.floor(-v.x/s));
    var y0=Math.max(0,Math.floor(-v.y/s));
    var x1=Math.min(N-1,Math.ceil((E.w-v.x)/s));
    var y1=Math.min(N-1,Math.ceil((E.h-v.y)/s));
    for(y=y0;y<=y1;y++){
      for(x=x0;x<=x1;x++){
        i=y*N+x;
        if(b.filled[i])continue;
        ctx.fillText(labelFor(E.labelMode,b.idx[i]),v.x+(x+0.5)*s,v.y+(y+0.54)*s);
        drawn++;
      }
    }
  }
  E.lastDrawnLabels=drawn;
  var cue=$('cbn224ZoomCue');
  if(cue)cue.classList.toggle('hidden',!(s<minS&&!b.doneAt));
}

function drawGlass(ctx,b,now){
  var night=isNight();
  var v=E.view,s=v.s;
  var reveal=b.doneAt?clamp((now-b.doneAt)/1600,0,1):0;
  var lead=night?'#1c130c':'#3f2a19';
  var pulse=reducedMotion()?0:now*0.0042;
  ctx.save();
  ctx.translate(v.x,v.y);
  ctx.scale(s,s);
  ctx.fillStyle=lead;
  ctx.fillRect(0,0,N,N);
  ctx.lineJoin='round';
  var i,c,col,gr,age,t;
  for(i=0;i<b.n;i++){
    c=b.cent[i];
    if(b.flat)traceFlat(ctx,b.iv[i]);else tracePane(ctx,b.iv[i]);
    if(b.filled[i]){
      col=b.palette[b.idx[i]];
      gr=ctx.createRadialGradient(c[0],c[1],0,c[0],c[1],Math.max(1.5,c[3]*1.15));
      gr.addColorStop(0,mixHex(col,night?0.62:0.5,255));
      gr.addColorStop(0.55,mixHex(col,0.12,255));
      gr.addColorStop(1,mixHex(col,night?0.3:0.2,0));
      ctx.fillStyle=gr;
      ctx.fill();
      age=now-b.fillT[i];
      if(age<700){
        t=age/700;
        ctx.fillStyle='rgba(255,214,90,'+((1-t)*0.65).toFixed(3)+')';
        ctx.fill();
      }
    }else{
      ctx.fillStyle=night?PANE_NIGHT:PANE_DAY;
      ctx.fill();
      if(b.idx[i]===E.active){
        var sh=reducedMotion()?0.45:(0.3+0.24*Math.sin(pulse+i*0.9));
        ctx.fillStyle='rgba(255,196,50,'+sh.toFixed(3)+')';
        ctx.fill();
      }
    }
    /* Lead lines soften slightly into warm bronze/gold on completion */
    ctx.strokeStyle=reveal>0?'rgba(95,66,34,'+(1-reveal*0.45).toFixed(3)+')':lead;
    ctx.lineWidth=0.24*(1-reveal*0.35);
    ctx.stroke();
    if(b.filled[i]){
      age=now-b.fillT[i];
      if(age<700){
        t=age/700;
        ctx.strokeStyle='rgba(255,206,70,'+(1-t).toFixed(3)+')';
        ctx.lineWidth=0.25;
        ctx.beginPath();
        ctx.arc(c[0],c[1],c[2]*(0.4+1.2*t),0,TAU);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  var drawn=0,skip=0,unf=0;
  if(!b.doneAt){
    var math=E.labelMode==='math';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillStyle=night?'rgba(250,232,170,0.96)':'rgba(76,50,22,0.95)';
    var fs,px,py,radPx;
    for(i=0;i<b.n;i++){
      if(b.filled[i])continue;
      c=b.cent[i];
      radPx=c[2]*s;
      unf++;
      if(math){
        if(radPx<5.2){skip++;continue;}
        fs=clamp(Math.min(c[2]*0.78,1.75)*s,7.2,16);
      }else{
        fs=Math.min(c[2]*0.95,1.9)*s;
        if(fs<6.5){skip++;continue;}
      }
      px=v.x+c[0]*s;py=v.y+c[1]*s;
      if(px<-30||py<-30||px>E.w+30||py>E.h+30)continue;
      ctx.font='700 '+fs.toFixed(1)+'px system-ui,-apple-system,sans-serif';
      ctx.fillText(labelFor(E.labelMode,b.idx[i]),px,py+fs*0.04);
      drawn++;
    }
  }
  E.lastDrawnLabels=drawn;
  var cue=$('cbn224ZoomCue');
  if(cue)cue.classList.toggle('hidden',!(b.big&&!b.doneAt&&skip>unf*0.3));
}

function drawCelebrate(ctx,b,now){
  var age=now-b.doneAt;
  var reveal=Math.min(1,age/2400);
  var v=E.view,bw=N*v.s;
  ctx.save();
  ctx.beginPath();ctx.rect(v.x,v.y,bw,bw);ctx.clip();
  ctx.globalCompositeOperation='lighter';
  if(!reducedMotion()){
    var c=((age*0.00022)%1.9)-0.45;
    var g=ctx.createLinearGradient(v.x+bw*(c-0.3),v.y,v.x+bw*(c+0.3),v.y+bw*0.5);
    g.addColorStop(0,'rgba(255,214,120,0)');
    g.addColorStop(0.5,'rgba(255,226,150,'+(0.2*Math.min(1,reveal*2)).toFixed(3)+')');
    g.addColorStop(1,'rgba(255,214,120,0)');
    ctx.fillStyle=g;ctx.fillRect(v.x,v.y,bw,bw);
  }
  var rg=ctx.createRadialGradient(v.x+bw/2,v.y+bw/2,0,v.x+bw/2,v.y+bw/2,bw*0.62);
  rg.addColorStop(0,'rgba(255,210,110,'+(0.15*reveal).toFixed(3)+')');
  rg.addColorStop(1,'rgba(255,210,110,0)');
  ctx.fillStyle=rg;ctx.fillRect(v.x,v.y,bw,bw);
  if(!reducedMotion()){
    ctx.strokeStyle='rgba(255,238,170,0.9)';ctx.lineCap='round';
    var k,cyc,n0,ph,a,px,py,rr;
    for(k=0;k<16;k++){
      cyc=age/1400+k*0.37;n0=Math.floor(cyc);ph=cyc-n0;
      a=Math.sin(ph*Math.PI)*reveal;
      px=v.x+bw*hash2(k,n0);py=v.y+bw*hash2(k+50,n0);
      rr=v.s*(0.5+1.1*hash2(k+9,n0));
      ctx.globalAlpha=a;ctx.lineWidth=Math.max(1.2,v.s*0.07);
      ctx.beginPath();ctx.moveTo(px-rr,py);ctx.lineTo(px+rr,py);
      ctx.moveTo(px,py-rr);ctx.lineTo(px,py+rr);ctx.stroke();
    }
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle='rgba(255,214,110,'+(0.75*reveal).toFixed(3)+')';
  ctx.lineWidth=2.5;
  ctx.strokeRect(v.x,v.y,bw,bw);
  ctx.restore();
}

function drawHint(ctx,now){
  if(!E.hint)return;
  var age=now-E.hint.at;
  if(age>2200){E.hint=null;return;}
  var t=(age%750)/750;
  var px=E.view.x+E.hint.bx*E.view.s;
  var py=E.view.y+E.hint.by*E.view.s;
  ctx.save();
  ctx.strokeStyle='rgba(255,204,56,'+(1-t).toFixed(3)+')';
  ctx.lineWidth=3.5;
  ctx.beginPath();
  ctx.arc(px,py,10+26*t,0,TAU);
  ctx.stroke();
  ctx.restore();
}

function goodNum(v){return typeof v==='number'&&isFinite(v);}
function sanitizeView(){
  var v=E.view,g=E.goal;
  if(!goodNum(v.s)||!goodNum(v.x)||!goodNum(v.y)||v.s<=0||!goodNum(g.s)||!goodNum(g.x)||!goodNum(g.y)||g.s<=0){
    E.view={s:10,x:0,y:0};E.goal={s:10,x:0,y:0};
    fitView(true);
  }
}
function stopLoop(){
  if(E.raf){root.cancelAnimationFrame(E.raf);E.raf=0;}
}
function startLoop(){
  stopLoop();
  if(E.open)E.raf=root.requestAnimationFrame(drawFrame);
}
function drawFrame(){
  E.raf=0;
  if(!E.open||!E.ctx||!E.cv)return;
  /* schedule first: one bad frame must never end the loop */
  E.raf=root.requestAnimationFrame(drawFrame);
  try{
    sanitizeView();
    var now=Date.now();
    /* Smooth camera interpolation */
    var k=0.25;
    E.view.s+=(E.goal.s-E.view.s)*k;
    E.view.x+=(E.goal.x-E.view.x)*k;
    E.view.y+=(E.goal.y-E.view.y)*k;

    var ctx=E.ctx,night=isNight();
    ctx.setTransform(E.dpr,0,0,E.dpr,0,0);
    ctx.fillStyle=night?BACK_NIGHT:'#efe3c8';
    ctx.fillRect(0,0,E.w,E.h);

    var b=curBoard();
    if(b.kind==='glass')drawGlass(ctx,b,now);
    else drawGrid(ctx,b,now);
    if(b.doneAt)drawCelebrate(ctx,b,now);
    drawHint(ctx,now);
  }catch(e){
    try{E.ctx.setTransform(E.dpr,0,0,E.dpr,0,0);}catch(e2){}
  }
}

/* ---------- Styles ---------- */
function injectStyles(){
  if($('cbn224-css'))return;
  var st=doc.createElement('style');
  st.id='cbn224-css';
  st.textContent=
    '#cbn224{max-width:1100px;margin:0 auto;padding:8px 10px 24px}'+
    '#cbn224 .cbn-shell{background:var(--card,#fffaf0);color:var(--ink,#2c2218);border-radius:18px;padding:12px 14px;box-shadow:0 4px 20px rgba(0,0,0,.08);border:1px solid rgba(120,90,50,.18)}'+
    'html[data-look-theme="dark"] #cbn224 .cbn-shell,html[data-look-theme="contrast"] #cbn224 .cbn-shell,body.night76 #cbn224 .cbn-shell{background:#1b1e3b;color:#f7eed6;border-color:rgba(255,214,130,.22)}'+
    '#cbn224 .cbn-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}'+
    '#cbn224 .cbn-title{margin:0;font-size:1.3rem;display:flex;align-items:center;gap:8px}'+
    '#cbn224 .cbn-prog{font-weight:700;font-size:.95rem;padding:4px 10px;border-radius:999px;background:rgba(196,138,44,.18);color:inherit}'+
    '#cbn224 .cbn-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px}'+
    'body.cbn224-open #fhome{display:none!important}'+
    '#cbn224 .cbn-btn{appearance:none;border:2px solid rgba(120,90,50,.32);background:#fbf5e6;color:#2b2015;border-radius:12px;padding:8px 11px;font-size:.9rem;font-weight:700;cursor:pointer;min-height:44px;min-width:44px;line-height:1.1;transition:transform .1s}'+
    '#cbn224 .cbn-btn:active{transform:scale(.97)}'+
    '#cbn224 .cbn-btn.on{background:#4e6b5c;color:#ffffff;border-color:#3a5447}'+
    'html[data-look-theme="dark"] #cbn224 .cbn-btn,html[data-look-theme="contrast"] #cbn224 .cbn-btn,body.night76 #cbn224 .cbn-btn{background:#282c54;color:#f9f1dc;border-color:rgba(255,214,130,.32)}'+
    'html[data-look-theme="dark"] #cbn224 .cbn-btn.on,html[data-look-theme="contrast"] #cbn224 .cbn-btn.on,body.night76 #cbn224 .cbn-btn.on{background:#e8a938;color:#1a1528;border-color:#ffd778}'+
    '#cbn224 .cbn-stage{position:relative;width:100%;height:clamp(320px,56vh,540px);border-radius:14px;overflow:hidden;border:2px solid rgba(120,90,50,.28);touch-action:none;user-select:none;-webkit-user-select:none}'+
    '#cbn224 canvas.cbn-cv{display:block;width:100%;height:100%;touch-action:none}'+
    '#cbn224 .cbn-banner{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(28,24,48,.94);color:#fff6dc;padding:12px 16px;border-radius:16px;border:2px solid #ffd166;box-shadow:0 8px 28px rgba(0,0,0,.38);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;max-width:92%;z-index:4}'+
    '#cbn224 .cbn-banner.hidden{display:none}'+
    '#cbn224 .cbn-zoomcue{box-sizing:border-box;display:block;width:fit-content;max-width:100%;min-height:32px;margin:8px auto 0;padding:6px 14px;border-radius:999px;font-size:.84rem;font-weight:700;line-height:1.25;text-align:center;pointer-events:none;background:#2b2015;color:#fff9ec;box-shadow:0 2px 8px rgba(0,0,0,.18);border:1px solid rgba(255,214,120,.55)}'+
    'html[data-look-theme="dark"] #cbn224 .cbn-zoomcue,html[data-look-theme="contrast"] #cbn224 .cbn-zoomcue,body.night76 #cbn224 .cbn-zoomcue{background:rgba(24,26,56,.94);color:#fff6dc;border-color:#ffd166}'+
    '#cbn224 .cbn-zoomcue.hidden{visibility:hidden}'+
    '#cbn224 .cbn-chips{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px;margin-top:10px}'+
    '@media (max-width:600px){#cbn224{padding:6px 6px 20px}#cbn224 .cbn-shell{padding:8px 9px}#cbn224 .cbn-row{flex-wrap:wrap;gap:5px;margin-bottom:6px}#cbn224 .cbn-btn{padding:6px 9px;font-size:.84rem;min-height:44px;min-width:44px}#cbn224 .cbn-stage{height:min(360px,50vh)}#cbn224 .cbn-chips{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin-top:8px}#cbn224 .cbn-chip{min-height:44px;font-size:.88rem}}'+
    '#cbn224 .cbn-chip{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:48px;border-radius:12px;border:3px solid rgba(0,0,0,.22);font-weight:800;font-size:.95rem;cursor:pointer;padding:4px 2px;transition:transform .12s,box-shadow .12s}'+
    '#cbn224 .cbn-chip.on{transform:translateY(-2px);box-shadow:0 0 0 3px #ffb703,0 4px 12px rgba(0,0,0,.25);border-color:#ffffff}'+
    '#cbn224 .cbn-chip.done{opacity:.68}'+
    '#cbn224 .cbn-chip small{font-size:.7rem;font-weight:700;opacity:.92;line-height:1.1}'+
    '#cbn224 .cbn-tip{margin:8px 0 0;font-size:.86rem;opacity:.85}'+
    '#cbn224 .cbn-bigtag{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:.68rem;font-weight:800;line-height:1.3;background:rgba(232,169,56,.3);border:1px solid rgba(150,100,20,.55)}'+
    '#cbn224 .cbn-btn.on .cbn-bigtag{background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.6)}';
  doc.head.appendChild(st);
}

/* ---------- Expressive SVG Stained-Glass Lantern Icon ---------- */
function lanternSvg(size){
  var sz=size||44;
  return '<svg class="lamp-art63" data-original-art="cbn224" viewBox="0 0 64 64" width="'+sz+'" height="'+sz+'" aria-hidden="true" style="display:block;margin:0 auto 4px">'+
    '<defs><radialGradient id="cbnG" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="#fff4c4"/><stop offset="55%" stop-color="#ffc933"/><stop offset="100%" stop-color="#e86f2c"/></radialGradient></defs>'+
    '<rect x="6" y="6" width="52" height="52" rx="14" fill="#231c3d" stroke="#5c4028" stroke-width="2.5"/>'+
    '<path d="M16 50 L16 27 A16 16 0 0 1 48 27 L48 50 Z" fill="#3a281a"/>'+
    '<path d="M19 48 L19 28 A13 13 0 0 1 32 15 L32 32 Z" fill="#1fa6a0" stroke="#2d1e12" stroke-width="2"/>'+
    '<path d="M45 48 L45 28 A13 13 0 0 0 32 15 L32 32 Z" fill="#d9467a" stroke="#2d1e12" stroke-width="2"/>'+
    '<path d="M19 48 L32 32 L45 48 Z" fill="#6a4fc2" stroke="#2d1e12" stroke-width="2"/>'+
    '<circle cx="32" cy="31" r="9.5" fill="url(#cbnG)" stroke="#2d1e12" stroke-width="2.2"/>'+
    '<circle cx="32" cy="31" r="3.5" fill="#fff9df"/>'+
    '<circle cx="15" cy="14" r="2.2" fill="#ffe58f"/><circle cx="49" cy="14" r="1.8" fill="#ffe58f"/>'+
  '</svg>';
}

/* ---------- Screen UI ---------- */
function ensureSection(){
  var sec=$('cbn224');
  if(!sec){
    sec=doc.createElement('section');
    sec.id='cbn224';
    sec.className='hidden';
    var host=doc.querySelector('main')||doc.body;
    host.appendChild(sec);
  }
  try{if(typeof SECTIONS!=='undefined'&&Array.isArray(SECTIONS)&&SECTIONS.indexOf('cbn224')<0)SECTIONS.push('cbn224');}catch(e){}
  try{if(typeof RENDER!=='undefined'&&RENDER)RENDER.cbn224=openScreen;}catch(e){}
  return sec;
}

function renderScreenDom(){
  injectStyles();
  var sec=ensureSection();
  var b=curBoard();
  var st=boardStats(b);
  var boards=modeBoards(E.mode);

  var modeHtml=
    '<button type="button" class="cbn-btn'+(E.mode==='glass'?' on':'')+'" data-cbn-mode="glass">'+esc(tr('Stained Glass'))+'</button>'+
    '<button type="button" class="cbn-btn'+(E.mode==='art'?' on':'')+'" data-cbn-mode="art">'+esc(tr('48x48 Art'))+'</button>';

  var boardHtml='',i;
  for(i=0;i<boards.length;i++){
    boardHtml+='<button type="button" class="cbn-btn'+(boards[i].id===E.boardId?' on':'')+'" data-cbn-board="'+esc(boards[i].id)+'">'+esc(tr(boards[i].name))+(boards[i].big?'<small class="cbn-bigtag">'+esc(tr('Big'))+' \u00b7 '+boards[i].n+'</small>':'')+'</button>';
  }

  var toolsHtml=
    '<button type="button" class="cbn-btn'+(E.tool==='paint'?' on':'')+'" data-cbn-tool="paint">'+esc(tr('Paint'))+'</button>'+
    '<button type="button" class="cbn-btn'+(E.tool==='pan'?' on':'')+'" data-cbn-tool="pan">'+esc(tr('Pan'))+'</button>'+
    '<button type="button" class="cbn-btn" data-cbn-act="zin" aria-label="'+esc(tr('Zoom in'))+'">+</button>'+
    '<button type="button" class="cbn-btn" data-cbn-act="zout" aria-label="'+esc(tr('Zoom out'))+'">\u2212</button>'+
    '<button type="button" class="cbn-btn" data-cbn-act="fit">'+esc(tr('Fit'))+'</button>'+
    '<button type="button" class="cbn-btn" data-cbn-act="hint">'+esc(tr('Find Next'))+'</button>'+
    '<button type="button" class="cbn-btn'+(E.labelMode==='num'?' on':'')+'" data-cbn-lm="num">123</button>'+
    '<button type="button" class="cbn-btn'+(E.labelMode==='let'?' on':'')+'" data-cbn-lm="let">ABC</button>'+
    '<button type="button" class="cbn-btn'+(E.labelMode==='math'?' on':'')+'" data-cbn-lm="math">1+2</button>'+
    '<button type="button" class="cbn-btn" data-cbn-act="reset">'+esc(tr('Reset'))+'</button>';

  var chipsHtml='';
  for(i=0;i<9;i++){
    var hex=b.palette[i];
    var fg=wcagFg(hex);
    var rem=b.total[i]-b.done[i];
    var isDone=b.total[i]>0&&rem<=0;
    chipsHtml+='<button type="button" class="cbn-chip'+(E.active===i?' on':'')+(isDone?' done':'')+'" data-cbn-col="'+i+'" style="background:'+hex+';color:'+fg+'">'+
      '<span>'+esc(labelFor(E.labelMode,i))+'</span>'+
      '<small>'+(isDone?'\u2713':(b.total[i]===0?'\u2014':String(rem)))+'</small>'+
    '</button>';
  }

  sec.innerHTML=
    '<div class="cbn-shell">'+
      '<div class="cbn-top">'+
        '<button type="button" class="cbn-btn" data-cbn-act="back">\u2190 '+esc(tr('Home'))+'</button>'+
        '<h2 class="cbn-title">'+esc(tr('Color by Number'))+'</h2>'+
        '<span class="cbn-prog" id="cbn224Prog">'+st.done+' / '+st.total+' ('+st.pct+'%)</span>'+
      '</div>'+
      '<div class="cbn-row" role="tablist">'+modeHtml+'</div>'+
      '<div class="cbn-row" id="cbn224Boards">'+boardHtml+'</div>'+
      '<div class="cbn-row" id="cbn224Tools">'+toolsHtml+'</div>'+
      '<div class="cbn-stage" id="cbn224Stage">'+
        '<canvas class="cbn-cv" id="cbn224Cv"></canvas>'+
        '<div class="cbn-banner'+(b.doneAt?'':' hidden')+'" id="cbn224Banner">'+
          '<strong>'+esc(tr('Completed!'))+' '+esc(tr('Your picture is glowing!'))+'</strong>'+
          '<button type="button" class="cbn-btn on" data-cbn-act="next">'+esc(tr('Next Board'))+'</button>'+
          '<button type="button" class="cbn-btn" data-cbn-act="reset">'+esc(tr('Play Again'))+'</button>'+
        '</div>'+
      '</div>'+
      ((b.kind==='grid'||b.big)?'<div class="cbn-zoomcue hidden" id="cbn224ZoomCue" role="status">'+esc(tr('Pinch or tap + to zoom in'))+'</div>':'')+
      '<div class="cbn-chips" id="cbn224Chips">'+chipsHtml+'</div>'+
      '<p class="cbn-tip">'+esc(tr('Pick a color chip, then tap or drag across matching pieces.'))+'</p>'+
    '</div>';

  bindScreenEvents(sec);
  setupCanvas();
}

function updateProgressOnly(){
  var b=curBoard(),st=boardStats(b);
  var prog=$('cbn224Prog');
  if(prog)prog.textContent=st.done+' / '+st.total+' ('+st.pct+'%)';
  var chips=$('cbn224Chips');
  if(chips){
    var btn=chips.querySelector('[data-cbn-col="'+E.active+'"] small');
    if(btn){
      var rem=b.total[E.active]-b.done[E.active];
      btn.textContent=rem<=0?'\u2713':String(rem);
    }
  }
}

function updateUI(){
  var sec=$('cbn224');
  if(!sec||!E.open)return;
  var b=curBoard(),st=boardStats(b);
  var prog=$('cbn224Prog');
  if(prog)prog.textContent=st.done+' / '+st.total+' ('+st.pct+'%)';
  var ban=$('cbn224Banner');
  if(ban)ban.classList.toggle('hidden',!b.doneAt);
  var chips=$('cbn224Chips');
  if(chips){
    var html='',i;
    for(i=0;i<9;i++){
      var hex=b.palette[i];
      var fg=wcagFg(hex);
      var rem=b.total[i]-b.done[i];
      var isDone=b.total[i]>0&&rem<=0;
      html+='<button type="button" class="cbn-chip'+(E.active===i?' on':'')+(isDone?' done':'')+'" data-cbn-col="'+i+'" style="background:'+hex+';color:'+fg+'">'+
        '<span>'+esc(labelFor(E.labelMode,i))+'</span>'+
        '<small>'+(isDone?'\u2713':(b.total[i]===0?'\u2014':String(rem)))+'</small>'+
      '</button>';
    }
    chips.innerHTML=html;
  }
  var btns=sec.querySelectorAll('[data-cbn-tool]');
  var j;
  for(j=0;j<btns.length;j++){
    btns[j].classList.toggle('on',btns[j].getAttribute('data-cbn-tool')===E.tool);
  }
  var lms=sec.querySelectorAll('[data-cbn-lm]');
  for(j=0;j<lms.length;j++){
    lms[j].classList.toggle('on',lms[j].getAttribute('data-cbn-lm')===E.labelMode);
  }
}

function resizeCanvas(){
  var stage=$('cbn224Stage'),cv=$('cbn224Cv');
  if(!stage||!cv)return;
  var r=stage.getBoundingClientRect();
  if(r.width<10||r.height<10)return;
  E.w=r.width;E.h=r.height;
  E.dpr=Math.min(root.devicePixelRatio||1,2);
  cv.width=Math.round(E.w*E.dpr);
  cv.height=Math.round(E.h*E.dpr);
  E.cv=cv;
  E.ctx=cv.getContext('2d');
  if(E.autoFit)fitView(true);
  else clampGoal();
}

function endPtr(ev){
  if(!E.pointers[ev.pointerId])return;
  delete E.pointers[ev.pointerId];
  var keys=Object.keys(E.pointers);
  E.ptrCount=keys.length;
  if(E.ptrCount<2)E.pinch=null;
  if(E.ptrCount===0){
    E.painting=false;E.panning=false;E.last=null;E.lastB=null;
    if(E.dirtySave){
      persistBoardProgress(curBoard());
      E.dirtySave=false;
    }
  }
}
/* Drop every half-finished touch/drag/pinch (tab switch, window blur, leaving the screen) */
function clearGestures(){
  E.pointers={};E.ptrCount=0;E.pinch=null;
  E.painting=false;E.panning=false;E.last=null;E.lastB=null;E.space=false;
}
function setupCanvas(){
  resizeCanvas();
  var cv=$('cbn224Cv');
  if(!cv||cv._cbnBound)return;
  cv._cbnBound=1;

  function relPt(ev){
    var r=cv.getBoundingClientRect();
    return {x:ev.clientX-r.left,y:ev.clientY-r.top};
  }
  function ptrKeys(){return Object.keys(E.pointers);}

  cv.addEventListener('pointerdown',function(ev){
    if(ev.button&&ev.button!==0)return;
    try{cv.setPointerCapture(ev.pointerId);}catch(e){}
    /* a primary pointer going down means every earlier one is gone (its up/cancel never reached us) */
    if(ev.isPrimary!==false){E.pointers={};E.ptrCount=0;E.pinch=null;E.painting=false;E.panning=false;}
    var pt=relPt(ev);
    E.pointers[ev.pointerId]=pt;
    var keys=ptrKeys();
    E.ptrCount=keys.length;
    if(E.ptrCount===2){
      var p0=E.pointers[keys[0]],p1=E.pointers[keys[1]];
      var dx=p1.x-p0.x,dy=p1.y-p0.y;
      E.pinch={
        dist:Math.max(10,Math.sqrt(dx*dx+dy*dy)),
        midX:(p0.x+p1.x)/2,midY:(p0.y+p1.y)/2,
        s0:E.goal.s,x0:E.goal.x,y0:E.goal.y
      };
      E.painting=false;E.panning=false;
      return;
    }
    E.last=pt;E.lastB=null;
    if(E.tool==='pan'||E.space){
      E.panning=true;E.painting=false;E.autoFit=false;
    }else{
      E.painting=true;E.panning=false;
      paintAt(pt.x,pt.y,Date.now());
    }
  });

  cv.addEventListener('pointermove',function(ev){
    if(!E.pointers[ev.pointerId])return;
    var pt=relPt(ev);
    E.pointers[ev.pointerId]=pt;
    var keys=ptrKeys();
    if(keys.length===2&&E.pinch){
      var p0=E.pointers[keys[0]],p1=E.pointers[keys[1]];
      var dx=p1.x-p0.x,dy=p1.y-p0.y;
      var dist=Math.max(10,Math.sqrt(dx*dx+dy*dy));
      var mx=(p0.x+p1.x)/2,my=(p0.y+p1.y)/2;
      var scale=dist/E.pinch.dist;
      E.autoFit=false;
      E.goal.s=E.pinch.s0*scale;
      E.goal.x=mx-(E.pinch.midX-E.pinch.x0)*scale;
      E.goal.y=my-(E.pinch.midY-E.pinch.y0)*scale;
      clampGoal();
      return;
    }
    if(E.panning&&E.last){
      E.goal.x+=pt.x-E.last.x;
      E.goal.y+=pt.y-E.last.y;
      clampGoal();
      E.last=pt;
    }else if(E.painting){
      paintAt(pt.x,pt.y,Date.now());
      E.last=pt;
    }
  });

  cv.addEventListener('pointerup',endPtr);
  cv.addEventListener('pointercancel',endPtr);
  cv.addEventListener('lostpointercapture',endPtr);
  cv.addEventListener('wheel',function(ev){
    ev.preventDefault();
    var pt=relPt(ev);
    var fac=ev.deltaY<0?1.18:1/1.18;
    zoomAt(fac,pt.x,pt.y);
  },{passive:false});
}

function bindScreenEvents(sec){
  if(sec._cbnClickBound)return;
  sec._cbnClickBound=1;
  sec.addEventListener('click',function(ev){
    var el=ev.target&&ev.target.closest?ev.target.closest('button'):null;
    if(!el)return;
    var mode=el.getAttribute('data-cbn-mode');
    if(mode){
      E.mode=mode;
      var list=modeBoards(mode);
      E.boardId=list[0].id;
      var b=curBoard();
      E.active=startColorFor(b);
      E.autoFit=true;E.hint=null;
      renderScreenDom();
      return;
    }
    var bid=el.getAttribute('data-cbn-board');
    if(bid){
      E.boardId=bid;
      var b2=curBoard();
      E.active=startColorFor(b2);
      E.autoFit=true;E.hint=null;
      renderScreenDom();
      return;
    }
    var tool=el.getAttribute('data-cbn-tool');
    if(tool){E.tool=tool;updateUI();return;}
    var lm=el.getAttribute('data-cbn-lm');
    if(lm){E.labelMode=lm;updateUI();return;}
    var col=el.getAttribute('data-cbn-col');
    if(col!==null){E.active=parseInt(col,10)||0;updateUI();return;}
    var act=el.getAttribute('data-cbn-act');
    if(act==='back'){
      if(typeof root.show==='function')root.show('hub');
      return;
    }
    if(act==='zin'){zoomAt(1.35,E.w/2,E.h/2);return;}
    if(act==='zout'){zoomAt(1/1.35,E.w/2,E.h/2);return;}
    if(act==='fit'){fitView(false);return;}
    if(act==='hint'){findNextHint();return;}
    if(act==='reset'){
      var b3=curBoard(),i;
      for(i=0;i<b3.n;i++){b3.filled[i]=0;b3.fillT[i]=0;}
      for(i=0;i<9;i++)b3.done[i]=0;
      b3.doneAt=0;E.hint=null;
      E.active=startColorFor(b3);
      persistBoardProgress(b3);
      updateUI();
      return;
    }
    if(act==='next'){
      var list2=modeBoards(E.mode),idx=0;
      for(var k=0;k<list2.length;k++)if(list2[k].id===E.boardId){idx=k;break;}
      var nxt=list2[(idx+1)%list2.length];
      E.boardId=nxt.id;
      var b4=curBoard();
      E.active=startColorFor(b4);
      E.autoFit=true;E.hint=null;
      renderScreenDom();
      return;
    }
  });
}

function onKeyDown(ev){
  if(!E.open)return;
  if(ev.code==='Space'&&ev.target&&ev.target.tagName!=='BUTTON'){E.space=true;ev.preventDefault();}
}
function onKeyUp(ev){
  if(ev.code==='Space')E.space=false;
}
function onResize(){
  if(!E.open)return;
  resizeCanvas();
  sanitizeView();
  if(!E.raf)startLoop();
}

function openScreen(){
  dropOldFractal();
  E.open=true;
  if(doc.body)doc.body.classList.add('cbn224-open');
  var b=curBoard();
  E.active=boardStarted(b)?firstIncompleteColor(b,E.active):pickStartColor(b);
  clearGestures();
  renderScreenDom();
  startLoop();
}

function closeScreen(){
  if(!E.open)return;
  E.open=false;
  if(doc.body)doc.body.classList.remove('cbn224-open');
  clearGestures();
  E.hint=null;
  if(E.dirtySave){persistBoardProgress(curBoard());E.dirtySave=false;}
  stopLoop();
}
/* The tab/window went away: keep the screen open, save, drop stuck gestures and pause the loop */
function onAway(){
  if(!E.open)return;
  clearGestures();
  if(E.dirtySave){try{persistBoardProgress(curBoard());}catch(e){}E.dirtySave=false;}
  stopLoop();
}
function screenShown(){
  var sec=$('cbn224');
  return !!(sec&&!sec.classList.contains('hidden'));
}
/* Back in the tab/window: re-measure the canvas, repair the view and restart the loop */
function onBack(){
  if(!E.open)return;
  if(!screenShown()){closeScreen();return;}
  clearGestures();
  resizeCanvas();
  sanitizeView();
  startLoop();
}

/* ---------- Entry Point 1: Hub Tile ---------- */
function ensureHubTile(){
  var h=$('hub');
  if(!h||h.classList.contains('hidden'))return;
  var grid=h.querySelector('.explore71 .hubgrid')||h.querySelector('.hubgrid');
  if(!grid)return;
  var btn=h.querySelector('[data-cbn224="1"]');
  var html=lanternSvg(44)+esc(tr('Color by Number'))+'<small>'+esc(tr('Stained glass & glowing art'))+'</small>';
  if(!btn){
    btn=doc.createElement('button');
    btn.type='button';
    btn.className='hubtile';
    btn.setAttribute('data-cbn224','1');
    btn.innerHTML=html;
    btn.addEventListener('click',function(){
      if(typeof root.show==='function')root.show('cbn224');
    });
    var tiles=grid.querySelectorAll('.hubtile,button');
    var paint=null,i;
    for(i=0;i<tiles.length;i++){
      if((tiles[i].getAttribute('onclick')||'').indexOf("show('paint')")>=0){paint=tiles[i];break;}
    }
    if(paint&&paint.parentNode===grid){
      if(paint.nextSibling)grid.insertBefore(btn,paint.nextSibling);
      else grid.appendChild(btn);
    }else{
      grid.appendChild(btn);
    }
  }else{
    btn.innerHTML=html;
  }
}

/* ---------- Hook Lamplight lifecycle ---------- */
function wrapFn(name,fn){
  var prev=root[name];
  if(typeof prev!=='function'||prev._cbn224)return;
  var next=fn(prev);
  next._cbn224=1;
  root[name]=next;
}

function installHooks(){
  ensureSection();
  if(typeof root.renderHub==='function'&&!root.renderHub._cbn224){
    wrapFn('renderHub',function(prev){
      return function(){var r=prev.apply(this,arguments);try{ensureHubTile();}catch(e){}return r;};
    });
    try{if(typeof RENDER!=='undefined'&&RENDER)RENDER.hub=root.renderHub;}catch(e){}
  }
  wrapFn('afterShow95',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{
        if(id!=='cbn224')closeScreen();
        if(id==='hub')ensureHubTile();
      }catch(e){}
      return r;
    };
  });
  ensureHubTile();
}

root.addEventListener('keydown',onKeyDown);
root.addEventListener('keyup',onKeyUp);
root.addEventListener('resize',onResize);
root.addEventListener('orientationchange',function(){setTimeout(onResize,80);});
doc.addEventListener('visibilitychange',function(){if(doc.hidden)onAway();else onBack();});
root.addEventListener('pagehide',onAway);
root.addEventListener('pageshow',onBack);
root.addEventListener('blur',function(){if(E.open)clearGestures();});
root.addEventListener('focus',onBack);
root.addEventListener('pointerup',endPtr,true);
root.addEventListener('pointercancel',endPtr,true);

if(doc.readyState==='complete'){
  setTimeout(installHooks,0);
}else{
  root.addEventListener('load',function(){setTimeout(installHooks,0);});
}

/* Public API for QA & integration */
root.LAMP_CBN224={
  version:224,
  open:function(){if(typeof root.show==='function')root.show('cbn224');},
  getState:function(){
    var b=curBoard(),st=boardStats(b);
    return {
      open:E.open,mode:E.mode,boardId:E.boardId,kind:b.kind,
      labelMode:E.labelMode,active:E.active,tool:E.tool,
      n:b.n,done:st.done,total:st.total,pct:st.pct,
      doneAt:b.doneAt,drawnLabels:E.lastDrawnLabels,colorsUsed:b.total.filter(function(c){return c>0;}).length,
      view:{s:E.view.s,x:E.view.x,y:E.view.y}
    };
  },
  boardPointFor:function(pieceIdx){
    var b=curBoard();
    if(pieceIdx<0||pieceIdx>=b.n)return null;
    var bx=b.kind==='grid'?(pieceIdx%N)+0.5:b.cent[pieceIdx][0];
    var by=b.kind==='grid'?Math.floor(pieceIdx/N)+0.5:b.cent[pieceIdx][1];
    return {
      bx:bx,by:by,
      sx:E.view.x+bx*E.view.s,
      sy:E.view.y+by*E.view.s,
      color:b.idx[pieceIdx],
      filled:!!b.filled[pieceIdx]
    };
  },
  firstPieceOf:function(colorIdx,unfilledOnly){
    var b=curBoard(),i;
    for(i=0;i<b.n;i++){
      if(b.idx[i]===colorIdx&&(!unfilledOnly||!b.filled[i]))return i;
    }
    return -1;
  },
  fillAlmostAll:function(){
    var b=curBoard(),i,last=-1,now=Date.now();
    for(i=0;i<b.n;i++){if(!b.filled[i])last=i;}
    for(i=0;i<b.n;i++){
      if(i===last||b.filled[i])continue;
      b.filled[i]=1;b.fillT[i]=now-2000;b.done[b.idx[i]]++;
    }
    if(last>=0)E.active=b.idx[last];
    persistBoardProgress(b);
    updateUI();
    return last;
  }
};

})(typeof window!=='undefined'?window:this);
