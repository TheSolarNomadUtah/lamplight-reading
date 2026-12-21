/* up-down-dials-v223.js (r96) - Lamplight sound-toy vertical dials (Curator original, CC0). ES5, no dependencies, no network.
   Pure maths (U.*) + one tiny DOM dial (U.dial). Drag UP = higher value. touch-action:none only on the dial track. */
(function(r){'use strict';
var U={},D=r.document,SQ=[],MD=[[1,2],[1,3],[2,3],[1,4],[2,4],[3,4],[1,5],[2,5],[3,5],[1,6],[2,6],[4,5],[3,6],[4,6],[2,7],[3,7]],i;
function cl(v,a,b){return v<a?a:v>b?b:v}
U.clamp=cl;U.MODES=MD;U.K=16;U.F_LO=196;U.F_HI=880;U.LABELS=['Whisper','Hum','Sway','Dance'];
for(i=0;i<16;i++)SQ[i]=MD[i][0]*MD[i][0]+MD[i][1]*MD[i][1];
U.FREQ=SQ.map(function(s){return 196+684*(s-SQ[0])/(SQ[15]-SQ[0])});
U.hz=function(u){u=cl(u,0,15);var j=Math.min(14,Math.floor(u));return U.FREQ[j]+(U.FREQ[j+1]-U.FREQ[j])*(u-j)};
U.fromY=function(v0,y0,y,h,lo,hi){return cl(v0+(y0-y)/h*(hi-lo),lo,hi)};   /* finger up (smaller y) = higher */
U.absY=function(y,top,h,lo,hi){return cl(lo+(1-(y-top)/h)*(hi-lo),lo,hi)};
U.magnet=function(v,pull){var n=Math.round(v),d=Math.abs(v-n),z=.06,o;if(d>=pull)return v;o=d<z?0:(d-z)*pull/(pull-z);return n+(v<n?-o:o)};   /* sticky stop: dead zone, then a smooth ramp back to free glide */
U.stepStop=function(v,dir,K){var e=1e-6;return cl(dir>0?Math.floor(v+e)+1:Math.ceil(v-e)-1,0,K-1)};
U.shake=function(e,night){e=cl(e,0,1);var g=night?.035:.07;   /* gain never above the r94 tone (.07 day, .035 night) */
 return{gain:g*(.5+.5*e),scatter:.5+(night?.5:1.1)*e,warmth:.1+.06*e,label:U.LABELS[Math.min(3,Math.floor(e*4))]}};
U.seeHz=function(a,b){var x=a,y=b,t,m;while(y){t=x%y;x=y;y=t}m=Math.min(a,b)/x;return[220*a/x/m,220*b/x/m]};   /* lower tone 220 Hz */
U.beatHz=function(s,night){return cl(s,0,1)*(night?.4:1)};      /* almost-in-tune drift: 1 Hz max, never near 3 flashes a second */
U.detune=function(hz,beat){return hz*(1+beat/hz)};
U.css='.udd{display:inline-flex;flex-direction:column;align-items:center;gap:6px;-webkit-user-select:none;user-select:none}'+
'.udd-trk{position:relative;box-sizing:border-box;width:56px;height:var(--udd-h,200px);border-radius:28px;background:var(--card,#fffdf8);border:2px solid var(--ink,#2f2a24);touch-action:none;cursor:ns-resize;-webkit-tap-highlight-color:transparent}'+
'.udd-trk:focus-visible{outline:3px solid var(--hi,#c28500);outline-offset:3px}'+
'.udd-trk b{position:absolute;left:50%;width:8px;height:2px;margin-left:-4px;background:var(--ink,#2f2a24);opacity:.4}'+
'.udd-th{position:absolute;left:2px;right:2px;height:44px;border-radius:22px;background:var(--acc,#4e6b5c);border:3px solid var(--card,#fffdf8);box-shadow:0 0 0 2px var(--ink,#2f2a24)}'+
'.udd-wheel .udd-th{background:repeating-linear-gradient(0deg,var(--acc,#4e6b5c) 0 5px,rgba(255,255,255,.4) 5px 7px)}'+
'.udd-b{touch-action:manipulation;min-width:48px;min-height:48px;border-radius:24px;border:2px solid var(--ink,#2f2a24);background:var(--card,#fffdf8);color:var(--ink,#2f2a24);font:20px/1 system-ui}'+
'.udd-b[aria-disabled=true]{opacity:.35}@media (prefers-reduced-motion:reduce){.udd *{transition:none}}';
U.addCss=function(){if(!D||D.getElementById('udd-css'))return;var s=D.createElement('style');s.id='udd-css';s.appendChild(D.createTextNode(U.css));D.head.appendChild(s)};
/* o: {min,max,value,stops(K, integer positions),pull,release:'snap',step,kind:'wheel'|'fader',steppers,label,text(v),onChange(v,src)} */
U.dial=function(host,o){
 var lo=o.min||0,hi=o.max,K=o.stops||0,cur=o.value||lo,raw=cur,st=null,tw=0,TH=44,me={onChange:o.onChange},kb=o.step||1,rd=r.matchMedia&&r.matchMedia('(prefers-reduced-motion: reduce)').matches;
 U.addCss();
 var box=D.createElement('div'),trk=D.createElement('div'),th=D.createElement('i'),up,dn,j,tk;
 box.className='udd udd-'+(o.kind||'fader');trk.className='udd-trk';th.className='udd-th';
 trk.setAttribute('role','slider');trk.setAttribute('tabindex','0');trk.setAttribute('aria-orientation','vertical');
 trk.setAttribute('aria-label',o.label||'Dial');trk.setAttribute('aria-valuemin',lo);trk.setAttribute('aria-valuemax',hi);
 if(K)for(j=0;j<K;j++){tk=D.createElement('b');tk.setAttribute('aria-hidden','true');trk.appendChild(tk)}
 trk.appendChild(th);
 function mk(t,l,d){var b=D.createElement('button');b.type='button';b.className='udd-b';b.textContent=t;b.setAttribute('aria-label',l);b.onclick=function(){me.step(d)};return b}
 if(o.steppers){up=mk('\u25B2','Higher',1);dn=mk('\u25BC','Lower',-1);box.appendChild(up)}
 box.appendChild(trk);if(o.steppers)box.appendChild(dn);host.appendChild(box);
 function span(){return Math.max(1,trk.clientHeight-TH-4)}
 function draw(){var p=(cur-lo)/(hi-lo),s=span(),k;th.style.bottom=(2+p*s)+'px';th.style.backgroundPosition='0 '+(-p*s*2)+'px';
  trk.setAttribute('aria-valuenow',cur);trk.setAttribute('aria-valuetext',o.text?o.text(cur):String(Math.round(cur*100)/100));
  if(K){var ts=trk.children;for(k=0;k<K;k++)ts[k].style.bottom=(2+TH/2-1+k/(K-1)*s)+'px'}
  if(up){up.setAttribute('aria-disabled',cur>=hi-1e-6);dn.setAttribute('aria-disabled',cur<=lo+1e-6)}}
 function set(v,src){v=cl(v,lo,hi);if(K&&o.pull)v=U.magnet(v-lo,o.pull)+lo;var ch=Math.abs(v-cur)>1e-4;cur=v;draw();if(ch&&me.onChange)me.onChange(cur,src||'api')}
 function tween(to,src,cb){raw=to;r.cancelAnimationFrame&&r.cancelAnimationFrame(tw);if(rd||!r.requestAnimationFrame){set(to,src);cb&&cb();return}
  (function f(){var d=to-cur;if(Math.abs(d)<.01){set(to,src);cb&&cb();return}set(cur+d*.4,'glide');tw=r.requestAnimationFrame(f)})()}
 me.step=function(d){var b=raw-lo,t=K?(d>1||d<-1?cl(Math.round(b)+d,0,K-1):U.stepStop(b,d,K))+lo:cl(raw+d*kb,lo,hi);tween(t,'step')};
 me.set=function(v,src){raw=v;r.cancelAnimationFrame&&r.cancelAnimationFrame(tw);set(v,src||'api')};
 me.get=function(){return cur};me.el=trk;me.up=up;me.down=dn;me.thumb=th;me.box=box;
 trk.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button)return;r.cancelAnimationFrame&&r.cancelAnimationFrame(tw);
  var b=trk.getBoundingClientRect(),tb=th.getBoundingClientRect();
  if(e.clientY<tb.top||e.clientY>tb.bottom)set(raw=U.absY(e.clientY-TH/2,b.top+4,span(),lo,hi),'drag');
  st={id:e.pointerId,y:e.clientY,v:raw};try{trk.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
 trk.addEventListener('pointermove',function(e){if(!st||e.pointerId!==st.id)return;raw=U.fromY(st.v,st.y,e.clientY,span(),lo,hi);set(raw,'drag')});
 function end(e){if(!st||e.pointerId!==st.id)return;st=null;if(K&&o.release==='snap')tween(Math.round(cur-lo)+lo,'release',function(){if(me.onRelease)me.onRelease(cur)});else if(me.onRelease)me.onRelease(cur)}
 trk.addEventListener('pointerup',end);trk.addEventListener('pointercancel',end);
 trk.addEventListener('keydown',function(e){var k=e.key,d=k==='ArrowUp'||k==='ArrowRight'?1:k==='ArrowDown'||k==='ArrowLeft'?-1:k==='PageUp'?4:k==='PageDown'?-4:0;
  if(k==='Home')me.set(lo,'key');else if(k==='End')me.set(hi,'key');else if(d){if(K)me.step(d);else me.set(cl(cur+d*kb,lo,hi),'key')}else return;e.preventDefault()});
 draw();me.redraw=draw;me.destroy=function(){r.cancelAnimationFrame&&r.cancelAnimationFrame(tw);if(box.parentNode)box.parentNode.removeChild(box)};
 return me};
/* keep an existing <input type=range> (r94 slider) and a dial in step: the old handler keeps doing the sound */
U.bindRange=function(inp,dl){var busy=0;function fire(t){var e=D.createEvent('Event');e.initEvent(t,true,false);busy=1;try{inp.dispatchEvent(e)}finally{busy=0}}
 dl.set(+inp.value,'bind');inp.addEventListener('input',function(){if(!busy)dl.set(+inp.value,'bind')});   /* r96: the dial's own events must not feed back (they reset a glide and made rapid taps lose count) */
 dl.el.addEventListener('pointerdown',function(){fire('pointerdown')});   /* the slider's own handler starts the tone from this tap */
 dl.onChange=function(v,src){if(src==='bind')return;inp.value=v;fire('input');if(src==='step'||src==='key')fire('change')};
 dl.onRelease=function(){fire('change')}};
if(typeof module!=='undefined'&&module.exports)module.exports=U;else r.UpDownDials=U;
})(typeof window!=='undefined'?window:this);
