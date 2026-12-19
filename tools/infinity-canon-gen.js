// Provenance for the r67 Infinity Lullaby data in music-box-data-v204.js (replaces tools/infinity-richer-gen.js). node gen-canon.js BASEDIR OUT.json against the aa33c0a tree; result pasted in with the piece g x0.93. Not shipped (tools/ is outside the offline list).
// Infinity Lullaby "canon" generator (Lamplight, 2026-12-19). node gen-canon.js BASEDIR OUT.json
// Main tune = the live aa33c0a melody, note for note. Twin = the same Norgard series at half speed one octave lower.
// Twinkle = short double-speed fragments of the series in the octave above. All degrees map onto C D E G A.
const fs=require('fs');global.window=global;
global.MusicBoxData={pieces:[],groups:{}};
eval(fs.readFileSync(process.argv[2]+'/music-box-data-v204.js','utf8'));
eval(fs.readFileSync(process.argv[2]+'/music-box-v2.js','utf8'));
const piece=MusicBoxData.pieces.find(x=>x.id==='infinity'),G=piece.g;
const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],nm=n=>NN[n%12]+(Math.floor(n/12)-1);
const PENT=[0,2,4,7,9];                       // C D E G A ; degree 0 = C5 (written MIDI 72)
const deg2midi=d=>72+12*Math.floor(d/5)+PENT[((d%5)+5)%5];
// Norgard infinity series: a(0)=0, a(2n)=-a(n), a(2n+1)=a(n)+1
const a=n=>n===0?0:(n%2===0?-a(n/2):a((n-1)/2)+1);
const base=MusicBox.events(piece).map(e=>({t:e.t,n:e.n,v:e.v/G}));
base.forEach((e,i)=>{if(deg2midi(a(i))!==e.n)throw new Error('melody is not the Norgard series at '+i)});   // proves the data IS the series
const db=x=>Math.pow(10,x/20);
// main tune's local level (power mean of the live notes within 4 beats), the twin and twinkle follow it
const lvl=t=>{let s=0,c=0;base.forEach(e=>{if(Math.abs(e.t-t)<=4){s+=e.v*e.v;c++}});return c?Math.sqrt(s/c):.08};
// gentle breathing: every 8-beat phrase relaxes a little at its end; the ritardando grows over the last 14 beats
const STRETCH=[0,0,0,0,0,.05,.09,.15];
const rit=b=>b>=48?2.4:b>=40?1.5:1;
const warpTab=[0];for(let b=0;b<90;b++)warpTab.push(warpTab[b]+1+STRETCH[b%8]*rit(b));
const T=b=>{const i=Math.floor(b),f=b-i;return warpTab[i]+f*(warpTab[i+1]-warpTab[i])};
const sw=b=>db(-1.6+2.6*Math.sin(Math.PI*((b%8)/8)));
const ev=[];
// 1. main tune (1x): exact notes, soft swell inside each phrase
base.forEach(e=>ev.push({layer:'m',t:T(e.t),n:e.n,v:e.v*sw(e.t),d:1}));
// 2. one soft root breath at beat 0
ev.push({layer:'c',t:0,n:deg2midi(-10),v:.30,d:5});
// 3. half-speed twin: the same series from its first note, entering at beat 8, one octave (5 steps) lower, every 2 beats
const TW_DB=-4.5;let twN=0;
for(let j=0;8+2*j<=54;j++,twN++){const b=8+2*j;ev.push({layer:'t',t:T(b),n:deg2midi(a(j)-5),v:lvl(b)*db(b<=30?-3.8:-3.8-4.2*(b-30)/24)*sw(b)*(j===0?.8:1),d:2})}
// 4. double-speed twinkle: short fragments of the series (0.5 beat apart), two steps above the tune, rising then fading
const FR=[[24,6],[32,4],[44,6]];let wN=0;
FR.forEach(f=>{for(let j=0;j<f[1];j++,wN++){const b=f[0]+j*.5,arc=.45+.55*Math.sin(Math.PI*(j+.6)/(f[1]+.2));ev.push({layer:'w',t:T(b),n:deg2midi(a(j)+2),v:lvl(b)*db(-8.5)*arc,d:.5})}});
// 5. coda: the tune and its twin land together on C, then a soft rolled C chord and a falling-asleep twinkle
const tc=T(54),fl=lvl(54);
ev.push({layer:'c',t:tc+.7,n:deg2midi(-10),v:fl*db(-1),d:5});           // C3 root below
ev.push({layer:'c',t:tc+1.5,n:deg2midi(-8),v:fl*db(-4),d:4});           // E3? no: degree -8 is E3 -> third of C
ev.push({layer:'c',t:tc+2.3,n:deg2midi(-6),v:fl*db(-5),d:3.5});         // G3
ev.push({layer:'c',t:tc+3.1,n:deg2midi(-3),v:fl*db(-6),d:3});           // E4
[[tc+4.4,2,-8],[tc+5.8,3,-10],[tc+7.6,0,-12]].forEach(x=>ev.push({layer:'w',t:x[0],n:deg2midi(x[1]),v:fl*db(x[2]),d:2.5}));   // E5 G5 C5
if(process.env.ONLY){for(let i=ev.length-1;i>=0;i--)if(process.env.ONLY.indexOf(ev[i].layer)<0)ev.splice(i,1)}
// ---- parts: one per (layer, 2.5 dB level) so each note keeps its volume and ring length ----
const STEP=2.5,lev=v=>Math.round(20*Math.log10(v)/STEP);
const buckets={};ev.forEach(e=>{const k=e.layer+'|'+lev(e.v);(buckets[k]=buckets[k]||[]).push(e)});
const r3=x=>String(Math.round(x*1000)/1000);
function str(list){list.sort((p,q)=>p.t-q.t);let cur=0,out=[];
  list.forEach((e,i)=>{if(e.t-cur>.0005)out.push('r:'+r3(e.t-cur));cur=Math.max(cur,e.t);
    const nx=list[i+1],d=Math.max(.05,Math.min(e.d,nx?nx.t-e.t:e.d));out.push(nm(e.n)+':'+r3(d));cur+=d});
  return out.join(' ')}
const keys=Object.keys(buckets).sort((p,q)=>{const lp=+p.split('|')[1],lq=+q.split('|')[1];return lq-lp||(p<q?-1:1)});
const parts=keys.map(k=>({s:str(buckets[k]),v:+Math.pow(10,+k.split('|')[1]*STEP/20).toFixed(4),k}));
fs.writeFileSync(process.argv[3],JSON.stringify({parts:parts,n:ev.length,twin:twN,twinkle:wN,main:base.length}));
console.log('events',ev.length,'main',base.length,'twin',twN,'twinkle',wN,'parts',parts.length);
