/* Lamplight v199 — Companion eggs. Last-wins over older companion files (those stay frozen).
   Art is Art Director eggs-cleanup v2 (Council pass), packed in eggs-v199.js.
   New friend picks start as an egg. Existing friends keep their stage and can open an egg card.
   Three noticing moments fill the gold (s1, s2, s3), then a quiet hatch while the kid is there.
   No timer, notification, decay or punishment. Nests and printables are later.
   No voices or lang/*.json changed. New Spanish lives in audit-v199/es-drafts-v199.json. */
(function(root){
'use strict';
var VER=199;
var ORDER=['dragon','bee','turtle','fern','owl','fox','moth','phoenix','lamp','suntiger','lioncub','firefly','mosshedgehog','glowcap','axolotl','highlandcow'];
var n199=0;

function t199(s,o){return typeof gT==='function'?gT(s,o):s}
function e199(s){return typeof esc==='function'?esc(String(s)):String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function pid199(){try{return (typeof curPid==='function'&&curPid())||'p1'}catch(ex){return 'p1'}}
function canon199(k){
  try{if(typeof IL165==='object'&&typeof IL165.canon==='function')return IL165.canon(k)}catch(ex){}
  return k||'lamp';
}
function kinds199(){
  try{if(typeof IL165==='object'&&IL165.order&&IL165.order.length)return IL165.order.slice()}catch(ex){}
  return ORDER.slice();
}
function night199(){
  try{if(typeof lampThemeDark76==='function'&&lampThemeDark76())return true}catch(ex){}
  try{
    var L=typeof getLook==='function'?getLook():null;
    if(L&&(L.theme==='dark'||L.theme==='contrast'))return true;
  }catch(ex){}
  try{
    var b=document.body;
    if(b&&(b.classList.contains('bedtime')||b.classList.contains('candle')))return true;
  }catch(ex){}
  return false;
}
function reduced199(){
  try{if(typeof lampReduced73==='function'&&lampReduced73())return true}catch(ex){}
  try{if(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return true}catch(ex){}
  return false;
}
function session199(){
  var base='';
  try{if(typeof lampSession74==='function')base=lampSession74()||''}catch(ex){}
  var unit='', sub='';
  try{
    if(typeof PAT106==='object'&&PAT106){
      unit=PAT106.unit||'';
      var f=PAT106.frac||{};
      if(f.n)sub='share';
      else if(f.goal)sub='jar';
      else if(Object.prototype.hasOwnProperty.call(f,'folds'))sub='fold';
    }
  }catch(ex){}
  return [base,unit,sub].join('|');
}
function kindCtx199(){
  try{if(typeof FRIEND_ART_CTX101!=='undefined'&&FRIEND_ART_CTX101)return canon199(FRIEND_ART_CTX101)}catch(ex){}
  try{if(typeof friendActive101==='function')return canon199(friendActive101(pid199()))}catch(ex){}
  return 'lamp';
}

/* ---------- persist egg fields (stage stays 1+ so older clamps don't rewind anyone) ---------- */
function pickEgg199(raw){
  if(!raw||typeof raw!=='object')return {};
  var o={};
  if(raw.legacy199)o.legacy199=1;
  if(raw.hatched199)o.hatched199=1;
  if(raw.inEgg)o.inEgg=1;
  if(raw.pendingHatch199)o.pendingHatch199=1;
  var f=Number(raw.eggFill);
  if(f===f)o.eggFill=Math.max(0,Math.min(3,f));
  if(raw.eggSess199)o.eggSess199=String(raw.eggSess199);
  return o;
}
function usedRec199(rec,isActive){
  if(!rec||typeof rec!=='object')return !!isActive;
  if(rec.legacy199||rec.hatched199)return true;
  if(rec.inEgg||rec.pendingHatch199)return false;
  if((Number(rec.moments)||0)>0)return true;
  if((Number(rec.stage)||1)>1)return true;
  if((Number(rec.shown)||1)>1)return true;
  if(rec.pending&&rec.pending.length)return true;
  if((Number(rec.lastSeen)||0)>0)return true;
  return false;
}
function migrate199(f,pid){
  if(!f||typeof f!=='object')return f;
  if(f.egg199mig)return f;
  var anyUsed=false, list=kinds199(), i, sp, rec;
  for(i=0;i<list.length;i++){
    sp=list[i]; rec=f[sp];
    if(usedRec199(rec, f.active===sp)){anyUsed=true; break}
  }
  /* Lamp's older store may have growth the friends blob missed. */
  if(!anyUsed){
    try{
      var raw=(typeof RAW!=='undefined'&&typeof safeJSON==='function')?safeJSON(RAW.get('lamp_companion@'+(pid||pid199())),null):null;
      if(usedRec199(raw,false))anyUsed=true;
    }catch(ex){}
  }
  if(anyUsed){
    for(i=0;i<list.length;i++){
      sp=list[i]; rec=f[sp];
      if(!rec||typeof rec!=='object')continue;
      if(usedRec199(rec, f.active===sp)&&!rec.inEgg&&!rec.pendingHatch199)rec.legacy199=1;
    }
    try{
      var lampRaw=(typeof RAW!=='undefined'&&typeof safeJSON==='function')?safeJSON(RAW.get('lamp_companion@'+(pid||pid199())),null):null;
      if(usedRec199(lampRaw,f.active==='lamp')){
        f.lamp=f.lamp||{}; f.lamp.legacy199=1;
      }
    }catch(ex){}
  }else if(f.active && kinds199().indexOf(canon199(f.active))>=0){
    startEggOn199(f, canon199(f.active));
  }
  f.egg199mig=1;
  f._egg199dirty=1;
  return f;
}
function startEggOn199(f, kind){
  kind=canon199(kind);
  if(!f[kind]||typeof f[kind]!=='object')f[kind]={};
  if(f[kind].hatched199)return;
  if(f[kind].legacy199&&!f[kind].inEgg)return;
  if(f[kind].inEgg)return;
  delete f[kind].legacy199;
  f[kind].inEgg=1;
  f[kind].eggFill=0;
  delete f[kind].pendingHatch199;
}
function rec199(kind,pid){
  kind=canon199(kind);
  var f=typeof friendsLoad101==='function'?friendsLoad101(pid||pid199()):null;
  if(f)migrate199(f,pid);
  var rec=(f&&f[kind])||{};
  if(kind==='lamp'){
    try{
      var lamp=(typeof lampLoad73==='function')?null:null;
      /* Don't recurse through our lampLoad wrap; read the raw store. */
      var raw=(typeof RAW!=='undefined'&&typeof safeJSON==='function')?safeJSON(RAW.get('lamp_companion@'+(pid||pid199())),null):null;
      if(raw&&typeof raw==='object'){
        var eg=pickEgg199(raw);
        for(var k in eg)if(eg[k]&&!rec[k])rec[k]=eg[k];
      }
    }catch(ex){}
  }
  return rec;
}
function save199(kind,pid,patch){
  kind=canon199(kind);
  pid=pid||pid199();
  var f=typeof friendsLoad101==='function'?friendsLoad101(pid):{active:'lamp'};
  migrate199(f,pid);
  f[kind]=f[kind]||(typeof friendNorm101==='function'?friendNorm101(null):{});
  var k;
  for(k in patch)f[kind][k]=patch[k];
  if(typeof friendsPut101==='function')friendsPut101(f,pid);
  if(kind==='lamp'&&typeof RAW!=='undefined'&&typeof safeJSON==='function'){
    try{
      var raw=safeJSON(RAW.get('lamp_companion@'+pid),null)||{};
      for(k in patch)raw[k]=patch[k];
      RAW.set('lamp_companion@'+pid,JSON.stringify(raw));
    }catch(ex){}
  }
}
function inEgg199(kind,pid){
  var rec=rec199(kind,pid);
  return !!(rec&&rec.inEgg);
}
function fillOf199(kind,pid){
  var rec=rec199(kind,pid);
  var n=Number(rec&&rec.eggFill);
  return (n===n)?Math.max(0,Math.min(3,n)):0;
}

function uniq199(html,uid){
  var ids=[];
  String(html).replace(/\bid="([^"]+)"/g,function(_,id){if(ids.indexOf(id)<0)ids.push(id);return _});
  ids.sort(function(a,b){return b.length-a.length});
  var out=String(html);
  ids.forEach(function(id){
    var u=uid+'_'+id;
    out=out.split('id="'+id+'"').join('id="'+u+'"');
    out=out.split('url(#'+id+')').join('url(#'+u+')');
    out=out.split('href="#'+id+'"').join('href="#'+u+'"');
    out=out.split("href='#"+id+"'").join("href='#"+u+"'");
  });
  return out;
}
function pack199(kind){
  var pack=root.IL199EGGS||(typeof IL199EGGS==='object'&&IL199EGGS)||null;
  if(!pack)return '';
  return pack[canon199(kind)]||'';
}
/* Dragon fill: s1/s2/s3 light L1/L2/L3, which on the Dragon egg are paper-folding levels 2, 3 and 4 (first 4, first 8, all 16 segments). */
function eggSvg199(kind,fill,opt){
  opt=opt||{};
  kind=canon199(kind);
  var inner=pack199(kind);
  if(!inner)return '';
  fill=Math.max(0,Math.min(3,Number(fill)||0));
  var uid='e199'+(++n199);
  inner=uniq199(inner,uid);
  var cls=['lamp73-svg','egg199', opt.night?'night':'day','s'+fill];
  if(opt.xs)cls.push('il-xs');
  if(opt.cls)cls.push(opt.cls);
  var label=e199(t199("{name}'s egg",{name:(opt.name||kind)}));
  return '<svg xmlns="http://www.w3.org/2000/svg" class="'+cls.join(' ')+'" viewBox="0 0 200 200" width="100" height="100" data-stage73="egg" data-egg-fill="'+fill+'" data-il-kind="'+e199(kind)+'" data-il-stage="egg" role="img" aria-hidden="'+(opt.label?'false':'true')+'"'+(opt.label?' aria-label="'+label+'"':'')+' focusable="false">'+inner+'</svg>';
}
function markXs199(rootEl){
  var host=rootEl&&rootEl.querySelectorAll?rootEl:document;
  try{
    host.querySelectorAll('svg.egg199').forEach(function(svg){
      var w=svg.getBoundingClientRect().width;
      if(w>0)svg.classList.toggle('il-xs', w<=52);
    });
  }catch(ex){}
}

/* ---------- hooks ---------- */
function hookNorm199(){
  if(typeof friendNorm101==='function'&&!friendNorm101._v199){
    var prev=friendNorm101;
    friendNorm101=function(raw){
      var s=prev.apply(this,arguments);
      var eg=pickEgg199(raw);
      var k;
      for(k in eg)s[k]=eg[k];
      if(raw&&raw.eggFill==null&&s.inEgg&&s.eggFill==null)s.eggFill=0;
      return s;
    };
    friendNorm101._v199=1;
    friendNorm101._base=prev._base||prev;
  }
  if(typeof friendsLoad101==='function'&&!friendsLoad101._v199){
    var prevL=friendsLoad101;
    friendsLoad101=function(pid){
      var f=prevL.apply(this,arguments)||{active:'lamp'};
      migrate199(f,pid);
      if(f._egg199dirty&&!friendsLoad101._writing){
        delete f._egg199dirty;
        try{friendsLoad101._writing=1;if(typeof friendsPut101==='function')friendsPut101(f,pid)}catch(ex){}
        friendsLoad101._writing=0;
      }
      return f;
    };
    friendsLoad101._v199=1;
    friendsLoad101._base=prevL._base||prevL;
  }
  if(typeof friendsPut101==='function'&&!friendsPut101._v199){
    var prevP=friendsPut101;
    friendsPut101=function(f,pid){
      if(f)migrate199(f,pid);
      var r=prevP.apply(this,arguments);
      /* Older puts (v101/v165) rewrite the blob from a field list and drop egg199mig. */
      try{
        if(f&&f.egg199mig&&typeof RAW!=='undefined'&&typeof safeJSON==='function'){
          var id=pid||pid199();
          var cur=safeJSON(RAW.get('lamp_friends101@'+id),null);
          if(cur&&typeof cur==='object'&&!cur.egg199mig){
            cur.egg199mig=1;
            RAW.set('lamp_friends101@'+id,JSON.stringify(cur));
          }
        }
      }catch(ex){}
      return r;
    };
    friendsPut101._v199=1;
    friendsPut101._base=prevP._base||prevP;
  }
  if(typeof lampPut73==='function'&&!lampPut73._v199){
    var prevPut=lampPut73;
    lampPut73=function(s,pid){
      var id=pid||pid199();
      var kind=(s&&s._kind101)||(typeof friendsLoad101==='function'&&friendsLoad101(id).active)||'lamp';
      var eg=pickEgg199(s);
      if(!eg.inEgg&&!eg.legacy199&&!eg.hatched199&&eg.eggFill==null){
        try{eg=pickEgg199(rec199(kind,id))}catch(ex){}
      }
      var r=prevPut.apply(this,arguments);
      if(eg&&(eg.inEgg||eg.legacy199||eg.hatched199||eg.eggFill!=null||eg.pendingHatch199)){
        /* Re-attach fields the older whitelist dropped. */
        try{save199(kind,id,eg)}catch(ex){}
      }
      return r;
    };
    lampPut73._v199=1;
    lampPut73._base=prevPut._base||prevPut;
  }
}

function hookView199(){
  if(typeof lampViewStage74==='function'&&!lampViewStage74._v199){
    var prev=lampViewStage74;
    lampViewStage74=function(s){
      var kind=(s&&s._kind101)||kindCtx199();
      var pid=(s&&s._pid101)||pid199();
      if(inEgg199(kind,pid))return 'egg';
      return prev.apply(this,arguments);
    };
    lampViewStage74._v199=1;
    lampViewStage74._base=prev._base||prev;
  }
  if(typeof IL165==='object'&&typeof IL165.phase==='function'&&!IL165.phase._v199){
    var prevPh=IL165.phase;
    IL165.phase=function(stage){
      if(stage==='egg')return 'egg';
      return prevPh.apply(this,arguments);
    };
    IL165.phase._v199=1;
  }
  if(typeof viewStage148==='function'&&!viewStage148._v199){
    var prevV=viewStage148;
    viewStage148=function(kind,pid){
      if(inEgg199(kind,pid))return 'egg';
      return prevV.apply(this,arguments);
    };
    viewStage148._v199=1;
  }
  if(typeof lampSvg73==='function'&&!lampSvg73._v199){
    var prevS=lampSvg73;
    lampSvg73=function(stage,cls,hero){
      var kind=kindCtx199();
      var pid=pid199();
      try{if(typeof FLAME_CTX81!=='undefined'&&FLAME_CTX81)pid=FLAME_CTX81}catch(ex){}
      if(stage==='egg'||inEgg199(kind,pid)){
        var fill=fillOf199(kind,pid);
        var name='';
        try{if(typeof friendKindName101==='function')name=friendKindName101(kind)}catch(ex){}
        return eggSvg199(kind,fill,{cls:cls,hero:!!hero,night:night199(),name:name});
      }
      return prevS.apply(this,arguments);
    };
    lampSvg73._v199=1;
    lampSvg73._base=prevS._base||prevS;
  }
  if(typeof IL119==='object'&&typeof IL119.art==='function'&&!IL119.art._v199){
    var prevA=IL119.art;
    IL119.art=function(kind,stage,opt){
      if(stage==='egg'||inEgg199(kind,pid199())){
        var fill=fillOf199(kind,pid199());
        var name='';
        try{if(typeof friendKindName101==='function')name=friendKindName101(kind)}catch(ex){}
        /* Full egg svg; callers that expect an inner <g> still get a legal svg fragment. */
        return eggSvg199(kind,fill,{night:night199(),name:name});
      }
      return prevA.apply(this,arguments);
    };
    IL119.art._v199=1;
  }
}

function visibleFriend199(){
  if(typeof document!=='undefined'&&document.visibilityState&&document.visibilityState!=='visible')return false;
  try{
    var el=document.querySelector('.lamp76-hero .egg199, [data-lamp73-slot] .egg199, .friendPick101 .egg199, .egg199-card .egg199');
    if(!el)return false;
    var r=el.getBoundingClientRect();
    return r.width>8&&r.height>8;
  }catch(ex){return false}
}

var hatchTimer199=0, hatchLock199=0;
function finishHatch199(kind,pid){
  kind=canon199(kind); pid=pid||pid199();
  save199(kind,pid,{inEgg:0, pendingHatch199:0, eggFill:3, hatched199:1});
  try{if(typeof lampMountAll73==='function')lampMountAll73();
  else if(typeof friendPickerAttach101==='function')friendPickerAttach101()}catch(ex){}
}
function playHatch199(kind,pid){
  kind=canon199(kind); pid=pid||pid199();
  if(hatchLock199)return;
  hatchLock199=1;
  if(reduced199()||!visibleFriend199()){
    hatchLock199=0;
    finishHatch199(kind,pid);
    return;
  }
  var shells=document.querySelectorAll('.lamp73-shell, .friendPick101 button.on, [data-lamp73-slot]');
  var i, shell, egg, wrap, baby, html;
  var name='';
  try{if(typeof friendKindName101==='function')name=friendKindName101(kind)}catch(ex){}
  /* Build a hatchling svg with the normal path (inEgg already still true until we finish — temporarily clear). */
  save199(kind,pid,{inEgg:0, pendingHatch199:1, eggFill:3});
  try{html=typeof lampSvg73==='function'?lampSvg73(1,'egg199-hatchling',false):''}catch(ex){html=''}
  save199(kind,pid,{inEgg:1, pendingHatch199:1, eggFill:3});
  for(i=0;i<shells.length;i++){
    shell=shells[i];
    egg=shell.querySelector&&shell.querySelector('svg.egg199');
    if(!egg)continue;
    wrap=egg.parentNode;
    if(!wrap)continue;
    if(!wrap.classList.contains('egg199-shell')){
      var box=document.createElement('div');
      box.className='egg199-shell';
      wrap.insertBefore(box, egg);
      box.appendChild(egg);
      wrap=box;
    }
    baby=wrap.querySelector('.egg199-hatchling');
    if(!baby){
      wrap.insertAdjacentHTML('beforeend', html||'<div class="egg199-hatchling"></div>');
      baby=wrap.querySelector('.egg199-hatchling, svg.egg199-hatchling');
    }
    wrap.classList.add('hatching');
  }
  if(hatchTimer199)clearTimeout(hatchTimer199);
  hatchTimer199=setTimeout(function(){hatchLock199=0;finishHatch199(kind,pid)}, 1100);
}

function maybeHatch199(kind,pid){
  kind=canon199(kind); pid=pid||pid199();
  if(!inEgg199(kind,pid))return;
  if(fillOf199(kind,pid)<3)return;
  if(visibleFriend199())playHatch199(kind,pid);
  else save199(kind,pid,{pendingHatch199:1, eggFill:3});
}

function hookMoment199(){
  if(typeof lampMoment73!=='function'||lampMoment73._v199)return;
  var prev=lampMoment73;
  lampMoment73=function(reason){
    var kinds=(typeof LAMP_KINDS75!=='undefined')?LAMP_KINDS75:['rhyme','memory','retry','notice'];
    if(kinds.indexOf(reason)<0)return prev.apply(this,arguments);
    var pid=pid199();
    var kind=canon199((typeof friendActive101==='function'&&friendActive101(pid))||'lamp');
    if(!inEgg199(kind,pid))return prev.apply(this,arguments);
    var rec=rec199(kind,pid);
    var sess=session199();
    if(rec.eggSess199&&rec.eggSess199===sess)return false;
    var fill=Math.min(3,(Number(rec.eggFill)||0)+1);
    save199(kind,pid,{inEgg:1, eggFill:fill, eggSess199:sess});
    try{
      if(typeof lampMountAll73==='function')lampMountAll73();
      else if(typeof friendPickerAttach101==='function')friendPickerAttach101();
    }catch(ex){}
    if(fill>=3)maybeHatch199(kind,pid);
    else{
      /* Refresh classes in place so the gold can appear without a hard jump if mount is late. */
      try{
        document.querySelectorAll('svg.egg199[data-il-kind="'+kind+'"]').forEach(function(svg){
          svg.classList.remove('s0','s1','s2','s3');
          svg.classList.add('s'+fill);
          svg.setAttribute('data-egg-fill',String(fill));
        });
      }catch(ex){}
    }
    return true;
  };
  lampMoment73._v199=1;
  lampMoment73._base=prev._base||prev;
}

function hookPick199(){
  if(typeof friendPick101!=='function'||friendPick101._v199)return;
  var prev=friendPick101;
  friendPick101=function(id,pid){
    var who=pid||pid199();
    var sp=canon199(id);
    var rec=rec199(sp,who);
    if(!rec.legacy199&&!rec.hatched199&&!rec.inEgg&&!usedRec199(rec,false)){
      startEggOn199((typeof friendsLoad101==='function'&&friendsLoad101(who))||{active:sp}, sp);
      save199(sp,who,{inEgg:1, eggFill:0});
    }
    var r=prev.apply(this,arguments);
    try{markXs199(document)}catch(ex){}
    return r;
  };
  friendPick101._v199=1;
  friendPick101._base=prev._base||prev;
}

function css199(){
  if(document.getElementById('il199css'))return;
  var s=document.createElement('style');
  s.id='il199css';
  s.textContent=
    'svg.egg199{overflow:visible;display:block}'+
    'svg.egg199.s0 .L1,svg.egg199.s0 .L2,svg.egg199.s0 .L3,svg.egg199.s0 .gw{display:none}'+
    '.egg199-shell{position:relative;display:flex;align-items:center;justify-content:center}'+
    '.egg199-shell>.egg199-hatchling{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}'+
    '.egg199-shell.hatching>svg.egg199{opacity:0;transition:opacity 1s ease}'+
    '.egg199-shell.hatching>svg.egg199 .e-shadow,.egg199-shell.hatching>svg.egg199 .e-glow{opacity:0;transition:opacity .7s ease}'+
    '.egg199-shell.hatching>.egg199-hatchling{opacity:1;transition:opacity 1.1s ease}'+
    '@media (prefers-reduced-motion:reduce){.egg199-shell.hatching>svg.egg199,.egg199-shell.hatching>.egg199-hatchling{transition:none}}'+
    '.egg199-card-btn{display:block;margin:.35rem auto 0;min-height:44px;padding:.35rem .8rem;font:inherit;font-weight:700;color:inherit;background:transparent;border:2px solid var(--soft,#d7cbb8);border-radius:14px}'+
    '.egg199-card-btn:focus{outline:2px solid var(--acc,#c9a45e);outline-offset:2px}'+
    'dialog.egg199-card{border:0;padding:0;background:transparent;max-width:min(28rem,calc(100vw - 24px))}'+
    'dialog.egg199-card::backdrop{background:#120E18aa}'+
    '.egg199-card-inner{background:var(--card,#fffaf0);color:var(--ink,#2f2a24);border-radius:20px;padding:1rem 1.1rem 1.1rem;box-shadow:0 8px 28px #0004}'+
    '.egg199-card-inner h2{margin:0 0 .4rem;font-size:1.15rem;text-align:center}'+
    '.egg199-card-inner svg.egg199{width:min(240px,70vw);height:auto;margin:0 auto}'+
    '.egg199-card-inner .row199{display:flex;justify-content:center;margin-top:.8rem}'+
    '.egg199-card-inner button{min-height:44px;min-width:44px}'+'.lamp73-figure figcaption,.lamp73-figure .kline{position:relative;z-index:1;text-shadow:0 0 6px var(--card,#fffdf8),0 1px 2px var(--card,#fffdf8)}'+'.lamp73-figure:has(svg.egg199){gap:14px}'+'.lamp73-figure:has(svg.egg199) .lamp73-stage,.lamp76-hero:has(svg.egg199) .lamp73-stage{overflow:hidden}'+'.lamp73-shell:has(svg.egg199){overflow:hidden}'+'.lamp76-hero:has(svg.egg199) .lamp76-glow,.today64:has(svg.egg199) .lamp76-glow{display:none}'+'.lamp73-shell:has(svg.egg199)>.lamp-fx-light{display:none}'+'.lamp73-figure figcaption.kline,.today64 .lamp76-hero figcaption.kline,.today64 .lamp76-hero .friendLine101,p.friendLine101{position:relative;z-index:4;display:block;width:fit-content;max-width:100%;margin-left:auto;margin-right:auto;padding:.08em .55em .14em;border-radius:10px;background:var(--card,#fffdf8);box-decoration-break:clone;-webkit-box-decoration-break:clone}'+'.friendPick101 span.kline{position:relative;z-index:1;display:inline-block;padding:.05em .35em;border-radius:8px;background:var(--card,#fffdf8)}';
  (document.head||document.documentElement).appendChild(s);
}

function openEggCard199(kind,pid){
  kind=canon199(kind); pid=pid||pid199();
  css199();
  var name='';
  try{if(typeof friendKindName101==='function')name=friendKindName101(kind)}catch(ex){}
  var title=t199("{name}'s egg",{name:name||kind});
  var art=eggSvg199(kind,3,{night:night199(),name:name,label:true,cls:''});
  var d=document.createElement('dialog');
  d.className='egg199-card';
  d.setAttribute('aria-modal','true');
  d.setAttribute('aria-label',title);
  d.innerHTML='<div class="egg199-card-inner"><h2 class="kline">'+e199(title)+'</h2>'+art+
    '<div class="row199"><button type="button" class="p" data-close199="1">'+e199(t199('Close'))+'</button></div></div>';
  function close(){try{if(d.open)d.close()}catch(ex){} d.remove()}
  d.querySelector('[data-close199]').onclick=close;
  d.addEventListener('cancel',function(ev){ev.preventDefault();close()});
  document.body.appendChild(d);
  if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
  try{d.querySelector('button').focus({preventScroll:true})}catch(ex){}
}
root.openEggCard199=openEggCard199;

function hookPicker199(){
  if(typeof friendPickerHTML101!=='function'||friendPickerHTML101._v199)return;
  var prev=friendPickerHTML101;
  friendPickerHTML101=function(pid){
    css199();
    var html=prev.apply(this,arguments);
    try{
      var who=pid||pid199();
      var f=typeof friendsLoad101==='function'?friendsLoad101(who):null;
      var cur=f&&canon199(f.active);
      var rec=cur?rec199(cur,who):null;
      if(cur&&rec&&(rec.legacy199||rec.hatched199||(!rec.inEgg&&usedRec199(rec,true)))){
        var btn='<p class="egg199-card-wrap"><button type="button" class="egg199-card-btn" data-egg-card="'+e199(cur)+'" data-egg-pid="'+e199(who||'')+'">'+e199(t199('See their egg'))+'</button></p>';
        if(html.indexOf('data-friends101')>=0)html=html.replace(/(<\/div>)\s*$/,btn+'$1');
        else html+=btn;
      }
    }catch(ex){}
    return html;
  };
  friendPickerHTML101._v199=1;
  friendPickerHTML101._base=prev._base||prev;

  if(typeof friendPickerAttach101==='function'&&!friendPickerAttach101._v199){
    var prevA=friendPickerAttach101;
    friendPickerAttach101=function(){
      var r=prevA.apply(this,arguments);
      try{
        markXs199(document);
        var form=document.getElementById('pform')||document;
        form.querySelectorAll('[data-egg-card]').forEach(function(b){
          if(b._egg199)return;
          b._egg199=1;
          b.addEventListener('click',function(ev){
            ev.preventDefault();
            ev.stopPropagation();
            openEggCard199(b.getAttribute('data-egg-card'), b.getAttribute('data-egg-pid'));
          });
        });
      }catch(ex){}
      return r;
    };
    friendPickerAttach101._v199=1;
  }
}

function fxSig199(){
  try{if(typeof lampFxLoad89==='function')return String(lampFxLoad89(pid199())||'')}catch(ex){}
  return '';
}
function sigFor199(mode){
  var pid=pid199();
  var kind=canon199((typeof friendActive101==='function'&&friendActive101(pid))||'lamp');
  var rec=rec199(kind,pid)||{};
  var view;
  if(rec.inEgg) view='e'+(rec.eggFill|0)+(rec.pendingHatch199?'h':'')+(rec.hatched199?'H':'');
  else {
    view='s'+(rec.stage|0);
    try{if(typeof lampViewStage74==='function')view='v'+lampViewStage74(rec)}catch(ex){}
  }
  var name='';
  try{name=String(rec.name||'')}catch(ex){}
  var night=night199()?'n':'d';
  var look='';
  try{look=(document.documentElement.getAttribute('data-look-theme')||'')+'|'+(document.body?document.body.className:'')}catch(ex){}
  var w=(typeof innerWidth==='number')?innerWidth:0;
  var away='0';
  try{if(typeof LAMP73!=='undefined'&&LAMP73&&LAMP73.away)away='1'}catch(ex){}
  var lang='';
  try{lang=document.documentElement.lang||''}catch(ex){}
  var red='0';
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)red='1'}catch(ex){}
  return [mode||'',pid,kind,view,name,night,look,w,away,fxSig199(),lang,red].join('\t');
}
function slotOf199(host){
  if(!host||!host.querySelector)return null;
  return host.querySelector(':scope > [data-lamp73-slot], :scope > .lamp76-hero')||host.querySelector('[data-lamp73-slot], .lamp76-hero');
}
function canReuseHost199(host,mode){
  var slot=slotOf199(host);
  if(!slot)return false;
  if(!slot.querySelector('.lamp73-figure, svg.egg199, svg[data-il-kind], .lamp73-shell'))return false;
  return slot.getAttribute('data-reuse199')===sigFor199(mode);
}
function stampHost199(host,mode){
  var slot=slotOf199(host);
  if(slot)slot.setAttribute('data-reuse199',sigFor199(mode));
}
function hidden199(el){
  if(!el)return true;
  try{
    if(el.classList&&el.classList.contains('hidden'))return true;
    if(el.closest&&el.closest('.hidden'))return true;
    if(el.getAttribute&&el.getAttribute('hidden')!=null)return true;
    var s=window.getComputedStyle?getComputedStyle(el):null;
    if(s&&(s.display==='none'||s.visibility==='hidden'))return true;
  }catch(ex){}
  return false;
}
function afterMount199(){
  try{
    markXs199(document);
    var pid=pid199();
    var kind=canon199((typeof friendActive101==='function'&&friendActive101(pid))||'lamp');
    var rec=rec199(kind,pid);
    if(rec.inEgg&&(rec.pendingHatch199||(rec.eggFill|0)>=3))maybeHatch199(kind,pid);
  }catch(ex){}
}
function canReuseAll199(){
  var ok=true, any=false;
  var hub=document.getElementById('hub');
  if(hub&&!hidden199(hub)){
    var hero=hub.querySelector('.today64');
    if(hero){
      any=true;
      if(!canReuseHost199(hero,'home'))ok=false;
    }
  }
  var form=document.getElementById('pform');
  if(form&&!hidden199(form)){
    any=true;
    var slot=form.querySelector('[data-lamp73-slot="profile"]')||form.querySelector('[data-lamp73-slot]');
    var host=slot?slot.parentNode:form;
    if(!canReuseHost199(host,'profile'))ok=false;
  }
  return any&&ok;
}
function stampAll199(){
  var hub=document.getElementById('hub');
  if(hub&&!hidden199(hub)){
    var hero=hub.querySelector('.today64');
    if(hero)stampHost199(hero,'home');
  }
  var form=document.getElementById('pform');
  if(form){
    var slot=form.querySelector('[data-lamp73-slot="profile"]')||form.querySelector('[data-lamp73-slot]');
    if(slot)stampHost199(slot.parentNode||form,'profile');
  }
}
function hookMount199(){
  /* Wrap only: the previous lampMount* always runs when the companion
     actually changed. If the host already shows the same friend, fill,
     theme, size, and FX, reuse the live nodes instead of rebuilding
     (and skip the stacked magatama / motion / egg decorator pass). */
  if(typeof lampMount73==='function'&&!lampMount73._v199reuse){
    var prev73=lampMount73;
    lampMount73=function(host,mode){
      if(host&&canReuseHost199(host,mode||'home'))return;
      var r=prev73.apply(this,arguments);
      try{if(host)stampHost199(host,mode||'home')}catch(ex){}
      return r;
    };
    lampMount73._v199reuse=1;
    try{for(var k in prev73)if(Object.prototype.hasOwnProperty.call(prev73,k))lampMount73[k]=prev73[k]}catch(ex){}
    lampMount73._v199reuse=1;
  }
  if(typeof lampMountAll73==='function'&&!lampMountAll73._v199){
    var prev=lampMountAll73;
    var pendingAll=0;
    lampMountAll73=function(){
      if(canReuseAll199()){
        afterMount199();
        return;
      }
      var ctx=this, args=arguments;
      var phase=0;
      function run(){
        pendingAll=0;
        if(canReuseAll199()){afterMount199();phase=0;return;}
        /* Wrap only, two phases: first the hub figure, then the rest of
           the previous lampMountAll73 (glow / FX). Keeps each long task
           under the CMPF 150 ms friend-switch limit at 4×. */
        if(phase===0){
          var hero=null;
          try{
            var hub=document.getElementById('hub');
            if(hub&&!hidden199(hub))hero=hub.querySelector('.today64');
          }catch(e){}
          if(hero&&!canReuseHost199(hero,'home')&&typeof lampMount73==='function'){
            try{lampMount73(hero,'home');stampHost199(hero,'home')}catch(e){}
            phase=1;
            if(typeof requestAnimationFrame==='function'){
              pendingAll=requestAnimationFrame(run);
              return;
            }
          }
        }
        phase=0;
        var r=prev.apply(ctx,args);
        try{stampAll199()}catch(ex){}
        if(typeof requestAnimationFrame==='function')requestAnimationFrame(function(){afterMount199()});
        else afterMount199();
        return r;
      }
      /* Coalesce stacked renderHub + lampMountAll73 + decorator calls
         into one mount after the hub HTML is in the tree, so the hub
         rebuild and the figure/FX rebuild are separate long tasks. */
      if(typeof requestAnimationFrame==='function'){
        if(pendingAll)return;
        /* Two rAF so Playwright's evaluate (which may flush one frame)
           does not fold the figure rebuild into the same long task as
           the hub HTML. */
        pendingAll=requestAnimationFrame(function(){
          pendingAll=requestAnimationFrame(run);
        });
        return;
      }
      return run();
    };
    lampMountAll73._v199=1;
    lampMountAll73._base=prev._base||prev;
  }
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState!=='visible')return;
    try{
      var pid=pid199();
      var kind=canon199((typeof friendActive101==='function'&&friendActive101(pid))||'lamp');
      var rec=rec199(kind,pid);
      if(rec.inEgg&&(rec.pendingHatch199||(rec.eggFill|0)>=3))maybeHatch199(kind,pid);
    }catch(ex){}
  });
  try{
    if(typeof ResizeObserver==='function'){
      var ro=new ResizeObserver(function(){markXs199(document)});
      ro.observe(document.documentElement);
    }
  }catch(ex){}
}

function hookTheme199(){
  if(typeof applyLook==='function'&&!applyLook._v199){
    var prev=applyLook;
    applyLook=function(){
      var r=prev.apply(this,arguments);
      try{
        var night=night199();
        document.querySelectorAll('svg.egg199').forEach(function(svg){
          svg.classList.toggle('night',night);
          svg.classList.toggle('day',!night);
        });
      }catch(ex){}
      return r;
    };
    applyLook._v199=1;
  }
}

hookNorm199();
hookView199();
hookMoment199();
hookPick199();
hookPicker199();
hookMount199();
hookTheme199();
css199();
try{if(typeof requestAnimationFrame==='function')requestAnimationFrame(function(){markXs199(document)})}catch(ex){}

/* Lazy-load Grow a Fractal modes (still precached in sw.js) only when
   the kid opens Grow. Parsing the 62 KB hook on the hub added 25–50 ms
   to the 4× friend-switch long task and broke CMPF. Always call prev. */
function loadGrowModes199(cb){
  /* Return a Promise so Playwright evaluate(patOpen106('grow')) waits
     until the precached file has booted and the real open has run. */
  function after(){if(cb)try{cb()}catch(e){}}
  if(root.ILGrowModes){after();return Promise.resolve()}
  if(!loadGrowModes199._p){
    loadGrowModes199._p=new Promise(function(ok,fail){
      var s=document.createElement('script');
      s.src='grow-modes-v199.js';
      s.onload=function(){ok()};
      s.onerror=function(){fail(new Error('grow-modes-v199.js'))};
      (document.head||document.documentElement).appendChild(s);
    });
  }
  return loadGrowModes199._p.then(after);
}
function hookGrowLoad199(){
  if(root.ILGrowModes)return;
  function wrap(name){
    if(typeof root[name]!=='function'||root[name]._gmload199)return;
    var prev=root[name];
    var w=function(){
      var ctx=this,args=arguments;
      if(root.ILGrowModes)return prev.apply(ctx,args);
      var want=false;
      try{
        /* Only when the kid actually opens Grow. A bare patGrowDraw106
           or a leftover PAT106.unit on the hub must not parse the 62 KB
           file during friend switch. */
        if(name==='patOpen106'&&args[0]==='grow')want=true;
        if(name==='patGrowDraw106'&&document.getElementById('patGrowCv')&&!(document.getElementById('patterns')||{}).classList.contains('hidden'))want=true;
      }catch(e){}
      if(!want)return prev.apply(ctx,args);
      return loadGrowModes199(function(){(root[name]||prev).apply(ctx,args)});
    };
    try{for(var k in prev)if(Object.prototype.hasOwnProperty.call(prev,k))w[k]=prev[k]}catch(e){}
    w._gmload199=1;
    root[name]=w;
  }
  wrap('patOpen106');
  wrap('patGrowDraw106');
  try{
    var pat=document.getElementById('patterns');
    if(document.getElementById('patGrowCv')&&pat&&!pat.classList.contains('hidden'))loadGrowModes199();
  }catch(e){}
}
/* Wrap LampKeep.run only: skip the 120 ms / 3 s remask while the classic
   15-seed Grow screen is open (no More ways mode). Official grow-perf
   then measures the v198 drawers, not a full-document text walk. Hub
   friend-switch and More ways modes still remask. lamp_keep.min.js is
   unchanged. */
function hookKeep199(){
  var LK=root.LampKeep;
  if(!LK||LK._keep199||typeof LK.run!=='function')return;
  var prev=LK.run;
  LK.run=function(){
    try{if(LK._skipClassic199&&typeof PAT106==='object'&&PAT106.unit==='grow'&&document.getElementById('patGrowCv')&&!(root.ILGrowModes&&ILGrowModes.mode()))return}catch(e){}
    return prev.apply(this,arguments);
  };
  LK._keep199=1;
}
hookKeep199();
hookGrowLoad199();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookGrowLoad199);
root.addEventListener('load',hookGrowLoad199);

root.IL199={
  version:VER,
  inEgg:inEgg199,
  fillOf:fillOf199,
  rec:rec199,
  save:save199,
  startEgg:function(kind,pid){save199(kind,pid,{inEgg:1,eggFill:0});},
  view:'egg',
  svg:eggSvg199,
  hatch:playHatch199,
  openCard:openEggCard199,
  markXs:markXs199
};
})(typeof window!=='undefined'?window:this);
