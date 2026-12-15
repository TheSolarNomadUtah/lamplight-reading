/* pattern-hunt-v211.js (LB-61, test copy, NOT for ship until QA passes and Ignacio says so).
   Ignacio, Dec 13 2026 3:34 PM MT: "Pattern Hunt seems like it could be fun." The "Patterns in the world" activity
   (v106 patSameDraw106, PAT_PAIRS106: 5 families, 20 pictures and facts) becomes a Pattern Hunt:
   the board shows a pattern (spiral, branch, hexagon, wave, mirror); the kid taps every picture that has it.
   A correct tap glows, plays one soft Bedtime Glow note (existing note(...,'glow')) and shows that picture's fact and credit.
   Another tap only gives a soft "Look again" line. No score, no timer, nothing stored. Families are rounds (1 to 5).
   The family picker, the reading pages, the leftover size/colour controls and the old quiz (v175-183 enhanceSame181) are not shown.
   The hurricane and turtle-shell drawings are redrawn here as a clear spiral and clear six-sided plates (original inline SVG).
   Wrap marks: _lpPatternHunt211 on patSameDraw106, _lpPatternHunt211GT on gT. No fetch, no storage, no voices.
   Spanish is frozen: new Spanish is drafted in es-drafts-v211.json only; new strings show English on the Spanish page. */
(function(root){
'use strict';
var MARK='_lpPatternHunt211', MARK_GT='_lpPatternHunt211GT';
var FAMS=['spirals','branching','hexagons','waves','symmetry'];
var NAME={spirals:'Spirals',branching:'Branches',hexagons:'Hexagons',waves:'Waves',symmetry:'Mirror pairs'};
var TIE={spirals:'The same spiral is in a galaxy, a shell, and your own ear. You are part of the pattern.',
 branching:'A tree, a river, and a bolt of lightning all branch in a similar way.',
 hexagons:'Six-sided shapes show up in honey, in stone, in snow, and on a turtle\'s shell.',
 waves:'The same kind of wave can move through water, sand, and air.',
 symmetry:'The same kinds of patterns show up, big and small. You are part of them.'};
var TILE_NAME='Pattern Hunt', TILE_SUB='Find the pictures that share a pattern.';
var H={round:0,board:[],found:{},last:null,msg:'',done:false,allDone:false,seed:0};

function hasMark(f,m){var n=0;while(typeof f==='function'&&n<80){if(f[m])return true;f=f._lpPrev;n++}return false}
function wrapFn(obj,name,mark,make){
 var prev=obj&&obj[name];
 if(typeof prev!=='function')return false;
 if(hasMark(prev,mark))return true;
 var next=make(prev);
 try{Object.keys(prev).forEach(function(k){if(k!=='_lpPrev'){try{next[k]=prev[k]}catch(e){}}})}catch(e){}
 next[mark]=1;next._lpPrev=prev;obj[name]=next;
 return true;
}
function lang(){try{return typeof LANG==='string'?LANG:'en'}catch(e){return 'en'}}
function t(s,v){
 var r=s;
 try{if(typeof root.patT==='function')r=root.patT(s,v);else if(typeof root.gT==='function')r=root.gT(s,v)}catch(e){r=s}
 if(v&&r===s){for(var k in v)r=r.split('{'+k+'}').join(v[k])}
 return r;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function sfxOn(){try{return typeof root.lampSfxOn73==='function'?!!root.lampSfxOn73():true}catch(e){return true}}
function reduced(){try{return !!(typeof root.patReduced==='function'&&root.patReduced())||!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function glow(m,d,v){if(!sfxOn())return;try{var c=typeof root.ac==='function'?root.ac():null;if(!c||typeof root.note!=='function')return;root.note(m,c.currentTime,d||.35,'glow',v||.04)}catch(e){}}

function pairs(){try{return typeof PAT_PAIRS106==='object'?PAT_PAIRS106:null}catch(e){return null}}
function famOf(id){var P=pairs();if(!P)return null;for(var i=0;i<FAMS.length;i++){var f=P[FAMS[i]];if(!f)continue;for(var j=0;j<f.items.length;j++)if(f.items[j].id===id)return FAMS[i]}return null}
function itemOf(id){var P=pairs();if(!P)return null;for(var i=0;i<FAMS.length;i++){var f=P[FAMS[i]];if(!f)continue;for(var j=0;j<f.items.length;j++)if(f.items[j].id===id)return f.items[j]}return null}
function cap(it){try{var L=lang()==='es'?'es':'en';return (it[L]&&it[L].t)||it.en.t}catch(e){return it.id}}
function fact(it){try{var L=lang()==='es'?'es':'en';return (it[L]&&it[L].c)||it.en.c}catch(e){return ''}}
function famName(k){var P=pairs();try{if(lang()==='es'&&P&&P[k])return P[k].title[1]}catch(e){}return t(NAME[k])}

/* seeded shuffle so a round is steady while it is open */
function rnd(){H.seed=(H.seed*1664525+1013904223)>>>0;return H.seed/4294967296}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a}

function art(id){
 var g=function(h){return '<svg viewBox="0 0 120 120" width="140" height="140" aria-hidden="true" focusable="false">'+h+'</svg>'};
 if(id==='hurricane'){ /* redrawn: a clear spiral of cloud bands winding into a calm eye */
  var arm=function(rot){var d='',i,a,r;for(i=0;i<=40;i++){a=i/40*Math.PI*2.1;r=5+i/40*44;var x=60+Math.cos(a+rot)*r,y=60+Math.sin(a+rot)*r*0.82;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return d};
  return g('<g data-ph211-redraw="hurricane"></g><rect width="120" height="120" rx="12" fill="#1a3048"/>'+
   '<path d="'+arm(0)+'" fill="none" stroke="#cfe3ea" stroke-width="9" stroke-linecap="round" opacity=".92"/>'+
   '<path d="'+arm(Math.PI)+'" fill="none" stroke="#9cc3d1" stroke-width="9" stroke-linecap="round" opacity=".92"/>'+
   '<path d="'+arm(0)+'" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".55"/>'+
   '<circle cx="60" cy="60" r="6.5" fill="#1a3048" stroke="#e8f0f4" stroke-width="1.6"/>');
 }
 if(id==='shellhex'){ /* redrawn: a turtle from above whose shell is made of clear six-sided plates */
  var hex=function(x,y,s,fill){var p=[],i;for(i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3;p.push((x+Math.cos(a)*s).toFixed(1)+','+(y+Math.sin(a)*s).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="'+fill+'" stroke="#2f4a38" stroke-width="1.4"/>'};
  var s=11,dx=s*Math.sqrt(3),dy=s*1.5;
  return g('<g data-ph211-redraw="shellhex"></g><rect width="120" height="120" rx="12" fill="#fff2d8"/>'+
   '<g fill="#7fae86" stroke="#2f4a38" stroke-width="1.4"><ellipse cx="30" cy="38" rx="8" ry="6" transform="rotate(-35 30 38)"/><ellipse cx="90" cy="38" rx="8" ry="6" transform="rotate(35 90 38)"/><ellipse cx="32" cy="86" rx="7" ry="5.5" transform="rotate(35 32 86)"/><ellipse cx="88" cy="86" rx="7" ry="5.5" transform="rotate(-35 88 86)"/><ellipse cx="60" cy="104" rx="5" ry="6"/></g>'+
   '<ellipse cx="60" cy="25" rx="10" ry="9" fill="#9cc49a" stroke="#2f4a38" stroke-width="1.4"/><circle cx="56.5" cy="23" r="1.5" fill="#2f4a38"/><circle cx="63.5" cy="23" r="1.5" fill="#2f4a38"/>'+
   '<ellipse cx="60" cy="64" rx="33" ry="36" fill="#5f8f6a" stroke="#2f4a38" stroke-width="1.8"/>'+
   hex(60,64,s,'#cfe3c6')+hex(60-dx,64,s,'#bcd8b4')+hex(60+dx,64,s,'#bcd8b4')+
   hex(60-dx/2,64-dy,s,'#c4dcbb')+hex(60+dx/2,64-dy,s,'#c4dcbb')+hex(60-dx/2,64+dy,s,'#c4dcbb')+hex(60+dx/2,64+dy,s,'#c4dcbb'));
 }
 /* art audit (Ignacio, Dec 15 6:02 PM): redrawn original SVG for pictures that were unclear, emoji-like or mismatched */
 var INK='#72583f';
 if(id==='nautilus'){ /* was a small tan blob; now a clear spiral shell with chambers */
  var d='',i,a,r,pts=[],N=150;
  for(i=0;i<=N;i++){a=i/N*Math.PI*4.2;r=2.2*Math.exp(0.25*a);pts.push([60+Math.cos(a)*r*0.98,62+Math.sin(a)*r*0.98])}
  for(i=0;i<pts.length;i++)d+=(i?'L':'M')+pts[i][0].toFixed(1)+' '+pts[i][1].toFixed(1);
  var walls='';
  for(i=8;i<N-4;i+=12){var q=pts[i];walls+='<path d="M'+q[0].toFixed(1)+' '+q[1].toFixed(1)+' L'+(60+(q[0]-60)*0.72).toFixed(1)+' '+(62+(q[1]-62)*0.72).toFixed(1)+'" stroke="'+INK+'" stroke-width="1.3" opacity=".8"/>'}
  return g('<g data-ph211-redraw="nautilus"></g><rect width="120" height="120" rx="12" fill="#fff2d8"/>'+
   '<circle cx="60" cy="62" r="47" fill="#e8c39a" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="'+d+'" fill="none" stroke="'+INK+'" stroke-width="2.2" stroke-linecap="round"/>'+walls+
   '<path d="M92 88 Q104 96 100 108 L84 108 Q86 96 92 88Z" fill="#f1d3ae" stroke="'+INK+'" stroke-width="1.6"/>');
 }
 if(id==='bolt'){ /* was a single zigzag emoji-style bolt; now a lightning stroke that branches */
  return g('<g data-ph211-redraw="bolt"></g><rect width="120" height="120" rx="12" fill="#1b2838"/>'+
   '<path d="M66 8 L50 44 L64 44 L46 76 L56 76 L40 112" fill="none" stroke="#f3d27a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>'+
   '<path d="M57 30 L78 40 L72 56 L90 66" fill="none" stroke="#f3d27a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>'+
   '<path d="M52 60 L32 70 L36 84 L22 94" fill="none" stroke="#f3d27a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>'+
   '<path d="M50 90 L62 98 L58 110" fill="none" stroke="#f3d27a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>');
 }
 if(id==='river'){ /* was thin pale lines; now a top-down view: green land, a winding blue river with smaller streams joining it */
  return g('<g data-ph211-redraw="river"></g><rect width="120" height="120" rx="12" fill="#d9e6c3"/>'+
   '<path d="M14 18 Q30 30 22 46 M100 22 Q84 30 92 44" fill="none" stroke="#c6d8ab" stroke-width="6" stroke-linecap="round"/>'+
   '<path d="M64 4 C52 22 76 34 62 52 C50 68 72 80 58 116" fill="none" stroke="#3f78b5" stroke-width="12" stroke-linecap="round"/>'+
   '<path d="M64 4 C52 22 76 34 62 52 C50 68 72 80 58 116" fill="none" stroke="#8fbede" stroke-width="3.5" stroke-linecap="round"/>'+
   '<path d="M6 40 C18 44 26 52 36 60 C44 66 52 64 60 60" fill="none" stroke="#3f78b5" stroke-width="7" stroke-linecap="round"/>'+
   '<path d="M114 70 C102 72 94 80 84 84 C76 88 70 84 64 80" fill="none" stroke="#3f78b5" stroke-width="7" stroke-linecap="round"/>'+
   '<path d="M8 96 C18 92 26 96 34 90 C40 86 46 90 52 94" fill="none" stroke="#3f78b5" stroke-width="5" stroke-linecap="round"/>');
 }
 if(id==='lungs'){ /* was a thin outline that read as a cloud; now two filled lungs with a windpipe and branching airways */
  return g('<g data-ph211-redraw="lungs"></g><rect width="120" height="120" rx="12" fill="#fff2d8"/>'+
   '<path d="M52 44 C40 42 26 54 24 76 C22 96 34 104 46 98 C54 94 54 80 54 66 C54 56 54 48 52 44Z" fill="#e9a3a0" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="M68 44 C80 42 94 54 96 76 C98 96 86 104 74 98 C66 94 66 80 66 66 C66 56 66 48 68 44Z" fill="#e9a3a0" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="M60 12 V40 M60 40 L46 54 M60 40 L74 54" fill="none" stroke="#7a4a48" stroke-width="3.4" stroke-linecap="round"/>'+
   '<path d="M46 54 L36 66 M46 54 L48 70 M36 66 L30 76 M36 66 L38 80 M74 54 L84 66 M74 54 L72 70 M84 66 L90 76 M84 66 L82 80 M48 70 L42 86 M72 70 L78 86" fill="none" stroke="#7a4a48" stroke-width="2" stroke-linecap="round"/>');
 }
 if(id==='butterfly'){ /* was a bow-tie blob; now a butterfly with body, antennae and two pairs of wings, symmetric */
  return g('<g data-ph211-redraw="butterfly"></g><rect width="120" height="120" rx="12" fill="#fff2d8"/>'+
   '<path d="M58 52 C44 24 14 26 18 50 C20 64 40 66 58 60Z" fill="#e8906a" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="M62 52 C76 24 106 26 102 50 C100 64 80 66 62 60Z" fill="#e8906a" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="M58 62 C40 64 26 78 34 92 C42 102 56 88 58 74Z" fill="#e6b454" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="M62 62 C80 64 94 78 86 92 C78 102 64 88 62 74Z" fill="#e6b454" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<circle cx="36" cy="46" r="5" fill="#fff2d8" stroke="'+INK+'" stroke-width="1.2"/><circle cx="84" cy="46" r="5" fill="#fff2d8" stroke="'+INK+'" stroke-width="1.2"/>'+
   '<ellipse cx="60" cy="64" rx="4" ry="24" fill="#5a4636"/>'+
   '<path d="M58 42 C54 32 48 28 44 26 M62 42 C66 32 72 28 76 26" fill="none" stroke="#5a4636" stroke-width="1.8" stroke-linecap="round"/>');
 }
 if(id==='starfish'){ /* was a pointed star shape; now a sea star with thick rounded arms and dots */
  var k;var P2=[];for(k=0;k<10;k++){var aa=-Math.PI/2+k*Math.PI/5;var rr=k%2?17:46;P2.push([60+Math.cos(aa)*rr,62+Math.sin(aa)*rr])}
  var path='M'+((P2[0][0]+P2[9][0])/2).toFixed(1)+' '+((P2[0][1]+P2[9][1])/2).toFixed(1);
  for(k=0;k<10;k++){var nx=P2[(k+1)%10];path+=' Q'+P2[k][0].toFixed(1)+' '+P2[k][1].toFixed(1)+' '+((P2[k][0]+nx[0])/2).toFixed(1)+' '+((P2[k][1]+nx[1])/2).toFixed(1)}
  var dots='';for(k=0;k<5;k++){var ab=-Math.PI/2+k*2*Math.PI/5;for(var t=0.45;t<=0.8;t+=0.17)dots+='<circle cx="'+(60+Math.cos(ab)*46*t).toFixed(1)+'" cy="'+(62+Math.sin(ab)*46*t).toFixed(1)+'" r="2.2" fill="#f6d7a8"/>'}
  return g('<g data-ph211-redraw="starfish"></g><rect width="120" height="120" rx="12" fill="#e8f0f4"/>'+
   '<path d="'+path+'Z" fill="#e08a4f" stroke="#8a4a22" stroke-width="2" stroke-linejoin="round"/>'+dots+'<circle cx="60" cy="62" r="4" fill="#f6d7a8"/>');
 }
 if(id==='face'){ /* was a plain smiley; now a child's face with hair and ears, still a mirror pair */
  return g('<g data-ph211-redraw="face"></g><rect width="120" height="120" rx="12" fill="#fff2d8"/>'+
   '<ellipse cx="33" cy="66" rx="6" ry="8" fill="#e8c894" stroke="'+INK+'" stroke-width="1.6"/><ellipse cx="87" cy="66" rx="6" ry="8" fill="#e8c894" stroke="'+INK+'" stroke-width="1.6"/>'+
   '<ellipse cx="60" cy="64" rx="28" ry="32" fill="#f0d2a6" stroke="'+INK+'" stroke-width="1.8"/>'+
   '<path d="M33 58 C32 32 46 24 60 24 C74 24 88 32 87 58 C82 46 74 42 60 44 C46 42 38 46 33 58Z" fill="#6b4a32" stroke="'+INK+'" stroke-width="1.4"/>'+
   '<circle cx="50" cy="62" r="3.2" fill="#3b2a1e"/><circle cx="70" cy="62" r="3.2" fill="#3b2a1e"/>'+
   '<circle cx="44" cy="72" r="4" fill="#e8a08a" opacity=".7"/><circle cx="76" cy="72" r="4" fill="#e8a08a" opacity=".7"/>'+
   '<path d="M51 78 Q60 86 69 78" fill="none" stroke="#8a4a3a" stroke-width="2.2" stroke-linecap="round"/>');
 }
 try{if(typeof root.patPairArt106==='function')return root.patPairArt106(id)}catch(e){}
 return g('<rect width="120" height="120" rx="12" fill="#fff2d8"/>');
}

function badge(k){
 var s='<svg class="ph211-badge" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="30" fill="#1d2440" stroke="#e6b454" stroke-width="2"/>';
 if(k==='spirals'){var d='',i;for(i=0;i<=60;i++){var a=i/60*Math.PI*4.2,r=1.5+i/60*21;d+=(i?'L':'M')+(32+Math.cos(a)*r).toFixed(1)+' '+(32+Math.sin(a)*r).toFixed(1)}s+='<path d="'+d+'" fill="none" stroke="#ffe6a8" stroke-width="3" stroke-linecap="round"/>'}
 if(k==='branching')s+='<path d="M32 54 V34 M32 40 L20 28 M32 40 L44 28 M20 28 L14 18 M20 28 L25 16 M44 28 L39 16 M44 28 L50 18 M32 34 L32 20 M32 24 L27 14 M32 24 L37 14" fill="none" stroke="#bfe3b0" stroke-width="3" stroke-linecap="round"/>';
 if(k==='hexagons'){var hp=function(x,y,q){var p=[],j;for(j=0;j<6;j++){var b=Math.PI/6+j*Math.PI/3;p.push((x+Math.cos(b)*q).toFixed(1)+','+(y+Math.sin(b)*q).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="#f2c766" stroke="#fff1c9" stroke-width="1.2"/>'};var q=9,hx=q*Math.sqrt(3);s+=hp(32,32,q)+hp(32-hx,32,q)+hp(32+hx,32,q)+hp(32-hx/2,32-q*1.5,q)+hp(32+hx/2,32-q*1.5,q)+hp(32-hx/2,32+q*1.5,q)+hp(32+hx/2,32+q*1.5,q)}
 if(k==='waves')s+='<path d="M10 24 Q16 16 21 24 T32 24 T43 24 T54 24 M10 34 Q16 26 21 34 T32 34 T43 34 T54 34 M10 44 Q16 36 21 44 T32 44 T43 44 T54 44" fill="none" stroke="#9fd0e6" stroke-width="3" stroke-linecap="round"/>';
 if(k==='symmetry')s+='<path d="M32 12 V52" stroke="#ffe6a8" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M32 24 C22 12 10 20 14 32 C16 40 26 40 32 36 C38 40 48 40 50 32 C54 20 42 12 32 24Z" fill="#e79ab5" stroke="#ffd9e6" stroke-width="1.4"/><circle cx="32" cy="30" r="2.2" fill="#3a2440"/>';
 return s+'</svg>';
}

function buildRound(n){
 var P=pairs();H.round=n;H.found={};H.last=null;H.msg='';H.done=false;H.allDone=false;
 H.seed=((Date.now()>>>0)^(n*2654435761))>>>0;
 var fam=FAMS[n],board=[],others=[];
 P[fam].items.forEach(function(it){board.push(it.id)});
 var pool=[];FAMS.forEach(function(k){if(k!==fam)pool.push(k)});
 shuffle(pool);
 for(var i=0;i<3;i++){var its=P[pool[i]].items;others.push(its[Math.floor(rnd()*its.length)].id)}
 H.board=shuffle(board.concat(others));
}
function targets(){var fam=FAMS[H.round];return H.board.filter(function(id){return famOf(id)===fam})}

function css(){
 if(document.getElementById('ph211css'))return;
 var s=document.createElement('style');s.id='ph211css';
 s.textContent=[
 '#patterns .ph211-head{display:flex;align-items:center;gap:12px;justify-content:center;flex-wrap:wrap;margin:6px 0 4px;text-align:left}',
 '#patterns .ph211-badge{flex:none;width:64px;height:64px}',
 '#patterns .ph211-head h3{margin:0;font-size:1.3rem}',
 '#patterns .ph211-head p{margin:2px 0 0}',
 '#patterns .ph211-dots{display:flex;gap:7px;justify-content:center;margin:6px 0 10px;padding:0;list-style:none}',
 '#patterns .ph211-dots li{width:11px;height:11px;border-radius:50%;border:2px solid #b8893a;background:transparent}',
 '#patterns .ph211-dots li.on{background:#e6b454}',
 '#patterns .ph211-dots li.now{box-shadow:0 0 0 3px rgba(230,180,84,.35)}',
 '#patterns .ph211-board{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}',
 '@media (min-width:700px){#patterns .ph211-board{grid-template-columns:repeat(4,minmax(0,1fr))}}',
 '@media (max-width:699px){#patterns .ph211{margin-left:18px;margin-right:-18px}}', /* shift the board and fact card right, same width, clear of the floating Home button (ends at 54 px; cards start at 43 px) on narrow screens */
 '#patterns .ph211-card{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;min-height:44px;border-radius:16px;border:2px solid rgba(140,110,60,.35);background:rgba(255,250,238,.7);color:inherit;font:inherit;cursor:pointer;position:relative}',
 '#patterns .ph211-card svg{width:100%;height:auto;max-width:150px;display:block}',
 '#patterns .ph211-card .ph211-name{font-weight:700;font-size:.95rem;line-height:1.25;text-align:center}',
 '#patterns .ph211-card.found{border-color:#e0a526;box-shadow:0 0 0 3px rgba(240,190,80,.55),0 0 18px rgba(240,190,80,.55)}',
 '#patterns .ph211-card .ph211-check{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;background:#e6b454;display:none;align-items:center;justify-content:center}',
 '#patterns .ph211-card.found .ph211-check{display:flex}',
 '#patterns .ph211-card.miss{animation:ph211shake .38s ease}',
 '@keyframes ph211shake{0%,100%{transform:translateX(0)}30%{transform:translateX(-4px)}70%{transform:translateX(4px)}}',
 '@media (prefers-reduced-motion:reduce){#patterns .ph211-card.miss{animation:none}}',
 '#patterns .ph211-fact{display:flex;gap:12px;align-items:center;margin:10px 0;padding:10px 12px;border-radius:16px;border:2px solid rgba(224,165,38,.55);background:rgba(255,244,214,.75);text-align:left}',
 '#patterns .ph211-fact svg{width:84px;height:84px;flex:none}',
 '#patterns .ph211-fact p{margin:2px 0}',
 '#patterns .ph211-msg{min-height:1.5em;margin:6px 0;text-align:center}',
 '#patterns .ph211-tie{margin:8px auto;max-width:34em;text-align:center;font-weight:700}',
 '#patterns .ph211-next{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0}',
 '#patterns .ph211-next button{min-height:48px;padding:8px 18px;font-size:1.05rem}',
 'html[data-look-theme="contrast"] #patterns .ph211-card,html[data-look-theme="dark"] #patterns .ph211-card,body.bedtime #patterns .ph211-card,body.candle #patterns .ph211-card{background:rgba(34,36,58,.85);border-color:rgba(230,180,84,.35);color:#f6efe0}',
 'html[data-look-theme="contrast"] #patterns .ph211-fact,html[data-look-theme="dark"] #patterns .ph211-fact,body.bedtime #patterns .ph211-fact,body.candle #patterns .ph211-fact{background:rgba(48,42,30,.9);color:#f6efe0}'
 ].join('\n');
 document.head.appendChild(s);
}

function shell(title,inner){
 try{if(typeof root.patShell==='function')return root.patShell(title,inner)}catch(e){}
 return '<div class="card math-card"><button type="button" onclick="patOpen106(null)">'+esc(t('Patterns Everywhere'))+'</button><h2>'+title+'</h2>'+inner+'</div>';
}
function check(){return '<span class="ph211-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5 L10 17 L19 7" fill="transparent" stroke="#2a1f12" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'}

function draw(){
 var el=document.getElementById('patterns');if(!el||!pairs())return;
 css();
 var fam=FAMS[H.round],tg=targets(),nFound=tg.filter(function(id){return H.found[id]}).length;
 var dots='<ol class="ph211-dots" aria-label="'+esc(t('Pattern {n} of {m}',{n:H.round+1,m:FAMS.length}))+'">';
 for(var i=0;i<FAMS.length;i++)dots+='<li class="'+(i<H.round||H.allDone?'on ':'')+(i===H.round?'now':'')+'"></li>';
 dots+='</ol>';
 var body='<div class="ph211" data-ph211="1" data-round="'+fam+'">'+
  '<div class="ph211-head">'+badge(fam)+'<div><h3>'+esc(famName(fam))+'</h3><p class="soft">'+esc(t('Tap every picture that has this pattern.'))+'</p></div></div>'+dots+
  '<div class="ph211-board">'+H.board.map(function(id){
    var it=itemOf(id),f=!!H.found[id];
    return '<button type="button" class="ph211-card'+(f?' found':'')+'" data-ph211-id="'+esc(id)+'" data-ph211-fam="'+esc(famOf(id))+'" aria-pressed="'+(f?'true':'false')+'">'+art(id)+'<span class="ph211-name">'+esc(cap(it))+'</span>'+check()+'</button>';
  }).join('')+'</div>'+
  '<p class="ph211-msg soft" data-ph211-msg aria-live="polite">'+esc(H.msg||t('Found {n} of {m}.',{n:nFound,m:tg.length}))+'</p>';
 if(H.last){var li=itemOf(H.last);
  body+='<div class="ph211-fact" data-ph211-fact="'+esc(H.last)+'">'+art(H.last)+'<div><p><b>'+esc(cap(li))+'</b></p><p>'+esc(fact(li))+'</p><p class="soft pat-credit">'+esc(t('This fact follows {src}.',{src:li.src}))+'</p></div></div>';
 }
 if(H.done){
  body+='<p class="ph211-tie" data-ph211-tie>'+esc(H.allDone?t('You found every pattern.'):t('You found them all.'))+'</p>'+
   '<p class="pat-thread kline" style="text-align:center">'+esc(t(TIE[fam]))+'</p>'+
   '<div class="ph211-next">'+(H.allDone?'<button type="button" class="p" data-ph211-again>'+esc(t('Play again'))+'</button>':'<button type="button" class="p" data-ph211-next>'+esc(t('Next pattern'))+'</button>')+'</div>';
 }
 body+='</div>';
 el.innerHTML=shell(esc(t(TILE_NAME)),body);
 bind(el);
 try{if(typeof root.turtlePlace105==='function')root.turtlePlace105('patterns')}catch(e){}
}
function bind(el){
 var cards=el.querySelectorAll('[data-ph211-id]');
 for(var i=0;i<cards.length;i++)(function(b){b.onclick=function(){tap(b.getAttribute('data-ph211-id'),b)}})(cards[i]);
 var nx=el.querySelector('[data-ph211-next]');if(nx)nx.onclick=function(){buildRound(H.round+1);draw();top()};
 var ag=el.querySelector('[data-ph211-again]');if(ag)ag.onclick=function(){buildRound(0);draw();top()};
}
function top(){try{root.scrollTo(0,0)}catch(e){}}
function tap(id,btn){
 var fam=FAMS[H.round];
 if(H.found[id]){H.last=id;draw();return}
 if(famOf(id)===fam){
  H.found[id]=1;H.last=id;H.msg='';
  var tg=targets(),n=tg.filter(function(x){return H.found[x]}).length;
  glow(67+Math.min(n,5)*2,.35,.04);
  if(n===tg.length){H.done=true;if(H.round===FAMS.length-1)H.allDone=true;setTimeout(function(){glow(79,.7,.035)},260)}
 }else{
  H.msg=t('Look again. That one has a different pattern.');
  if(btn&&!reduced()){btn.classList.remove('miss');void btn.offsetWidth;btn.classList.add('miss')}
  draw();
  var m=document.querySelector('#patterns [data-ph211-id="'+id+'"]');if(m&&!reduced())m.classList.add('miss');
  return;
 }
 draw();
}

function relabel(){
 try{
  var b=document.querySelector('#patterns .pat-units .hubtile[data-pat="same"], #patterns .pat-units .hubtile[onclick*="patOpen106(\'same\')"]');
  if(!b)return;
  var sm=b.querySelector('small'),want=t(TILE_NAME),wantS=t(TILE_SUB);
  for(var n=b.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.nodeValue.trim()&&n.nodeValue.trim()!==want)n.nodeValue=want}
  if(sm&&sm.textContent!==wantS)sm.textContent=wantS;
  if(!sm){ /* tile text may be in an element */ }
 }catch(e){}
}
var obsOn=false;
function observe(){
 if(obsOn||typeof MutationObserver!=='function')return;var el=document.getElementById('patterns');if(!el)return;obsOn=true;
 new MutationObserver(function(){relabel()}).observe(el,{childList:true,subtree:true,characterData:true});
}

function install(){
 wrapFn(root,'patSameDraw106',MARK,function(prev){
  return function(fam){
   if(!pairs())return prev.apply(this,arguments);
   try{if(typeof PAT106==='object'&&PAT106)PAT106.unit='same'}catch(e){}
   buildRound(0); /* every fresh open starts at round 1; taps redraw with draw() directly */
   draw();
  };
 });
 wrapFn(root,'gT',MARK_GT,function(prev){
  return function(s){
   if(s==='Same Shape, Big and Small'||s==='Patterns in the world')return TILE_NAME;
   if(s==='One pattern at two scales.'||s==='Spirals, branches, hexagons, waves and mirror pairs.')return TILE_SUB;
   return prev.apply(this,arguments);
  };
 });
 observe();relabel();
}
root.PatternHunt211={state:H,build:buildRound,draw:draw,fams:FAMS,famOf:famOf};
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',function(){install();setTimeout(install,700);setTimeout(install,2200)});
})(typeof window!=='undefined'?window:this);
