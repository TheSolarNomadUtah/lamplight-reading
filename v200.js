(function(){
'use strict';
if(typeof document==='undefined')return;
function slotOf(form){return form&&form.querySelector('[data-lamp73-slot="profile"]')}
function dedupe(){
try{
var form=document.getElementById('pform'),slot=slotOf(form);
if(!form||!slot)return;
['[data-flame81-picker]','[data-fx89-picker]'].forEach(function(sel){
var all=[].slice.call(form.querySelectorAll(sel));
if(all.length<2)return;
var keep=all.filter(function(e){return slot.contains(e)})[0]||all[0];
all.forEach(function(e){if(e!==keep)e.remove()});
});
}catch(e){}
}
if(typeof kidsAttach95==='function'&&!kidsAttach95._v200){
var prevK=kidsAttach95;
var wrapped=function(){
var form=document.getElementById('pform');
if(form&&!slotOf(form))return;          /* the deferred mount will call this again once the slot exists */
var r=prevK.apply(this,arguments);
dedupe();
return r;
};
for(var k in prevK)if(Object.prototype.hasOwnProperty.call(prevK,k))wrapped[k]=prevK[k];
wrapped._v200=1;
try{kidsAttach95=wrapped}catch(e){window.kidsAttach95=wrapped}
}
try{new MutationObserver(function(){var form=document.getElementById('pform');if(form&&form.querySelectorAll('[data-flame81-picker],[data-fx89-picker]').length>2)dedupe()}).observe(document.documentElement,{subtree:true,childList:true})}catch(e){}
window.IL200=window.IL200||{};window.IL200.dedupeProfile=dedupe;
})();
