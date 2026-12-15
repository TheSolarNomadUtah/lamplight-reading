
/* spot drivers for the turtle-v7b gate. Each spot opens a real screen and returns where its turtle is. */
const SECTIONS=['hub','letters','cards','paint','lookup','songs88','look','about','kids','adults','games','lib','math','soundcards','bedtime'];
const SPOTS=[];
for(const s of SECTIONS)SPOTS.push({id:'corner-'+s,kind:'corner',sec:s,sel:'#'+s+' [data-turtle105] svg',pose:'tuck'});
SPOTS.push({id:'share-pie',kind:'svg',pose:'tuck',sel:'#patterns button[data-turtle="0"] svg.turtleArt105',w:72,h:80});
SPOTS.push({id:'toy-sunflower',kind:'svg',pose:'tuck',sel:'#toy124sun .turtle105-toy svg',w:28,h:30});
SPOTS.push({id:'toy-honeycomb',kind:'svg',pose:'tuck',sel:'#toy124hex .turtle105-toy svg',w:28,h:30});
SPOTS.push({id:'toy-yours',kind:'svg',pose:'tuck',sel:'.yours-turtle125 svg',w:28,h:30});
SPOTS.push({id:'lookup-tile',kind:'svg',pose:'swim',sel:'[data-luturtle105] svg.turtleArt105',w:80,h:90});
SPOTS.push({id:'lookup-story',kind:'svg',pose:'lookup',sel:'.luTurtleArt105 svg.turtleArt105',w:200,h:200});
SPOTS.push({id:'hill',kind:'svg',pose:'hill',sel:'[data-lp-turtle7b="hill"]',art:true});
SPOTS.push({id:'soundcard',kind:'svg',pose:'sc',sel:'#soundcards [data-sc="turtle"] svg.scart101 > g[data-lp-turtle7b="sc"]',art:true});
SPOTS.push({id:'waves',kind:'canvas',pose:'waves',sel:'#btc'});
async function openSpot(p,id,lang){
 const S=SPOTS.find(s=>s.id===id);
 await p.evaluate(()=>{try{if(typeof btStop==='function'&&document.body.classList.contains('bedtime'))btStop()}catch(e){}});
 await p.evaluate(()=>{try{show('hub')}catch(e){}});await p.waitForTimeout(750);
 if(S.kind==='corner'){await p.evaluate(s=>{show(s)},S.sec);await p.waitForTimeout(700);
  await p.evaluate(s=>{if(typeof turtlePlace105==='function')turtlePlace105(s)},S.sec)}
 else if(id==='share-pie'){await p.evaluate(()=>{show('patterns');patOpen106('frac')});await p.waitForTimeout(500);await p.evaluate(()=>patShareNew106());await p.waitForTimeout(500)}
 else if(id==='toy-sunflower'||id==='toy-honeycomb'){await p.evaluate(()=>{show('patterns');window.__r=Math.random;Math.random=()=>0.01});await p.waitForTimeout(400);
  await p.evaluate(i=>{i==='toy-sunflower'?IL124.sunOpen():IL124.hexOpen()},id);await p.waitForTimeout(600);await p.evaluate(()=>{Math.random=window.__r})}
 else if(id==='toy-yours'){await p.evaluate(()=>{show('adults');window.__r=Math.random;Math.random=()=>0.01});await p.waitForTimeout(400);
  await p.evaluate(()=>{IL125.open()});await p.waitForTimeout(600);await p.evaluate(()=>{Math.random=window.__r})}
 else if(id==='lookup-tile'){await p.evaluate(()=>show('lookup'));await p.waitForTimeout(900);await p.evaluate(()=>{const b=document.querySelector('[data-ns211-morebtn]');if(b&&b.getAttribute('aria-expanded')!=='true')b.click()});await p.waitForTimeout(400)} /* LB-61: Look Up folds the sea-turtle fact behind the Planet stories and a fact button (Ignacio, Dec 15); open it before checking the turtle */
 else if(id==='lookup-story'){await p.evaluate(()=>{show('lookup');luStoryOpen101('seaturtle')});await p.waitForTimeout(900)}
 else if(id==='hill'){await p.evaluate(l=>{show('solo');soloStart(l==='es'?'d105_es_1_01':'d105_en_1_01')},lang||'en');await p.waitForTimeout(1200)}
 else if(id==='soundcard'){await p.evaluate(()=>show('soundcards'));await p.waitForTimeout(900)}
 else if(id==='waves'){await p.evaluate(()=>{show('bedtime')});await p.waitForTimeout(500);await p.evaluate(()=>{btStart(5,true);btSetScene101('waves')});await p.waitForTimeout(1500)}
 return S;
}
module.exports={SPOTS,SECTIONS,openSpot};
