// Endless modes (U17 test copy, base 77211f54). One shared engine; a calm "Keep going" choice on each included
// learning game. Content is generated in code or drawn from a shuffle bag of the app's own content. No timer,
// countdown, round number, score, stars, streak or "you missed". Pi's gentle ladder (council_plan_math_review 2.6): rest offer after 12 items, 6 at bedtime.
// Wrap-only, loads last. Each wrap has its own unique mark and keeps a _lpPrev link; marks are looked for through the
// whole chain (LESSONS 40, 45). No saver: Endless keeps its helper counters in memory only and writes no storage.
// No requests, no new audio (existing correct chime only), no voices, no emoji, code-drawn art. EN only for now:
// Spanish is frozen, drafts in /workspace/audit-endless/es-drafts.json.
(function(root){
'use strict';
var M_RG='_lpE205rg', M_SH='_lpE205sh';
var REST_DAY=12, REST_BED=6, UP_RUN=4, UP_MIN=6, STRETCH=6;
 /* UP_MIN=6 is an intentional settle-in (Pi, council review 2.6 and VERIFY_endless_b903799). A child stays on
    a step until they have solved at least 6 items there, even if they already have 4 first-try successes in a
    row (after 4 first-tries, atStep is only 4, so two more first-tries are needed). Climb only when
    run>=UP_RUN AND atStep>=UP_MIN. This is not a leftover and must not be lowered to match the 4-win run alone. */
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
function $(id){return document.getElementById(id)}
function T(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lang(){try{return typeof LANG==='string'?LANG:'en'}catch(e){return 'en'}}
function rnd(n){return Math.floor(Math.random()*n)}
function pick(a){return a[rnd(a.length)]}
function mix(a){var b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=rnd(i+1);t=b[i];b[i]=b[j];b[j]=t}return b}
/* Bedtime = Bedtime glow or candle, or the night look (lampThemeDark76, the same night test v76/v199 use). */
function bedtime(){try{if(document.body.classList.contains('bedtime')||document.body.classList.contains('candle'))return true}catch(e){}try{if(typeof lampThemeDark76==='function'&&lampThemeDark76())return true}catch(e){}return false}

/* ---------- no storage ----------
   Pi, 2026-12-06 (council_plan_math_review 2.6): helper counters live in memory only and reset on leaving.
   Endless writes nothing: no lamp_games / lamp_arcade / lamp_sprint, no new key. */

/* ---------- code-drawn art (original; no emoji) ---------- */
var COL=['#e6b454','#c45a3a','#3d6a62','#7a5ea8','#4f7fb8'];
var SHP=['circle','square','triangle','diamond','star'];
var INK='#4a3b2e';
function shapePath(k,c){
 if(k==='circle')return '<circle cx="50" cy="50" r="27" fill="'+c+'" stroke="'+INK+'" stroke-width="2.5"/>';
 if(k==='square')return '<rect x="25" y="25" width="50" height="50" rx="5" fill="'+c+'" stroke="'+INK+'" stroke-width="2.5"/>';
 if(k==='triangle')return '<path d="M50 21 L79 75 H21Z" fill="'+c+'" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/>';
 if(k==='diamond')return '<path d="M50 18 L80 50 L50 82 L20 50Z" fill="'+c+'" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/>';
 var p=[],i,a,r;for(i=0;i<10;i++){a=Math.PI/5*i-Math.PI/2;r=i%2?13:31;p.push((i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(52+r*Math.sin(a)).toFixed(1))}
 return '<path d="'+p.join(' ')+'Z" fill="'+c+'" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/>';
}
function tokSVG(t,size){return '<svg class="e205tok" data-tok="'+t.s+'-'+t.c+'" viewBox="0 0 100 100" width="'+(size||56)+'" height="'+(size||56)+'" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/>'+shapePath(t.s,COL[t.c])+'</svg>'}
function tokName(t){return t.s+'-'+t.c}
function lampSVG(lit){return '<svg class="e205lamp" data-lit="'+(lit?1:0)+'" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff2d8" stroke="#72583f" stroke-width="1.5"/>'+
 (lit?'<circle cx="20" cy="21" r="12" fill="#f4cf74" opacity=".55"/><path d="M20 9 Q27 18 20 30 Q13 18 20 9Z" fill="#e6a33a" stroke="#8a5a1c" stroke-width="1.4"/>'
     :'<path d="M20 9 Q27 18 20 30 Q13 18 20 9Z" fill="none" stroke="#8b7a66" stroke-width="1.6" stroke-dasharray="3 2"/>')+'</svg>'}
function lampArt(lit){var a='';try{if(typeof l61Art==='function')a=l61Art('lamp')}catch(e){}if(!a)return lampSVG(lit);return '<span class="l61lamp e205lamp'+(lit?'':' e205sleep')+'" data-lit="'+(lit?1:0)+'">'+a+'</span>'}
function lamps(n,dim){var h='',i,k=0;for(i=0;i<n;i++){var lit=!(dim&&i>=n-dim);h+='<span class="e205l1">'+lampArt(lit)+(lit?'<i class="e205n">'+(++k)+'</i>':'')+'</span>'}return '<span class="e205lamps" data-n="'+n+'">'+h+'</span>'}
function cardBack(){return '<svg viewBox="0 0 100 100" width="60" height="60" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#e9dcc3" stroke="#72583f" stroke-width="2"/><g fill="#b59a72"><circle cx="50" cy="30" r="5"/><circle cx="33" cy="60" r="5"/><circle cx="67" cy="60" r="5"/></g></svg>'}

/* ---------- content sources ---------- */
var BLOCK={kill:1,dead:1,die:1,dies:1,died:1,gun:1,guns:1,war:1,hate:1,sex:1,damn:1,hell:1,drug:1,beer:1,wine:1,bomb:1,shot:1,gut:1,guts:1,bum:1,butt:1,fart:1,poop:1,pee:1,nude:1,kiss:1,ugly:1,dumb:1,fat:1,jail:1,rob:1,stab:1,cop:1,cops:1,lie:1,lies:1,liar:1,sin:1,god:1,gods:1,rum:1,pot:1,pub:1,bar:1,bra:1,tit:1,ass:1,cult:1,slay:1,fang:1,dam:1,hag:1,rat:0,arse:1,crap:1,piss:1,porn:1,smut:1,lust:1,sexy:1,drunk:1,wars:1,evil:1,fear:1,fist:1,riot:1,rape:1,slut:1,whip:1,gore:1,toxic:1};
function safeWord(w){return /^[a-z]+$/.test(w)&&!BLOCK[w]}
var GD205=null;
function gd(){if(GD205)return Promise.resolve(GD205);try{if(typeof gdata==='function')return gdata().then(function(d){GD205=d;return d})}catch(e){}
 return fetch('games-data.json').then(function(r){return r.json()}).then(function(d){GD205=d;return d})}
var RIMES=['at','an','ap','ag','am','ad','ig','in','ip','it','id','og','op','ot','ob','ug','un','ub','ud','um','ed','en','et','eg'];
 /* Pi 2026-12-06: drop the gloomier bedtime words (sob, rot, mob) and three less-familiar early-reader words
    that were easy to spare (pun, vat, jot). Families keep the soft, common CVC words that were already there
    (bob/cob/job; cot/dot/got/hot/lot/not; bun/fun/run/sun; bat/cat/hat/...). Filter is only for generated
    rhyme families, not for scramble or ladders. */
 var RIME_SKIP={sob:1,rot:1,mob:1,pun:1,vat:1,jot:1};
function rimeFamilies(d){var fam={},i,w,r;var ws=(d&&d.words3)||[];
 for(i=0;i<ws.length;i++){w=ws[i];if(!safeWord(w)||RIME_SKIP[w]||!/^[bcdfghjklmnprstvwyz][aeiou][bdgmnpt]$/.test(w)||/^w[ao]/.test(w))continue;r=w.slice(1);if(RIMES.indexOf(r)<0)continue;(fam[r]=fam[r]||[]).push(w)}
 for(r in fam)if(fam[r].length<2)delete fam[r];return fam}
function wkItems(){var src=(typeof WK==='object'&&WK.en)||[],out=[];src.forEach(function(s,si){var toks=[],re=/\[([^\]:]+):([npa])\]|([^\[\]]+)/g,m;
 while((m=re.exec(s))){if(m[1])toks.push({w:m[1],k:m[2]});else m[3].split(/\s+/).forEach(function(x){x=x.replace(/[.,!?;:]/g,'');if(x.trim())toks.push({w:x,k:''})})}
 out.push({si:si,toks:toks})});return out}
var WKNAME={n:'noun',p:'pronoun',a:'adjective'};

/* ---------- bag: shuffle, no back-to-back, avoid the last 3 ---------- */
function fromBag(st,key,list,idOf){var b=st.bags[key];if(!b||!b.length){b=mix(list.map(function(_,i){return i}));st.bags[key]=b}
 for(var tries=0;tries<list.length+2;tries++){var i=b.shift();if(b.length===0)st.bags[key]=b=mix(list.map(function(_,k){return k}));var id=idOf(list[i]);
  if(st.last.indexOf(id)<0||list.length<=st.last.length&&st.last[st.last.length-1]!==id)return list[i];b.push(i)}
 return list.filter(function(x){return idOf(x)!==st.last[st.last.length-1]})[0]||list[0]}

/* ---------- the games ---------- */
function numChoices(ans,lo,hi,n){
 /* Pi 2026-12-06 (VERIFY_endless_b903799): at S4/S5, answers 1 and 10 have only four legal neighbours, so the
    random loop alone sometimes stopped at 3 choices (~1 in 3,500). Keep the ±1..3 neighbourhood, then fill any
    leftover from that same list instead of giving up. */
 var s=[ans],tries=0,offs=[-2,-1,1,2,3,-3],i,v;
 while(s.length<n&&tries++<50){v=ans+pick(offs);if(v>=lo&&v<=hi&&s.indexOf(v)<0)s.push(v)}
 for(i=0;i<offs.length&&s.length<n;i++){v=ans+offs[i];if(v>=lo&&v<=hi&&s.indexOf(v)<0)s.push(v)}
 return mix(s)}
var G={
 lm:{title:'Lamp Math',sub:'Count, add and subtract',home:'games',max:4,help:'Let\'s count them together.',gen:function(st){var s=st.step,a,b,n,nc=s<=2?3:4,kind;
  /* Pi 2.6, all within 10: count S1 1-3, S2 1-5, S3 1-7, S4 1-10; add sums <=5, <=7, <=10; take away from <=5, <=7, <=10. No 0 answers. */
  kind=s<=1?'c':s===2?pick(['c','a']):s===3?pick(['c','a','s']):pick(['a','s']);
  var ch=function(n){return numChoices(n,1,10,nc).map(function(v){return {l:String(v),v:v}})};
  if(kind==='c'){n=1+rnd([3,5,7,10,10][s]);return {id:'c'+n,kind:'choice',math:{n:n},prompt:T('How many lamps glow?'),art:lamps(n),ch:ch(n),ok:function(v){return v===n},say:n===1?T('Yes. 1 lamp.'):T('Yes. {n} lamps.',{n:n})}}
  if(kind==='a'){var top=[5,5,5,7,10][s];n=2+rnd(top-1);a=1+rnd(n-1);b=n-a;
   return {id:'a'+a+'+'+b,kind:'choice',math:{n:n,a:a,b:b},prompt:T('How many lamps in all?'),art:lamps(a)+'<b class="e205op">+</b>'+lamps(b),eq:a+' + '+b+' = '+n,ch:ch(n),ok:function(v){return v===n},say:a+' + '+b+' = '+n}}
  var from=s===3?5:pick([7,10]);a=2+rnd(from-1);b=1+rnd(a-1);n=a-b;
  return {id:'s'+a+'-'+b,kind:'choice',math:{n:n,a:a,b:b},prompt:T('{a} lamps. {b} go to sleep. How many still glow?',{a:a,b:b}),art:lamps(a,b),eq:a+' − '+b+' = '+n,ch:ch(n),ok:function(v){return v===n},say:a+' − '+b+' = '+n}}},
 pp:{title:'Pattern Puzzles',sub:'Find what comes next',home:'games',max:4,help:'Look at the first part. It comes again.',gen:function(st){var s=st.step;
  /* Pi 2.6: S1 AB; S2 AAB, ABB; S3 ABC; S4 ABAC, AABC; S5 ABBC, ABCD. At least 2 full cycles, never more than 4 kinds; 3 choices S1-S3, 4 above. */
  var unit=pick([['AB'],['AAB','ABB'],['ABC'],['ABAC','AABC'],['ABBC','ABCD']][s]);
  var letters=unit.replace(/(.)(?=.*\1)/g,'').split('').sort(),shapes=mix(SHP),cols=mix([0,1,2,3,4]),tok={};
  letters.forEach(function(L,i){tok[L]={s:shapes[i],c:cols[i]}});
  var k=rnd(unit.length),seq=[],i;for(i=0;i<unit.length*2+k;i++)seq.push(unit[i%unit.length]);var ans=unit[k];
  var nc=s<=2?3:4,opts=letters.slice();if(opts.length<nc){tok.X={s:shapes[4],c:cols[4]};opts.push('X')}
  var id=unit+':'+seq.length+':'+letters.map(function(L){return tokName(tok[L])}).join(',');
  return {id:id,kind:'choice',unit:unit,prompt:T('What comes next?'),art:'<span class="e205seq">'+seq.map(function(L,i){return '<span class="e205cy'+(i<unit.length?' e205first':'')+'">'+tokSVG(tok[L],seq.length>=5?40:48)+'</span>'}).join('')+'<span class="e205q" aria-label="?">?</span></span>',
   ch:mix(opts).map(function(L){return {l:tokSVG(tok[L],56),v:tokName(tok[L]),aria:tok[L].s}}),ok:function(v){return v===tokName(tok[ans])},say:T('Yes, the pattern goes on.')}}},
 mm:{title:'Memory Match',sub:'Find the picture pairs',home:'games',max:2,gen:function(st){var n=[3,4,6][st.step]||6,faces=[],i;
  var all=[];SHP.forEach(function(sh){COL.forEach(function(c,ci){all.push({s:sh,c:ci})})});faces=mix(all).slice(0,n);
  var cards=mix(faces.concat(faces)).map(function(t,i){return {t:t,up:false,done:false}});
  return {id:'m'+faces.map(tokName).sort().join(','),kind:'memory',prompt:T('Turn over two cards. Find every pair.'),cards:cards,say:T('Every pair found.')}}},
 lad:{title:'Word Ladder',sub:'Change one letter at a time',home:'games',max:3,needData:1,gen:function(st){var d=GD205||{},L=(d.ladders||[]);
  var pool=L.filter(function(x){return st.step===0?x.tier==='kid'&&x.par<=2:st.step===1?x.tier==='kid'&&x.par===3:st.step===2?x.tier==='kid'&&x.par>=4:x.tier!=='kid'||x.par>=4});if(!pool.length)pool=L;
  var lad=fromBag(st,'lad'+st.step,pool,function(x){return x.a+'>'+x.b});
  return {id:lad.a+'>'+lad.b,kind:'ladder',lad:lad,chain:[lad.a],prompt:T('Change one letter. Which word is one step closer to {b}?',{b:lad.b.toUpperCase()}),say:T('You reached {b}.',{b:lad.b.toUpperCase()})}}},
 wk:{title:'Word Kinds',sub:'Nouns, pronouns, adjectives',home:'games',max:2,gen:function(st){var items=wkItems(),pairs=[];
  var kinds=st.step===0?['n']:st.step===1?['n','a']:['n','a','p'];
  items.forEach(function(it){kinds.forEach(function(k){if(it.toks.some(function(t){return t.k===k}))pairs.push({it:it,k:k})})});
  var p=fromBag(st,'wk'+st.step,pairs,function(x){return x.it.si+':'+x.k});
  return {id:p.it.si+':'+p.k,kind:'choice',words:1,prompt:T('Tap a word that is a {kind}.',{kind:T(WKNAME[p.k])}),art:'',
   ch:p.it.toks.map(function(t,i){return {l:esc(t.w),v:i+':'+t.k}}),keep:1,ok:function(v){return v.split(':')[1]===p.k},say:T('Yes, that word is a {kind}.',{kind:T(WKNAME[p.k])})}}},
 syl:{title:'Count the Beats',sub:'Count the beats in a word',home:'arcade',max:2,gen:function(st){var W=(typeof SYLW!=='undefined'?SYLW:['cat','ap|ple']);
  var cap=[2,3,5][st.step],pool=W.filter(function(w){return w.split('|').length<=cap});
  var w=fromBag(st,'syl'+st.step,pool,function(x){return x}),n=w.split('|').length,max=Math.max(3,cap),ch=[],i;for(i=1;i<=max;i++)ch.push({l:String(i),v:i});
  return {id:w,kind:'choice',prompt:T('How many beats in this word?'),art:'<span class="e205word" lang="en">'+esc(w.replace(/\|/g,''))+'</span>',ch:ch,ok:function(v){return v===n},say:w.split('|').join(' · ')}}},
 scr:{title:'Word Scramble',sub:'Put the letters in order',home:'arcade',max:1,needData:1,gen:function(st){var d=GD205||{},len=st.step===0?3:4;
  var src=(len===3?d.words3:d.words4)||[],set={};(d.commonWords||[]).forEach(function(w){set[w]=1});
  var pool=src.filter(function(w){return safeWord(w)&&set[w]&&new Set(w).size===w.length});
  var w=fromBag(st,'scr'+len,pool,function(x){return x}),letters,tries=0;
  do{letters=mix(w.split(''))}while((set[letters.join('')])&&tries++<20);
  return {id:w,kind:'order',letters:letters,valid:set,target:w,prompt:T('Tap the letters to make a word.'),say:T('Yes. {w}.',{w:w.toUpperCase()})}}},
 rm:{title:'Rhyme Match',sub:'Find words that rhyme',home:'games',max:2,needData:1,gen:function(st){var cur=(typeof L61==='object'&&L61.rhyme&&L61.rhyme.en)||[[],[],[]],fam=rimeFamilies(GD205),R=Object.keys(fam);
  var list=[];if(st.step<2){(cur[0]||[]).forEach(function(p){list.push({a:p[0],b:p[1],r:null})});R.forEach(function(r){var f=fam[r];for(var i=0;i+1<f.length;i+=2)list.push({a:f[i],b:f[i+1],r:r})})}
  else{(cur[1]||[]).concat(cur[2]||[]).forEach(function(p){list.push({a:p[0],b:p[1],r:null})})}
  var q=fromBag(st,'rm'+st.step,list,function(x){return x.a}),n=st.step===0?2:st.step===1?3:4;
  var tail=function(w){return w.slice(-2)},others=[],all=[];R.forEach(function(r){all=all.concat(fam[r])});(cur[0]||[]).concat(cur[1]||[],cur[2]||[]).forEach(function(p){all.push(p[0],p[1])});
  all=mix(all);for(var i=0;i<all.length&&others.length<n-1;i++){var w=all[i];if(w===q.a||w===q.b||tail(w)===tail(q.a)||tail(w)===tail(q.b)||others.indexOf(w)>=0)continue;
   if(w.slice(-3)===q.a.slice(-3))continue;others.push(w)}
  return {id:q.a,kind:'choice',prompt:T('Which word rhymes with {w}?',{w:q.a}),art:'<span class="e205word" lang="en">'+esc(q.a)+'</span>',ch:mix([q.b].concat(others)).map(function(w){return {l:esc(w),v:w}}),ok:function(v){return v===q.b},say:q.a+' · '+q.b}}},
 let:{title:'Find the little letter',sub:'Big and little letters',home:'letters',max:2,gen:function(st){var A='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),like='COSUVWXZ'.split('');
  var pool=st.step===0?like:A;var L=fromBag(st,'let'+st.step,pool,function(x){return x}),n=st.step===0?3:4,ch=[L.toLowerCase()];
  var mir={B:'dpq',D:'bpq',P:'qbd',Q:'pbd'};if(st.step===2&&mir[L])mir[L].split('').forEach(function(c){if(ch.length<n)ch.push(c)});
  while(ch.length<n){var c=pick(A).toLowerCase();if(ch.indexOf(c)<0)ch.push(c)}
  return {id:L,kind:'choice',prompt:T('Find the little letter for this big one.'),art:'<span class="e205big" lang="en">'+L+'</span>',ch:mix(ch).map(function(c){return {l:'<span class="e205lc">'+c+'</span>',v:c}}),ok:function(v){return v===L.toLowerCase()},say:L+' '+L.toLowerCase()}}},
 shp:{title:'Shapes',sub:'Circles, triangles, squares, and rectangles',home:'math',max:2,help:'Look at the corners and the sides.',gen:function(st){var s=st.step,S=s===0?['circle','triangle','square']:['circle','triangle','square','rectangle'],nc=3;
  /* Pi 2.6: S1 circle, triangle, square; S2 + rectangle; S3 odd one out. A square is a rectangle: never ask a square to be "different" from rectangles (mathShapePool). */
  var art=function(k){var o={size:s>=1?64+rnd(26):76,rot:s>=1?rnd(40)-20:0};return (typeof mathArtShape==='function'?mathArtShape(k,o):'<svg width="70" height="70"></svg>').replace('<svg','<svg data-shape="'+k+'"')};
  if(s===2){var same=pick(S),oddPool=(typeof mathShapePool==='function'?mathShapePool(same):S).filter(function(x){return x!==same&&!((same==='square'&&x==='rectangle')||(same==='rectangle'&&x==='square'))}),odd=pick(oddPool);
   var cs=mix([same,same,same,odd]);return {id:'o'+same+'/'+odd,kind:'choice',prompt:T('Which shape is different?'),art:'',ch:cs.map(function(k,i){return {l:art(k),v:i+':'+k,aria:k}}),ok:function(v){return v.split(':')[1]===odd},say:T('Yes, a {s}.',{s:T(odd)})}}
  var want=fromBag(st,'shp'+s,S,function(x){return x});
  var pool=(typeof mathShapePool==='function'?mathShapePool(want):S).filter(function(x){return x!==want&&S.indexOf(x)>=0});
  var ch=[want].concat(mix(pool).slice(0,nc-1));
  return {id:want,kind:'choice',prompt:T('Find the {s}.',{s:T(want)}),art:'',ch:mix(ch).map(function(k){return {l:art(k),v:k,aria:k}}),ok:function(v){return v===want},say:T('Yes, a {s}.',{s:T(want)})}}}
};
root.LAMP_ENDLESS_GAMES=Object.keys(G);

/* ---------- state + engine (Pi's gentle ladder; memory only, reset on every visit) ----------
   Up one step after 4 first-try successes in a row at that step and at least 6 items there. One miss: stay, same item,
   with help. Two misses in a row: back one step (floor S1), show one that fits, then a new item. Three misses within a
   short stretch (the last 6 items): offer "Take a break?". (was "Rest here?"; Ignacio asked for new wording on Dec 12) Rest offer after 12 items, or 6 at bedtime. Nothing is shown or saved. */
var E={g:null,step:0,atStep:0,run:0,missRow:0,misses:[],n:0,first:true,last:[],sit:0,item:null,rest:false,msg:'',bags:{},busy:false,epoch:0,sel:[],up:[],help:false,reveal:-1};
function restEvery(){return bedtime()?REST_BED:REST_DAY}
function nextItem(){var g=G[E.g],it,tries=0;do{it=g.gen(E)}while(it&&E.last.length&&it.id===E.last[E.last.length-1]&&tries++<30);
 E.item=it;E.n++;E.first=true;E.help=false;E.reveal=-1;E.msg='';E.sel=[];E.up=[];E.busy=false;if(it&&it.kind==='ladder')ladderOpts();render()}
function after(ms,fn){var ep=E.epoch;setTimeout(function(){if(ep!==E.epoch||!E.g)return;fn()},ms)}
function solved(){var it=E.item;E.busy=true;E.msg=it.say||T('Yes.');try{if(typeof sfx==='function')sfx('alt_correct_kenney')}catch(e){}
 E.last.push(it.id);E.last=E.last.slice(-3);E.atStep++;E.missRow=0;if(E.first)E.run++;else E.run=0;
 /* settle-in: both the 4 first-try run and the 6-item floor are required before a climb (see UP_MIN). */
 if(E.run>=UP_RUN&&E.atStep>=UP_MIN&&E.step<G[E.g].max){E.step++;E.run=0;E.atStep=0}
 E.sit++;render();after(1300,function(){if(E.sit%restEvery()===0){E.rest=true;render();return}nextItem()})}
function missed(){E.first=false;E.run=0;E.missRow++;E.misses.push(E.n);E.misses=E.misses.filter(function(x){return E.n-x<STRETCH});
 if(E.missRow<2&&E.misses.length>=3){E.misses=[];E.missRow=0;E.busy=true;E.msg=T('Hmm, try another one.');render();after(900,function(){E.rest=true;render()});return true}
 if(E.missRow>=2){var tired=E.misses.length>=3;if(tired)E.misses=[];E.missRow=0;if(E.step>0){E.step--;}E.atStep=0;E.busy=true;var it=E.item;
  if(it.ch){for(var i=0;i<it.ch.length;i++)if(it.ok(it.ch[i].v)){E.reveal=i;break}}
  E.msg=T('Here is one that fits. Let\'s try a new one.');if(it.kind==='order')E.msg=T('It can make {w}. Let\'s try a new one.',{w:it.target.toUpperCase()});
  E.last.push(it.id);E.last=E.last.slice(-3);render();after(1800,function(){if(tired){E.rest=true;render();return}nextItem()});return true}
 E.help=true;E.msg=T('Hmm, try another one.')+(G[E.g].help?' '+T(G[E.g].help):'');return false}
function ladderDist(goal,len){var d=GD205||{},words={};((len===3?d.words3:d.words4)||[]).concat(d.commonWords||[]).forEach(function(w){if(w.length===len)words[w]=1});
 (E.item.lad.sol||[]).forEach(function(w){words[w]=1});var dist={},q=[goal],ab='abcdefghijklmnopqrstuvwxyz',i,j,w,n;dist[goal]=0;
 while(q.length){w=q.shift();for(i=0;i<len;i++)for(j=0;j<26;j++){n=w.slice(0,i)+ab[j]+w.slice(i+1);if(words[n]&&!(n in dist)){dist[n]=dist[w]+1;q.push(n)}}}
 return {dist:dist,words:words}}
function ladderOpts(){var it=E.item,lad=it.lad,len=lad.a.length;if(!it.D)it.D=ladderDist(lad.b,len);var D=it.D,cur=it.chain[it.chain.length-1],dc=D.dist[cur];
 var ab='abcdefghijklmnopqrstuvwxyz',nb=[],i,j,n;for(i=0;i<len;i++)for(j=0;j<26;j++){n=cur.slice(0,i)+ab[j]+cur.slice(i+1);if(n!==cur&&D.words[n]&&nb.indexOf(n)<0)nb.push(n)}
 var sol=lad.sol||[],k=sol.indexOf(cur),good=(k>=0&&sol[k+1]&&D.dist[sol[k+1]]===dc-1)?sol[k+1]:nb.filter(function(w){return D.dist[w]===dc-1})[0];
 var bad=mix(nb.filter(function(w){return w!==good&&safeWord(w)&&(D.dist[w]===undefined||D.dist[w]>=dc)&&it.chain.indexOf(w)<0})).slice(0,2);
 it.ch=mix([good].concat(bad)).map(function(w){return {l:esc(w),v:w}});it.ok=function(v){return D.dist[v]===dc-1}}
function tap(i){if(E.busy||!E.item||E.rest)return;var it=E.item;
 if(it.kind==='choice'||it.kind==='ladder'){var c=it.ch[i];if(!c)return;if(it.ok(c.v)){E.sel=[i];E.missRow=0;
   if(it.kind==='ladder'){it.chain.push(c.v);if(c.v===it.lad.b)return solved();E.msg=T('Yes. One step closer.');ladderOpts();E.sel=[];E.up=[];return render()}
   return solved()}
  if(E.up.indexOf(i)<0)E.up.push(i);if(missed())return;return render()}
 if(it.kind==='order'){if(E.sel.indexOf(i)>=0)return;E.sel.push(i);E.msg='';if(E.sel.length===it.letters.length){var w=E.sel.map(function(k){return it.letters[k]}).join('');
   if(it.valid[w]&&w.length===it.target.length){it.made=w;it.say=T('Yes. {w}.',{w:w.toUpperCase()});return solved()}
   if(missed())return;E.msg=T('Hmm, that is not a word we know. Try another order.');render();E.busy=true;after(1200,function(){E.sel=[];E.busy=false;render()});return}
  return render()}
 if(it.kind==='memory'){var cd=it.cards[i];if(!cd||cd.up||cd.done)return;cd.up=true;E.up.push(i);
  if(E.up.length===2){var a=it.cards[E.up[0]],b=it.cards[E.up[1]];if(tokName(a.t)===tokName(b.t)){a.done=b.done=true;E.up=[];E.msg=T('A pair.');
    if(it.cards.every(function(x){return x.done}))return solved();return render()}
   E.busy=true;E.msg=T('Not a pair. They turn back over.');render();after(1000,function(){a.up=b.up=false;E.up=[];E.busy=false;E.msg='';render()});return}
  return render()}}
function clearOrder(){if(E.busy)return;E.sel=[];E.msg='';render()}
function oneMore(){E.rest=false;nextItem()}

function back(){var g=E.g,h=G[g]&&G[g].home;leave();
 if(h==='letters')return show('letters');if(h==='math'){show('math');if(typeof mathOpen==='function')mathOpen('shapes');return}
 if(typeof pOpen71==='function'){GM.v=null;show('games');return pOpen71(g)}show('games')}
function home(){leave();show('hub')}
function leave(){E.epoch++;E.g=null;E.step=0;E.atStep=0;E.run=0;E.missRow=0;E.misses=[];E.sit=0;E.item=null;E.rest=false;E.busy=false;try{if(GM.v==='endless205')GM.v=null}catch(e){}document.body.classList.remove('e205on');try{var c=document.querySelector('#games .e205');if(c)c.remove()}catch(e){}}
function open(g){if(!G[g])return;try{if(typeof pStop68==='function')pStop68();if(typeof pStop71==='function')pStop71();if(typeof P71==='object'){P71.game=null;P71.challenge=false}}catch(e){}
 E.epoch++;E.g=g;E.step=0;E.atStep=0;E.run=0;E.missRow=0;E.misses=[];E.n=0;E.last=[];E.sit=0;E.rest=false;E.bags={};E.msg='';E.item=null;
 try{if(typeof AR==='object')AR.v=null}catch(e){}GM.v='endless205';document.body.classList.add('e205on');show('games');
 var ep=E.epoch;(G[g].needData?gd():Promise.resolve()).then(function(){if(ep===E.epoch)nextItem()},function(){if(ep===E.epoch)nextItem()})}

function render(){var el=$('games');if(!el||!E.g)return;var g=G[E.g],it=E.item,h='';
 h+='<div class="card big gcard e205'+(E.help?' e205help':'')+'" data-e205="'+E.g+'" data-e205step="'+E.step+'"><h2>'+esc(T(g.title))+'</h2><div class="l61game"><p class="soft e205lead">'+esc(T('Keep going. One at a time, as long as you like.'))+'</p>';
 if(E.rest){h+='<div class="e205rest" data-e205rest="1" role="status"><p class="e205restq">'+esc(T('Take a break?'))+'</p><p>'+esc(T('You can rest now, or try one more.'))+'</p>'+
  '<p class="e205restbtns"><button type="button" class="bigbtn" data-e205act="rest">'+esc(T('Rest now'))+'</button> <button type="button" data-e205act="more">'+esc(T('One more'))+'</button></p></div>'}
 else if(!it){h+='<p class="soft">'+esc(T('Getting the next one ready.'))+'</p>'}
 else{h+='<p class="e205prompt">'+esc(it.prompt)+'</p>';if(it.art)h+='<div class="e205art">'+it.art+'</div>';
  if(it.kind==='ladder')h+='<p class="e205chain" lang="en">'+it.chain.map(function(w){return '<span>'+esc(w.toUpperCase())+'</span>'}).join(' → ')+' → … <b>'+esc(it.lad.b.toUpperCase())+'</b></p>';
  if(it.kind==='choice'||it.kind==='ladder')h+='<div class="e205ch'+(it.words?' e205words':'')+'">'+it.ch.map(function(c,i){var cls=(E.sel.indexOf(i)>=0||E.reveal===i?' e205ok':'')+(E.up.indexOf(i)>=0?' e205no':'');
    return '<button type="button" class="e205c'+cls+'" data-e205c="'+i+'"'+(c.aria?' aria-label="'+esc(T(c.aria))+'"':'')+'>'+c.l+'</button>'}).join('')+'</div>';
  if(it.kind==='order'){var made=E.sel.map(function(k){return it.letters[k]}).join('');
   h+='<p class="e205made" lang="en" aria-live="polite">'+(made?esc(made.toUpperCase()):'&nbsp;')+'</p><div class="e205ch">'+it.letters.map(function(c,i){return '<button type="button" class="e205c'+(E.sel.indexOf(i)>=0?' e205used':'')+'" data-e205c="'+i+'"'+(E.sel.indexOf(i)>=0?' disabled':'')+'><span class="e205lc">'+esc(c.toUpperCase())+'</span></button>'}).join('')+'</div>'+
    '<p><button type="button" data-e205act="clear">'+esc(T('Start the word again'))+'</button></p>'}
  if(it.kind==='memory')h+='<div class="e205ch e205mem e205m'+it.cards.length+'">'+it.cards.map(function(cd,i){return '<button type="button" class="e205c e205card'+(cd.done?' e205ok':'')+'" data-e205c="'+i+'" aria-label="'+esc(cd.up||cd.done?T(cd.t.s):T('Card'))+'">'+(cd.up||cd.done?tokSVG(cd.t,60):cardBack())+'</button>'}).join('')+'</div>';
  if(it.eq&&E.busy)h+='<p class="e205eq">'+esc(it.eq)+'</p>'}
 /* Break-card tidy (Ignacio, widget answer 8:25 PM Dec 12: "Yes, keep them and tidy the break card"): while the
    "Take a break?" card shows (after 12 solved, or after misses), the earlier feedback line and the Rest/Home row are
    left out, so the card is the only choice. "One more" brings both back. No new wording. */
 if(!E.rest){h+='<p class="e205msg" role="status" aria-live="polite">'+esc(E.msg||'')+'</p>';
 h+='<p class="e205nav"><button type="button" data-e205act="back">'+esc(T('Rest'))+'</button> <button type="button" data-e205act="home">'+esc(T('Home'))+'</button></p></div></div>';}
 el.innerHTML=h}

/* ---------- the calm choice on each game's own screen ---------- */
var HOSTS={games:['lm','pp','mm','lad','wk','rm'],arcade:['syl','scr']};
function curKey(sec){try{if(sec==='games')return (typeof P71==='object'&&P71.game)||GM.v;if(sec==='arcade')return (typeof P71==='object'&&P71.game)||(typeof AR==='object'&&AR.v)}catch(e){}return null}
function chooser(g){return '<div class="e205pick" data-e205open="'+g+'"><button type="button" class="e205go" data-e205go="'+g+'">'+esc(T('Keep going'))+'</button><small>'+esc(T('Endless: one at a time, no timer. Rest whenever you like.'))+'</small></div>'}
function inject(){if(lang()!=='en')return;
 ['games','arcade'].forEach(function(sec){var el=$(sec);if(!el||el.classList.contains('hidden')||(sec==='games'&&GM.v==='endless205'))return;var k=curKey(sec);if(!k||HOSTS[sec].indexOf(k)<0)return;
  if(el.querySelector('[data-e205open]'))return;var at=el.querySelector('.mode71')||el.querySelector('.card h2');if(!at)return;at.insertAdjacentHTML('afterend',chooser(k))});
 var le=$('letters');if(le&&!le.classList.contains('hidden')&&!le.querySelector('[data-e205open]')){var b=le.querySelector('button[onclick*="LG.mode=\'pairs\'"]'),card=b&&b.closest('.card');try{if(card&&LG.mode==='find')card.insertAdjacentHTML('beforeend',chooser('let'))}catch(e){}}
 var me=$('math');if(me&&!me.classList.contains('hidden')&&!me.querySelector('[data-e205open]')){try{if(MATH.unit==='shapes'){var c=me.querySelector('.card h2')||me.querySelector('h2');if(c)c.insertAdjacentHTML('afterend',chooser('shp'))}}catch(e){}}}

document.addEventListener('click',function(ev){var t=ev.target&&ev.target.closest&&ev.target.closest('[data-e205go],[data-e205c],[data-e205act]');if(!t)return;
 if(t.hasAttribute('data-e205go')){ev.preventDefault();return open(t.getAttribute('data-e205go'))}
 if(!E.g)return;ev.preventDefault();if(t.hasAttribute('data-e205c'))return tap(+t.getAttribute('data-e205c'));
 var a=t.getAttribute('data-e205act');if(a==='more')return oneMore();if(a==='rest'||a==='back')return back();if(a==='home')return home();if(a==='clear')return clearOrder()},true);

/* ---------- wraps (unique marks; chain-walked) ---------- */
function hook(){
 if(typeof RENDER==='object')wrapG(RENDER,'games',M_RG,function(prev){return function(){if(typeof GM==='object'&&GM.v==='endless205'&&E.g)return render();if(typeof GM==='object'&&GM.v==='endless205')GM.v=null;var r=prev.apply(this,arguments);try{inject()}catch(e){}return r}});
 wrapG(root,'show',M_SH,function(prev){return function(id){if(E.g&&id!=='games')leave();var r=prev.apply(this,arguments);try{if(id==='games'&&E.g)render();inject()}catch(e){}return r}});
}
hook();
try{var mo=new MutationObserver(function(){try{inject()}catch(e){}});['games','arcade','letters','math'].forEach(function(id){var el=$(id);if(el)mo.observe(el,{childList:true,attributes:true,attributeFilter:['class']})})}catch(e){}
setTimeout(function(){hook();inject()},0);

document.head.insertAdjacentHTML('beforeend','<style id="e205css">'+
 '.e205pick{border:1px dashed var(--acc);border-radius:14px;padding:10px 14px;margin:12px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;color:var(--ink);background:var(--card)}'+
 '.e205pick small{font-size:.9rem;color:var(--ink)}.e205go{min-height:44px;font-weight:700}'+
 '.e205 .e205prompt{font-size:1.25rem;font-weight:700;margin:.6em 0}.e205art{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:10px 0}'+
 '.e205lamps{display:inline-flex;flex-wrap:wrap;gap:4px;max-width:220px;justify-content:center}.e205op{font-size:1.6rem;margin:0 6px;color:inherit}'+
 '.e205seq{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:center}.e205q{display:inline-flex;width:40px;height:40px;border:2px dashed currentColor;border-radius:50%;align-items:center;justify-content:center;font-size:1.4rem;color:inherit}'+
 '.e205ch{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:12px 0}.e205 .e205c{min-width:64px;min-height:64px;font-size:1.4rem;border-radius:14px;border-width:2px;padding:6px 12px;transition:box-shadow .4s}'+
 '.e205 .e205words .e205c{min-width:0;min-height:52px;font-size:1.15rem}.e205 .e205c.e205ok{box-shadow:0 0 0 4px var(--hi,#c28500),0 0 18px var(--hi,#c28500)}.e205 .e205c.e205no{border-style:dashed;opacity:.75}'+
 '.e205 .e205c.e205used{opacity:.45}.e205mem{max-width:360px;margin-left:auto;margin-right:auto}.e205card{padding:4px;min-width:72px;min-height:72px}'+
 '.e205word{font-size:2rem;font-weight:700;color:inherit}.e205big{font-size:3.4rem;font-weight:700;color:inherit;font-family:Georgia,serif}.e205lc{font-family:Georgia,serif}'+
 '.e205made{font-size:1.8rem;letter-spacing:.2em;min-height:1.6em;color:inherit}.e205chain{font-size:1.15rem;color:inherit}.e205eq{font-size:1.3rem;color:inherit}'+
 '.e205l1{display:inline-flex;flex-direction:column;align-items:center}.e205n{display:none;font-style:normal;font-size:1rem;font-weight:700;color:#f6efe0}.e205help .e205n{display:block}.e205help .e205first .e205tok{outline:3px solid var(--hi,#c28500);outline-offset:1px;border-radius:50%}'+
 '/* RC2 (QA note, 1e26e45): at 320 the break-card buttons stacked and One more (plain button) was smaller than Rest now (bigbtn). Both card buttons now share one size: same font, padding, radius and border, equal width (the wider label; compact, not stretched across the card), at least 48 px tall, at every width. Side by side when they fit, stacked and centred when not. No new wording. */'+
 '.e205 .e205rest .e205restbtns{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:10px;width:fit-content;max-width:100%;margin-left:auto;margin-right:auto}'+'.e205 .e205rest .e205restbtns button,.e205 .e205rest .e205restbtns button.bigbtn,.big .e205 .e205rest .e205restbtns button{box-sizing:border-box;width:100%;min-width:0;max-width:100%;min-height:56px;margin:0;font-size:1.5rem;padding:14px 22px;border-radius:16px;border-width:1px;border-style:solid;display:inline-flex;align-items:center;justify-content:center;line-height:1.2}'+'.e205msg{min-height:1.5em;color:inherit}.e205rest{border:1px solid var(--soft);border-radius:14px;padding:12px 14px;margin:12px 0;color:inherit}.e205restq{font-size:1.3rem;font-weight:700}'+
 '#games .e205 button.e205c{background:#1b1f38;color:#f6efe0;border:2px solid #3a4170}#games .e205 button.e205c:focus-visible{outline:3px solid #ffd97a;outline-offset:3px}.e205 .e205lead{color:inherit}.e205sleep{opacity:.4;filter:grayscale(1)}.e205 .l61lamp svg{width:44px;height:auto}@media (prefers-reduced-motion:reduce){.e205c{transition:none}}'+
 '</style>');
})(window);
