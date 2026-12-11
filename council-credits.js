/* council-credits.js (Council plan step 8b, test copy; NOT for ship).
   Curator's source check (/workspace/audit-council2/b7/CURATOR-SOURCES-2026-12-06.md part 1): the small grey line "This fact follows <domain>."
   named five domains that do not publish the fact. The facts are true; only the domain changes (English only, Spanish frozen: the same five
   changes are in es-drafts.json batch8_credits for when Spanish is unfrozen).
     Sunflower seeds      si.edu       -> momath.org        (v106.js PAT_PAIRS106 spirals/sunflower)
     A turtle shell       britannica   -> naturalis.nl      (hexagons/shellhex)
     A face               britannica   -> ncbi.nlm.nih.gov  (symmetry/face)
     Romanesco (card)     si.edu       -> wisc.edu          (Where nature grows this, v106.js patNatureCard106 row)
     Sound Draws Shapes   britannica   -> si.edu            (page credit, v106.js patSoundDraw106)
   Old shipped files are not edited. The pair data is overridden in place (data override, like council-world.js does for the five wording
   fixes). The card row and the Sound page build their credit inside functions, so an idempotent pass on #patterns fixes those two lines after
   each draw (MutationObserver, childList only; it never re-triggers itself because it only rewrites text it finds). No storage, no network. */
(function(root){
'use strict';
function en(){try{return typeof LANG!=='string'||LANG==='en'}catch(e){return true}}
var PAIR_SRC={sunflower:'momath.org',shellhex:'naturalis.nl',face:'ncbi.nlm.nih.gov'};
var TEXT_FIX=[ /* [row label or page title, old domain, new domain] */
 ['Romanesco','si.edu','wisc.edu'],
 ['Sound Draws Shapes','britannica.com','si.edu']
];
root.C2CREDITS={PAIR_SRC:PAIR_SRC,TEXT_FIX:TEXT_FIX};
function pairs(){
 if(!en()||typeof PAT_PAIRS106!=='object')return;
 try{Object.keys(PAT_PAIRS106).forEach(function(k){PAT_PAIRS106[k].items.forEach(function(it){if(PAIR_SRC[it.id]){if(!it._c2was)it._c2was=it.src;it.src=PAIR_SRC[it.id]}})})}catch(e){}
}
function swap(node,from,to){
 var t=node.textContent;if(t.indexOf('This fact follows '+from+'.')<0)return false;
 node.textContent=t.replace('This fact follows '+from+'.','This fact follows '+to+'.');return true}
function fix(){
 if(!en())return;
 var el=document.getElementById('patterns');if(!el)return;
 /* Romanesco row of "Where nature grows this" */
 var lis=el.querySelectorAll('#patNature106 li'),i,b;
 for(i=0;i<lis.length;i++){b=lis[i].querySelector('b');if(b&&b.textContent==='Romanesco'){var cr=lis[i].querySelector('.pat-credit');if(cr)swap(cr,'si.edu','wisc.edu')}}
 /* Sound Draws Shapes page: the page's own credit line (its h2 names the page) */
 var h2=el.querySelector('h2');
 if(h2&&h2.textContent==='Sound Draws Shapes'){var ps=el.querySelectorAll('p.soft');for(i=0;i<ps.length;i++)swap(ps[i],'britannica.com','si.edu')}
}
function install(){
 pairs();
 var el=document.getElementById('patterns');
 if(el&&!el._c2cred&&typeof MutationObserver==='function'){el._c2cred=1;new MutationObserver(function(){try{pairs();fix()}catch(e){}}).observe(el,{childList:true,subtree:true})}
 try{fix()}catch(e){}
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',install);
})(typeof window!=='undefined'?window:this);
