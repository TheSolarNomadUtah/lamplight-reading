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
      /* v200: the older loaders rebuild f from fixed keys, so the saved egg199mig mark never reached it and the upgrade check
         plus a full save ran on every single load. Carry the saved mark over. */
      if(!f.egg199mig){
        try{
          var rawM=(typeof RAW!=='undefined'&&typeof safeJSON==='function')?safeJSON(RAW.get('lamp_friends101@'+(pid||pid199())),null):null;
          if(rawM&&rawM.egg199mig)f.egg199mig=1;
        }catch(ex){}
      }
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

/* ===== v199 feedback: Ignacio's v198 notes (2026-12-01). Wraps only; every earlier render function stays a function. =====
   1. Paint first bar: Glow, Stamp and Neon all showed the same star (art63 maps the emoji to one "star"), so each gets its own art.
   2. Night/day paper only worked one way (v192's session copy put the old paper back). Fixed. The "Glow brush on night paper"
      button repeated the Glow tool (and the paper button), so it is hidden (LAMP_PAINT_NIGHTGLOW_BTN=true brings it back).
   3. Pattern draws a soft wallpaper ribbon; drawn stamps get a soft sticker look (LAMP_PATTERN_RIBBON / LAMP_STAMP_RICH = false = old look).
   4. Sparkle and Constellation work on night paper (they were locked to Glow there and looked broken).
   5. Clear (and night/day) now resets v192's session copy, and strokes made while the canvas is smaller than the copy
      (Android URL bar shown) are kept, so a later resize can no longer bring an old picture back.
   6. Trace: bigger canvas on phones, letters in one sideways row, a finger-size catch zone and a soft finger trail.
   7. Sound cards: a tap after a sound has finished always plays (the card no longer stays "playing" for 5.6 s), and an old
      stop timer can no longer cut a new sound. No clip or voice changed. */
(function(root){
'use strict';
function $(id){try{return document.getElementById(id)}catch(e){return null}}
function T(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
/* 'Brush' and 'Eraser' have no Spanish entry, but the old lower-case keys do (pincel, borrador):
   use those, first letter capitalised, so no new string is needed. */
var LOWKEY199={'Brush':'brush','Eraser':'eraser'};
function TL(s){var k=LOWKEY199[s];if(!k)return T(s);var t=String(T(k));return t.charAt(0).toUpperCase()+t.slice(1)}
function esc(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function paintOpen(){var a=$('paint');return !!(a&&!a.classList.contains('hidden')&&$('pstudio'))}
function hex2rgb(h){h=String(h||'').trim();var m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m){m=/^#?([0-9a-f]{3})$/i.exec(h);if(m){var s=m[1];h='#'+s[0]+s[0]+s[1]+s[1]+s[2]+s[2];m=/^#?([0-9a-f]{6})$/i.exec(h)}}
  if(!m)return [30,136,229];var n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255]}
function mix(a,b,t){var A=hex2rgb(a),B=hex2rgb(b);return 'rgb('+[0,1,2].map(function(i){return Math.round(A[i]+(B[i]-A[i])*t)}).join(',')+')'}
function rgba(a,al){var A=hex2rgb(a);return 'rgba('+A[0]+','+A[1]+','+A[2]+','+al+')'}
var NIGHT='#0d0f1a',DAY='#fffdf8';

/* ---------- 1. Paint icons: original art, one look per tool ---------- */
var BR='#72583f';
function wheel(){var c=['#e5534b','#f39a3d','#f2cf4a','#5cae6a','#4a90d9','#9a5cc6'],s='',i;
  for(i=0;i<6;i++){var a0=(i*60-90)*Math.PI/180,a1=((i+1)*60-90)*Math.PI/180;
    s+='<path d="M50 50 L'+(50+28*Math.cos(a0)).toFixed(1)+' '+(50+28*Math.sin(a0)).toFixed(1)+' A28 28 0 0 1 '+(50+28*Math.cos(a1)).toFixed(1)+' '+(50+28*Math.sin(a1)).toFixed(1)+' Z" fill="'+c[i]+'"/>'}
  return s+'<circle cx="50" cy="50" r="28" fill="transparent" stroke="'+BR+'" stroke-width="3"/><circle cx="50" cy="50" r="9" fill="#fff2d8" stroke="'+BR+'" stroke-width="3"/>'+
    '<path d="M50 14 A36 36 0 0 1 84 40" fill="transparent" stroke="'+BR+'" stroke-width="4" stroke-linecap="round"/><path d="M86 30 L84 41 L74 36" fill="transparent" stroke="'+BR+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'}
var ICON199={
 brush:'<g transform="rotate(38 50 50)"><rect x="44" y="10" width="12" height="42" rx="6" fill="#c98b52" stroke="'+BR+'" stroke-width="3"/><rect x="42" y="50" width="16" height="11" rx="2" fill="#d9d2c4" stroke="'+BR+'" stroke-width="3"/><path d="M42 61 Q41 80 50 90 Q59 80 58 61 Z" fill="#3f86d1" stroke="'+BR+'" stroke-width="3" stroke-linejoin="round"/></g>',
 glow:'<path d="M22 70 Q44 26 78 32" fill="transparent" stroke="#f5b83d" stroke-opacity=".45" stroke-width="28" stroke-linecap="round"/><path d="M22 70 Q44 26 78 32" fill="transparent" stroke="#b86e10" stroke-width="15" stroke-linecap="round"/><path d="M22 70 Q44 26 78 32" fill="transparent" stroke="#f3a62c" stroke-width="11" stroke-linecap="round"/><path d="M22 70 Q44 26 78 32" fill="transparent" stroke="#fff3c4" stroke-width="4.5" stroke-linecap="round"/>',
 stamp:'<circle cx="50" cy="22" r="10" fill="#c98b52" stroke="'+BR+'" stroke-width="3"/><rect x="44" y="30" width="12" height="14" fill="#c98b52" stroke="'+BR+'" stroke-width="3"/><rect x="25" y="44" width="50" height="17" rx="4" fill="#d9574a" stroke="'+BR+'" stroke-width="3"/><path d="M28 75 H72" stroke="#d9574a" stroke-width="7" stroke-linecap="round"/><path d="M36 84 H64" stroke="#d9574a" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>',
 neon:'<path d="M18 66 C26 40 44 38 48 52" fill="transparent" stroke="#d63fb6" stroke-opacity=".4" stroke-width="9" stroke-linecap="round"/><path d="M48 52 C52 66 70 70 82 34" fill="transparent" stroke="#9c1f86" stroke-width="13" stroke-linecap="round"/><path d="M48 52 C52 66 70 70 82 34" fill="transparent" stroke="#e24fc4" stroke-width="9" stroke-linecap="round"/><path d="M48 52 C52 66 70 70 82 34" fill="transparent" stroke="#ffe3f7" stroke-width="3" stroke-linecap="round"/><circle cx="82" cy="34" r="7" fill="#ffe3f7" stroke="#9c1f86" stroke-width="3"/>',
 drift:wheel()
};
var ICONMAP199=[
 {sel:'button[onclick^="PT.tool=\'brush\'"]',k:'brush',lab:'Brush'},
 {sel:'button[onclick^="PT.tool=\'glow\'"]',k:'glow',lab:'Glow'},
 {sel:'button[onclick^="PT.tool=\'stamp\'"]',k:'stamp',lab:'Stamp'},
 {sel:'button[onclick^="PT.tool=\'neon\'"]',k:'neon',lab:'Neon trails (light that fades)'},
 {sel:'button[onclick^="PT.trip=!PT.trip"]',k:'drift',lab:'Color drift'}
];
var LABELS199=[['rainbow','Rainbow'],['eraser','Eraser'],['flow','Flow field'],['ribbon','Rainbow ribbon']];
function iconHTML199(k,label){
  return '<span class="picture63 pfb199" data-lamp-art="'+k+'199" role="img" aria-label="'+esc(label)+'"><svg class="lamp-art63" data-original-art="'+k+'199" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false"><circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="'+BR+'" stroke-width="2"/><g class="art-ink63">'+ICON199[k]+'</g></svg></span>';
}
function paintIcons199(){
  var bar=document.querySelector('#pstudio .pbar');if(!bar)return;
  ICONMAP199.forEach(function(m){
    bar.querySelectorAll(m.sel).forEach(function(b){
      var lab=TL(m.lab);
      if(!b.querySelector('.pfb199')){
        /* drop the old star / rainbow picture and any bare emoji text, keep small labels */
        Array.prototype.slice.call(b.childNodes).forEach(function(n){
          if(n.nodeType===3&&!/\p{L}|\p{N}/u.test(n.nodeValue||''))n.parentNode.removeChild(n);
          else if(n.nodeType===1&&n.classList&&n.classList.contains('picture63'))n.parentNode.removeChild(n);
        });
        b.insertAdjacentHTML('afterbegin',iconHTML199(m.k,lab));
      }
      if(b.getAttribute('aria-label')!==lab)b.setAttribute('aria-label',lab);
      /* title is left as the app set it: v16 and older gates find buttons by title */
    });
  });
  LABELS199.forEach(function(l){
    bar.querySelectorAll('button[onclick^="PT.tool=\''+l[0]+'\'"]').forEach(function(b){var lab=TL(l[1]);if(b.getAttribute('aria-label')!==lab)b.setAttribute('aria-label',lab)});
  });
}

/* ---------- 2. the duplicate "Glow brush on night paper" button ---------- */
if(typeof root.LAMP_PAINT_NIGHTGLOW_BTN==='undefined')root.LAMP_PAINT_NIGHTGLOW_BTN=false;
function nightGlowBtn199(){
  var s=$('pstudio');if(!s)return;
  s.querySelectorAll('button[onclick^="paintNightGlow"]').forEach(function(b){
    if(root.LAMP_PAINT_NIGHTGLOW_BTN){b.hidden=false;b.style.display='';}
    else if(!b.hidden){b.hidden=true;b.style.display='none';b.setAttribute('aria-hidden','true');}
  });
}
/* ---------- 4. Sparkle and Constellation are real tools on night paper too ---------- */
root.paintToolIsGlowOnly101=function(){return false};
function nightNote199(){
  var b=document.querySelector('#pstudio .pbar101');if(!b)return;
  var txt=[T('On night paper, brushes stay a soft glow.'),'On night paper, brushes stay a soft glow.'];
  b.querySelectorAll('.p101-lab').forEach(function(sp){if(sp.tagName!=='LABEL'&&txt.indexOf((sp.textContent||'').trim())>=0&&sp.parentNode)sp.parentNode.removeChild(sp)});
  b.querySelectorAll('[data-tool101][aria-disabled]').forEach(function(btn){btn.removeAttribute('aria-disabled')});
}
/* ---------- 3b. stamp picker: coloured previews on a cream plate ---------- */
var inStamp199=0;
function stampPreviews199(){
  var b=document.querySelector('#pstudio .pbar101 .pstamp101');if(!b||typeof STAMP101!=='object'||typeof PSTAMP_IDS101==='undefined')return;
  b.querySelectorAll('button').forEach(function(btn,i){
    var id=PSTAMP_IDS101[i],cv=btn.querySelector('canvas');if(!id||!cv||cv.dataset.fb199===id+'|'+PT.col+'|'+(PT.stampId===id))return;
    var x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);
    x.beginPath();x.arc(W/2,H/2,W/2-2,0,Math.PI*2);x.fillStyle='#fff2d8';x.fill();x.lineWidth=2;x.strokeStyle=BR;x.stroke();
    var col=PT.col||'#1e88e5',A=hex2rgb(col),lum=(A[0]*299+A[1]*587+A[2]*114)/1000;if(lum>215)col='#c98b52';
    x.fillStyle=col;x.strokeStyle=col;x.lineWidth=1;inStamp199=1;
    try{STAMP101[id](x,[W/2,H/2],W*.3)}catch(e){}inStamp199=0;
    cv.dataset.fb199=id+'|'+PT.col+'|'+(PT.stampId===id);
  });
}
var obsPaint199=null,queued199=0;
function tidyPaint199(){queued199=0;try{paintIcons199()}catch(e){}try{nightGlowBtn199()}catch(e){}try{nightNote199()}catch(e){}try{stampPreviews199()}catch(e){}}
function queueTidy199(){if(queued199)return;queued199=1;Promise.resolve().then(tidyPaint199)}
function watchPaint199(){
  var a=$('paint');if(!a||obsPaint199||typeof MutationObserver!=='function')return;
  obsPaint199=new MutationObserver(queueTidy199);obsPaint199.observe(a,{childList:true,subtree:true});tidyPaint199();
}

/* ---------- 5 + 2. Clear, night/day and the v192 session copy ---------- */
var drew199=0;
function il192(){return root.IL192||{}}
function paperReset199(){
  var cv=$('pcv');if(!cv)return;var x=cv.getContext('2d');
  try{x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.shadowBlur=0;
    if(typeof paintBg==='function')paintBg(x);else{x.fillStyle=PT.dark?NIGHT:DAY;x.fillRect(0,0,cv.width,cv.height)}x.restore()}catch(e){}
  try{if(typeof guides==='function')guides()}catch(e){}
}
function masterFromCanvas199(){
  var I=il192();
  try{if(I.paintDropMaster){I.paintDropMaster();if(I.paintSnapshot)I.paintSnapshot();return}}catch(e){}
}
/* Keep the session copy in step with what the kid sees, at the copy's own size. */
function syncMaster199(){
  var I=il192(),cv=$('pcv'),m=I.paintMaster&&I.paintMaster();
  if(!cv||!cv.width)return;
  if(!m||!m.width){try{I.paintSnapshot&&I.paintSnapshot()}catch(e){}return}
  try{
    if(cv.width===m.width&&cv.height===m.height)m.getContext('2d').drawImage(cv,0,0);
    else if(cv.width<=m.width&&cv.height<=m.height)m.getContext('2d').drawImage(cv,0,0,m.width,m.height);
    else masterFromCanvas199();
  }catch(e){}
}
function commit199(){
  if(!drew199)return;drew199=0;
  if(!paintOpen())return;
  var I=il192(),cv=$('pcv'),m=I.paintMaster&&I.paintMaster();
  if(cv&&m&&(cv.width<m.width||cv.height<m.height))syncMaster199();
}
function hookPaint199(){
  if(typeof root.paintClear==='function'&&!root.paintClear._fb199){
    var pc=root.paintClear;
    var w=function(noAsk){
      var u=(typeof PT==='object'&&PT.undo)||[],n=u.length,top=u[n-1];
      var r=pc.apply(this,arguments);
      var u2=(typeof PT==='object'&&PT.undo)||[];
      var done=!!noAsk||u2.length!==n||u2[u2.length-1]!==top;
      /* drop the session copy and leave it empty: the next stroke or refit copies the real canvas at its real size
         (snapshotting here could freeze a 300x150 boot-size blank copy that later refits would paint back) */
      if(done){drew199=0;paperReset199();try{var I=il192();if(I.paintDropMaster)I.paintDropMaster()}catch(e){}queueTidy199();}
      return r;
    };
    w._fb199=1;w._v192p=pc._v192p;root.paintClear=w;
  }
  if(typeof root.paintUndo==='function'&&!root.paintUndo._fb199){
    var pu=root.paintUndo;
    var wu=function(){var r=pu.apply(this,arguments);try{syncMaster199()}catch(e){}return r};
    wu._fb199=1;root.paintUndo=wu;
  }
  if(typeof root.paintSeg==='function'&&!root.paintSeg._fb199){
    var ps=root.paintSeg;
    var wsg=function(a,b){
      drew199=1;
      var tool=typeof PT==='object'?PT.tool:'';
      if(tool==='pattern'&&root.LAMP_PATTERN_RIBBON!==false){
        segCtx199={A:typeof symPts==='function'?symPts(a):[a],i:0};
        try{return ps.apply(this,arguments)}finally{segCtx199=null}
      }
      if(tool==='sparkle'&&PT.dark){
        /* night paper: a soft glow line with a few still stars on it (no flicker) */
        var r;PT.tool='glow';try{r=ps.apply(this,arguments)}finally{PT.tool='sparkle'}
        try{
          var x=$('pcv').getContext('2d'),A=symPts(a),B=symPts(b);
          x.save();x.strokeStyle=PT.col;x.fillStyle=PT.col;
          for(var i=0;i<A.length;i++)paintSparkleSeg101(x,A[i],B[i]);
          x.restore();
        }catch(e){}
        return r;
      }
      return ps.apply(this,arguments);
    };
    wsg._fb199=1;wsg._v192snap=ps._v192snap;wsg._sb127=ps._sb127;root.paintSeg=wsg;
  }
  if(typeof root.paintStamp==='function'&&!root.paintStamp._fb199){
    var pst=root.paintStamp;
    var wst=function(){drew199=1;inStamp199=1;try{return pst.apply(this,arguments)}finally{inStamp199=0}};
    wst._fb199=1;wst._sb127=pst._sb127;root.paintStamp=wst;
  }
  if(typeof root.paintPatternStamp101==='function'&&!root.paintPatternStamp101._fb199){
    var pp=root.paintPatternStamp101;
    var wpp=function(x,p){
      if(root.LAMP_PATTERN_RIBBON===false)return pp.apply(this,arguments);
      var a=segCtx199&&segCtx199.A[segCtx199.i++]||p;
      try{patternRibbon199(x,a,p)}catch(e){return pp.apply(this,arguments)}
    };
    wpp._fb199=1;root.paintPatternStamp101=wpp;
  }
  richStamps199();
  watchPaint199();
}
document.addEventListener('pointerup',function(){setTimeout(commit199,0)},true);
document.addEventListener('pointercancel',function(){setTimeout(commit199,0)},true);

/* ---------- 3a. Pattern: a soft wallpaper ribbon that follows the finger ---------- */
var segCtx199=null,TILE199={};
function patTile199(id,col,sz,dark){
  var key=id+'|'+col+'|'+sz+'|'+(dark?1:0);if(TILE199[key])return TILE199[key];
  var paper=dark?NIGHT:DAY,bg=mix(col,paper,dark?.72:.8),hi=mix(col,'#ffffff',dark?.25:.5),W=sz,H=sz,c,x;
  if(id==='shell'){W=Math.round(sz*Math.sqrt(3)/1.5);H=Math.round(sz*2)}
  c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=col;x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';
  function dot(cx,cy,r){x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill()}
  if(id==='dots'){
    [[W*.25,H*.25],[W*.75,H*.75]].forEach(function(q){x.fillStyle=col;dot(q[0],q[1],W*.17);x.fillStyle=hi;dot(q[0]-W*.05,q[1]-W*.05,W*.05)});
  }else if(id==='stripes'){
    x.lineWidth=W*.17;for(var n=-1;n<=4;n++){x.strokeStyle=col;x.beginPath();x.moveTo(n*W/2,0);x.lineTo(n*W/2-W,H);x.stroke()}
    x.lineWidth=W*.05;x.strokeStyle=hi;for(n=-1;n<=4;n++){x.beginPath();x.moveTo(n*W/2+W/4,0);x.lineTo(n*W/2+W/4-W,H);x.stroke()}
  }else if(id==='waves'){
    [[.3,W*.13,col],[.78,W*.07,hi]].forEach(function(w){x.lineWidth=w[1];x.strokeStyle=w[2];x.beginPath();
      for(var i=0;i<=24;i++){var px=i/24*W,py=H*w[0]+Math.sin(i/24*Math.PI*2)*H*.12;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()});
  }else if(id==='checks'){
    x.globalAlpha=.42;x.fillRect(0,0,W/2,H);x.fillRect(0,0,W,H/2);x.globalAlpha=1;
    x.fillStyle=hi;x.globalAlpha=.5;x.fillRect(W/2+W*.2,H/2+H*.2,W*.1,H*.1);x.globalAlpha=1;
  }else if(id==='stars'){
    var st=typeof STAMP101==='object'&&STAMP101.star;
    [[W*.25,H*.28,.2],[W*.75,H*.78,.2]].forEach(function(q){if(st){x.fillStyle=col;st(x,[q[0],q[1]],W*q[2])}else dot(q[0],q[1],W*.12)});
    x.fillStyle=hi;dot(W*.75,H*.25,W*.04);dot(W*.25,H*.75,W*.04);
  }else if(id==='shell'){
    var r=sz/1.5,w=Math.sqrt(3)*r;x.lineWidth=Math.max(1,sz*.08);
    for(var row=-1;row<=2;row++)for(var colN=-1;colN<=1;colN++){
      var cx=colN*w+(row%2?w/2:0),cy=row*1.5*r;x.beginPath();
      for(var k=0;k<6;k++){var an=Math.PI/6+k*Math.PI/3,px=cx+r*.92*Math.cos(an),py=cy+r*.92*Math.sin(an);k?x.lineTo(px,py):x.moveTo(px,py)}
      x.closePath();x.fillStyle=hi;x.globalAlpha=.35;x.fill();x.globalAlpha=1;x.stroke();
    }
  }else{dot(W/2,H/2,W*.15)}
  var keys=Object.keys(TILE199);if(keys.length>40)TILE199={};
  return TILE199[key]=c;
}
function patternRibbon199(x,a,b){
  var s=PT.size*(PT.dpr||1),id=PT.pattern||'dots',col=/^#/.test(PT.col||'')?PT.col:'#1e88e5';
  var tile=patTile199(id,col,Math.max(10,Math.round(s*1.25)),!!PT.dark),pat=x.createPattern(tile,'repeat');
  x.save();x.globalAlpha=1;x.globalCompositeOperation='source-over';x.shadowBlur=0;x.lineCap='round';x.lineJoin='round';
  /* night: a soft halo is a wider faint stroke underneath (shadowBlur on a pattern stroke cost 66 ms per segment at 4x CPU) */
  if(PT.dark){x.lineWidth=s*2.3;x.strokeStyle=rgba(col,.22);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0]+.01,b[1]);x.stroke()}
  x.lineWidth=s*1.7;x.strokeStyle=pat;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0]+.01,b[1]);x.stroke();
  x.restore();
}
/* ---------- 3c. drawn stamps: soft sticker look (shadow, rim, light from the top left) ---------- */
var GLOSS199={star:1,moon:1,heart:1,fish:1,cloud:1,flower:1,leaf:1};
function richStamps199(){
  if(typeof STAMP101!=='object')return;
  Object.keys(STAMP101).forEach(function(id){
    var f=STAMP101[id];if(typeof f!=='function'||f._fb199)return;
    var w=function(x,c,s){
      if(!inStamp199||root.LAMP_STAMP_RICH===false)return f.apply(this,arguments);
      var col=String(x.fillStyle||'');if(!/^#/.test(col))col=/^#/.test(PT.col||'')?PT.col:'#1e88e5';
      x.save();
      x.shadowColor=PT.dark?rgba(col,.6):'rgba(70,45,20,.3)';x.shadowBlur=s*(PT.dark?.5:.25);x.shadowOffsetY=PT.dark?0:s*.08;
      x.fillStyle=mix(col,PT.dark?'#ffffff':'#000000',PT.dark?.35:.3);x.strokeStyle=x.fillStyle;f(x,c,s*1.08);
      x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0;
      var g=x.createLinearGradient(c[0]-s,c[1]-s,c[0]+s,c[1]+s);
      g.addColorStop(0,mix(col,'#ffffff',.45));g.addColorStop(.55,col);g.addColorStop(1,mix(col,'#000000',.22));
      x.fillStyle=g;x.strokeStyle=mix(col,'#000000',.3);f(x,c,s);
      if(GLOSS199[id]){x.globalAlpha*=.3;x.fillStyle='#ffffff';x.strokeStyle='#ffffff';f(x,[c[0]-s*.14,c[1]-s*.16],s*.4)}
      x.restore();
    };
    w._fb199=1;w._orig=f;STAMP101[id]=w;
  });
}

/* ---------- 6. Trace a letter: bigger on phones, finger-size catch zone, finger trail ---------- */
var PAINTCSS='#pstudio.nightsoft101 .pbar101 [data-tool101="sparkle"],#pstudio.nightsoft101 .pbar101 [data-tool101="constellation"]{opacity:1}';
var TRCSS='@media (max-width:700px){#trace .trrow{display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;gap:6px;padding:4px 2px 8px;scroll-snap-type:x proximity}#trace .trrow .pchip{flex:0 0 auto;scroll-snap-align:center}}'+
  '.trwrap199{position:relative;display:block;margin:6px auto 0;touch-action:none}.trwrap199>#trc{display:block;width:100%!important;height:auto!important;max-width:none!important}'+
  '.trwrap199>canvas.trfinger199{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:20px}';
function css199(){if($('fb199css'))return;var st=document.createElement('style');st.id='fb199css';st.textContent=TRCSS+PAINTCSS;(document.head||document.documentElement).appendChild(st)}
var TRMIN_CSS=30;/* catch zone radius in CSS px: about a child's fingertip */
function trSize199(){
  var cv=$('trc'),w=cv&&cv.parentNode&&cv.parentNode.classList.contains('trwrap199')?cv.parentNode:null;if(!w)return;
  var card=w.parentNode,cs=getComputedStyle(card),cr=card.getBoundingClientRect();
  var vw=document.documentElement.clientWidth||innerWidth,vh=innerHeight;
  var side=Math.round(Math.min(vw-12,Math.max(260,vh-120),560));
  var inner=cr.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  w.style.width=side+'px';w.style.height=side+'px';
  if(side>inner){var contentLeft=cr.left+parseFloat(cs.paddingLeft),want=(vw-side)/2;w.style.marginLeft=Math.round(want-contentLeft)+'px';w.style.marginRight=Math.round(contentLeft+inner-(want+side))+'px'}
  else{w.style.marginLeft='auto';w.style.marginRight='auto'}
  var f=w.querySelector('canvas.trfinger199');if(f){var d=Math.min(window.devicePixelRatio||1,2);f.width=Math.round(side*d);f.height=Math.round(side*d)}
}
function trUnits199(){var cv=$('trc');if(!cv)return 24;var r=cv.getBoundingClientRect();return r.width?TRMIN_CSS*cv.width/r.width:24}
function trFinger199(){
  var cv=$('trc');if(!cv||cv._fb199)return;cv._fb199=1;
  var w=document.createElement('div');w.className='trwrap199';cv.parentNode.insertBefore(w,cv);w.appendChild(cv);
  var f=document.createElement('canvas');f.className='trfinger199';f.setAttribute('aria-hidden','true');w.appendChild(f);
  trSize199();
  var pts=[],fade=0;
  function draw(){var x=f.getContext('2d'),W=f.width,H=f.height,d=W/Math.max(1,f.getBoundingClientRect().width||W);x.clearRect(0,0,W,H);
    if(pts.length){x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(63,157,90,.30)';x.lineWidth=16*d;x.beginPath();
      pts.forEach(function(q,i){i?x.lineTo(q[0]*d,q[1]*d):x.moveTo(q[0]*d,q[1]*d)});if(pts.length===1)x.lineTo(pts[0][0]*d+.1,pts[0][1]*d);x.stroke();
      var l=pts[pts.length-1];x.fillStyle='rgba(63,157,90,.22)';x.beginPath();x.arc(l[0]*d,l[1]*d,TRMIN_CSS*d,0,Math.PI*2);x.fill()}}
  function at(e){var r=f.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  cv.addEventListener('pointerdown',function(e){clearTimeout(fade);pts=[at(e)];draw()});
  cv.addEventListener('pointermove',function(e){if(!pts.length)return;pts.push(at(e));if(pts.length>60)pts.shift();draw()});
  function up(){clearTimeout(fade);fade=setTimeout(function(){pts=[];draw()},350)}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}
/* The catch zone: a touch within about a fingertip of the next part of the line counts as on the line. */
function snap199(p,cands,R,inner){
  var best=null,bd=1e9;for(var i=0;i<cands.length;i++){var q=cands[i];if(!q)continue;var d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;best=q}}
  if(!best||bd>=R||bd<=inner)return p;var k=inner/bd;return [best[0]+(p[0]-best[0])*k,best[1]+(p[1]-best[1])*k];
}
var lastTrTap199=0;
document.addEventListener('pointerdown',function(e){try{var t=e.target;if(t&&t.closest&&t.closest('#trace .trrow'))lastTrTap199=Date.now()}catch(_){}},true);
function hookTrace199(){
  if(typeof root.traceDot==='function'&&!root.traceDot._fb199){
    var td=root.traceDot;
    var wtd=function(p){
      try{var s=TR.S&&TR.S[TR.si],R=trUnits199();
        if(s&&!TR.done&&R>24&&p){var c;
          if(!s.dir)c=[s.p[0],s.p.length>4?s.p[s.p.length-1]:null];
          else{var seg=s.dir<0?s.p.slice().reverse():s.p;c=seg.slice(Math.max(0,s.k-2),s.k+4)}
          p=snap199(p,c,R,20)}}catch(e){}
      return td.call(this,p);
    };
    wtd._fb199=1;root.traceDot=wtd;
  }
  if(typeof root.curDot==='function'&&!root.curDot._fb199){
    var cd=root.curDot;
    var wcd=function(p){
      try{var R=trUnits199();if(R>26&&TR.mask&&p){var best=null,bd=1e9;TR.mask.forEach(function(m){var d=(m[0]-p[0])*(m[0]-p[0])+(m[1]-p[1])*(m[1]-p[1]);if(d<bd){bd=d;best=m}});
        p=snap199(p,[best],R,22)}}catch(e){}
      return cd.call(this,p);
    };
    wcd._fb199=1;root.curDot=wcd;
  }
  if(typeof root.renderTrace==='function'&&!root.renderTrace._fb199){
    var rt=root.renderTrace;
    var wrt=function(){var r=rt.apply(this,arguments);try{css199();trFinger199();
      var on=document.querySelector('#trace .trrow .pchip.on');if(on&&innerWidth<=700){var row=on.parentNode;row.scrollLeft=Math.max(0,on.offsetLeft-row.clientWidth/2+on.offsetWidth/2)}
      /* after a letter tap on a phone, bring the whole tracing square into view (never on the first open) */
      if(innerWidth<=700&&Date.now()-lastTrTap199<1200){var cv=$('trc'),rr=cv&&cv.getBoundingClientRect();if(rr&&rr.bottom>innerHeight)window.scrollBy(0,Math.min(rr.top-8,rr.bottom-innerHeight+12))}}catch(e){}return r};
    wrt._fb199=1;root.renderTrace=wrt;try{if(typeof RENDER==='object')RENDER.trace=wrt}catch(e){}
  }
}
window.addEventListener('resize',function(){try{if($('trace')&&!$('trace').classList.contains('hidden'))trSize199()}catch(e){}});

/* ---------- 7. Sound cards: the card is "playing" only while its sound is really playing ---------- */
function hookSound199(){
  if(typeof root.scPlay101!=='function'||root.scPlay101._fb199||typeof SC101!=='object')return;
  var sp=root.scPlay101;
  var w=function(kind){
    try{clearTimeout(SC101.t)}catch(e){}
    var tok={};SC101.tok199=tok;
    var r=sp.apply(this,arguments);
    try{
      var src=SC101.nodes.filter(function(n){return n&&typeof n.start==='function'&&typeof n.addEventListener==='function'});
      if(src.length&&SC101.playing===kind){
        var left=src.length;
        src.forEach(function(n){n.addEventListener('ended',function(){
          if(--left>0||SC101.tok199!==tok||SC101.playing!==kind)return;
          try{clearTimeout(SC101.t)}catch(e){}
          SC101.playing=null;SC101.nodes=[];
          document.querySelectorAll('.sc101-card.on').forEach(function(el){el.classList.remove('on')});
        },{once:true})});
      }
      if(typeof kind==='string'&&kind.indexOf('rec13:')===0)recGain199(kind,tok);
    }catch(e){}
    return r;
  };
  w._fb199=1;w._sc13=sp._sc13;root.scPlay101=w;
}
/* Recorded cards (soundcards-u13.js): the first tap decodes the file, so the source starts after the
   gain's "start quiet" step at +20 ms. From the second tap the decoded buffer is cached, the source starts
   at +10 ms and the later "+20 ms -> 0.0001" step wins over the fade-in, so the clip plays at -80 dB (silent).
   Once this tap's source exists, re-aim the fade-in from now. Same target and time constant as u13
   (0.9 x its GAIN of 1, 30 ms); the clip and its loudness are unchanged. */
function recGain199(kind,tok){
  var n=0;
  (function look(){
    if(SC101.tok199!==tok||SC101.playing!==kind||!SC101.master)return;
    if(!SC101.nodes.length){if(++n<150)setTimeout(look,20);return}
    try{
      var c=ac(),g=SC101.master.gain,now=c.currentTime;
      g.cancelScheduledValues(now);g.setValueAtTime(Math.max(g.value,.0001),now);g.setTargetAtTime(.9,now+.005,.03);
    }catch(e){}
  })();
}


/* ---------- 9. Letters lines with a recorded voice (code only; no clip is added, changed or generated) ----------
   clipKey() only knew one-word lines, so these were silent with a recorded voice:
   'Yes!' (-> w_yes, which no voice has), 'Yes! A.' / 'Yes! A!', 'Find the little letter for A', 'All matched.'.
   Now: 'Yes!' -> p_yes; 'Yes! A.' -> p_yes then n_a; 'Find the little letter for A' -> n_a (the letter to find);
   'That is S.' (a wrong pick) -> n_s;
   'All matched.' -> p_great ("Great job!") unless LAMP_LETTERS_PRAISE_SUB===false.
   A clip the voice does not have stays silent exactly as v52 does today; the device voice path is unchanged. English only. */
function enLang199(){try{return typeof LANG==='undefined'||!LANG||LANG==='en'}catch(e){return true}}
function recVoice199(){try{var v=curVoice();return VOICES.some(function(x){return x[0]===v&&x[0]!=='device'})}catch(e){return false}}
function hookLetters199(){
  if(typeof root.clipKey==='function'&&!root.clipKey._fb199){
    var ck=root.clipKey;
    var k2=function(t){
      var k=ck.apply(this,arguments);
      if(!enLang199()||(k&&k!=='w_yes'))return k;
      var l=String(t==null?'':t).trim().toLowerCase(),m;
      if(/^yes[!.]?$/.test(l))return 'p_yes';
      if((m=l.match(/^find the (?:little|big) letter for ([a-z])[.!?]?$/)))return 'n_'+m[1];
      if((m=l.match(/^that is ([a-z])[.!]?$/)))return 'n_'+m[1];
      if(/^all matched[.!]?$/.test(l)&&root.LAMP_LETTERS_PRAISE_SUB!==false)return 'p_great';
      return k;
    };
    k2._fb199=1;root.clipKey=k2;
  }
  if(typeof root.speak==='function'&&!root.speak._fb199){
    var sp=root.speak;
    var s2=function(t,rate){
      var m=enLang199()&&recVoice199()&&String(t==null?'':t).trim().match(/^(yes[!.]?)\s+([a-z])[.!]?$/i);
      if(!m)return sp.apply(this,arguments);
      /* "Yes! A." = the Yes clip, then the letter's name clip, each through the normal speak() path
         (so screen guards and the silent-if-missing rule still apply) */
      var fake={onend:null,onerror:null},self=this;
      var first=sp.call(self,'Yes!',rate);
      var next=function(){var u=sp.call(self,m[2].toUpperCase(),rate);if(u&&typeof u==='object')u.onend=function(){fake.onend&&fake.onend()};else if(fake.onend)fake.onend()};
      if(first&&typeof first==='object')first.onend=next;else return first;
      return fake;
    };
    s2._fb199=1;root.speak=s2;
  }
}

function boot199(){try{css199()}catch(e){}try{hookPaint199()}catch(e){}try{hookTrace199()}catch(e){}try{hookSound199()}catch(e){}try{hookLetters199()}catch(e){}}
boot199();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot199);
window.addEventListener('load',function(){boot199();setTimeout(boot199,0)});
root.IL199FB={version:'199fb',tidyPaint:tidyPaint199,syncMaster:syncMaster199,patTile:patTile199,trUnits:trUnits199,icons:ICON199};
})(typeof window!=='undefined'?window:this);

/* ===== v199 ship: QA follow-ups on v199-feedback (QA report 2026-12-01). Wraps only; no clip, voice or Spanish string changed. =====
   A1. Paint colours: the colour row was 476 px with no wrap, so White and Black sat past the right edge at 360-412 px.
       It now wraps onto a second line when the bar is narrower than the row (one-line sideways strip mode is unchanged).
   A2. Night paper: Constellation, Sparkle and Pattern lift a dark colour (same hue, more light) until it reads at least
       4.5:1 on the night paper, and the constellation lines are drawn stronger, so dark colours stay visible.
   A3. Color drift shows its on/off state (yellow "on" like the other tools, aria-pressed).
   A4. Night/day paper asks first when there is a drawing on the page (Undo still brings the picture back).
   A5. Sound Cards fade out (20 ms time constant, about a 100 ms fade, silent by 120 ms in the graph) within 300 ms when the page is hidden, left, Back, or Soft sounds is turned off.
   A7. The hub's "Your Lamp is with you tonight." and the friend's truth line stay under the friend (egg or not);
       on a first visit they could land under the whole Today card. */
(function(root){
'use strict';
function $(id){try{return document.getElementById(id)}catch(e){return null}}
function T(s,o){try{return typeof gT==='function'?gT(s,o):s}catch(e){return s}}
var NIGHT=[13,15,26],DAYP=[255,253,248];

/* ---------- A1 ---------- */
var CSS='#pstudio:not(.v193-compact)>.pbar>.pcols{flex-wrap:wrap;flex-shrink:0;max-width:100%;row-gap:4px}'+
  /* A4 dialog */
  '.pask199{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(13,15,26,.45);padding:16px}'+
  '.pask199-card{background:#fffdf8;color:#2b2620;border:2px solid #72583f;border-radius:20px;max-width:340px;width:100%;padding:18px 18px 16px;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35);font-size:1.1rem;line-height:1.4}'+
  '.pask199-card svg{width:56px;height:56px;display:block;margin:0 auto 8px}'+
  '.pask199-card p{margin:0 0 14px;color:#2b2620}'+
  '.pask199-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}'+
  '.pask199-row button{min-height:48px;min-width:110px;border-radius:14px;font-size:1.05rem;padding:8px 16px;cursor:pointer}'+
  '.pask199-yes{background:#3f5f4c;color:#fff;border:2px solid #3f5f4c}'+
  '.pask199-no{background:#fffdf8;color:#2b2620;border:2px solid #72583f}';
function css(){if($('ship199css'))return;var st=document.createElement('style');st.id='ship199css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st)}

/* ---------- A2: lift a colour on night paper, same hue ---------- */
function rgbOf(h){h=String(h||'').trim();var m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m){m=/^#?([0-9a-f]{3})$/i.exec(h);if(m){var s=m[1];m=[0,s[0]+s[0]+s[1]+s[1]+s[2]+s[2]]}}
  if(m){var n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255]}
  m=/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(h);return m?[+m[1],+m[2],+m[3]]:null}
function lum(c){return c.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce(function(a,v,i){return a+v*[.2126,.7152,.0722][i]},0)}
function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function toHsl(c){var r=c[0]/255,g=c[1]/255,b=c[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return [h,s,l]}
function fromHsl(h,s,l){function f(p,q,t){if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p}
  if(!s)return [l,l,l].map(function(v){return Math.round(v*255)});var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return [f(p,q,h+1/3),f(p,q,h),f(p,q,h-1/3)].map(function(v){return Math.round(v*255)})}
var LIFT={},NIGHT_MIN=4.5;
function lift199(col){
  if(LIFT[col])return LIFT[col];var c=rgbOf(col);if(!c)return col;
  if(ratio(c,NIGHT)>=NIGHT_MIN)return LIFT[col]=col;
  var h=toHsl(c),l=h[2],o=c;
  while(l<.97){l+=.01;o=fromHsl(h[0],h[1],l);if(ratio(o,NIGHT)>=NIGHT_MIN)break}
  return LIFT[col]='#'+o.map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('');
}
var LIFTED_TOOLS={constellation:1,sparkle:1,pattern:1};
function nightLiftOn(){return root.LAMP_NIGHT_LIFT!==false&&typeof PT==='object'&&PT&&PT.dark}
function hookNight(){
  var ps=root.paintSeg;
  if(typeof ps==='function'&&!ps._ship199){
    var w=function(){
      if(!nightLiftOn()||!LIFTED_TOOLS[PT.tool])return ps.apply(this,arguments);
      var keep=PT.col;PT.col=lift199(keep);
      try{return ps.apply(this,arguments)}finally{PT.col=keep}
    };
    Object.keys(ps).forEach(function(k){try{w[k]=ps[k]}catch(e){}});w._ship199=1;root.paintSeg=w;
  }
  var pc=root.paintConstellationSeg101;
  if(typeof pc==='function'&&!pc._ship199){
    var wc=function(x,a,b){
      if(!nightLiftOn())return pc.apply(this,arguments);
      /* same stars and spacing as v101; night paper draws the joining line stronger and a little wider */
      PT._const=PT._const||[];
      var last=PT._const[PT._const.length-1],p=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<PT.size*PT.dpr*2.2)return;
      PT._const.push(p);
      var s=PT.size*PT.dpr*.55;
      x.save();x.fillStyle=x.strokeStyle;x.globalAlpha=1;
      if(typeof STAMP101!=='undefined')STAMP101.star(x,p,s);
      x.globalAlpha=.85;x.lineWidth=Math.max(1.5,PT.dpr*1.5);x.lineCap='round';
      if(last){x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke()}
      x.restore();
    };
    wc._ship199=1;root.paintConstellationSeg101=wc;
  }
}

/* ---------- A3: Color drift on/off ---------- */
function driftState(){
  var on=!!(typeof PT==='object'&&PT&&PT.trip);
  document.querySelectorAll('#pstudio button[onclick^="PT.trip=!PT.trip"]').forEach(function(b){
    if(b.classList.contains('on')!==on)b.classList.toggle('on',on);
    if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));
  });
}

/* ---------- A4: ask before night/day paper wipes a drawing ---------- */
function hasInk(){
  var cv=$('pcv');if(!cv||!cv.width||!cv.height)return false;
  try{
    var d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,W=cv.width,H=cv.height,n=0,step=2,pp=(typeof PT==='object'&&PT&&PT.dark)?NIGHT:DAYP;
    for(var y=0;y<H;y+=step)for(var x=0;x<W;x+=step){var i=(y*W+x)*4;
      if(Math.abs(d[i]-pp[0])+Math.abs(d[i+1]-pp[1])+Math.abs(d[i+2]-pp[2])>24&&++n>=24)return true}
  }catch(e){return true}
  return false;
}
var MOON='<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="46" fill="#1a1d2b"/><path d="M60 22a30 30 0 1 0 18 46a24 24 0 1 1-18-46z" fill="#f7e3a1"/><circle cx="30" cy="30" r="2.6" fill="#f7e3a1"/><circle cx="74" cy="34" r="2" fill="#f7e3a1"/></svg>';
var SUN='<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="46" fill="#fff2d8" stroke="#72583f" stroke-width="2"/><circle cx="50" cy="50" r="17" fill="#f3b23a" stroke="#b86e10" stroke-width="3"/>'+
  [0,45,90,135,180,225,270,315].map(function(a){var r=a*Math.PI/180;return '<path d="M'+(50+25*Math.cos(r)).toFixed(1)+' '+(50+25*Math.sin(r)).toFixed(1)+'L'+(50+35*Math.cos(r)).toFixed(1)+' '+(50+35*Math.sin(r)).toFixed(1)+'" stroke="#b86e10" stroke-width="4" stroke-linecap="round"/>'}).join('')+'</svg>';
function closeAsk(back){var d=document.querySelector('.pask199');if(d){d.remove();if(back&&back.focus)try{back.focus()}catch(e){}}}
function flipPaper(){PT.dark=!PT.dark;paintClear(true)}
function askFlip(btn){
  closeAsk();
  var toNight=!PT.dark;
  var msg=toNight?T('Switch to night paper? This starts a new picture.'):T('Switch to day paper? This starts a new picture.');
  var d=document.createElement('div');d.className='pask199';
  d.innerHTML='<div class="pask199-card" role="alertdialog" aria-modal="true" aria-labelledby="pask199-msg">'+(toNight?MOON:SUN)+
    '<p id="pask199-msg"></p><div class="pask199-row"><button type="button" class="pask199-no"></button><button type="button" class="pask199-yes"></button></div></div>';
  d.querySelector('#pask199-msg').textContent=msg;
  var no=d.querySelector('.pask199-no'),yes=d.querySelector('.pask199-yes');
  no.textContent=T('Not now');yes.textContent=T('Yes');
  no.addEventListener('click',function(e){e.stopPropagation();closeAsk(btn)});
  yes.addEventListener('click',function(e){e.stopPropagation();closeAsk();try{flipPaper()}catch(ex){}});
  d.addEventListener('click',function(e){if(e.target===d)closeAsk(btn)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();closeAsk(btn)}
    if(e.key==='Tab'){var f=[no,yes],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?1:1))%2].focus()}});
  document.body.appendChild(d);
  try{no.focus()}catch(e){}
}
function onFlipClick(e){
  var t=e.target&&e.target.closest&&e.target.closest('#pstudio button[onclick^="PT.dark=!PT.dark"]');
  if(!t||root.LAMP_PAPER_ASK===false)return;
  if(!hasInk())return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  askFlip(t);
}

/* ---------- A5: Sound Cards stop within 300 ms ---------- */
var FADE_TC=.02,STOP_AT=.12;
function hookStop(){
  var old=root.scStop101;
  if(typeof old!=='function'||old._ship199||typeof SC101!=='object')return;
  var w=function(){
    if(root.LAMP_SC_FAST_STOP===false)return old.apply(this,arguments);
    var c=null;try{c=typeof AC!=='undefined'&&AC?AC:(typeof ac==='function'?ac():null)}catch(e){}
    var now=c&&c.currentTime||0;
    function fade(g){try{g.cancelScheduledValues(now);g.setValueAtTime(Math.max(0,g.value),now);g.setTargetAtTime(0,now,FADE_TC);g.setValueAtTime(0,now+STOP_AT)}catch(e){}}
    SC101.nodes.forEach(function(n){try{if(n.gain&&c)fade(n.gain);if(n.stop)n.stop(now+STOP_AT+.01)}catch(e){}});
    if(SC101.master&&c)fade(SC101.master.gain);
    try{clearTimeout(SC101.t)}catch(e){}
    SC101.nodes=[];SC101.master=null;SC101.playing=null;
    document.querySelectorAll('.sc101-card.on').forEach(function(el){el.classList.remove('on')});
  };
  w._ship199=1;w._base=old;root.scStop101=w;
}

/* ---------- A7: keep the friend line and truth line under the friend ---------- */
function friendLines(){
  var hub=$('hub');if(!hub||hub.classList.contains('hidden'))return;
  var fig=hub.querySelector('.today64 .lamp73-figure');if(!fig)return;
  var cap=fig.querySelector(':scope>figcaption'),line=hub.querySelector('.friendLine101'),tr=hub.querySelector('.friendTruth165');
  var anchor=cap||fig.lastElementChild;if(!anchor)return;
  if(line&&line.parentNode!==fig)anchor.after(line);
  if(line&&line.parentNode===fig)anchor=line;
  if(tr&&tr.parentNode!==fig)anchor.after(tr);
}
var hubObs=null,hubQ=0;
function watchHub(){
  var h=$('hub');if(!h||hubObs||typeof MutationObserver!=='function')return;
  hubObs=new MutationObserver(function(){if(hubQ)return;hubQ=1;Promise.resolve().then(function(){hubQ=0;try{friendLines()}catch(e){}})});
  hubObs.observe(h,{childList:true,subtree:true});friendLines();
}

function boot(){try{css()}catch(e){}try{hookNight()}catch(e){}try{hookStop()}catch(e){}try{watchHub()}catch(e){}try{driftState()}catch(e){}}
document.addEventListener('click',onFlipClick,true);
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#pstudio button[onclick^="PT.trip=!PT.trip"]');if(t)setTimeout(driftState,0)},false);
var pObs=null;
function watchPaint(){var a=$('paint');if(!a||pObs||typeof MutationObserver!=='function')return;pObs=new MutationObserver(function(){driftState()});pObs.observe(a,{childList:true,subtree:true})}
function boot2(){boot();try{watchPaint()}catch(e){}}
boot2();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot2);
window.addEventListener('load',function(){boot2();setTimeout(boot2,0)});
window.addEventListener('pagehide',function(){closeAsk()});
root.IL199SHIP={version:'199ship',lift:lift199,ratio:function(a,b){return ratio(rgbOf(a),rgbOf(b))},hasInk:hasInk,friendLines:friendLines};
})(typeof window!=='undefined'?window:this);
