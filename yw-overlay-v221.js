(function(root){
'use strict';
var MARK='_lpYwOverlay221';
if(root[MARK])return;
var inFrame=false;
try{inFrame=root.parent!==root&&/\/year-wheel\//.test(root.location.pathname)}catch(e){inFrame=false}
if(inFrame){
root[MARK]='frame';
try{
var pst=document.createElement('style');pst.id='ywOverlay221print';pst.setAttribute('data-mark',MARK);
pst.textContent='@media print{html.ywstick209,html.ywstick209 body{display:block!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}'+
'html.ywstick209 main{display:block!important;flex:none!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}'+
'html.ywstick209 .top{position:static!important}#ywfh207{display:none!important}}';
(document.head||document.documentElement).appendChild(pst);
}catch(e){}
var host=null;
try{host=root.parent[MARK+'Api']||null}catch(e){host=null}
if(host){
var go=function(kind){try{host.close(kind);return true}catch(e){return false}};
document.addEventListener('click',function(ev){
var t=ev.target,el=t&&t.closest?t.closest('#back,#home,#ywfh207'):null;
if(!el)return;
var kind=el.id==='back'?'patterns':'home';
if(go(kind)){ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation()}
},true);
document.addEventListener('keydown',function(ev){
if((ev.key==='Escape'||ev.key==='Esc'||ev.keyCode===27)&&!ev.defaultPrevented){ev.preventDefault();go('esc')}
},true);
}
return;
}
if(root.parent!==root)return; /* the app inside some other frame: leave it alone */
if(/\/year-wheel\//.test(root.location.pathname))return; /* the Year Wheel opened directly (standalone) keeps working exactly as before */
var ST={focusTarget:null,open:false,wrap:null,frame:null,opener:null,scrollY:0,pushed:false,swallow:0,swallowT:0,after:null,inert:[]};
var STYLE_ID='ywOverlay221css';
var CSS=
'#yw221{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;margin:0;padding:0;overflow:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}'+
'#yw221 iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;margin:0;padding:0;display:block;background:transparent}'+
'html.yw221-open,html.yw221-open body{overflow:hidden!important}'+
'@media print{html.yw221-open body>*:not(#yw221){display:none!important}html.yw221-open,html.yw221-open body{overflow:visible!important;height:auto!important}'+
'#yw221{position:static!important;overflow:visible!important;display:block!important}#yw221 iframe{position:static!important}}';
function addCSS(){
if(document.getElementById(STYLE_ID))return;
var s=document.createElement('style');s.id=STYLE_ID;s.setAttribute('data-mark',MARK);s.textContent=CSS;(document.head||document.documentElement).appendChild(s);
}
function curLangSafe(){
try{var l=(typeof curLang==='function'&&curLang())||(typeof LANG==='string'?LANG:'en');return l==='es'?'es':'en'}catch(e){return 'en'}
}
function visibleSection(){
try{
var sec=document.querySelectorAll('main>section'),i,out=[];
for(i=0;i<sec.length;i++)if(sec[i].id&&sec[i].className.indexOf('hidden')<0)out.push(sec[i].id);
return out.length?out[out.length-1]:'';
}catch(e){return ''}
}
function bodyBg(){
try{var c=getComputedStyle(document.body).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c;c=getComputedStyle(document.documentElement).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)')return c}catch(e){}
return '#f6f1e7';
}
function lockBackground(){
var kids=document.body.children,i,el;ST.inert=[];
for(i=0;i<kids.length;i++){
el=kids[i];
if(el===ST.wrap||el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.tagName==='LINK')continue;
ST.inert.push({el:el,ah:el.getAttribute('aria-hidden'),inert:el.hasAttribute('inert')});
el.setAttribute('aria-hidden','true');el.setAttribute('inert','');
}
}
function unlockBackground(){
var i,r;
for(i=0;i<ST.inert.length;i++){
r=ST.inert[i];
if(r.ah===null)r.el.removeAttribute('aria-hidden');else r.el.setAttribute('aria-hidden',r.ah);
if(!r.inert)r.el.removeAttribute('inert');
}
ST.inert=[];
}
function open(url,opener,noPush){
if(ST.open)return true;
if(!document.body||!root.history||typeof history.pushState!=='function')return false;
addCSS();
var es=curLangSafe()==='es';
ST.scrollY=root.pageYOffset||document.documentElement.scrollTop||0;
ST.opener=opener||document.activeElement||null;
var wrap=document.createElement('div');wrap.id='yw221';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');
wrap.setAttribute('aria-label',es?'Rueda del año':'Year Wheel');wrap.style.background=bodyBg();
var fr=document.createElement('iframe');fr.setAttribute('title',es?'Rueda del año':'Year Wheel');fr.style.visibility='hidden';
fr.addEventListener('load',function(){
fr.style.visibility='visible';
try{fr.contentWindow.focus()}catch(e){}
});
wrap.appendChild(fr);
document.body.appendChild(wrap);
ST.wrap=wrap;ST.frame=fr;
lockBackground();
document.documentElement.className+=(document.documentElement.className?' ':'')+'yw221-open';
if(!noPush){
try{history.pushState({yw221:1},'',location.href);ST.pushed=true}catch(e){ST.pushed=false}
}else ST.pushed=true;
ST.open=true;
fr.src=url||('year-wheel/index.html?from=patterns'+(es?'&lang=es':''));
try{root.__lpYwOpen221=(root.__lpYwOpen221||0)+1}catch(e){}
return true;
}
function teardown(){
if(!ST.open)return;
ST.open=false;
var w=ST.wrap;
if(w&&w.parentNode){try{ST.frame.src='about:blank'}catch(e){}w.parentNode.removeChild(w)}
ST.wrap=null;ST.frame=null;
unlockBackground();
var h=document.documentElement;
h.className=(' '+h.className+' ').replace(' yw221-open ',' ').replace(/^\s+|\s+$/g,'');
try{root.scrollTo(0,ST.scrollY)}catch(e){}
}
function restoreFocus(){
var o=ST.opener;ST.opener=null;
try{
if(!(o&&o.isConnected!==false&&document.documentElement.contains(o)&&o.offsetParent!==null))o=document.querySelector('#patterns [data-pat="year"]');
if(o&&o.focus){ST.focusTarget=o;o.focus({preventScroll:true})}
}catch(e){}
}
function settle(kind,y){
if(kind==='home'){
if(visibleSection()==='hub'&&(root.pageYOffset||0)!==0){try{root.scrollTo(0,0)}catch(e){}}
}else{
if(Math.abs((root.pageYOffset||0)-y)>1){try{root.scrollTo(0,y)}catch(e){}}
var t=ST.focusTarget;
try{if(t&&document.activeElement!==t&&t.focus)t.focus({preventScroll:true})}catch(e){}
}
}
function finish(kind){
var after=ST.after,y=ST.scrollY;ST.after=null;
if(kind==='home'){
try{if(document.body.classList)document.body.classList.remove('bedtime')}catch(e){}
try{if(typeof show==='function')show('hub');root.scrollTo(0,0)}catch(e){}
}else{
try{if(visibleSection()!=='patterns'&&typeof show==='function')show('patterns')}catch(e){}
try{root.scrollTo(0,y)}catch(e){}
restoreFocus();
}
var again=function(){settle(kind,y)};
try{root.requestAnimationFrame(function(){setTimeout(again,40);setTimeout(function(){again();ST.focusTarget=null},160)})}catch(e){setTimeout(again,60)}
if(after)try{after()}catch(e){}
}
function close(kind){
if(!ST.open)return;
var pushed=ST.pushed;ST.pushed=false;
teardown();
if(kind==='back'||!pushed){finish(kind);return}
ST.swallow++;
var done=false;
ST.after=null;
var run=function(){if(done)return;done=true;clearTimeout(ST.swallowT);finish(kind)};
ST.swallowRun=run;
ST.swallowT=setTimeout(function(){if(ST.swallow>0)ST.swallow--;run()},400);
try{history.back()}catch(e){if(ST.swallow>0)ST.swallow--;run()}
}
root.addEventListener('popstate',function(ev){
var st=ev&&ev.state;
if(ST.swallow>0&&!ST.open){
ST.swallow--;
if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
var r=ST.swallowRun;ST.swallowRun=null;if(r)r();
return;
}
if(ST.open){
if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
close('back');
return;
}
if(st&&st.yw221){
if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
open('year-wheel/index.html?from=patterns'+(curLangSafe()==='es'?'&lang=es':''),document.activeElement,true);
}
},false);
document.addEventListener('keydown',function(ev){
if(ST.open&&(ev.key==='Escape'||ev.key==='Esc'||ev.keyCode===27)){ev.preventDefault();close('esc')}
},true);
function frameResized(fw){try{fw.dispatchEvent(new fw.Event('resize'))}catch(e){}}
function beforePrint(){
if(!ST.open||!ST.frame)return;
try{
var fr=ST.frame,fw=fr.contentWindow,d=fr.contentDocument;
if(!(d&&d.documentElement))return;
fr.setAttribute('data-print221','1');ST.printW=fr.style.width;
fr.style.width='700px';void fr.offsetWidth;frameResized(fw);void d.documentElement.offsetHeight;
var m=d.querySelector('main'),tp=d.querySelector('.top'),h=Math.max(d.documentElement.scrollHeight,d.body?d.body.scrollHeight:0);
if(m&&d.documentElement.className.indexOf('ywstick209')>=0)h=Math.max(h,m.scrollHeight+(tp?tp.offsetHeight:0)+24);
fr.style.height=h+'px';
}catch(e){}
}
function afterPrint(){
var fr=ST.frame;
if(fr&&fr.getAttribute('data-print221')){
fr.style.height='';fr.style.width=ST.printW||'';fr.removeAttribute('data-print221');ST.printW='';
try{void fr.offsetWidth;frameResized(fr.contentWindow)}catch(e){}
}
}
root.addEventListener('beforeprint',beforePrint);
root.addEventListener('afterprint',afterPrint);
root[MARK]='app';
root[MARK+'Api']={close:close,isOpen:function(){return ST.open}};
root.ywOpen221=function(url,opener){try{return open(url,opener)}catch(e){try{teardown()}catch(x){}return false}};
})(typeof globalThis!=='undefined'?globalThis:window);
