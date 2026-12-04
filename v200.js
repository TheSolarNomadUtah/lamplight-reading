/* v200: fixes from QA's live v199 pass. Wrap only: nothing older is edited, no clip, voice or string changes.
   (Section 1, the Spiral ring fit, was replaced by fxfit.js clearText/fitLayer at the v200 merge; it fixed the same
   LampKeep text-cut cause, and the two scales must not stack.) */
/* v200 (2): Settings (Grown-ups, edit a kid) showed the "Lamp glow" card twice (live v199, Ignacio).
   Cause: v199 defers lampMountAll73 by two animation frames. v95's editP wrapper calls kidsAttach95() right after
   editP, before the profile slot [data-lamp73-slot="profile"] exists, and kidsAttach95 then falls back to `slot = form`
   and puts the card straight into #pform. When the deferred mount finally builds the slot, v81's guard only looks
   inside the slot, so it adds a second card there. In v198 the mount was synchronous, so the slot always came first.
   Fix (wrap only): kidsAttach95 waits while the form has no profile slot (the mount calls it again once the slot is
   there, through v95's own lampMountAll73 wrapper), and a final pass removes any glow or effect card that is in the form
   but outside the slot when the slot has one, so the form can never hold a second copy. */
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
