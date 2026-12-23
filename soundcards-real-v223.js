(function(root){
'use strict';
var MARK='_lp223sc';
var DIR='audio/sc13/';
var IDS=['bird','bee','frog','owl','turtle','rain','thunder','wind','waves','drip','bell','drum','bike','train','horn'];
var CARDS=[
{id:'bird',cat:'animals',en:'Bird',es:'Pájaro'},
{id:'bee',cat:'animals',en:'Bee',es:'Abeja'},
{id:'frog',cat:'animals',en:'Frog',es:'Rana'},
{id:'owl',cat:'animals',en:'Owl',es:'Búho'},
{id:'turtle',cat:'water',en:'A turtle swims',es:'Una tortuga nada'},
{id:'rain',cat:'weather',en:'Rain',es:'Lluvia'},
{id:'thunder',cat:'weather',en:'Thunder',es:'Trueno'},
{id:'wind',cat:'weather',en:'Wind',es:'Viento'},
{id:'waves',cat:'water',en:'Waves',es:'Olas'},
{id:'drip',cat:'water',en:'Drip',es:'Gota'},
{id:'bell',cat:'music',en:'Bell',es:'Campana'},
{id:'drum',cat:'music',en:'Drum',es:'Tambor'},
{id:'bike',cat:'things',en:'Bicycle bell',es:'Timbre de bici'},
{id:'train',cat:'things',en:'Train',es:'Tren'},
{id:'horn',cat:'things',en:'Car horn',es:'Bocina'}
];
var CREDITS={
bird:'Blackbird singing. Le tiroir du fond, BigSoundBank (CC0).',
bee:'Honeybee buzzing. TheKingOfGeeks360, Freesound (CC0).',
frog:'Frog croaking. egomassive, Freesound (CC0).',
owl:'Tawny owl hooting. Le tiroir du fond, BigSoundBank (CC0).',
turtle:'Water plop (pond splash). Joseph SARDIN, BigSoundBank (CC0).',
rain:'Rain on an umbrella. Pierre SIBANARCO, BigSoundBank (CC0).',
thunder:'Distant thunder. Joseph SARDIN & Axeline T., BigSoundBank (CC0).',
wind:'Wind in a tree. Joseph SARDIN, BigSoundBank (CC0).',
waves:'Small waves on a beach. Joseph SARDIN, BigSoundBank (CC0).',
drip:'Water drip. Joseph SARDIN, BigSoundBank (CC0).',
bell:'Bell ding. Joseph SARDIN, BigSoundBank (CC0).',
drum:'Drum hit. Joseph SARDIN, BigSoundBank (CC0).',
bike:'Bicycle bell. Joseph SARDIN, BigSoundBank (CC0).',
train:'Steam train whistle. Joseph SARDIN, BigSoundBank (CC0).',
horn:'Car horn. Joseph SARDIN, BigSoundBank (CC0).'
};
var NOTE={
en:'Additional sounds are CC0 public-domain recordings from BigSoundBank (Joseph SARDIN and contributors) and Freesound contributors, with each author named above.',
es:'Otros sonidos son grabaciones de dominio público (CC0) de BigSoundBank (Joseph SARDIN y colaboradores) y de colaboradores de Freesound, con cada autor nombrado arriba.'
};
var ok={};   /* id -> true/false once the clip file was probed */
function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function isIn(id){return IDS.indexOf(id)>=0}
function isEs(){try{return typeof LANG==='string'&&LANG==='es'}catch(e){return false}}
var S=root.IL_SC13;
if(S&&S.CARDS&&S.CREDITS){
CARDS.forEach(function(k){
if(!S.CARDS.some(function(c){return c.id===k.id}))S.CARDS.push(k);
S.CREDITS[k.id]=CREDITS[k.id];
});
if(S.creditsHtml&&!hasMark(S.creditsHtml,'_lp223scCr')){
var ch=S.creditsHtml;
var wrapped=function(esc){
esc=esc||function(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
return ch.apply(this,arguments)+'<p class="soft sc223-note">'+esc(isEs()?NOTE.es:NOTE.en)+'</p>';
};
wrapped._lp223scCr=1;wrapped._lpPrev=ch;S.creditsHtml=wrapped;
}
}
function point(){
if(typeof SCARDS101==='undefined')return;
SCARDS101.forEach(function(c){if(isIn(c.id)){c.play='rec13:'+c.id;c.rec=1}});
}
point();
function probe(id){
if(ok[id]===true||ok[id]===false)return Promise.resolve(ok[id]);
function get(ext){return fetch(DIR+id+'.'+ext).then(function(r){if(!r.ok)throw 0;return true})}
return get('opus').catch(function(){return get('mp3')}).then(function(){ok[id]=true;return true},function(){ok[id]=false;return false});
}
if(typeof root.scPlay101==='function'&&!hasMark(root.scPlay101,MARK)){
var prev=root.scPlay101;
var next=function(kind){
var self=this,args=arguments;
var r=prev.apply(self,args);
var id=typeof kind==='string'&&kind.indexOf('rec13:')===0?kind.slice(6):'';
if(!isIn(id))return r;
probe(id).then(function(good){
if(good)return;
try{
if(typeof SC101==='object'&&SC101.playing===kind){
scStop101();prev.call(self,id);
if(SC101.playing===id){
SC101.playing=kind;
document.querySelectorAll('.sc101-card').forEach(function(el){el.classList.toggle('on',el.dataset.sc===id)});
clearTimeout(SC101.t);
SC101.t=setTimeout(function(){if(SC101.playing===kind)scStop101()},5600);
}
}
}catch(e){}
});
return r;
};
try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
next[MARK]=1;next._lpPrev=prev;
root.scPlay101=next;
}
root.IL_SC223={ids:IDS.slice(),credits:CREDITS,version:'v223-1220'};
})(window);
