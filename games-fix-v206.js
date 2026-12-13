// games-fix v206 (test copy, NOT for ship): Professor Pi games audit 2026-12-12 quick fixes, on live 0a60907 (r23).
// 1) Syllable Sprint level buttons: unselected buttons were ink-on-navy (1.14:1 in Warm). Give them the card's cream text.
// 2) Word Scramble Practice: after Skip or a correct word, v19's arScrShow wrote the Challenge score line. Practice keeps 'Untimed word practice'.
// 3) Lamp Math level 3: 12-6 leaves the within-10 range. Swap it for 10-6, and keep every level-3 answer choice within 0..10.
//    RC2 (Pi 2026-12-13): the same 0..10 clamp runs for every Lamp Math level, so level 2 (4+6=10) no longer offers 11.
// 4) Duet: duetGo's delayed 'Your turn!' writes hit null after switching to the Word tab. Null guards at the source.
// Unique mark: _lpGamesFix206. No wording added. No voices or sounds touched.
(function(){
'use strict';
if(window._lpGamesFix206)return;window._lpGamesFix206=1;
var MARK='_lpGamesFix206';

// ---------- 1) Syllable Sprint level buttons ----------
try{
 var st=document.createElement('style');st.id='gf206syl';
 st.textContent='#arcade .glv button[onclick^="SP.lv="]:not(.p),#arcade .glv button[onclick^="SP.lv="]:not(.p) small{color:#f6efe0}'+
  '#arcade .glv button[onclick^="SP.lv="].p,#arcade .glv button[onclick^="SP.lv="].p small{color:#1b1f38}';
 document.head.appendChild(st);
}catch(e){}

// ---------- 2) Word Scramble Practice status ----------
function scrPractice206(){
 try{
  if(typeof AR==='undefined'||AR.v!=='scr')return;
  if(typeof pPractice71!=='function'||!pPractice71())return;
  var t=document.getElementById('scrt');
  if(t)t.textContent=gT('Untimed word practice');
 }catch(e){}
}
try{
 if(typeof arScrShow==='function'&&!arScrShow[MARK]){
  var sh=arScrShow;
  arScrShow=function(){var r=sh.apply(this,arguments);scrPractice206();return r};
  arScrShow[MARK]=1;arScrShow._gf206prev=sh;
 }
 if(typeof arScrStart==='function'&&!arScrStart[MARK]){
  var ss=arScrStart;
  arScrStart=function(){var r=ss.apply(this,arguments);scrPractice206();return r};
  arScrStart[MARK]=1;arScrStart._gf206prev=ss;
 }
}catch(e){}

// ---------- 3) Lamp Math level 3 within 10 ----------
function lmFix206(){
 try{
  var s=(typeof L61!=='undefined')&&L61.s;
  if(!s||s.k!=='lm')return; // RC2: every Lamp Math level (L2 offered 11 on 4+6)
  if(Array.isArray(s.deck))for(var i=0;i<s.deck.length;i++){var p=s.deck[i];if(Array.isArray(p)&&p[0]===12&&p[1]===6)s.deck[i]=[10,6];}
  if(s.a>10){ // a round already dealt from the old deck
   s.a=10;if(s.b>s.a)s.b=s.a;s.answer=s.a-s.b;
   var ns=[s.answer];for(var d=1;ns.length<4;d++){if(s.answer-d>=0)ns.push(s.answer-d);if(ns.length<4)ns.push(s.answer+d)}
   s.options=l61Mix(ns);
  }
  if(Array.isArray(s.options)&&s.options.some(function(v){return v>10||v<0})){
   var o=[s.answer],k;
   for(k=1;o.length<4&&k<=10;k++){if(s.answer-k>=0)o.push(s.answer-k);if(o.length<4&&s.answer+k<=10)o.push(s.answer+k)}
   s.options=l61Mix(o);
  }
 }catch(e){}
}
try{
 if(typeof l61Start==='function'&&!l61Start[MARK]){
  var ls=l61Start;
  l61Start=function(){var r=ls.apply(this,arguments);lmFix206();if(L61.s&&L61.s.k==='lm')l61Render();return r}; // RC2: redraw L2 first round after clamp
  l61Start[MARK]=1;l61Start._gf206prev=ls;
 }
 if(typeof l61Round==='function'&&!l61Round[MARK]){
  var lr=l61Round;
  l61Round=function(){var s=L61.s;if(s&&s.k==='lm'&&s.lv===3)lmFix206();var r=lr.apply(this,arguments);lmFix206();return r};
  l61Round[MARK]=1;l61Round._gf206prev=lr;
 }
}catch(e){}

// ---------- 4) Duet delayed 'Your turn!' null guards ----------
try{
 if(typeof duetGo==='function'&&!duetGo[MARK]){
  duetGo=function(){
   GM.duet={kid:null,grown:null};
   var res=document.getElementById('dres');if(res)res.textContent='';
   if((GM.dk||'mel')==='mel'){
    var base=melSeq(MEL[1]),c=ac();if(!c)return;
    var hard=base.concat(melSeq(MEL[6]).slice(0,6));
    MS.dk={seq:base,i:0,err:0,lock:1,L:MEL[1]};MS.dg={seq:hard,i:0,err:0,lock:1,L:MEL[6]};
    var d1=melPlay('dk',base,c.currentTime+.2),d2=melPlay('dg',hard,c.currentTime+.6+d1);
    var fk=document.getElementById('mfb_dk'),fg=document.getElementById('mfb_dg');
    if(fk)fk.textContent='Listen\u2026';if(fg)fg.textContent='Wait, then listen\u2026';
    later(function(){if(MS.dk)MS.dk.lock=0;var f=document.getElementById('mfb_dk');if(f)f.textContent='Your turn!'},(d1+.4)*1000);
    later(function(){if(MS.dg)MS.dg.lock=0;var f=document.getElementById('mfb_dg');if(f)f.textContent='Your turn!'},(d1+d2+.9)*1000);
   }else if(GM.dpair&&GM.dpair[0]&&GM.dpair[1]){ladStart('dk',GM.dpair[0]);ladStart('dg',GM.dpair[1])} // Word halves not drawn yet (games-data still loading): nothing to restart
  };
  duetGo[MARK]=1;
 }
}catch(e){}
// ---------- 5) RC2: Duet Word tab, Back during the games-data wait (v27.js:116 null innerHTML) ----------
// duetRender is async on the Word tab: it draws the card, awaits gdata(), then writes #dh_k/#dh_g. If the kid taps
// Back to Games (or leaves Duet) meanwhile, those halves are gone and the write throws. v71 wraps duetRender and
// closes over v27's function, so a plain wrapper cannot get between the await and the write. This wrap replaces
// duetRender with the same code (copied from v27.js:112-116), plus: after the await, return if the kid has left Duet,
// #dh_k (or #dh_g) is gone, or the kid switched to the Melody tab. The v71 wrapper's only after-step is
// pDecorate71('games'), which this wrap runs itself after the render. Melody tab: the previous function, unchanged.
// Unique mark: _lpGamesFix206DuetLoad.
try{
 if(typeof duetRender==='function'&&!duetRender._lpGamesFix206DuetLoad){
  var prevDR=duetRender;
  var dr=async function(){
   var kind=GM.dk||'mel';
   if(kind==='mel')return prevDR.apply(this,arguments);
 $('games').innerHTML=gCard('👫 Duet',`<p>${[['mel','🎹 Melody'],['lad','🪜 Word']].map(([k,n])=>`<button class="${kind===k?'p':''}" onclick="GM.dk='${k}';RENDER.games()">${n}</button>`).join(' ')}</p>
 <p class="soft">One device, two players. The grown-up half is upside down so you can sit facing each other. Same round, harder for the grown-up.</p>
 <div class="duet"><div class="dhalf flip" id="dh_g"></div><div class="dhalf" id="dh_k"></div></div><p><button class="bigbtn p" onclick="duetGo()">▶ Start round</button></p><p id="dres" class="gfb"></p>${gBack}`);
   GM.duet={kid:null,grown:null};
   var d=await gdata();
   if(GM.v!=='duet'||!$('dh_k')||!$('dh_g')||(GM.dk||'mel')!=='lad'){try{if(typeof pDecorate71==='function')pDecorate71('games')}catch(e){}return} // RC2 guard
   var k=d.ladders.filter(x=>x.tier==='kid'),g=d.ladders.filter(x=>x.tier==='grown');const r=Math.floor(Math.random()*k.length);GM.dpair=[k[r],g[r%g.length]];$('dh_k').innerHTML='<p><b>🧒 Kid</b></p>'+ladPanel('dk',GM.dpair[0]);$('dh_g').innerHTML='<p><b>🧑 Grown-up</b></p>'+ladPanel('dg',GM.dpair[1]);ladStart('dk',GM.dpair[0]);ladStart('dg',GM.dpair[1]);
   try{if(typeof pDecorate71==='function')pDecorate71('games')}catch(e){}
  };
  dr._lpGamesFix206DuetLoad=1;dr._gf206prev=prevDR;
  duetRender=dr;
 }
}catch(e){}
})();
