let _showCur29=null;
let _showTm35=null;
function aboutClean58_97(){
if(typeof aboutClean100==='function')return aboutClean100();
const OLD=/Hum &(amp;)? match|Tararea|همهم/;
const a=$('about');
if(a)a.querySelectorAll('p.soft').forEach(p=>{if(OLD.test(p.textContent))p.remove()});
}
function showCore10_97(id){
try{if(id!=='solo')stopRead()}catch(e){}
if(id!=='record')recStopAll();
if(id!=='paint')document.body.classList.remove('painting');
SECTIONS.forEach(x=>{const e=$(x);if(e)e.classList.toggle('hidden',x!==id)});
render();
if(RENDER[id])RENDER[id]();
window.scrollTo(0,0);
}
function showFromDrum63_97(id){
if(id==='music'){GM.v=null;id='games'}
if(id!=='games'&&DP63.s){if(DP63.s.recording)dpFinishRecord63();dpStop63()}
if(id==='trace'&&!CONTENT.includes(LANG))id='hub';
if(id!=='games'){l61Clear();if(L61.s&&L61.s.k==='mm'){L61.s.open=[];L61.s.busy=false}}
if(id==='numbers')id='hub';
if(['starsongs','cymatica','lab','cymatics'].includes(id))id='hub';
if(id!=='lab')labStop();
document.body.classList.toggle('inlab',id==='lab');
if(id==='arcade'&&!AR.v){GM.v=null;id='games'}
{const GROWN=['starsongs','cymatica'];
if(GROWN.includes(id)&&!(_showCur29==='arcade'||_showCur29==='games'||GROWN.includes(_showCur29)))id='hub';
_showCur29=id}
if(id!=='starsongs')sgStop();
if(id!=='cymatica')cmStop();
if(id!=='games')gStop();
document.body.classList.toggle('inpaint',id==='paint');
if(id!=='numbers'){nmStop();toyStop()}
if(id!=='paint')document.body.classList.remove('painting');
if(id!=='music')sqStop();
if(id!=='cymatics')cyStop();
if(id!=='bedtime')btStop();
if(id!=='music')nbStop();
if(id!=='music'){musicStop();humStop()}
showCore10_97(id);
document.body.classList.toggle('onlookup',id==='lookup');
document.body.classList.toggle('onhub',id==='hub');
{const f=$('fhome');if(f)f.style.removeProperty('display')}
clearTimeout(_showTm35);
if(id==='starsongs'||id==='cymatica'){
const kind=id==='starsongs'?'stars':'cym',stay=id;
_showTm35=setTimeout(()=>{if($(stay)&&!$(stay).classList.contains('hidden')){GLOW_IN=1;try{markDay(kind==='cym'?'cymatica':'stars')}finally{GLOW_IN=0}glowAdd(kind)}},30000);
}
if(id==='about')aboutClean58_97();
retiredMusicHide63(document.body);
}
function showAfterOuter97(id){
if(id==='hub'){lampMountAll73();lampMaybeShow73()}
pTrimSwitch74();
document.body.classList.toggle('onlook',id==='look');
if(id==='hub')setTimeout(fxHomeSmoke92,0);
afterShow95(id);
}
function showImpl97(id){
if(id==='echo'&&!echoEnabled95())id='hub';
if(id!=='look')document.querySelectorAll('#look .fx89-layer').forEach(n=>lampFxSmokeStop89(n));
if(id!=='songs88'&&typeof musicStop==='function'&&$('songs88')&&!$('songs88').classList.contains('hidden'))musicStop();
if(id!=='lookup')luClearNudge85();
if(id!=='lookup')LU83._open=false;
if(id==='closer'&&!lcEnabled81())id='hub';
if(id==='home')id='hub';
if(id!=='hub'&&LAMP73.visit)lampMarkLeave73();
if(!['games','arcade'].includes(id)&&pCurrent71()){
pStop68();pStop71();P71.game=null;P71.challenge=false;GM.rec=null;GM.cr=null;
document.body.classList.remove('practice71');
}
if(id!=='games'&&DP63.s?.recording)dpFinishRecord63();
if(id==='log'&&!pVisible68('log')){P68.print=false;P68.notes=false;P68.report=curPid()}
pTick68();
if(P68.r&&id!==P68.r.section)pStop68('r');
if(P68.g&&id!==P68.g.section)pStop68('g');
document.body.classList.toggle('progress68',id==='log');
rewardClose66(false);
eStop65();
E65.gen++;
E65.slot=null;
if(id==='echo'){
try{musicStop();stopRead();calmMusic(false)}catch(e){}
if(!CONTENT.includes(LANG)){
showFromV64_97('hub');
showAfterOuter97(id);
return;
}
}
showFromV64_97(id);
showAfterOuter97(id);
}
function showFromV64_97(id){
if(id==='home')id='hub';
if(id==='arcade'&&!['scr','syl'].includes(AR.v)){GM.v=null;id='games'}
if(id==='music'){
DA64=null;GM.v=null;
showFromDrum63_97('games');
if(CONTENT.includes(LANG))dpStart63();
return;
}
if(DA64&&(id!==DA64.section||DA64.pid!==curPid()))DA64=null;
showFromDrum63_97(id);
}
function stampShow97(fn){
fn._v97=1;fn._v86=1;fn._v88songs=1;fn._v90=1;fn._v92=1;
return fn;
}
function installShow97(){
if(show===showImpl97&&show._v97)return;
show=stampShow97(showImpl97);
}
stampShow97(showImpl97);
installShow97();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installShow97);
else installShow97();
setTimeout(installShow97,0);
