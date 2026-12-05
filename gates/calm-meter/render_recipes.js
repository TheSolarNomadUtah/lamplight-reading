#!/usr/bin/env node
/* math-sounds: the 9 sounds that used to be recordings are made by math-sounds.js, so the loudness gate renders them offline
   (headless Chrome OfflineAudioContext, fixed seed, gain 1 = the level of the old file) and writes WAVs for ffmpeg.
   usage: node render_recipes.js OUTDIR  ->  prints JSON [{rel, wav}] (rel = the old recording's path without extension) */
const fs=require('fs'),path=require('path');
let pw;try{pw=require('playwright-core')}catch(e){const g=(process.env.NODE_PATH||'').split(':').filter(Boolean);for(const d of g){try{pw=require(path.join(d,'playwright-core'));break}catch(x){}}}
if(!pw){console.error('playwright-core not found (set NODE_PATH)');process.exit(2)}
const OUT=process.argv[2]||'/tmp/lamplight-recipes',ROOT=path.resolve(__dirname,'../..');
const S=[['audio/sfx/chime_correct','chime_bell_sun'],['audio/sfx/sparkle_star','sparkle_star'],['audio/sfx/try_again','try_again'],['audio/sfx/alt_correct_kenney','alt_correct_kenney'],['audio/sfx/tap_soft','tap_soft'],['audio/inst/drums/kick','kick'],['audio/inst/drums/tom','tom'],['audio/inst/drums/hat','hat'],['audio/inst/drums/clap','clap']];
function wav(f32,ch,sr,file){const b=Buffer.alloc(44+f32.length*4);b.write('RIFF',0);b.writeUInt32LE(36+f32.length*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(3,20);b.writeUInt16LE(ch,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*4*ch,28);b.writeUInt16LE(4*ch,32);b.writeUInt16LE(32,34);b.write('data',36);b.writeUInt32LE(f32.length*4,40);Buffer.from(f32.buffer).copy(b,44);fs.writeFileSync(file,b)}
(async()=>{fs.mkdirSync(OUT,{recursive:true});
 const br=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await br.newPage();await p.goto('about:blank');await p.addScriptTag({path:path.join(ROOT,'math-sounds.js')});
 const res=[];
 for(const [rel,rc] of S){
  const arr=await p.evaluate(async(rc)=>{let s=7;Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   const oc=new OfflineAudioContext(2,44100*2,44100),d=oc.createGain();d.connect(oc.destination);LampMathSounds.RECIPES[rc](oc,d,.05);const b=await oc.startRendering();return [Array.from(b.getChannelData(0)),Array.from(b.getChannelData(1))]},rc);
  const L=Float32Array.from(arr[0]),Rr=Float32Array.from(arr[1]),stereo=rc==='chime_bell_sun';let o,ch;
  if(stereo){ch=2;o=new Float32Array(L.length*2);for(let i=0;i<L.length;i++){o[2*i]=L[i];o[2*i+1]=Rr[i]}}else{ch=1;o=new Float32Array(L.length);for(let i=0;i<L.length;i++)o[i]=.5*(L[i]+Rr[i])}
  const f=path.join(OUT,rel.replace(/\//g,'__')+'.wav');wav(o,ch,44100,f);res.push({rel,wav:f})}
 await br.close();console.log(JSON.stringify(res))})().catch(e=>{console.error(e);process.exit(1)});
