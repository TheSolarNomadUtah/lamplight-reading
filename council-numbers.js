/* council-numbers.js (Council plan step 4, test copy; NOT for ship).
   A. Adding to 10 merges into Fireflies "Make Ten" (one engine, one tile). Old mathOpen('ten') lands here too.
      Pi 2.1 (/workspace/math/council_plan_math_review_2026-12-06.md): shuffle bag (no immediate repeat); the gentle
      ladder (internal, never shown, memory only, resets on leaving): S1 fill from 9/8/5, S2 fill 7/6, S3 fill 4/3/2/1,
      S4 hide 1-2, S5 hide 1-4, S6 hide 1-9. Up after 4 first-time successes in a row and >= 6 items on the step;
      one miss: count together, then the same jar again; two misses in a row: one step back (floor S1).
      Hidden lamps: ONE cloth over every slot that is not lit (so "how many are hiding?" has one answer, 10 - lit);
      3 answer tiles, ascending, numeral + 5-frame dots, never 0 and never 10. A miss lifts the cloth and the hidden
      lamps glow one by one with the count tone ("Let's look together."), no "wrong", no sad sound.
      Put one back: tapping an added lamp turns off only that lamp. Two groups do not rely on colour: first group gold
      #F2C14E filled; second group blue #3E7CB1 with a light ring and a gap; count row = filled dots | gap+bracket |
      ringed dots. Growth credit as Adding to 10 had it (mathCredit 'notice' once per finished jar). Tile: "Ages 4+".
   B. Star Count: colour by star (which group it belongs to), not by tap order. Big Dipper: bowl 4 (first group) +
      handle 3 (second group) = 7. Cassiopeia: a 2 + 3 counting split (no claim that these are the W's own parts).
      Orion's Belt: no equation, just 3. Labels say "first group" / "second group", never a colour.
   No timers, streaks, scores, stars or saved counters. Nothing new is stored. English only (ES drafts in
   /workspace/audit-council2/es-drafts.json). Wrap-only; loads after council-loom.js; one mark per wrap (LESSONS 45). */
(function(root){
'use strict';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
function $(id){return document.getElementById(id)}
function tt(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(n){try{return typeof gNum==='function'?gNum(n):String(n)}catch(e){return String(n)}}
function reduced(){try{return (typeof lampReduced73==='function'&&lampReduced73())||(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function tone(i){try{if(typeof mathCountTone==='function')mathCountTone(i)}catch(e){}}
var GOLD='#F2C14E',BLUE='#3E7CB1',RING='#EAF4FF';

/* ---------------- A. Make Ten ---------------- */
var STEPS=[null,{mode:'fill',ks:[9,8,5]},{mode:'fill',ks:[7,6]},{mode:'fill',ks:[4,3,2,1]},{mode:'hide',ks:[9,8]},{mode:'hide',ks:[9,8,7,6]},{mode:'hide',ks:[9,8,7,6,5,4,3,2,1]}];
var MT={};
function mtReset(){MT={step:1,run:0,items:0,missRun:0,bag:[],last:0,k:9,spots:[],done:false,phase:'play',picked:0,again:false,nums:null,counting:0,timers:[]}}
mtReset();
function shuffle(a){var b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=b[i];b[i]=b[j];b[j]=t}return b}
function bagNext(){var ks=STEPS[MT.step].ks;if(!MT.bag.length||MT.bag._step!==MT.step){MT.bag=shuffle(ks);MT.bag._step=MT.step;
  if(MT.bag.length>1&&MT.bag[MT.bag.length-1]===MT.last){var t=MT.bag[0];MT.bag[0]=MT.bag[MT.bag.length-1];MT.bag[MT.bag.length-1]=t}}
 var k=MT.bag.pop();MT.bag._step=MT.step;return k}
function mode(){return STEPS[MT.step].mode}
function numsOn(){return MT.nums==null?mode()==='hide':MT.nums}
function clearTimers(){(MT.timers||[]).forEach(function(t){clearTimeout(t)});MT.timers=[]}
function mtNew(){
 clearTimers();
 if(!MT.again){MT.k=bagNext()}
 MT.again=false;MT.last=MT.k;MT.done=false;MT.picked=0;MT.counting=0;
 MT.spots=[];for(var i=0;i<10;i++)MT.spots.push(i<MT.k);
 MT.phase=mode()==='hide'?'ask':'play';MT.tilesShown=false;
 try{if(typeof MATH==='object'){MATH.unit='maketen';MATH.msg='';MATH.credited=false;MATH.missed=false}}catch(e){}
 mtDraw();
}
function lit(){var n=0;for(var i=0;i<10;i++)if(MT.spots[i])n++;return n}
function success(first){MT.items++;if(first){MT.run++;MT.missRun=0}
 if(MT.run>=4&&MT.items>=6&&MT.step<6){MT.step++;MT.run=0;MT.items=0;MT.bag=[]}}
function finish(){MT.done=true;try{if(typeof mathYes==='function')mathYes()}catch(e){}try{if(typeof mathCredit==='function')mathCredit('notice')}catch(e){}}
function mtTap(i){
 if(MT.done||MT.phase!=='play')return;
 if(i<MT.k)return; /* the first group was already there */
 if(MT.spots[i]){MT.spots[i]=false;tone(Math.max(0,lit()-1));mtDraw();return} /* put back only this one */
 MT.spots[i]=true;tone(lit()-1);
 if(lit()===10){success(true);finish()}
 mtDraw();
}
function mtPick(n){
 if(MT.phase!=='ask')return;
 var h=10-MT.k;MT.picked=n;
 if(n===h){for(var i=MT.k;i<10;i++)MT.spots[i]=true;MT.phase='lifted';var first=(MT.missRun===0);success(first);if(!first)MT.missRun=0;finish();mtDraw();return} /* N1 (Pi): a correct replay is not a first-time win, but it ends the in-a-row miss streak */
 /* miss: lift the cloth and count the hidden lamps together, one by one (well under 3 changes a second) */
 try{if(typeof MATH==='object')MATH.missed=true}catch(e){}
 MT.missRun++;MT.run=0;MT.items++;
 if(MT.missRun>=2&&MT.step>1){MT.step--;MT.items=0;MT.bag=[];MT.missRun=0}
 MT.phase='counting';MT.counting=0;mtDraw();
 var gap=reduced()?0:700;
 for(var j=MT.k;j<10;j++)(function(j,d){MT.timers.push(setTimeout(function(){MT.spots[j]=true;MT.counting++;tone(j);if(j===9){MT.phase='lifted';MT.done=true;MT.again=true;try{if(typeof mathCredit==='function')mathCredit('retry')}catch(e){}}mtDraw()},d))})(j,gap*(j-MT.k+1));
}
function dots5(n){var s='',i,x,y;for(i=0;i<n;i++){x=8+(i%5)*10;y=i<5?8:20;s+='<circle cx="'+x+'" cy="'+y+'" r="3.6"/>'}
 return '<svg viewBox="0 0 56 28" width="56" height="28" aria-hidden="true" fill="currentColor">'+s+'</svg>'}
function choices(h){var lo=Math.max(1,Math.min(h-1,7));return [lo,lo+1,lo+2]}
/* QA 2026-12-10 (council2 5cd33b4, Medium): the three tiles were always ascending, so for 2-8 hidden the right answer sat in the
   middle every time. Each new ask now deals them in a shuffled order (the file's own Math.random shuffle); a redraw of the same
   ask (resize, language change) keeps the order it already showed. Same three numbers, still never 0 or 10. */
var TILES={h:0,order:null};
function tileOrder(h){if(TILES.order&&TILES.h===h&&MT.phase==='ask'&&MT.tilesShown)return TILES.order;
 TILES.h=h;TILES.order=shuffle(choices(h));MT.tilesShown=true;return TILES.order}
function cellSVG(i){
 var on=!!MT.spots[i],first=i<MT.k;
 if(!on)return '<circle class="mt-empty" cx="0" cy="0" r="9" fill="none" stroke="#e6b454" stroke-width="1.4" stroke-dasharray="3 3" opacity=".55"/>';
 if(first)return '<g class="mt-fly mt-a"><ellipse cx="0" cy="-3.6" rx="5.6" ry="3.6" fill="#d9c9a8" opacity=".7"/><circle cx="0" cy="2" r="7.2" fill="'+GOLD+'"/><circle cx="0" cy="2" r="11" fill="'+GOLD+'" opacity=".22"/></g>';
 return '<g class="mt-fly mt-b"><ellipse cx="0" cy="-3.6" rx="5.6" ry="3.6" fill="#d9c9a8" opacity=".7"/><circle cx="0" cy="2" r="6.4" fill="'+BLUE+'"/><circle class="mt-ring" cx="0" cy="2" r="10.6" fill="none" stroke="'+RING+'" stroke-width="2"/></g>';
}
function countRow(){var a=MT.k,b=lit()-MT.k,s='',i;
 if(MT.phase==='ask')b=0;
 s+='<span class="mt-grp mt-grp-a" aria-label="'+esc(tt('first group'))+'">';for(i=0;i<a;i++)s+='<i></i>';s+='</span>';
 if(b>0){s+='<span class="mt-brace" aria-hidden="true"></span><span class="mt-grp mt-grp-b" aria-label="'+esc(tt('second group'))+'">';for(i=0;i<b;i++)s+='<i class="ring"></i>';s+='</span>'}
 return s}
function eq(){if(!numsOn())return '';var a=num(MT.k),b=lit()-MT.k;
 if(MT.phase==='ask')return a+' + ? = '+num(10);
 if(lit()===10)return a+' + '+num(10-MT.k)+' = '+num(10);
 return b>0?a+' + '+num(b):a}
function css(){if($('c2numcss'))return;var s=document.createElement('style');s.id='c2numcss';s.textContent=[
 '#math .ff132-jar-wrap.mt-wrap{position:relative;padding-left:10px;padding-right:10px}',
 /* calm meter T-fireflies: the jar toy wants 56 px cells at 390. The jar grows 10 px past the card padding on phones (<=480) so 5 cells of 56+ px still sit inside the jar walls (live v203 had 56 px cells that overflowed it by 28 px). */
 '@media (max-width:480px){#math .ff132-jar-wrap.mt-wrap{margin-left:-10px;margin-right:-10px}}',
 /* live v203 at 390: 5 x 56 px cells overflow the jar by 28 px; keep every cell inside the jar */
 '#math .ff132-grid.mt-grid{grid-template-columns:repeat(5,minmax(48px,1fr));gap:4px}',
 '#math .mt-grid .ff132-cell.mt-cell{min-width:48px;min-height:48px}',
 '#math .mt-cloth{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:visible}',
 '#math .mt-cloth path{fill:#c9b48f;stroke:#7a6347;stroke-width:2.5}',
 '#math .mt-cloth .mt-weave{fill:none;stroke:#a88f66;stroke-width:1;opacity:.6}',
 '#math .mt-lift{animation:mtlift .9s ease both}@keyframes mtlift{from{opacity:1}to{opacity:0}}',
 '#math .mt-glow{animation:mtglow .9s ease both}@keyframes mtglow{from{opacity:.2}to{opacity:1}}',
 '#math .mt-count{display:flex;align-items:center;justify-content:center;gap:6px;min-height:18px;margin:8px 0 4px}',
 '#math .mt-grp{display:flex;gap:6px}',
 '#math .mt-grp i{display:block;width:12px;height:12px;border-radius:50%;background:'+GOLD+'}',
 '#math .mt-grp i.ring{background:'+BLUE+';box-shadow:0 0 0 2px var(--card,#fffdf8),0 0 0 4px '+BLUE+'}',
 '#math .mt-brace{display:block;width:14px;height:22px;margin:0 6px;border:2px solid currentColor;border-width:0 0 0 2px;border-radius:8px 0 0 8px;opacity:.7}',
 '#math .mt-ask{font:600 1.1rem/1.4 Georgia,serif;text-align:center;margin:10px 0 4px}',
 '#math .mt-tiles{display:flex;gap:12px;justify-content:center;margin:8px 0}',
 '#math .mt-tiles button{min-width:72px;min-height:72px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:700 1.5rem/1 system-ui,sans-serif;padding:6px 8px}',
 '#math .mt-tiles button svg{color:#8a5a00}',
 '#math .mt-eq{text-align:center;font:600 1.4rem/1.4 system-ui,sans-serif;min-height:1.4em;direction:ltr}',
 '#math .mt-msg{text-align:center;min-height:1.3em}',
 /* the shared green .p button measured 4.48:1 in Night (C9); a slightly deeper green for this one */
 '#math button.p[data-mt-again]{background:#3b6548;border-color:#3b6548;color:#fff}',
 '#math .hubtile .mt-age{display:block;font:600 .8rem/1.2 system-ui,sans-serif;margin-top:2px;opacity:.9}',
 '@media (prefers-reduced-motion: reduce){#math .mt-lift,#math .mt-glow{animation:none!important}}',
 /* Star Count groups */
 '#math .scg-row{display:flex;align-items:flex-start;justify-content:center;gap:10px;margin:8px 0 4px}',
 '#math .scg-grp{display:flex;flex-direction:column;align-items:center;gap:4px}',
 '#math .scg-dots{display:flex;gap:6px;min-height:16px}',
 '#math .scg-dots i{display:block;width:12px;height:12px;border-radius:50%;background:'+GOLD+'}',
 '#math .scg-dots i.ring{background:'+BLUE+';box-shadow:0 0 0 2px var(--card,#fffdf8),0 0 0 4px '+BLUE+'}',
 '#math .scg-lbl{font:600 .85rem/1.2 system-ui,sans-serif}',
 '#math .scg-eq{text-align:center;font:600 1.4rem/1.4 system-ui,sans-serif;direction:ltr;margin:6px 0}'
].join('');document.head.appendChild(s)}
function mtDraw(){
 var el=$('math');if(!el)return;css();
 var cells='';for(var i=0;i<10;i++){var on=!!MT.spots[i],first=i<MT.k;
  var lab=tt('Firefly {n}',{n:String(i+1)});
  cells+='<button type="button" class="ff132-cell mt-cell'+(on?(first?' a':' b'):'')+((MT.phase==='counting'||MT.phase==='lifted')&&i>=MT.k?' mt-glow':'')+'" data-mt="'+i+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+esc(lab)+'"><svg viewBox="-16 -16 32 32" width="40" height="40" aria-hidden="true">'+cellSVG(i)+'</svg></button>'}
 var ask='',tiles='',msg='';
 if(MT.phase==='ask'){ask='<p class="mt-ask">'+esc(tt('How many are hiding?'))+'</p>';
  tiles='<div class="mt-tiles" role="group" aria-label="'+esc(tt('How many are hiding?'))+'">'+tileOrder(10-MT.k).map(function(n){return '<button type="button" data-mt-pick="'+n+'" aria-label="'+n+'">'+dots5(n)+'<span>'+num(n)+'</span></button>'}).join('')+'</div>'}
 if(MT.phase==='counting'||(MT.phase==='lifted'&&MT.again))msg=tt("Let's look together.");
 else if(MT.done)msg=tt('Yes. {a} and {b} make 10.',{a:String(MT.k),b:String(10-MT.k)});
 else if(MT.phase==='play')msg=tt('Make ten in the jar.');
 var fact=MT.done?'<p class="soft toy132-fact">'+esc(tt('Two groups can make ten: 7 and 3, 6 and 4, 5 and 5.'))+'</p>':'';
 var again=(MT.done&&MT.phase!=='counting')?'<p><button type="button" class="p toy132-again" data-mt-again="1">'+esc(tt('Another jar'))+'</button></p>':'';
 var numsBtn=MT.phase==='play'||MT.done?'<div class="toy132-row"><button type="button" class="ff132-nums" data-mt-nums="1" aria-pressed="'+(numsOn()?'true':'false')+'">'+esc(numsOn()?tt('Hide numbers'):tt('Show numbers'))+'</button></div>':'';
 var jar='<div class="ff132-jar-wrap mt-wrap'+(reduced()?' toy132-reduced':'')+'" role="group" aria-label="'+esc(tt('Fireflies Make Ten'))+'">'+
  '<svg class="ff132-frame" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="240" fill="#120E18"/><ellipse cx="100" cy="228" rx="70" ry="10" fill="#1C1624" opacity=".9"/><path d="M54 40h92" stroke="#72583f" stroke-width="3" fill="none"/><g class="ff132-lid"><path d="M58 40c0-10 10-16 42-16s42 6 42 16" fill="#d9b27a" stroke="#72583f" stroke-width="2.2" stroke-linejoin="round"/><rect x="86" y="18" width="28" height="10" rx="3" fill="#e6b454" stroke="#72583f" stroke-width="1.6"/></g><path d="M48 40c-6 22-8 48-8 84 0 36 26 64 60 64s60-28 60-64c0-36-2-62-8-84z" fill="#1a2430" stroke="#8aa0a8" stroke-width="2.4" opacity=".92"/></svg>'+
  '<div class="ff132-grid mt-grid">'+cells+'</div></div>';
 var title=tt('Fireflies Make Ten');
 var shell=typeof mathShell==='function'?mathShell(esc(title),''):'<div class="card math-card"><h2>'+esc(title)+'</h2></div>';
 el.innerHTML=shell.replace(/<\/div>\s*$/,'')+fact+'<div class="toy132-stage">'+jar+'</div>'+ask+tiles+
  '<div class="mt-count" aria-hidden="true">'+countRow()+'</div><p class="mt-eq" dir="ltr">'+esc(eq())+'</p><p class="mt-msg" role="status" aria-live="polite">'+esc(msg)+'</p>'+numsBtn+again+'</div>';
 el.querySelectorAll('[data-mt]').forEach(function(b){b.onclick=function(){mtTap(+b.getAttribute('data-mt'))}});
 el.querySelectorAll('[data-mt-pick]').forEach(function(b){b.onclick=function(){mtPick(+b.getAttribute('data-mt-pick'))}});
 var ag=el.querySelector('[data-mt-again]');if(ag)ag.onclick=function(){mtNew()};
 var nb=el.querySelector('[data-mt-nums]');if(nb)nb.onclick=function(){MT.nums=!numsOn();mtDraw()};
 if(MT.phase==='ask')cloth(el,false);
 else if(MT.phase==='counting'&&MT.counting===0)cloth(el,true);
}
/* ONE cloth over exactly the unlit slots (one path, rows bridged so it reads as one piece of cloth). */
function cloth(el,lifting){
 var wrap=el.querySelector('.mt-wrap'),grid=el.querySelector('.mt-grid');if(!wrap||!grid)return;
 var wr=wrap.getBoundingClientRect(),rows={},i,c,r;
 for(i=MT.k;i<10;i++){c=grid.querySelector('[data-mt="'+i+'"]');if(!c)continue;r=c.getBoundingClientRect();var key=Math.round(r.top);
  if(!rows[key])rows[key]={l:r.left,r:r.right,t:r.top,b:r.bottom};else{rows[key].l=Math.min(rows[key].l,r.left);rows[key].r=Math.max(rows[key].r,r.right)}}
 var ks=Object.keys(rows).map(Number).sort(function(a,b){return a-b}),pad=4,d='',weave='';
 var rect=function(l,t,rr,b){l-=wr.left+pad;rr-=wr.left-pad;t-=wr.top+pad;b-=wr.top-pad;var k=10;
  return 'M'+(l+k)+' '+t+'H'+(rr-k)+'Q'+rr+' '+t+' '+rr+' '+(t+k)+'V'+(b-k)+'Q'+rr+' '+b+' '+(rr-k)+' '+b+'H'+(l+k)+'Q'+l+' '+b+' '+l+' '+(b-k)+'V'+(t+k)+'Q'+l+' '+t+' '+(l+k)+' '+t+'Z'};
 ks.forEach(function(k){var q=rows[k];d+=rect(q.l,q.t,q.r,q.b);for(var y=q.t+12;y<q.b-6;y+=10)weave+='M'+(q.l-wr.left+6)+' '+(y-wr.top)+'H'+(q.r-wr.left-6)});
 if(ks.length===2){var a=rows[ks[0]],b=rows[ks[1]];d+=rect(Math.max(a.l,b.l),a.b-12,Math.min(a.r,b.r),b.t+12)}
 var svg='<svg class="mt-cloth'+(lifting?' mt-lift':'')+'" data-mt-cloth="1" width="'+wr.width+'" height="'+wr.height+'" aria-hidden="true"><path d="'+d+'"/><path class="mt-weave" d="'+weave+'"/></svg>';
 wrap.insertAdjacentHTML('beforeend',svg);
 if(lifting){var s=wrap.querySelector('.mt-cloth');MT.timers.push(setTimeout(function(){if(s&&s.parentNode)s.remove()},reduced()?0:900))}
}
function tidyTiles(){
 var grid=document.querySelector('#math .math-units');if(!grid)return;
 var t=grid.querySelector('[data-math="ten"]');if(t)t.remove();
 var f=grid.querySelector('[data-math="fireflies"]');
 if(f&&!f.querySelector('.mt-age')){var sm=f.querySelector('small');var tag='<span class="mt-age">'+esc(tt('Ages 4+'))+'</span>';if(sm)sm.insertAdjacentHTML('afterend',tag);else f.insertAdjacentHTML('beforeend',tag);css()}
}

/* ---------------- B. Star Count groups ---------------- */
var GROUPS={dipper:{a:[3,4,5,6],b:[0,1,2]},cas:{a:[0,1],b:[2,3,4]}};
var scCredited='';
function scState(){try{return root.StarCount132&&root.StarCount132.state()}catch(e){return null}}
function scDecorate(){
 var el=$('math');if(!el||typeof MATH!=='object'||MATH.unit!=='stars')return;
 var st=scState();if(!st)return;var fig=el.querySelector('.sc132-fig');if(!fig)return;
 var sig=st.id+'|'+st.lit.join('');if(fig.getAttribute('data-scg')===sig&&el.querySelector('.scg-row,.scg-eq'))return;
 css();
 var G=GROUPS[st.id]||null;
 fig.querySelectorAll('g.sc132-star').forEach(function(g){var i=+g.getAttribute('data-i');var c=g.querySelector('circle');
  var old=g.querySelector('.scg-ring');if(old)old.remove();g.removeAttribute('data-scg-grp');
  if(!G||!st.lit[i]||!c)return;var inB=G.b.indexOf(i)>=0;g.setAttribute('data-scg-grp',inB?'b':'a');
  if(inB){c.setAttribute('fill',BLUE);c.setAttribute('opacity','1');c.setAttribute('r','3.4');
   var ring=document.createElementNS('http://www.w3.org/2000/svg','circle');ring.setAttribute('class','scg-ring');ring.setAttribute('cx',c.getAttribute('cx'));ring.setAttribute('cy',c.getAttribute('cy'));ring.setAttribute('r','6.2');ring.setAttribute('fill','none');ring.setAttribute('stroke',RING);ring.setAttribute('stroke-width','1.4');g.appendChild(ring)}
  else{c.setAttribute('fill',GOLD);c.setAttribute('opacity','1');c.setAttribute('r','3.8')}});
 fig.setAttribute('data-scg',sig);
 el.querySelectorAll('.scg-row,.scg-eq').forEach(function(n){n.remove()});
 var cnt=el.querySelector('.toy132-count');
 var n=st.lit.filter(Boolean).length,total=st.lit.length;
 if(G&&cnt){
  /* count what is drawn: the stars carrying each group mark */
  var la=fig.querySelectorAll('g.sc132-star[data-scg-grp="a"]').length,lb=fig.querySelectorAll('g.sc132-star[data-scg-grp="b"]').length;
  var dA='',dB='',i;for(i=0;i<la;i++)dA+='<i></i>';for(i=0;i<lb;i++)dB+='<i class="ring"></i>';
  cnt.style.display='none';
  cnt.insertAdjacentHTML('afterend','<div class="scg-row" data-scg-row="1"><div class="scg-grp"><div class="scg-dots">'+dA+'</div><span class="scg-lbl">'+esc(tt('first group'))+'</span></div><span class="mt-brace" aria-hidden="true" style="height:30px"></span><div class="scg-grp"><div class="scg-dots">'+dB+'</div><span class="scg-lbl">'+esc(tt('second group'))+'</span></div></div>');
  if(n===total&&la===G.a.length&&lb===G.b.length){
   el.querySelector('.scg-row').insertAdjacentHTML('afterend','<p class="scg-eq" dir="ltr">'+num(la)+' + '+num(lb)+' = '+num(la+lb)+'</p>');
  }
 }else if(cnt&&n===total&&total>0){cnt.insertAdjacentHTML('afterend','<p class="scg-eq" dir="ltr">'+num(total)+'</p>')}
 if(n===total&&total>0){if(scCredited!==sig){scCredited=sig;try{MATH.credited=false;if(typeof mathCredit==='function')mathCredit('notice')}catch(e){}}}
}

/* ---------------- wraps ---------------- */
function install(){
 wrapG(root,'mathOpen','_lpC2numOpen',function(prev){return function(unit){
   if(unit==='fireflies'||unit==='ten'||unit==='maketen'){mtReset();try{MATH.unit='maketen';MATH.round=0;MATH.msg=''}catch(e){}return mtNew()}
   clearTimers();
   var r=prev.apply(this,arguments);try{tidyTiles();scDecorate()}catch(e){}return r}});
 wrapG(root,'renderMath','_lpC2numRender',function(prev){return function(){
   if(typeof MATH==='object'&&MATH.unit==='maketen')return mtDraw();
   var r=prev.apply(this,arguments);try{tidyTiles();scDecorate()}catch(e){}return r}});
 if(typeof RENDER==='object'&&RENDER)wrapG(RENDER,'math','_lpC2numRENDER',function(prev){return function(){
   if(typeof MATH==='object'&&MATH.unit==='maketen')return mtDraw();
   var r=prev.apply(this,arguments);try{tidyTiles();scDecorate()}catch(e){}return r}});
}
function watch(){var el=$('math');if(!el||watch._on||typeof MutationObserver!=='function')return;watch._on=1;
 new MutationObserver(function(){try{tidyTiles();scDecorate()}catch(e){}}).observe(el,{childList:true,subtree:true})}
root.C2NUM={state:function(){return JSON.parse(JSON.stringify({step:MT.step,k:MT.k,phase:MT.phase,lit:lit(),done:MT.done}))},groups:GROUPS};
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){install();watch()});else watch();
root.addEventListener('load',function(){install();watch();tidyTiles()});
document.addEventListener('visibilitychange',function(){if(document.hidden)clearTimers()});
})(typeof window!=='undefined'?window:this);
