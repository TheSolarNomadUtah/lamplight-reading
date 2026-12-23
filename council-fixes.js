(function(root){
'use strict';
var MARK='_lpCouncil203';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,MARK))return false;
var next=make(prev);next[MARK]=1;next._lpPrev=prev;obj[name]=next;return true}
function after(obj,name,fn){return wrapG(obj,name,function(prev){return function(){var r=prev.apply(this,arguments);try{fn.apply(this,arguments)}catch(e){}return r}})}
if(typeof root.LAMP_READALOUD_CHECK==='undefined') root.LAMP_READALOUD_CHECK=false;
function tCF(s,o){return typeof gT==='function'?gT(s,o):s}
function $(id){return document.getElementById(id)}
function readaloudOn(){return root.LAMP_READALOUD_CHECK===true}
function hideReadaloud(){
document.documentElement.classList.toggle('lamp-hide-readaloud', !readaloudOn());
const mic=$('mic'), ms=$('ms');
if(readaloudOn()){
if(mic){mic.hidden=false;mic.removeAttribute('hidden');if(mic.style.display==='none')mic.style.display='';}
if(ms){ms.hidden=false;ms.removeAttribute('hidden');if(ms.style.display==='none')ms.style.display='';}
return;
}
if(mic&&!mic.hidden){mic.hidden=true;mic.setAttribute('hidden','');mic.style.display='none';mic.setAttribute('data-council-mic-hidden','1');}
if(ms && !ms.hidden && (ms.previousElementSibling===mic || (mic && ms.parentElement===mic.parentElement))){
ms.hidden=true;ms.setAttribute('hidden','');ms.style.display='none';
}
}
function tidyDaycareStreak(rootEl){
const el=rootEl||$('daycare');
if(!el)return;
el.querySelectorAll('p.soft').forEach(p=>{
if(/lamp streak/i.test(p.textContent||'')){
p.innerHTML=p.innerHTML.replace(/\s*·\s*lamp streak:\s*\d+\s*days?/gi,'');
}
});
el.querySelectorAll('.hubtile small').forEach(sm=>{
sm.innerHTML=sm.innerHTML.replace(
/\s*·\s*(?:(?:<span[^>]*data-lamp-art=["']lamp["'][^>]*>[\s\S]*?<\/span>)|(?:<svg[\s\S]*?<\/svg>)|🪔)?\s*\d+\s*$/i,
''
);
});
}
function tagClips(){
if(typeof RC!=='object'||!RC)return;
RC.takes=RC.takes||[];
(RC.clips||[]).forEach(function(u){
if(!RC.takes.some(function(t){return t.url===u})) RC.takes.push({sid:RC.sid,url:u});
});
}
function takesFor(sid){
if(typeof RC!=='object'||!RC||!sid)return [];
return (RC.takes||[]).filter(function(t){return t.sid===sid});
}
function storyIdFromOnclick(on){
const m=String(on||'').match(/(?:recordFor|soloStart|start|dailyOpen64|printPage|printSheet)\(\s*['"]([^'"]+)/);
return m?m[1]:'';
}
function attachPlayback(card,sid){
if(!card||!sid)return;
const takes=takesFor(sid);
const sig=takes.map(function(t){return t.url}).join('|');
const old=card.querySelector('[data-council-play]');
if(old&&old.getAttribute('data-council-sig')===sig)return;
if(old)old.remove();
if(!takes.length)return;
const box=document.createElement('div');
box.setAttribute('data-council-play',sid);
box.setAttribute('data-council-sig',sig);
box.className='soft';
takes.forEach(function(t,i){
const lab=document.createElement('div');
lab.textContent=tCF('Listen back! How did you sound?')+(takes.length>1?(' · '+(i+1)):'');
const audio=document.createElement('audio');
audio.controls=true;
audio.preload='metadata';
audio.src=t.url;
audio.setAttribute('aria-label',tCF('Listen back! How did you sound?'));
box.appendChild(lab);
box.appendChild(audio);
});
card.appendChild(box);
}
function stripLibRecordButtons(rootEl){
const list=rootEl||$('liblist')||$('lib');
if(!list)return;
list.querySelectorAll('.card').forEach(function(card){
let sid='';
card.querySelectorAll('[onclick]').forEach(function(b){
const on=b.getAttribute('onclick')||'';
if(/recordFor\s*\(/.test(on)){
sid=sid||storyIdFromOnclick(on);
b.remove();
}else if(!sid){
sid=storyIdFromOnclick(on);
}
});
if(sid) attachPlayback(card,sid);
});
}
function stripKidRecordTiles(rootEl){
const scope=rootEl||document;
scope.querySelectorAll('button,[onclick]').forEach(function(el){
if(el.hasAttribute&&el.hasAttribute('data-council-record'))return;
if(el.closest&&el.closest('#adults,[data-council-record]'))return;
const on=el.getAttribute('onclick')||'';
if(/show\(\s*['"]record['"]\s*\)/.test(on)){
(el.closest('.hubtile')||el).remove();
}
});
}
function addAdultsRecordTile(){
const rootEl=$('adults');
if(!rootEl||rootEl.querySelector('[data-council-record]'))return;
const grid=rootEl.querySelector('.hubgrid');
if(!grid)return;
const label=tCF('Record yourself');
const icon=(typeof lampArt63==='function')?lampArt63('microphone'):'';
const btn=document.createElement('button');
btn.type='button';
btn.className='hubtile';
btn.setAttribute('data-council-record','');
btn.setAttribute('onclick','lampOpenRecord()');
btn.innerHTML='<span>'+icon+'</span>'+label;
grid.appendChild(btn);
if(typeof artRefresh63==='function') artRefresh63(btn);
}
function isLessonItem(s){
return /^(a|kl|es_p)\d+$/.test(String(s&&s.id||''));
}
function fillRecordPicker(q){
const host=document.querySelector('[data-council-reclist]');
if(!host||typeof S==='undefined')return;
const needle=String(q||'').toLowerCase().trim();
const list=S.filter(function(s){
if(isLessonItem(s))return false;
if(!needle)return true;
return (s.t+' '+s.lvl+' '+(s.focus||'')+' '+(s.text||'')).toLowerCase().indexOf(needle)>=0;
}).sort(function(a,b){return a.g-b.g});
host.innerHTML=list.map(function(s){
const on=s.id===((typeof RC==='object'&&RC&&RC.sid)||'');
return '<button type="button"'+(on?' aria-pressed="true" data-council-current="1" style="border:3px solid var(--acc)"':'')+
' data-council-sid="'+String(s.id).replace(/"/g,'')+'" onclick="lampOpenRecord(\''+String(s.id).replace(/'/g,"\\'")+'\')">'+
(typeof esc==='function'?esc(s.t):s.t)+
' <span>'+(typeof esc==='function'?esc(s.lvl):s.lvl)+'</span></button>';
}).join(' ');
if(!list.length) host.innerHTML='<p class="soft">'+tCF('Nothing matches. Try fewer filters.')+'</p>';
}
root.lampRecordQuery=function(q){fillRecordPicker(q)};
root.lampToggleRecordPicker=function(){
const box=document.querySelector('[data-council-recpick]');
if(!box)return;
const open=box.getAttribute('data-open')==='1';
box.setAttribute('data-open',open?'0':'1');
box.hidden=open;
if(!open) fillRecordPicker((document.getElementById('council-recq')||{}).value||'');
};
root.lampOpenRecord=function(id){
if(typeof RC==='object'&&RC){
if(id) RC.sid=id;
else if(!RC.sid && typeof todayStory==='function' && typeof curProfile==='function'){
try{RC.sid=todayStory(curProfile().band).id}catch(e){}
}
}
if(typeof show==='function') show('record');
};
function enhanceRecord(){
const rootEl=$('record');
if(!rootEl)return;
tagClips();
let added=false;
const pick=rootEl.querySelector('button.soft[onclick*="show(\'lib\')"],button[onclick="show(\'lib\')"]');
if(pick){
pick.setAttribute('type','button');
pick.setAttribute('onclick','lampToggleRecordPicker()');
pick.setAttribute('data-council-pick','');
if(!pick.textContent.trim()) pick.textContent=tCF('pick another');
}
if(!rootEl.querySelector('[data-council-recpick]')){
const card=rootEl.querySelector('.card')||rootEl;
const box=document.createElement('div');
box.className='card';
box.setAttribute('data-council-recpick','');
box.setAttribute('data-open','0');
box.hidden=true;
box.innerHTML='<label class="soft" for="council-recq">'+tCF('Pick a story to record')+'</label> '+
'<input id="council-recq" type="search" data-council-recq oninput="lampRecordQuery(this.value)">'+
'<div data-council-reclist style="margin-top:.6em"></div>';
if(pick&&pick.parentElement) pick.parentElement.insertAdjacentElement('afterend',box);
else card.insertAdjacentElement('afterbegin',box);
added=true;
}
if(!rootEl.querySelector('[data-council-back-adults]')){
const back=document.createElement('p');
back.innerHTML='<button type="button" data-council-back-adults onclick="show(\'adults\')">'+tCF('Grown-ups')+'</button>';
rootEl.insertAdjacentElement('afterbegin',back);
added=true;
}
if(added&&typeof artRefresh63==='function') artRefresh63(rootEl);
}
function tidySylStreak(rootEl){
const el=rootEl||$('arcade');
if(!el)return;
el.querySelectorAll('p,h2,div,span').forEach(function(p){
const raw=p.innerHTML;
if(/Streak reset/i.test(raw)){
p.innerHTML=raw.replace(/\s*Streak reset\.?/gi,' '+tCF('Try again'));
}
});
el.querySelectorAll('p').forEach(function(p){
if(!/Streak\s*:/i.test(p.innerHTML))return;
p.innerHTML=p.innerHTML.replace(/\s*Streak:\s*(<b>[\s\S]*?<\/b>|\d+)/gi,'').replace(/[ \t]+$/,'');
});
}
function sylAns(n){
const k=AR.sw.split('|').length;
if(n===k){
AR.sy=(AR.sy||0)+1;
if(typeof arSave==='function') arSave('syl',AR.sy);
if(typeof arSylNew==='function') arSylNew();
}else{
const bits=AR.sw.split('|');
const w='<b>'+bits.join(' · ')+'</b>';
const nTxt=typeof gNum==='function'?gNum(k):String(k);
const fb=$('syfb');
if(fb) fb.innerHTML=tCF('It was {n}: {w}. Back to the start!',{n:nTxt,w:w});
AR.sy=0;
setTimeout(function(){if(AR.v==='syl'&&typeof arSylNew==='function')arSylNew()},1600);
}
}
function afterCouncil(id){
hideReadaloud();
if(!id || id==='hub'){ stripKidRecordTiles($('hub')||document); }
if(!id || id==='lib'){ stripLibRecordButtons($('liblist')||$('lib')); }
if(!id || id==='daycare'){ tidyDaycareStreak($('daycare')); try{requestAnimationFrame(function(){tidyDaycareStreak($('daycare'))})}catch(e){} setTimeout(function(){tidyDaycareStreak($('daycare'))},0); }
if(!id || id==='adults'){ addAdultsRecordTile(); }
if(!id || id==='record'){ enhanceRecord(); }
if(!id || id==='arcade' || id==='games'){ tidySylStreak($('arcade')); }
}
var RMAP={renderLibList:'lib',renderLib:'lib',renderHub:'hub',renderDaycare:'daycare',renderAdults:'adults',renderRecord:'record'};
function hookAll(){
wrapG(root,'mic',function(prev){return function(){if(!readaloudOn()){hideReadaloud();return}return prev.apply(this,arguments)}});
after(root,'start',hideReadaloud);
after(root,'dailyOpen64',hideReadaloud);
wrapG(root,'arSylAns',function(){return sylAns});
['spRender','spAns','arSylNew'].forEach(function(n){after(root,n,function(){tidySylStreak()})});
after(root,'show',function(id){afterCouncil(id)});
after(root,'afterShow95',function(id){afterCouncil(id)});
Object.keys(RMAP).forEach(function(n){
var k=RMAP[n],same=typeof RENDER==='object'&&RENDER&&RENDER[k]===root[n];
if(after(root,n,function(){afterCouncil(k)})&&same)RENDER[k]=root[n]; /* keep RENDER.k and the global the same wrap (LESSONS 19) */
});
if(typeof RENDER==='object'&&RENDER){
['lib','hub','daycare','adults','record'].forEach(function(k){after(RENDER,k,function(){afterCouncil(k)})});
['arcade','games'].forEach(function(k){after(RENDER,k,function(){tidySylStreak()})});
}
}
var obsOn={},pend={};
function watch(id){
const el=$(id);if(!el||obsOn[id]||typeof MutationObserver!=='function')return;
obsOn[id]=new MutationObserver(function(){
if(pend[id])return;pend[id]=1;
(root.requestAnimationFrame||setTimeout)(function(){
pend[id]=0;const o=obsOn[id];if(o)o.disconnect();
try{afterCouncil(id)}catch(e){}
if(o)o.observe(el,{childList:true,subtree:true});
});
});
obsOn[id].observe(el,{childList:true,subtree:true});
}
function watchAll(){['hub','lib','daycare','adults','record','arcade'].forEach(watch)}
if(!document.getElementById('council-fixes-css')){
const st=document.createElement('style');
st.id='council-fixes-css';
st.textContent='html.lamp-hide-readaloud #mic,html.lamp-hide-readaloud #ms{display:none!important}'+
'#record [data-council-back-adults],#record [data-council-pick],#record [data-council-sid]{min-height:56px;min-width:56px;box-sizing:border-box}'+
'#record [data-council-back-adults]{padding-left:1.1em;padding-right:1.1em}'+
'#record input[data-council-recq]{min-height:56px;box-sizing:border-box;width:100%;max-width:100%;padding:.5em .8em;font-size:1rem}'+
'#record audio,[data-council-play] audio{display:block;width:100%;max-width:100%;box-sizing:border-box}';
document.head.appendChild(st);
}
hookAll();hideReadaloud();try{afterCouncil()}catch(e){}watchAll();
root.addEventListener('load',function(){hookAll();watchAll();try{afterCouncil()}catch(e){}});
setTimeout(function(){hookAll();watchAll()},1500);
root.ILCouncil={
version:'council-v203',
readaloudOn:readaloudOn,
hideReadaloud:hideReadaloud,
tidyDaycareStreak:tidyDaycareStreak,
stripLibRecordButtons:stripLibRecordButtons,
addAdultsRecordTile:addAdultsRecordTile
};
})(typeof window!=='undefined'?window:this);
