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
var t=node.textContent,lead=['This fact follows ','Este dato sigue a '],i,hit=false;
for(i=0;i<lead.length;i++){if(t.indexOf(lead[i]+from+'.')>=0){t=t.replace(lead[i]+from+'.',lead[i]+to+'.');hit=true}}
if(hit)node.textContent=t;
return hit}
function fixEs(){
/* r137: Spanish cites the same verified Sound Draws Shapes source as English (si.edu) */
var el=document.getElementById('patterns');if(!el)return;
var h2=el.querySelector('h2'),i;
if(h2&&h2.textContent==='El sonido dibuja formas'){var ps=el.querySelectorAll('p.soft');for(i=0;i<ps.length;i++)swap(ps[i],'britannica.com','si.edu')}
}
function fix(){
if(!en()){fixEs();return}
var el=document.getElementById('patterns');if(!el)return;
var lis=el.querySelectorAll('#patNature106 li'),i,b;
for(i=0;i<lis.length;i++){b=lis[i].querySelector('b');if(b&&b.textContent==='Romanesco'){var cr=lis[i].querySelector('.pat-credit');if(cr)swap(cr,'si.edu','wisc.edu')}}
var h2=el.querySelector('h2');
if(h2&&(h2.textContent==='Sound Draws Shapes'||h2.textContent==='El sonido dibuja formas')){var ps=el.querySelectorAll('p.soft');for(i=0;i<ps.length;i++)swap(ps[i],'britannica.com','si.edu')}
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
