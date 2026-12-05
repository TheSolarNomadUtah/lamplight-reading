// math-sounds: the UI sounds and the four drums are made by the app itself (Web Audio "math recipes" by Professor Pi) instead of
// being fetched as recordings. Recipes: chime_correct (a bell with a faint sun shimmer), sparkle_star, try_again, alt_correct_kenney,
// tap_soft, and the conga-style drums kick, tom, hat, clap. page_turn stays a recording. No data, no requests.
// v38.js sfx() and v41.js drumHit() call lampMathSfx(name) / lampMathDrum(kind,t) after their own debounce, mute and suppress rules;
// both return false when a recipe cannot run (no StereoPanner, an error), and the old recording path then plays as before.
// Recipe function: RECIPES.name(c, d, t) with c = AudioContext, d = destination node, t = start time. Levels equal the recording at
// gain 1, so the app's own gains (SFX_GAIN, DRUM_GAIN, bedtime x0.5) apply on top, exactly as before.
// rT: sine f Hz from t, peak a, decays s dB/s, gated off at t+w. rN: noise, high-pass f1, low-pass f2, peak a, attack k, decays s dB/s.
// sT: panned sine. rE: ping-pong echo. eF: echo that fades out by `life` s. bellBody: the bell strike.
(function(){'use strict';
if(window.LampMathSounds)return;
function rT(c,d,f,t,a,s,w){const o=c.createOscillator(),g=c.createGain(),e=g.gain;o.frequency.value=f;e.setValueAtTime(0,t);e.linearRampToValueAtTime(a,t+.003);e.setTargetAtTime(0,t+.003,8.7/s);e.setTargetAtTime(0,t+w,.004);o.connect(g).connect(d);o.start(t);o.stop(t+w+.05)}
function rN(c,d,t,a,s,w,f1,f2,k){if(!c._n){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;c._n=b}
 const n=c.createBufferSource(),h=c.createBiquadFilter(),l=c.createBiquadFilter(),g=c.createGain(),e=g.gain;n.buffer=c._n;n.loop=1;h.type='highpass';h.frequency.value=f1;l.frequency.value=f2;e.setValueAtTime(0,t);e.linearRampToValueAtTime(a,t+(k||.003));e.setTargetAtTime(0,t+(k||.003),8.7/s);e.setTargetAtTime(0,t+w,.004);n.connect(h).connect(l).connect(g).connect(d);n.start(t,Math.random());n.stop(t+w+.05)}
function sT(c,d,f,t,a,s,w,p,k){const o=c.createOscillator(),g=c.createGain(),e=g.gain,q=c.createStereoPanner();k=k||.003;o.frequency.value=f;q.pan.value=p;e.setValueAtTime(0,t);e.linearRampToValueAtTime(a,t+k);e.setTargetAtTime(0,t+k,8.7/s);e.setTargetAtTime(0,t+w,.02);o.connect(g).connect(q).connect(d);o.start(t);o.stop(t+w+.15)}
function rE(c,d,dl,fb,lp,w){const i=c.createGain(),a=c.createDelay(1),b=c.createDelay(1),f=c.createGain(),x=c.createBiquadFilter(),y=c.createBiquadFilter(),p=c.createStereoPanner(),q=c.createStereoPanner();i.gain.value=w;a.delayTime.value=b.delayTime.value=dl;f.gain.value=fb;x.frequency.value=y.frequency.value=lp;p.pan.value=-.7;q.pan.value=.7;i.connect(a);a.connect(x);x.connect(p).connect(d);x.connect(b);b.connect(y);y.connect(q).connect(d);y.connect(f);f.connect(a);return i}
const H=()=>2**((Math.random()-.5)*8/1200),J=()=>(Math.random()-.5)*.012;
function eF(c,d,t,dl,fb,lp,w,life){const o=c.createGain();o.gain.setValueAtTime(1,t);o.gain.setValueAtTime(1,t+dl+life*.55);o.gain.linearRampToValueAtTime(0,t+dl+life);o.connect(d);return rE(c,o,dl,fb,lp,w)}
function bellBody(c,d,t,echo){const m=c.createGain();m.gain.value=.31;m.connect(d);m.connect(echo);t+=J();const f=587.33*H();
 [[.5,.65,28,0],[1,.6,36,-.5],[1,.6,36,.5,1.6],[1.2,.32,44,.3],[1.5,.2,52,-.4],[1.5,.18,52,.5,2.4],[2,.12,62,.2],[2.5,.05,80,-.3],[3,.03,100,.3]].forEach(([r,a,s,p,b])=>sT(c,m,f*r+(b||0),t,a,s,1,p,.006));rN(c,m,t,.02,900,.03,2500,5000,.001);return{m,t,f}}
const RECIPES={
sparkle_star(c,d,t){t=t||c.currentTime+.01;[784,980,1176,1568].forEach((f,i)=>{const u=t+.07*i,a=[.3,.255,.21,.166][i];rT(c,d,f,u,a,54,1.5-.07*i);if(i)rT(c,d,2*f,u,a/4.9,80,1.5-.07*i)})},
try_again(c,d,t){t=t||c.currentTime+.01;rT(c,d,490,t,.37,72,1.3);rT(c,d,980,t,.09,87,1.3);rT(c,d,392,t+.16,.375,62,1.14);rT(c,d,784,t+.16,.09,88,1.14)},
alt_correct_kenney(c,d,t){t=t||c.currentTime+.01;[391,587,784,1175].forEach((f,i)=>rT(c,d,f,t+.0665*i,[.6,.325,.23,.133][i],75,.0665))},
tap_soft(c,d,t){t=t||c.currentTime+.01;rT(c,d,836,t,.43,450,.12)},
kick(c,d,t){t=t||c.currentTime+.01;rT(c,d,137.3,t,.25,80,.6);rT(c,d,76.5,t,.15,110,.5);rT(c,d,210.6,t,.13,85,.5);rT(c,d,297,t,.3,500,.1);rT(c,d,210.6,t,.25,500,.1);rN(c,d,t,.08,600,.05,900,3000,.001)},
tom(c,d,t){t=t||c.currentTime+.01;rT(c,d,163.7,t,.36,80,.6);rT(c,d,80.6,t,.12,100,.5);rT(c,d,259,t,.14,400,.1);rT(c,d,399,t,.1,480,.1);rN(c,d,t,.06,600,.05,900,3000,.001)},
hat(c,d,t){t=t||c.currentTime+.01;rN(c,d,t,.15,450,.12,7500,11000,.02);rN(c,d,t,.05,200,.3,7500,11000,.02)},
clap(c,d,t){t=t||c.currentTime+.01;rN(c,d,t,.7,1400,.02,700,3000,.001);rN(c,d,t+.016,.35,1400,.02,700,3000,.001);rN(c,d,t,.1,170,.4,700,3000,.004)},
// the "correct" chime: one bell strike with a faint sun shimmer around its nominal (~1175 Hz), four modes 5.67 Hz apart with slow swells
chime_bell_sun(c,d,t){t=t||c.currentTime+.01;const {m,t:u,f}=bellBody(c,d,t,eF(c,d,t,.26,.08,2200,.14,1)),D=5.67,n0=2*f;
 [-1.5,-.5,.5,1.5].forEach(k=>{const o=c.createOscillator(),g=c.createGain(),r=new Float32Array(8);r[0]=0;for(let j=1;j<7;j++)r[j]=.01*Math.max(0,1+.7*(Math.random()+Math.random()+Math.random()-1.5));r[7]=0;o.frequency.value=n0+k*D;g.gain.setValueCurveAtTime(r,u,1.1);o.connect(g).connect(m);o.start(u);o.stop(u+1.15)})}};

// ---- the app side ----
const SFX={chime_correct:'chime_bell_sun',sparkle_star:'sparkle_star',try_again:'try_again',alt_correct_kenney:'alt_correct_kenney',tap_soft:'tap_soft'};
const DRUM={kick:1,tom:1,hat:1,clap:1};
const LIFE={chime_bell_sun:1.7,sparkle_star:1.7,try_again:1.5,alt_correct_kenney:.5,tap_soft:.3,kick:.8,tom:.8,hat:.5,clap:.5}; // seconds after t that an event's nodes stay connected
// TRIM: small per-sound level nudges measured against the recordings through the app's master bus (see audit-math-sounds); the chime is deliberately quieter, as the report sets (<= -20 LUFS)
const TRIM={tap_soft:1.12,kick:1.06,tom:.94,hat:1.08,clap:1.04};
const NODECAP=240,ACT=[],BAD={},ST={lastGain:0,plays:{},fallbacks:{},stolen:0,dropped:0},KINDS=['Oscillator','BufferSource','Gain','BiquadFilter','Delay','StereoPanner'];
const bed=()=>document.body.classList.contains('bedtime')?.5:1;
const wt=()=>ACT.reduce((n,e)=>n+e.nodes.length,0);
function end(e,fast,fromStop){if(e.dead)return;e.dead=1;clearTimeout(e.tm);const i=ACT.indexOf(e);if(i>=0)ACT.splice(i,1);
 if(e.px&&!fromStop&&typeof MSRC!=='undefined'){const j=MSRC.indexOf(e.px);if(j>=0)MSRC.splice(j,1)}
 const done=()=>{e.src.forEach(s=>{try{s.stop()}catch(x){}});e.nodes.forEach(n=>{try{n.disconnect()}catch(x){}})};
 if(fast){try{e.g.gain.cancelScheduledValues(0);e.g.gain.setTargetAtTime(0,e.c.currentTime,.008)}catch(x){}setTimeout(done,50)}else done()}
function run(c,name,t,gain,drum){
 if(name==='chime_bell_sun'&&typeof c.createStereoPanner!=='function'){BAD[name]=1;return false}   // old Safari: no StereoPanner, so the recording plays
 if(c.state!=='running'){try{const p=c.resume();p&&p.catch&&p.catch(()=>{})}catch(x){}if(ACT.length>=3){ST.dropped++;return true}}   // a stopped clock (iOS backgrounded): keep at most 3 waiting, never a pile-up
 const e={c,nodes:[],src:[],t:Math.max(t||c.currentTime+.01,c.currentTime)};
 e.end=e.t+LIFE[name];
 while(ACT.length&&wt()+60>NODECAP){let v=ACT[0];ACT.forEach(x=>{if(x.end<v.end)v=x});ST.stolen++;end(v,true)}   // at most ~240 nodes alive; the event that ends first is faded out and freed
 const restore=[];
 try{
  e.g=c.createGain();e.g.gain.value=ST.lastGain=gain*(TRIM[name]||1);e.g.connect(c.destination);
  KINDS.forEach(k=>{const m='create'+k,f=c[m];if(!f)return;c[m]=function(){const n=f.apply(c,arguments);e.nodes.push(n);if(k==='Oscillator'||k==='BufferSource')e.src.push(n);return n};restore.push(m)});
  RECIPES[name](c,e.g,e.t)
 }catch(x){restore.forEach(m=>{delete c[m]});e.nodes.push(e.g);end(e,false);BAD[name]=1;return false}
 restore.forEach(m=>{delete c[m]});e.nodes.push(e.g);
 ACT.push(e);ST.plays[name]=(ST.plays[name]||0)+1;
 e.tm=setTimeout(()=>end(e),Math.max(0,e.end-c.currentTime)*1000+400);
 if(drum&&typeof MSRC!=='undefined'){e.px={stop(){end(e,true,true)}};MSRC.push(e.px)}   // Stop in the drum games / Music Box silences scheduled hits like it did the recordings
 return true}
window.lampMathSfx=function(n){const r=SFX[n];if(!r||BAD[r])return false;const c=typeof ac==='function'?ac():null;if(!c)return false;
 const ok=run(c,r,0,(typeof SFX_GAIN!=='undefined'&&SFX_GAIN[n]||1)*bed(),0);if(!ok)ST.fallbacks[n]=(ST.fallbacks[n]||0)+1;return ok};
window.lampMathDrum=function(kind,t){if(!DRUM[kind]||BAD[kind])return false;const c=typeof ac==='function'?ac():null;if(!c)return false;
 const ok=run(c,kind,Math.max(t||c.currentTime,c.currentTime),(typeof DRUM_GAIN!=='undefined'&&DRUM_GAIN[kind]||.8)*bed(),1);if(!ok)ST.fallbacks[kind]=(ST.fallbacks[kind]||0)+1;return ok};
// iOS: the first tap unlocks the context; after the app is backgrounded Safari leaves it 'interrupted' (or suspended) until the next tap or return
const wake=()=>{try{const c=typeof ac==='function'?ac():null;if(c&&c.state!=='running'&&c.state!=='closed'){const p=c.resume();p&&p.catch&&p.catch(()=>{})}}catch(x){}};
['pointerdown','touchend','click','keydown'].forEach(k=>document.addEventListener(k,wake,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});window.addEventListener('pageshow',wake);window.addEventListener('focus',wake);
window.LampMathSounds={RECIPES,stats:ST,active:()=>ACT.length,nodes:wt,bad:BAD,cap:NODECAP,trim:TRIM}})();
