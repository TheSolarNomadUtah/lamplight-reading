/* Lamplight v184 — First Letter Garden (Lantern Letter) in stories,
   hunt empty-tap does not zoom, Same Shape Home-button clearance. */
(function(root){
'use strict';

function $(id){return document.getElementById(id)}
function hook(name, wrap){
  var prev=root[name];
  if(typeof prev!=='function')return false;
  if(prev._v184)return true;
  var next=wrap(prev);
  next._v184=1;
  root[name]=next;
  return true;
}
function t184(s, vars){
  var out=s;
  try{if(typeof gT==='function') out=gT(s)}catch(e){}
  if(vars){
    Object.keys(vars).forEach(function(k){
      out=String(out).split('{'+k+'}').join(String(vars[k]));
    });
  }
  return out;
}
function reduced184(){
  try{
    if(typeof lampReduced73==='function'&&lampReduced73()) return true;
  }catch(e){}
  try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e2){return false}
}
function rawGet184(k){
  try{if(typeof RAW!=='undefined'&&RAW.get) return RAW.get(k)}catch(e){}
  try{return localStorage.getItem(k)}catch(e2){return null}
}
function rawSet184(k,v){
  try{if(typeof RAW!=='undefined'&&RAW.set){RAW.set(k,v);return}}catch(e){}
  try{localStorage.setItem(k,v)}catch(e2){}
}
function isDark184(){
  try{
    if(typeof patNight==='function'&&patNight()) return true;
  }catch(e){}
  try{
    var th=(document.documentElement.dataset.lookTheme||'');
    if(/night|dark|contrast/i.test(th)) return true;
    var b=getComputedStyle(document.body).backgroundColor||'';
    var m=b.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if(m) return (+m[1]+ +m[2]+ +m[3])<384;
  }catch(e2){}
  return false;
}

/* ---- CSS: lantern story chrome, two-plate highlight, Same Shape Home room ---- */
function css184(){
  if($('il184css')) return;
  var s=document.createElement('style');s.id='il184css';
  s.textContent=
    '#session .story,#solo .story{position:relative;display:flow-root}'+
    '#session .story .w.is-drop.cur,#solo .story .w.is-drop.cur{background:transparent;box-shadow:none}'+
    '#session .story .w.is-drop.cur::before,#solo .story .w.is-drop.cur::before{content:none!important;display:none!important}'+
    '.lt-hi-plate{position:absolute;background:var(--hi,#c28500);box-shadow:inset 0 0 0 2px var(--ink,#2f2a24);border-radius:10px;pointer-events:none;z-index:0}'+
    '.lt-drop{display:inline-block;vertical-align:baseline;position:relative;box-sizing:border-box;margin-right:.12em}'+ /*_lpDC215: tile stays the first letter, inline so no line wraps beside it*/
    '.lt-pre{position:absolute;left:0;top:0;line-height:normal;white-space:nowrap;font:inherit;color:inherit;z-index:2}'+
    '.lt-pre::before{content:attr(data-ch)}'+
    '.lw216h::before{content:\"\\00AD\"}'+ /*_lpDC216b soft hyphen shown only at a line break*/
    '.lt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'+
    '.w.is-drop.lt-one216{margin-right:-6px}.w.is-drop.lt-one216 .lt-drop{margin-right:0}'+ /*_lpDC216: one-letter first word: gap to the next word = a normal word space*/
    'html.lt-noanim .lt .lt-gl,html.lt-noanim .lt .lt-vc,html.lt-noanim .lt .lt-v,'+
    'html.lt-noanim .lt .lt-f,html.lt-noanim .lt .lt-sd,html.lt-noanim .lt .lt-fl{'+
      'animation:none!important;opacity:1;stroke-dashoffset:0;transform:none}'+
    'html[data-look-theme="dark"] .lt,html[data-look-theme="contrast"] .lt{'+
      '--lt-field:#140C08;--lt-g:#E8A840;--lt-ga:.3;--lt-frame:#C47A00;--lt-dot:#E6B454;'+
      '--lt-ink:#F3E0B8;--lt-rim:#C47A00;--lt-leaf:#9AB07A;--lt-pet:#F4D09A;--lt-fc:#C47A00}'+
    '@media (max-width:640px){'+
      '#patterns.il184-same,#patterns.il183-same{padding-bottom:calc(56px + 44px + 24px)}'+ 
      '#patterns.il184-same .same181-quiz,#patterns.il183-same .same181-quiz{padding-bottom:calc(56px + 44px + 24px)}'+
    '}';
  document.head.appendChild(s);
}

/* ---- 1. First Letter Garden ---- */
var LEAD184=/^[\s¿¡«“‘"'(\[—–-]*/;
var LETTER184=/[A-Za-zÀ-ÖØ-öø-ÿ]/;

function letterOn184(){return rawGet184('lamp_letter')!=='off'}
function stillLetter184(){return !letterOn184()||reduced184()}
function applyNoanimClass184(){
  try{document.documentElement.classList.toggle('lt-noanim',!letterOn184())}catch(e){}
}
function refreshAllDrops184(){
  storyRoots184().forEach(function(p){
    var w=p.querySelector('.w.is-drop');
    var box=p.querySelector('.lt-drop');
    if(box&&w&&w.dataset.ch) refreshDrop184(box,w.dataset.ch);
    if(box||p) fitLantern184(p); /*_lpDC216b also fit long words when the lantern letter is off*/
    syncHighlight184(p);
  });
}
function letterSet184(on){
  rawSet184('lamp_letter',on?'on':'off');
  applyNoanimClass184();
  try{
    if($('look')&&!$('look').classList.contains('hidden')&&typeof renderLook==='function') renderLook();
  }catch(e){}
  try{refreshAllDrops184();applyLantern184()}catch(e2){}
}

function lanternDrop184(wordSpan, opts){
  opts=opts||{};
  if(!wordSpan||!root.LANTERN||typeof LANTERN.svg!=='function') return null;
  if(wordSpan.querySelector('.lt-drop')) return wordSpan.querySelector('.lt-drop');
  var w=document.createTreeWalker(wordSpan,4),n,i=-1;
  while((n=w.nextNode())){i=n.data.search(LETTER184);if(i>=0)break}
  if(!n) return null;
  var ch=n.data.charAt(i);
  var up=ch.toUpperCase();
  if(!LANTERN.plan||!LANTERN.plan(up)||!LEAD184.test(n.data.slice(0,i))) return null;
  var lead=n.data.slice(0,i),vis=lead.replace(/\s+/g,'');
  var rest=n.splitText(i);rest.splitText(1);
  var sr=document.createElement('span');sr.className='lt-sr';
  rest.parentNode.replaceChild(sr,rest);sr.appendChild(rest);
  if(vis){n.data='';sr.insertBefore(document.createTextNode(lead),rest)}
  var box=document.createElement('span');box.className='lt-drop';box.setAttribute('aria-hidden','true');
  wordSpan.insertBefore(box,wordSpan.firstChild);
  var still=opts.still!=null?opts.still:stillLetter184();
  var dark=opts.dark!=null?opts.dark:isDark184();
  box.innerHTML=LANTERN.svg(ch,{still:still,read:still||!!opts.read,dark:dark});
  if(vis){var pre=document.createElement('span');pre.className='lt-pre';pre.setAttribute('data-ch',vis);box.insertBefore(pre,box.firstChild)}
  wordSpan.classList.add('is-drop');
  wordSpan.dataset.ch=ch;
  return box;
}

function refreshDrop184(box, ch){
  if(!box||!root.LANTERN||typeof LANTERN.svg!=='function') return;
  var pre=box.querySelector('.lt-pre');
  var still=stillLetter184();
  var dark=isDark184();
  var html=LANTERN.svg(ch,{still:still,read:still,dark:dark});
  box.innerHTML=html;
  if(pre) box.insertBefore(pre,box.firstChild);
}

var DC215_SCALE=0.8; /*_lpDC215 smaller lantern tile: about 95 px instead of about 119 px at the default size*/
function markOne216(p){ /*_lpDC216 marks a first word that is only the lantern letter (e.g. "s", "A", "I")*/
  var fw=p&&p.querySelector('.w.is-drop');if(!fw)return false;
  var vis='',w=document.createTreeWalker(fw,4),n;
  while((n=w.nextNode())){if(n.parentElement&&n.parentElement.closest&&n.parentElement.closest('.lt-drop,.lt-sr'))continue;vis+=n.data}
  var one=!vis.replace(/\s+/g,'');
  if(one) fw.classList.add('lt-one216'); else fw.classList.remove('lt-one216');
  return one;
}
function fitLantern184(p){
  var box=p&&p.querySelector('.lt-drop');if(!box){try{fitLongWords216(p)}catch(eL0){}return} /*_lpDC216b*/
  try{markOne216(p)}catch(eM){}
  var cs=getComputedStyle(p),fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight);
  if(!(lh>0)) lh=fs*1.2;
  var pr=document.createElement('span');pr.style.cssText='display:inline-block;width:0;height:0';
  var parent=box.parentNode;
  box.style.display='none';parent.insertBefore(pr,box);
  var b1=pr.getBoundingClientRect().bottom-p.getBoundingClientRect().top-parseFloat(cs.paddingTop||0)-parseFloat(cs.borderTopWidth||0);
  pr.remove();box.style.display='';
  var cap=fs*.7;
  try{
    var c=document.createElement('canvas').getContext('2d');
    c.font=cs.fontStyle+' '+cs.fontWeight+' 400px '+cs.fontFamily;
    var m=c.measureText('H');
    if(m.actualBoundingBoxAscent>0) cap=m.actualBoundingBoxAscent*fs/400;
  }catch(e){}
  var top=b1-cap,h=(2*lh+cap)*DC215_SCALE,pw=0,pre=box.querySelector('.lt-pre'); /*_lpDC215*/
  if(pre){
    pre.style.top='0px';
    var q=document.createElement('span');q.style.cssText='display:inline-block;width:0;height:0';
    pre.appendChild(q);
    var off=q.getBoundingClientRect().bottom-pre.getBoundingClientRect().top;q.remove();
    pre.style.top=(cap-off)+'px';
    pw=pre.getBoundingClientRect().width+fs*.12;
  }
  box.style.marginTop='0px';box.style.height=h+'px'; /*_lpDC215 inline: sits on the baseline*/box.style.width=(h+pw)+'px';box.style.paddingLeft=pw+'px';
  var sv=box.querySelector('svg');if(sv){sv.style.width=sv.style.height=h+'px'}
  try{keepBeside216(p,box,fs,pw)}catch(eK){} /*_lpDC216*/
  try{fitLongWords216(p)}catch(eL){} /*_lpDC216b*/
}

/*_lpDC216 large text on a narrow screen: the tile grows with the text, and past a point the rest of the
  first word ("[S]" + "am") or, for a one-letter first word, the next word ("[S]" + "says") no longer fits
  beside it and drops under the tile, which splits the word. Then shrink the tile just enough to keep it
  beside, never below about 2.2x the text size (still clearly bigger than the text). Normal sizes never change.*/
var DC216_MIN=2.2;
function textRects216(el){
  var out=[],w=document.createTreeWalker(el,4),n;
  while((n=w.nextNode())){
    var pe=n.parentElement,skip=false;
    while(pe&&pe!==el.parentNode){if(pe.classList&&(pe.classList.contains('lt-drop')||pe.classList.contains('lt-sr'))){skip=true;break}pe=pe.parentNode}
    if(skip||!n.data.replace(/\s+/g,'')) continue;
    var rg=document.createRange();rg.selectNodeContents(n);
    var rs=rg.getClientRects();
    for(var i=0;i<rs.length;i++) if(rs[i].width>0.5) out.push(rs[i]);
  }
  return out;
}
function keepBeside216(p,box,fs,pw){
  var fw=box.parentNode;
  if(!fw||!fw.classList||!fw.classList.contains('w')) return;
  var one=fw.classList.contains('lt-one216');
  var target=fw;
  if(one){target=fw.nextElementSibling;while(target&&!(target.classList&&target.classList.contains('w'))) target=target.nextElementSibling}
  if(!target) return;
  var svg=box.querySelector('svg');
  function setH(x){box.style.height=x+'px';box.style.width=(x+pw)+'px';if(svg){svg.style.width=svg.style.height=x+'px'}}
  function beside(){
    var rs=textRects216(target);if(!rs.length) return true;
    var t=box.getBoundingClientRect(),r=rs[0];
    return r.left>=t.right-1 && r.top<t.bottom-1 && r.bottom>t.top+1;
  }
  if(beside()) return;
  var h=parseFloat(box.style.height),minH=fs*DC216_MIN,guard=0;
  while(h>minH&&guard<120){guard++;h=Math.max(minH,h-2);setH(h);if(beside()) break}
}

/*_lpDC216b long words: at large text on a 320 px screen a few long words (e.g. grandmother, bioluminescence)
  are wider than the story column and push the page sideways (already so on 47623c9).
  Every word keeps the story's text size. A listed word that does not fit its line gets break points at real
  syllable boundaries (soft hyphens in empty aria-hidden spans, so a hyphen shows only where the line breaks).
  The spans hold no text, so textContent (tap-to-hear, screen readers, saved text) is unchanged. Words that fit,
  and words not on the list, are left whole.*/
var LW216_HY={ /* key: word letters, lower case. value: syllables */
  'bioluminescence':'bi-o-lu-mi-nes-cence','grandmother':'grand-moth-er','mountainside':'moun-tain-side',
  'congressional':'con-gres-sion-al','measurements':'meas-ure-ments','programming':'pro-gram-ming',
  'thoughtfully':'thought-ful-ly','neighborhood':'neigh-bor-hood',
  'demonstrations':'dem-on-stra-tions','understanding':'un-der-stand-ing','photographing':'pho-to-graph-ing',
  'straightforward':'straight-for-ward','woodpecker':'wood-peck-er','disappointed':'dis-ap-point-ed',
  'complaining':'com-plain-ing','observatory':'ob-ser-va-to-ry','observatories':'ob-ser-va-to-ries',
  'handwriting':'hand-writ-ing','information':'in-for-ma-tion','bookmobile':'book-mo-bile','mountaintops':'moun-tain-tops',
  'shimmering':'shim-mer-ing','communities':'com-mu-ni-ties','remembered':'re-mem-bered','standardized':'stan-dard-ized',
  'accidentally':'ac-ci-den-tal-ly','advertisement':'ad-ver-tise-ment','announcing':'an-nounc-ing','approaching':'ap-proach-ing',
  'approximate':'ap-prox-i-mate','arrangement':'ar-range-ment','arrangements':'ar-range-ments','assessment':'as-sess-ment',
  'astronomer':'as-tron-o-mer','astronomers':'as-tron-o-mers','automatically':'au-to-mat-i-cal-ly','background':'back-ground',
  'comfortable':'com-fort-a-ble','comfortably':'com-fort-a-bly','comparison':'com-par-i-son','condensation':'con-den-sa-tion',
  'conversation':'con-ver-sa-tion','cottonwood':'cot-ton-wood','demonstrate':'dem-on-strate','disagreement':'dis-a-gree-ment',
  'discoveries':'dis-cov-er-ies','educational':'ed-u-ca-tion-al','everywhere':'ev-ery-where','experiences':'ex-pe-ri-enc-es',
  'explanation':'ex-pla-na-tion','extraordinary':'ex-traor-di-nar-y',"farnsworth\u2019s":"farns-worth-\'s",'farnsworth\'s':"farns-worth-\'s",
  'grandfather':'grand-fa-ther',"grandma\u2019s":"grand-ma-\'s","grandma\'s":"grand-ma-\'s",
  'improvement':'im-prove-ment','ingredients':'in-gre-di-ents','instructions':'in-struc-tions','investigation':'in-ves-ti-ga-tion',
  'measurement':'meas-ure-ment','noticeboard':'no-tice-board','observations':'ob-ser-va-tions','permission':'per-mis-sion',
  'photograph':'pho-to-graph','photographed':'pho-to-graphed','photographs':'pho-to-graphs','practicing':'prac-tic-ing',
  'preliminary':'pre-lim-i-nar-y','presentation':'pre-sen-ta-tion','replacement':'re-place-ment','scaffolding':'scaf-fold-ing',
  'temperature':'tem-per-a-ture','thornbury':'thorn-bur-y','timpanogos':'tim-pa-no-gos','understand':'un-der-stand',
  'unidentified':'un-i-den-ti-fied','wednesday':'wednes-day','wildflowers':'wild-flow-ers'
};
function lw216Key(w){
  var t='',n,k;
  for(k=0;k<w.childNodes.length;k++){n=w.childNodes[k];if(n.nodeType===3)t+=n.data}
  return t.replace(/^[^A-Za-zÀ-ɏ]+|[^A-Za-zÀ-ɏ]+$/g,'').toLowerCase();
}
function lw216Clear(w){
  var hs=w.querySelectorAll('.lw216h'),i;
  for(i=0;i<hs.length;i++) hs[i].parentNode.removeChild(hs[i]);
  w.normalize();
  w.removeAttribute('data-lw216');
}
function lw216Insert(w,syl){
  /* walk direct text nodes; syllable cuts are offsets in the joined direct text */
  var cuts=[],pos=0,i,parts=syl.split('-');
  for(i=0;i<parts.length-1;i++){pos+=parts[i].length;cuts.push(pos)}
  var nodes=[],k,off=0;
  for(k=0;k<w.childNodes.length;k++) if(w.childNodes[k].nodeType===3) nodes.push(w.childNodes[k]);
  var lead=0;{var t='';for(k=0;k<nodes.length;k++)t+=nodes[k].data;var mm=/^[^A-Za-zÀ-ɏ]+/.exec(t);lead=mm?mm[0].length:0}
  for(i=cuts.length-1;i>=0;i--){
    var c=cuts[i]+lead,acc=0;
    for(k=0;k<nodes.length;k++){
      var len=nodes[k].data.length;
      if(c>acc&&c<acc+len){
        var rest=nodes[k].splitText(c-acc);
        var h=document.createElement('span');h.className='lw216h';h.setAttribute('aria-hidden','true');
        w.insertBefore(h,rest);break;
      }
      acc+=len;
    }
  }
  w.setAttribute('data-lw216','1');
}
function lw216Overflows(w,avail){
  var r=w.getBoundingClientRect();
  if(r.width>avail+0.5) return true;
  /* a word that starts mid-line can wrap whole to the next line; only wider-than-line words overflow */
  return false;
}
function fitLongWords216(p){
  if(!p)return;
  var ws=p.querySelectorAll('.w'),i,w;
  for(i=0;i<ws.length;i++){if(ws[i].getAttribute('data-lw216')) lw216Clear(ws[i])}
  var pcs=getComputedStyle(p),avail=p.clientWidth-(parseFloat(pcs.paddingLeft)||0)-(parseFloat(pcs.paddingRight)||0);
  if(!(avail>40))return;
  for(i=0;i<ws.length;i++){
    w=ws[i];if(w.classList.contains('is-drop'))continue;
    if(!lw216Overflows(w,avail))continue;
    var syl=LW216_HY[lw216Key(w)];
    if(syl) lw216Insert(w,syl);
  }
}
function syncHighlight184(p){
  if(!p) return null;
  p.querySelectorAll('.lt-hi-plate').forEach(function(el){el.remove()});
  var w=p.querySelector('.w.is-drop.cur');
  if(!w) return null;
  var pr=p.getBoundingClientRect();
  var drop=w.querySelector('.lt-drop');
  var boxes=[];
  if(drop){
    var dr=drop.getBoundingClientRect();
    var pre=drop.querySelector('.lt-pre');
    if(pre){
      var pp=pre.getBoundingClientRect();
      var left=Math.min(dr.left,pp.left), top=Math.min(dr.top,pp.top), right=Math.max(dr.right,pp.right), bottom=Math.max(dr.bottom,pp.bottom);
      dr={x:left,y:top,left:left,top:top,right:right,bottom:bottom,width:right-left,height:bottom-top};
    }
    boxes.push(dr);
  }
  var range=document.createRange(), node, walker=document.createTreeWalker(w,4);
  while((node=walker.nextNode())){
    if(node.parentElement&&node.parentElement.classList.contains('lt-sr')) continue;
    if(!node.data||!node.data.trim()) continue;
    range.selectNode(node);
    Array.prototype.push.apply(boxes, range.getClientRects());
  }
  var pad=4, plates=[];
  boxes.forEach(function(r){
    if(r.width<1||r.height<1) return;
    var plate=document.createElement('span');
    plate.className='lt-hi-plate';
    plate.setAttribute('aria-hidden','true');
    plate.style.left=(r.left-pr.left-pad)+'px';
    plate.style.top=(r.top-pr.top-pad)+'px';
    plate.style.width=(r.width+pad*2)+'px';
    plate.style.height=(r.height+pad*2)+'px';
    p.insertBefore(plate,p.firstChild);
    plates.push(r);
  });
  return plates;
}

function storyRoots184(){
  var roots=[];
  ['session','solo'].forEach(function(id){
    var el=$(id);
    if(!el||el.classList.contains('hidden')) return;
    el.querySelectorAll('.story').forEach(function(p){
      if(p.querySelector('.w')) roots.push(p);
    });
  });
  return roots;
}

function applyLantern184(){
  applyNoanimClass184();
  if(!root.LANTERN||typeof LANTERN.svg!=='function') return 0;
  var n=0;
  storyRoots184().forEach(function(p){
    var first=p.querySelector('.w');
    if(!first) return;
    var box=first.querySelector('.lt-drop');
    if(!box){
      box=lanternDrop184(first,{still:stillLetter184(),read:stillLetter184(),dark:isDark184()});
    }
    if(box){
      fitLantern184(p);
      syncHighlight184(p);
      n++;
    }
  });
  return n;
}

function markPageRead184(){
  document.querySelectorAll('#session .lt, #solo .lt').forEach(function(sv){
    sv.classList.add('lt-read');
  });
}

function mountLetterCard184(){
  var rootEl=$('look');
  if(!rootEl||rootEl.querySelector('[data-flg184]')) return;
  var on=letterOn184();
  var card=document.createElement('div');
  card.className='card';
  card.setAttribute('data-flg184','1');
  card.innerHTML='<h3>'+esc184(t184('Animated first letter'))+'</h3>'+
    '<p class="soft">'+esc184(t184('A glowing letter can grow once at the start of a story. It shows how the letter is written. This does not change story voices.'))+'</p>'+
    '<p><button class="p" data-flg184-on aria-pressed="'+(on?'true':'false')+'">'+esc184(t184('On'))+'</button> '+
    '<button data-flg184-off aria-pressed="'+(!on?'true':'false')+'">'+esc184(t184('Off'))+'</button></p>';
  var onBtn=card.querySelector('[data-flg184-on]');
  var offBtn=card.querySelector('[data-flg184-off]');
  if(on) onBtn.classList.add('p'); else offBtn.classList.add('p');
  onBtn.onclick=function(){letterSet184(true)};
  offBtn.onclick=function(){letterSet184(false)};
  rootEl.appendChild(card);
}
function esc184(s){
  return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});
}

function hookStories184(){
  hook('start',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{applyLantern184()}catch(e){}
      return r;
    };
  });
  hook('soloStart',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{applyLantern184()}catch(e){}
      return r;
    };
  });
  hook('dailyOpen64',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{applyLantern184()}catch(e){}
      return r;
    };
  });
  hook('lampTogetherCur83',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{
        storyRoots184().forEach(function(p){syncHighlight184(p)});
      }catch(e){}
      return r;
    };
  });
  hook('finish',function(prev){
    return function(){
      try{markPageRead184()}catch(e){}
      return prev.apply(this,arguments);
    };
  });
  hook('dailyFinish64',function(prev){
    return function(){
      try{markPageRead184()}catch(e){}
      return prev.apply(this,arguments);
    };
  });
  hook('soloDone',function(prev){
    return function(){
      try{markPageRead184()}catch(e){}
      return prev.apply(this,arguments);
    };
  });
  hook('applyLook',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{
        applyNoanimClass184();
        storyRoots184().forEach(function(p){
          var box=p.querySelector('.lt-drop');
          var w=p.querySelector('.w.is-drop');
          if(box&&w&&w.dataset.ch) refreshDrop184(box,w.dataset.ch);
          if(box||p) fitLantern184(p); /*_lpDC216b also fit long words when the lantern letter is off*/
          syncHighlight184(p);
        });
      }catch(e){}
      return r;
    };
  });
  hook('renderLook',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{mountLetterCard184()}catch(e){}
      return r;
    };
  });
  try{if(typeof RENDER==='object') RENDER.look=root.renderLook}catch(e){}
  hook('afterShow95',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{if(id==='look') mountLetterCard184()}catch(e){}
      return r;
    };
  });
}

function watchStories184(){
  if(watchStories184._on) return;
  watchStories184._on=1;
  var t=0;
  var obs=new MutationObserver(function(){
    if(t) return;
    t=requestAnimationFrame(function(){
      t=0;
      try{
        var needs=false;
        storyRoots184().forEach(function(p){
          var w=p.querySelector('.w');
          if(w&&!w.querySelector('.lt-drop')) needs=true;
        });
        if(needs) applyLantern184();
        else storyRoots184().forEach(function(p){if(p.querySelector('.w.cur.is-drop')) syncHighlight184(p)});
      }catch(e){}
    });
  });
  ['session','solo'].forEach(function(id){
    var el=$(id);if(el) obs.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  });
  addEventListener('resize',function(){
    try{storyRoots184().forEach(function(p){fitLantern184(p);syncHighlight184(p)})}catch(e){}
  });
  try{
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){
      try{storyRoots184().forEach(function(p){fitLantern184(p);syncHighlight184(p)})}catch(e){}
    });
  }catch(e2){}
}

/* ---- 2. Hunt empty tap: no zoom; optional pulse of gold dots ---- */
function huntMode184(){
  try{if(root.IL163&&typeof IL163.mode==='function') return IL163.mode()}catch(e){}
  try{return (PAT106&&PAT106.ex&&PAT106.ex.mode163)||''}catch(e2){return ''}
}
function huntItems184(){
  var m=huntMode184(), IL=root.IL163;
  if(m==='baby'&&IL&&IL.babies) return IL.babies;
  if(m==='antenna'&&IL&&IL.bulbs) return [3,4,5].map(function(p){return IL.bulbs[p]});
  return [];
}
function huntHit184(cv, ev){
  if(typeof patExAt106!=='function'||typeof PAT106!=='object'||!PAT106.ex) return null;
  var clientX=ev&&ev.clientX, clientY=ev&&ev.clientY;
  if(clientX==null||clientY==null) return null;
  var p=patExAt106(cv,clientX,clientY), ex=PAT106.ex;
  var span=ex.span, tol=span*0.045, best=null, bd=1e9;
  huntItems184().forEach(function(it){
    var d=Math.hypot(p.x-it.cx,p.y-it.cy);
    if(d<tol&&d<bd){bd=d;best=it}
  });
  return best;
}
function paintPulseDots184(cv, scale, alpha){
  var items=huntItems184();
  if(!cv||!items.length||typeof PAT106!=='object'||!PAT106.ex) return 0;
  var ex=PAT106.ex, x=cv.getContext('2d');
  if(!x) return 0;
  var W=cv.width, H=cv.height, span=ex.span, cx=ex.cx, cy=ex.cy;
  var xmin=cx-span/2, ymin=cy-span*H/W/2, n=0;
  x.save();
  items.forEach(function(it){
    var u=(it.cx-xmin)/span, v=(it.cy-ymin)/(span*H/W);
    if(u<-0.05||u>1.05||v<-0.05||v>1.05) return;
    var r=Math.max(8,Math.min(W,H)*0.035)*(scale||1);
    x.beginPath();x.arc(u*W,v*H,r,0,Math.PI*2);
    x.fillStyle='rgba(230,180,84,'+(alpha!=null?alpha:0.7)+')';
    x.strokeStyle='rgba(255,246,216,.95)';x.lineWidth=2;x.fill();x.stroke();
    if(it.spokes||it.label){
      x.fillStyle='#3a2a1a';x.font='700 13px system-ui,sans-serif';
      x.textAlign='center';x.textBaseline='middle';
      x.fillText(String(it.spokes||it.label),u*W,v*H);
    }
    n++;
  });
  x.restore();
  return n;
}
function pulseHuntDots184(cv){
  cv=cv||$('patExCv');
  if(!cv) return;
  if(reduced184()){
    try{if(typeof paintHuntDots182==='function') paintHuntDots182(cv)}catch(e){}
    return;
  }
  if(pulseHuntDots184._on) return;
  pulseHuntDots184._on=1;
  var x=cv.getContext('2d');
  var snap=null;
  try{snap=x.getImageData(0,0,cv.width,cv.height)}catch(e){}
  var t0=performance.now(), dur=650;
  function frame(t){
    var k=Math.min(1,(t-t0)/dur);
    var wave=Math.sin(k*Math.PI);
    if(snap) x.putImageData(snap,0,0);
    paintPulseDots184(cv, 1+0.5*wave, 0.55+0.35*wave);
    if(k<1) requestAnimationFrame(frame);
    else{
      if(snap) x.putImageData(snap,0,0);
      try{if(typeof paintHuntDots182==='function') paintHuntDots182(cv)}catch(e2){}
      pulseHuntDots184._on=0;
    }
  }
  requestAnimationFrame(frame);
}
function wrapHuntTap184(){
  hook('patExTap106',function(prev){
    return function(cv,ev){
      var m=huntMode184();
      if(m==='baby'||m==='antenna'){
        var hit=huntHit184(cv,ev);
        if(hit) return prev.apply(this,arguments);
        try{pulseHuntDots184(cv)}catch(e){}
        return;
      }
      return prev.apply(this,arguments);
    };
  });
}

/* ---- 3. Same Shape: room so cards can scroll clear of #fhome ---- */
function markSame184(u){
  var el=$('patterns');
  if(!el) return;
  if(u==='same') el.classList.add('il184-same');
  else el.classList.remove('il184-same');
}
function wrapSameHome184(){
  hook('patOpen106',function(prev){
    return function(u){
      var r=prev.apply(this,arguments);
      try{markSame184(u)}catch(e){}
      return r;
    };
  });
  hook('patSameDraw106',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{var el=$('patterns');if(el) el.classList.add('il184-same')}catch(e){}
      return r;
    };
  });
}

function install(){
  css184();
  applyNoanimClass184();
  hookStories184();
  watchStories184();
  wrapHuntTap184();
  wrapSameHome184();
  try{if($('look')&&!$('look').classList.contains('hidden')) mountLetterCard184()}catch(e){}
  try{
    if(typeof PAT106==='object') markSame184(PAT106.unit);
  }catch(e2){}
  try{applyLantern184()}catch(e3){}
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install);
else install();

root.IL184={
  version:184,
  letterOn:letterOn184,
  letterSet:letterSet184,
  stillLetter:stillLetter184,
  applyLantern:applyLantern184,
  fit:fitLantern184,
  syncHighlight:syncHighlight184,
  huntMode:huntMode184,
  huntHit:huntHit184,
  pulseHuntDots:pulseHuntDots184
};
root.letterSet184=letterSet184;
root.letterOn184=letterOn184;

})(typeof window!=='undefined'?window:this);
/* Lamplight v185 — Ignacio 22 Nov 3:56 PM America/Denver (t434u Yes):
   Pattern Loom Bloom buttons grow the picture and a visible Spin control;
   remove Find the baby, Count the spokes, and Honeycomb Builder;
   soft growth sound on Endless Honeycomb, stopped on every leave path.
   Plus Paint dead-band fix (t442u, 4:36 PM): last-wins setPaintBarHeight so --pbh
   includes .pbar101 (or 0 when tools are hidden), without wiping the drawing.
   Plus feedback email (t446u, 5:48 PM): Lamplightlearn@protonmail.com as a
   visible tappable mailto on Grown-ups and Help & feedback.
   Plus Trace S/s mid-join fix (t450u, 6:08 PM): one smooth continuous stroke. */
(function(root){
'use strict';

/* Reverses the Nov 20 keep-and-upgrade default. v181 reads this at tidy time. */
root.V181_REMOVE_HONEYCOMB=true;

function $(id){return document.getElementById(id)}
function hook(name, wrap){
  var prev=root[name];
  if(typeof prev!=='function')return false;
  /* Stack wraps. A one-shot _v185 guard would skip wrapNav after wrapPaint
     and leave Home (showCore/afterShow) without the growth-sound stop. */
  var next=wrap(prev);
  next._v185=1;
  root[name]=next;
  return true;
}
var ES185={Spin:'Girar'};
function t185(s, vars){
  var out=s;
  try{
    if(esLang185()&&ES185[s]) out=ES185[s];
    else if(typeof gT==='function') out=gT(s);
    else if(root.IL181&&typeof IL181.t==='function') out=IL181.t(s);
  }catch(e){}
  if(vars){
    Object.keys(vars).forEach(function(k){
      out=String(out).split('{'+k+'}').join(String(vars[k]));
    });
  }
  return out;
}
function esLang185(){
  try{
    var lang=(typeof lampLang==='function'?lampLang():'')||(root.LAMP_LANG)||'';
    if(/^es\b/i.test(lang)) return true;
    var html=document.documentElement;
    if(html&&/^es\b/i.test(html.lang||'')) return true;
    if(html&&html.getAttribute('data-lang')==='es') return true;
  }catch(e){}
  return false;
}
function esc185(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function reduced185(){
  try{if(typeof lampReduced73==='function'&&lampReduced73()) return true}catch(e){}
  try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e2){return false}
}
function soundOn185(){
  try{if(typeof lampSfxOn73==='function')return !!lampSfxOn73()}catch(e){}
  return root.LAMP_SFX!==false;
}
function ac185(){
  try{if(typeof ac==='function'){var c=ac();if(c){return c}}}catch(e){}
  try{if(root.AC){if(root.AC.state==='suspended')root.AC.resume();return root.AC}}catch(e2){}
  return null;
}
/* polish-v206: the Endless Honeycomb oscillator capture (instrumentCtx185, hookAc185 and its AudioContext/AudioScheduledSourceNode patches) is removed. */

function css185(){
  if($('il185css')) return;
  var s=document.createElement('style');s.id='il185css';
  s.textContent=
    '.loom181-dial button[data-loom185-spin]{min-width:56px;min-height:56px;padding:6px 10px;font:600 14px system-ui,sans-serif}'+
    '.loom181-dial button[data-loom185-spin].on{box-shadow:inset 0 0 0 2px #c28500}'+
    '.loom181-dial button[data-loom185-spin][aria-disabled="true"]{opacity:.55}'+
    'a[data-feedback-mail185]{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:8px 12px;box-sizing:border-box;color:var(--ink,#2f2a24);font-weight:700;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere;word-break:break-word}'+
    'html[data-look-theme="dark"] a[data-feedback-mail185],body.night a[data-feedback-mail185],body.night76 a[data-feedback-mail185]{color:var(--ink,#e8e4da)}';
  document.head.appendChild(s);
}

/* ---- 1. Pattern Loom: Bloom grows the picture; visible Spin ---- */
function loomFigure185(n){
  var c=[[0,0]], i, a;
  n=+n||1;
  if(n<=1) return c;
  if(n===2){ c.push([1,0]); return c; }
  if(n===3){
    c.push([1,0]);
    c.push([0.5, Math.sin(Math.PI/3)]);
    return c;
  }
  /* Bloom 6: six equal circles around the one (seed of life). 7 centres. */
  for(i=0;i<6;i++){
    a=Math.PI/180*(60*i-90);
    c.push([Math.cos(a), Math.sin(a)]);
  }
  return c;
}
function loomCircleCount185(){
  var stage=$('loom181stage');
  return stage?stage.querySelectorAll('circle.loom181-c').length:0;
}
function loomStopSpin185(){
  try{
    if(typeof LOOM181==='object'){
      LOOM181.spinOn=false;
      LOOM181.holding=false;
    }
  }catch(e){}
  var b=document.querySelector('[data-loom185-spin]');
  if(b){ b.classList.remove('on'); b.setAttribute('aria-pressed','false'); }
}
function loomSpinTick185(now){
  try{
    if(typeof LOOM181!=='object') return;
    if(!(LOOM181.spinOn||LOOM181.holding)){ LOOM181.raf=0; return; }
    var last=LOOM181._spinLast||now;
    LOOM181.turn+=(now-last)/1000*(Math.PI/15);
    LOOM181._spinLast=now;
    var g=document.getElementById('loom181world');
    if(g) g.setAttribute('transform','rotate('+((LOOM181.turn*180/Math.PI).toFixed(3))+' 200 200)');
    LOOM181.raf=requestAnimationFrame(loomSpinTick185);
  }catch(e){}
}
function loomStartSpin185(){
  if(typeof LOOM181!=='object') return;
  if(reduced185()) return;
  LOOM181.spinOn=true;
  LOOM181._spinLast=performance.now();
  if(!LOOM181.raf) LOOM181.raf=requestAnimationFrame(loomSpinTick185);
  var b=document.querySelector('[data-loom185-spin]');
  if(b){ b.classList.add('on'); b.setAttribute('aria-pressed','true'); }
}
function loomApplyBloom185(n){
  if(typeof LOOM181!=='object') return;
  n=+n||1;
  LOOM181.bloom=n;
  LOOM181.centers=loomFigure185(n);
  if(n<6){ LOOM181.revealed=false; LOOM181.faded=false; }
  var draw=root.loomDraw181;
  if(typeof draw==='function') draw();
  else enhanceLoom185();
}
function enhanceLoom185(){
  var el=$('patterns');
  if(!el||typeof PAT106!=='object'||PAT106.unit!=='loom') return;
  var dial=el.querySelector('.loom181-dial');
  if(!dial) return;
  el.querySelectorAll('[data-loom181-bloom]').forEach(function(b){
    if(b._v185) return;
    b._v185=1;
    b.onclick=function(ev){
      if(ev){ ev.preventDefault(); if(ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
      loomApplyBloom185(+b.getAttribute('data-loom181-bloom'));
    };
  });
  var spin=el.querySelector('[data-loom185-spin]');
  if(!spin){
    spin=document.createElement('button');
    spin.type='button';
    spin.setAttribute('data-loom185-spin','1');
    spin.setAttribute('aria-label',t185('Spin'));
    spin.setAttribute('aria-pressed', (typeof LOOM181==='object'&&LOOM181.spinOn)?'true':'false');
    if(typeof LOOM181==='object'&&LOOM181.spinOn) spin.classList.add('on');
    if(reduced185()) spin.setAttribute('aria-disabled','true');
    spin.innerHTML='<span>'+esc185(t185('Spin'))+'</span>';
    dial.appendChild(spin);
  }
  if(spin&&!spin._v185){
    spin._v185=1;
    spin.onclick=function(){
      if(reduced185()) return;
      if(typeof LOOM181==='object'&&LOOM181.spinOn) loomStopSpin185();
      else loomStartSpin185();
    };
  }
  if(typeof LOOM181==='object'&&LOOM181.spinOn&&!reduced185()) loomStartSpin185();
}

/* ---- 2. Remove Find the baby and Count the spokes ---- */
function stripHunt185(){
  document.querySelectorAll('[data-tool163="baby"],[data-tool163="antenna"]').forEach(function(b){
    if(b.parentNode) b.parentNode.removeChild(b);
  });
  try{
    if(typeof PAT106==='object'&&PAT106.ex&&(PAT106.ex.mode163==='baby'||PAT106.ex.mode163==='antenna')){
      PAT106.ex.mode163='';
      var el=$('patterns');
      if(el) el.classList.remove('zoom-hunt181');
      var hint=$('patHint163');
      if(hint&&hint.parentNode) hint.parentNode.removeChild(hint);
    }
  }catch(e){}
}
function wrapSetMode185(fn){
  if(!fn||fn._v185) return fn;
  var next=function(m){
    if(m==='baby'||m==='antenna'){
      stripHunt185();
      return;
    }
    var r=fn.apply(this,arguments);
    stripHunt185();
    return r;
  };
  next._v185=1;
  return next;
}
function installHuntGone185(){
  try{if(root.setMode163) root.setMode163=wrapSetMode185(root.setMode163)}catch(e){}
  try{if(root.IL163&&IL163.setMode) IL163.setMode=wrapSetMode185(IL163.setMode)}catch(e2){}
  window.addEventListener('click',function(ev){
    var t=ev.target&&ev.target.closest&&ev.target.closest('[data-tool163="baby"],[data-tool163="antenna"]');
    if(!t) return;
    ev.preventDefault();
    ev.stopPropagation();
    if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    stripHunt185();
  },true);
}

/* ---- 3. Honeycomb Builder is hidden by V181_REMOVE_HONEYCOMB ---- */
function hideHoneyTile185(){
  try{
    var el=$('patterns'); if(!el) return;
    var hx=el.querySelector('[data-pat="honeycomb"]');
    if(hx&&hx.parentNode) hx.parentNode.removeChild(hx);
  }catch(e){}
}

/* polish-v206: Endless Honeycomb growth sound (ehChime185, ehSwell185, HoneyTone attach, stopEhSound185, ehFill185, onEndlessClick185) removed. */
function onLoomReset185(ev){
  var t=ev.target&&ev.target.closest&&ev.target.closest('[data-g181reset="loom"]');
  if(t) loomStopSpin185();
}

function leavingLoom185(nextId, nextUnit){
  try{
    if(typeof PAT106!=='object'||PAT106.unit!=='loom') return false;
  }catch(e){return false}
  if(nextId&&nextId!=='patterns') return true;
  if(nextUnit!==undefined&&nextUnit!=='loom') return true;
  return false;
}

function wrapNav185(){
  hook('patOpen106',function(prev){
    return function(u){
      var was=null;
      try{was=typeof PAT106==='object'&&PAT106.unit}catch(e){}
      if(was==='loom'&&u!=='loom'){ try{loomStopSpin185()}catch(e3){} }
      if(u==='loom'){ try{if(root.LOOM181) LOOM181.spinOn=false}catch(e4){} }
      var r=prev.apply(this,arguments);
      try{
        hideHoneyTile185();
        stripHunt185();
        if(u==='loom') enhanceLoom185();
        if(u==='zoom') stripHunt185();
      }catch(e5){}
      return r;
    };
  });
  hook('showCore10_97',function(prev){
    return function(id){
      try{
        if(leavingLoom185(id)) loomStopSpin185();
      }catch(e){}
      var r=prev.apply(this,arguments);
      try{
        if(id==='patterns'){ hideHoneyTile185(); stripHunt185(); }
      }catch(e2){}
      return r;
    };
  });
  hook('afterShow95',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{
        if(id!=='patterns'){ loomStopSpin185(); }
        else { hideHoneyTile185(); stripHunt185(); }
      }catch(e){}
      return r;
    };
  });
}

function hookLoomDraw185(){
  hook('loomDraw181',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{enhanceLoom185()}catch(e){}
      return r;
    };
  });
  hook('loomOpen181',function(prev){
    return function(){
      try{if(root.LOOM181) LOOM181.spinOn=false}catch(e){}
      var r=prev.apply(this,arguments);
      try{enhanceLoom185()}catch(e2){}
      return r;
    };
  });
}

function watchDom185(){
  if(watchDom185._on) return;
  watchDom185._on=1;
  var ticking=false;
  var obs=new MutationObserver(function(){
    if(ticking) return;
    ticking=true;
    requestAnimationFrame(function(){
      ticking=false;
      try{
        hideHoneyTile185();
        stripHunt185();
        if(typeof PAT106==='object'&&PAT106.unit==='loom') enhanceLoom185();
      }catch(e){}
    });
  });
  var el=$('patterns')||document.body;
  if(el) obs.observe(el,{childList:true,subtree:true});
}


/* ---- 5. Paint dead band: last-wins --pbh includes .pbar101, 0 when hidden ---- */
function setPaintBarHeight185(){
  var s=$('pstudio'); if(!s) return 0;
  var top=s.getBoundingClientRect().top, h=0;
  if(!s.classList.contains('paint-hide181')){
    ['.pbar','.pbar101'].forEach(function(sel){
      var el=s.querySelector(sel);
      if(el && getComputedStyle(el).display!=='none')
        h=Math.max(h, el.getBoundingClientRect().bottom-top);
    });
  }
  var px=Math.ceil(h)+'px';
  if(s.style.getPropertyValue('--pbh')!==px) s.style.setProperty('--pbh', px);
  return h;
}
function paintSnap185(cv){
  if(!cv||!cv.width||!cv.height) return null;
  try{
    var snap=document.createElement('canvas');
    snap.width=cv.width; snap.height=cv.height;
    snap.getContext('2d').drawImage(cv,0,0);
    return snap;
  }catch(e){return null}
}
function paintBackingFit185(snap, oldBox){
  var cv=$('pcv'), g=$('pgd'), f=$('pfx');
  if(!cv) return;
  var dpr=Math.min(window.devicePixelRatio||1,1.5);
  try{if(typeof PT==='object'&&PT.dpr) dpr=PT.dpr}catch(e){}
  var r=cv.getBoundingClientRect();
  var w=Math.max(300,Math.round(r.width*dpr));
  var h=Math.max(300,Math.round(r.height*dpr));
  var need=cv.width!==w||cv.height!==h;
  if(need){
    cv.width=w; cv.height=h;
    if(g){g.width=w;g.height=h}
    if(f){f.width=w;f.height=h}
    try{if(typeof PT==='object') PT.dpr=dpr}catch(e2){}
  }
  try{
    var x=cv.getContext('2d');
    if(need||snap){
      if(typeof paintBg==='function') paintBg(x);
      else{
        x.globalCompositeOperation='source-over';
        x.fillStyle=(typeof PT==='object'&&PT.dark)?'#0d0f1a':'#fffdf8';
        x.fillRect(0,0,w,h);
      }
    }
    if(snap){
      var dx=0, dy=0;
      if(oldBox&&r.height){
        dy=(oldBox.top-r.top)*(h/Math.max(1,r.height));
        dx=(oldBox.left-r.left)*(w/Math.max(1,r.width));
      }
      x.drawImage(snap, dx, dy);
    }
  }catch(e3){}
  try{if(typeof guides==='function') guides()}catch(e4){}
}
function paintRefit185(){
  var cv=$('pcv'); if(!cv) return;
  var oldBox=cv.getBoundingClientRect();
  var snap=null;
  try{if(typeof PT==='object'&&PT.inited) snap=paintSnap185(cv)}catch(e){}
  setPaintBarHeight185();
  paintBackingFit185(snap, oldBox);
}
var _paintSetupBusy185=false;
function wrapPaint185(){
  hook('paintSetup',function(prev){
    return function(){
      if(_paintSetupBusy185) return prev.apply(this,arguments);
      _paintSetupBusy185=true;
      try{
        var cv=$('pcv'), snap=null, oldBox=null;
        try{
          if(cv&&typeof PT==='object'&&PT.inited){
            snap=paintSnap185(cv);
            oldBox=cv.getBoundingClientRect();
          }
        }catch(e){}
        var r=prev.apply(this,arguments);
        setPaintBarHeight185();
        paintBackingFit185(snap, oldBox);
        return r;
      }finally{_paintSetupBusy185=false}
    };
  });
  hook('renderPaintBar',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{paintRefit185()}catch(e){}
      return r;
    };
  });
  hook('afterShow95',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{if(id==='paint') paintRefit185()}catch(e){}
      return r;
    };
  });
  hook('showCore10_97',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{if(id==='paint') paintRefit185()}catch(e){}
      return r;
    };
  });
  window.addEventListener('click',function(ev){
    var t=ev.target&&ev.target.closest&&ev.target.closest('.paint-hidebtn181, .paint-tab181');
    if(!t) return;
    setTimeout(function(){ try{paintRefit185()}catch(e){} },0);
  },false);
  window.addEventListener('resize',function(){
    try{
      var s=$('pstudio'); if(!s) return;
      var paint=$('paint');
      if(paint&&paint.classList.contains('hidden')) return;
      paintRefit185();
    }catch(e){}
  });
  try{
    if(window.visualViewport){
      window.visualViewport.addEventListener('resize',function(){
        try{
          var paint=$('paint');
          if(paint&&paint.classList.contains('hidden')) return;
          if($('pstudio')) paintRefit185();
        }catch(e){}
      });
    }
  }catch(e2){}
  if(!wrapPaint185._obs){
    wrapPaint185._obs=1;
    var ticking=false, last='';
    var obs=new MutationObserver(function(){
      if(ticking) return;
      var s=$('pstudio'); if(!s) return;
      var sig=s.classList.contains('paint-hide181')+'|'+(s.querySelector('.pbar101')&&getComputedStyle(s.querySelector('.pbar101')).display)||'';
      if(sig===last) return;
      ticking=true;
      requestAnimationFrame(function(){
        ticking=false;
        var s2=$('pstudio'); if(!s2) return;
        last=s2.classList.contains('paint-hide181')+'|'+(s2.querySelector('.pbar101')&&getComputedStyle(s2.querySelector('.pbar101')).display)||'';
        try{paintRefit185()}catch(e){}
      });
    });
    var host=$('pstudio')||$('paint')||document.body;
    if(host) obs.observe(host,{attributes:true,attributeFilter:['class','style'],subtree:true,childList:true});
  }
}


/* ---- 6. Feedback email: visible mailto on Grown-ups and Help & feedback ---- */
var FEEDBACK_EMAIL185='Lamplightlearn@protonmail.com';
function feedbackMailto185(){
  var qs=['What did your kid love?','What did they leave for later?','What was confusing?'].map(function(q){return t185(q)});
  return 'mailto:'+FEEDBACK_EMAIL185+'?subject='+encodeURIComponent(qs.join(' '))+'&body='+encodeURIComponent(qs.join('\n\n')+'\n\n');
}
function feedbackLinkHTML185(){
  return '<a data-feedback-mail185 href="'+esc185(feedbackMailto185())+'">'+esc185(FEEDBACK_EMAIL185)+'</a>';
}
function stampFeedbackLink185(a){
  if(!a) return;
  a.setAttribute('data-feedback-mail185','');
  a.setAttribute('href',feedbackMailto185());
  a.textContent=FEEDBACK_EMAIL185;
}
function fixTellCard185(){
  var root=$('adults'); if(!root) return;
  try{if(typeof attach126==='function') attach126()}catch(e){}
  var card=root.querySelector('[data-tell126]');
  if(!card) return;
  var a=card.querySelector('a[data-feedback-mail185], a[href^="mailto:"]');
  if(!a){
    var p=document.createElement('p');
    p.innerHTML=feedbackLinkHTML185();
    card.appendChild(p);
    a=p.querySelector('a');
  }
  stampFeedbackLink185(a);
}
function fixAboutFeedback185(){
  var about=$('about'); if(!about) return;
  var card=null;
  Array.prototype.forEach.call(about.querySelectorAll('.card'),function(c){
    var hEl=c.querySelector('h2,h3');
    var h=(hEl&&hEl.textContent||'').replace(/\s+/g,' ').trim();
    if(/Send feedback|Enviar comentarios|أرسل ملاحظات/i.test(h)||c.querySelector('#fb_text,#fb_tried')) card=c;
  });
  if(!card){
    about.insertAdjacentHTML('beforeend','<div class="card" data-feedback185="1"><h2 class="kline">'+esc185(t185('Send feedback'))+'</h2><p>'+feedbackLinkHTML185()+'</p></div>');
    return;
  }
  var a=card.querySelector('a[data-feedback-mail185], a[href^="mailto:"]');
  if(!a){
    var p=document.createElement('p');
    p.innerHTML=feedbackLinkHTML185();
    var btn=card.querySelector('button, #fb_msg');
    if(btn&&btn.parentNode) btn.parentNode.insertBefore(p,btn);
    else card.appendChild(p);
    a=p.querySelector('a');
  }
  stampFeedbackLink185(a);
}
function installFeedback185(){
  try{
    if(root.IL126){
      IL126.ADDR=FEEDBACK_EMAIL185;
      IL126.mailto=feedbackMailto185;
    }
  }catch(e){}
  hook('renderAdults',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{fixTellCard185()}catch(e){}
      return r;
    };
  });
  hook('renderAbout',function(prev){
    return function(){
      var r=prev.apply(this,arguments);
      try{fixAboutFeedback185()}catch(e){}
      return r;
    };
  });
  hook('afterShow95',function(prev){
    return function(id){
      var r=prev.apply(this,arguments);
      try{
        if(id==='adults') fixTellCard185();
        if(id==='about') fixAboutFeedback185();
      }catch(e){}
      return r;
    };
  });
  try{
    if(typeof RENDER==='object'){
      if(typeof renderAdults==='function') RENDER.adults=renderAdults;
      if(typeof renderAbout==='function') RENDER.about=renderAbout;
    }
  }catch(e2){}
}


/* ---- 7. Trace guides: S and s bowls meet with continuous tangent (t450u) ---- */
var STK_FIX185={
  S:["A4,2.5,3.6,2.5,-20,-270 A4,7.5,3.8,2.5,-90,160"],
  s:["A3,5.45,2.6,1.55,-20,-270 A3,8.55,2.8,1.55,-90,160"]
};
function patchTraceStrokes185(){
  try{
    if(typeof STK==='object'&&STK){
      Object.keys(STK_FIX185).forEach(function(k){ STK[k]=STK_FIX185[k].slice(); });
    }
  }catch(e){}
}

function install(){
  css185();
  hookLoomDraw185();
  wrapPaint185();
  patchTraceStrokes185();
  installFeedback185();
  installHuntGone185();
  wrapNav185();
  window.addEventListener('click',onLoomReset185,true);
  watchDom185();
  try{hideHoneyTile185();stripHunt185()}catch(e){}
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install);
else install();

root.IL185={
  version:185,
  loomFigure:loomFigure185,
  loomApplyBloom:loomApplyBloom185,
  loomStartSpin:loomStartSpin185,
  loomStopSpin:loomStopSpin185,
  loomCircleCount:loomCircleCount185,
  stripHunt:stripHunt185,
  setPaintBarHeight:setPaintBarHeight185,
  paintRefit:paintRefit185,
  feedbackEmail:FEEDBACK_EMAIL185,
  feedbackMailto:feedbackMailto185,
  patchTraceStrokes:patchTraceStrokes185,
  STK_FIX:STK_FIX185
};
root.FEEDBACK_EMAIL185=FEEDBACK_EMAIL185;
root.setPaintBarHeight185=setPaintBarHeight185;
root.loomApplyBloom185=loomApplyBloom185;

})(typeof window!=='undefined'?window:this);
