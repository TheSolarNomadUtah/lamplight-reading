/*! reading-craft-kit.js - Lamplight Reading Craft Kit (CC0 1.0, public domain dedication).
   ES5, zero dependencies, zero timers, zero storage, zero network. Offline-safe for iOS 15.
   LLRead.syllables(word,lang)   gentle syllable split ('en' default, 'es' = Spanish rules)
   LLRead.onsetRime(word)        ['c','at'] (qu counts as one consonant; y starts a word as a consonant)
   LLRead.render(text,opts)      safe HTML: opts.mode 'plain'|'or' (soft onset tint)|'syl' (dots), opts.lang
   LLRead.ruler(el,opts)         calm line-focus ruler: tap a line or use arrow keys; no timers, nothing saved
   LLRead.decodable(word,tier)   EN check: tier 1 = short-vowel CVC, tier 2 = blends/digraphs (+ syllables)
   LLRead.lantern(fam,i)         word-family lantern HTML: the rime stays lit, the onset changes
   LLRead.inject(doc)            adds the small stylesheet once (classes lr, lr-day, lr-night)
   Nothing here scores, times or counts. Spanish strings live only in es-drafts files. */
(function(root){
'use strict';
var K={},ST={sh:1,ch:1,th:1,ph:1,wh:1},BL={bl:1,br:1,cl:1,cr:1,dr:1,fl:1,fr:1,gl:1,gr:1,pl:1,pr:1,sc:1,sk:1,sl:1,sm:1,sn:1,sp:1,st:1,sw:1,tr:1,tw:1,sh:1,ch:1,th:1,ph:1,wh:1};
K.sight=['a','the','is','i','and','to','he','she','we','me','be','said','go','no','so','you','are','was','his','has','as','of','put','who','my','do','they','one','for','with','by'];
K.tokens={day:{p:'#F3E0B8',t:'#2A2218',d:'#5A4A30',o:'#9C3B1B',b:'#E8D4A8',e:'#855A00'},night:{p:'#140C08',t:'#F3E0B8',d:'#C9B48A',o:'#F4A98A',b:'#22180C',e:'#E8A840'}};
function vow(w,i){var c=w.charAt(i);if(c==='y')return i>0;if('aeiou'.indexOf(c)<0)return false;return !(c==='u'&&w.charAt(i-1)==='q')}
function enSplit(word){
 var w=word.toLowerCase(),n=w.length,g=[],i=0,j,k,a,b,cl,p,m,out=[],last=0,cle;
 while(i<n){if(vow(w,i)){j=i;while(j<n&&vow(w,j))j++;g.push([i,j]);i=j}else i++}
 cle=/[^aeiouyl]le$/.test(w);
 if(g.length>1){k=g[g.length-1];
  if(k[1]===n&&k[1]-k[0]===1&&w.charAt(k[0])==='e'&&!cle&&k[0]>0&&!vow(w,k[0]-1))g.pop();
  else if(k[0]>0&&/e[sd]$/.test(w)&&!/dred$/.test(w)&&k[0]===n-2&&!vow(w,k[0]-1)&&!(w.charAt(n-1)==='d'?/[td]$/.test(w.charAt(k[0]-1)):/(s|x|z|c|g|ch|sh)$/.test(w.slice(0,k[0])))){g.pop()}}
 if(g.length<2)return [word];
 for(i=1;i<g.length;i++){a=g[i-1][1];b=g[i][0];cl=w.slice(a,b);m=cl.length;
  if(cle&&i===g.length-1&&g[i][0]===n-1&&m>=2)p=b-2;
  else if(m===0)p=b;else if(m===1)p=a;
  else if(m===2){p=ST[cl]?a:(cl==='ck'||cl==='ng')?a+2:a+1}
  else p=BL[cl.slice(-2)]?b-2:b-1;
  out.push(word.slice(last,p));last=p}
 out.push(word.slice(last));return out}
function esv(w,i){var c=w.charAt(i),p=w.charAt(i-1),x=w.charAt(i+1);
 if(c==='y')return i===w.length-1;if('aeiouáéíóúü'.indexOf(c)<0)return false;
 if(c==='u'&&(p==='q'||(p==='g'&&'eiéí'.indexOf(x)>-1)))return false;return true}
function esSplit(word){
 var w=word.toLowerCase(),n=w.length,g=[],i=0,j,u,m,a,b,s,out=[],last=0,p,t;
 function weak(c){return 'iuüy'.indexOf(c)>-1}
 while(i<n){if(esv(w,i)){j=i+1;while(j<n&&esv(w,j)&&(weak(w.charAt(j))||weak(w.charAt(j-1))))j++;g.push([i,j]);i=j}else i++}
 if(g.length<2)return [word];
 for(i=1;i<g.length;i++){a=g[i-1][1];b=g[i][0];s=w.slice(a,b);u=[];
  for(j=0;j<s.length;j++){t=s.substr(j,2);if(t==='ch'||t==='ll'||t==='rr'||t==='qu'||(t==='gu'&&'eiéí'.indexOf(w.charAt(a+j+2))>-1)){u.push([a+j,2]);j++}else u.push([a+j,1])}
  m=u.length;
  if(m<2)p=m?u[0][0]:b;
  else if(m===2)p=(/[lr]/.test(w.charAt(u[1][0]))&&u[1][1]===1&&/[pbfgctd]/.test(w.charAt(u[0][0]))&&!(w.charAt(u[0][0])==='t'&&w.charAt(u[1][0])==='l')&&!(w.charAt(u[0][0])==='d'&&w.charAt(u[1][0])==='l'))?u[0][0]:u[1][0];
  else if(m===3)p=(/[lr]/.test(w.charAt(u[2][0]))&&/[pbfgctd]/.test(w.charAt(u[1][0])))?u[1][0]:u[2][0];
  else p=u[2][0];
  out.push(word.slice(last,p));last=p}
 out.push(word.slice(last));return out}
K.syllables=function(word,lang){return lang==='es'?esSplit(word):enSplit(word)};
K.onsetRime=function(word){var w=word.toLowerCase(),i=0;while(i<w.length&&!(lang0(w,i)))i++;return [word.slice(0,i),word.slice(i)]};
function lang0(w,i){return 'aeiouáéíóúü'.indexOf(w.charAt(i))>-1?vow2(w,i):(w.charAt(i)==='y'&&i>0)}
function vow2(w,i){return !(w.charAt(i)==='u'&&w.charAt(i-1)==='q')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var TK=/[A-Za-zÀ-ÖØ-öø-ÿ']+/g;
function wordHTML(wd,mode,lang){var s=K.syllables(wd,lang),h='',i,or;
 if(mode==='syl'&&s.length>1){for(i=0;i<s.length;i++)h+=(i?'<i class="lr-d" aria-hidden="true">\u00b7</i>':'')+esc(s[i]);}
 else if(mode==='or'){for(i=0;i<s.length;i++){or=K.onsetRime(s[i]);h+=(or[0]?'<i class="lr-o">'+esc(or[0])+'</i>':'')+esc(or[1])}}
 else h=esc(wd);
 return '<span class="lr-w">'+h+'</span>'}
K.render=function(text,o){o=o||{};var mode=o.mode||'plain',lang=o.lang||'en',lines=String(text).split('\n'),out='',i,l;
 for(i=0;i<lines.length;i++){l=lines[i];if(!l.trim()){out+='<span class="lr-gap"></span>';continue}
  out+='<span class="lr-ln">'+l.replace(/([^A-Za-zÀ-ÖØ-öø-ÿ']+)|([A-Za-zÀ-ÖØ-öø-ÿ']+)/g,function(m,x,y){return y?wordHTML(y,mode,lang):esc(x)})+'</span>'}
 return out};
K.ruler=function(el,o){o=o||{};var ls=el.querySelectorAll('.lr-ln'),cur=-1,self={};
 function set(i){if(i<-1)i=-1;if(i>=ls.length)i=ls.length-1;cur=i;
  if(i<0)el.classList.remove('lr-rl');else el.classList.add('lr-rl');
  for(var k=0;k<ls.length;k++){if(k===i){ls[k].classList.add('lr-on');ls[k].setAttribute('aria-current','true')}else{ls[k].classList.remove('lr-on');ls[k].removeAttribute('aria-current')}}
  if(i>=0&&o.scroll&&ls[i].scrollIntoView)ls[i].scrollIntoView({block:'center'});
  if(o.onChange)o.onChange(i,ls[i]||null);return self}
 function tap(e){var t=e.target;while(t&&t!==el){if(t.classList&&t.classList.contains('lr-ln')){for(var k=0;k<ls.length;k++)if(ls[k]===t)return set(k===cur?-1:k)}t=t.parentNode}}
 function key(e){var k=e.key;if(k==='ArrowDown'||k==='ArrowRight'||k==='PageDown'){set(cur+1);e.preventDefault()}else if(k==='ArrowUp'||k==='ArrowLeft'||k==='PageUp'){set(cur<0?0:cur-1);e.preventDefault()}else if(k==='Home'){set(0);e.preventDefault()}else if(k==='End'){set(ls.length-1);e.preventDefault()}else if(k==='Escape')set(-1)}
 el.addEventListener('click',tap);el.addEventListener('keydown',key);if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');
 self.go=set;self.next=function(){return set(cur+1)};self.prev=function(){return set(cur-1)};self.clear=function(){return set(-1)};self.idx=function(){return cur};
 self.destroy=function(){el.removeEventListener('click',tap);el.removeEventListener('keydown',key);set(-1)};return self};
var ON='(?:qu|squ|sh|ch|th|wh|thr|shr|scr|spl|spr|str|bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw|[bcdfghjklmnprstvwyz])?',CO='(?:sh|ch|th|ck|ng|nk|ll|ss|ff|zz|[bcdfgjklmnpstvxz]){0,3}';
var R1=new RegExp('^'+'[bcdfghjklmnprstvwyz]?'+'[aeiou](?:ck|ll|ss|ff|zz|[bcdfgjklmnpstvxz])?s?$'),R2=new RegExp('^'+ON+'[aeiou]'+CO+'s?$');
var IRR=/^(?:mind|kind|find|bind|blind|grind|mild|wild|child|old|cold|gold|hold|told|fold|bold|sold|scold|roll|toll|troll|most|post|host|both|colt|bolt|jolt|volt|full|pull|bull|push|bush|wolf|wasp|want|wash|watch|what|wand|swan|swat|quad)$/;
K.decodable=function(word,tier){var w=word.toLowerCase().replace(/[^a-z]/g,''),s,i;if(!w)return true;if(K.sight.indexOf(w)>-1)return true;
 if(IRR.test(w)||/all$/.test(w))return false;if(tier===1)return R1.test(w);
 s=enSplit(w);for(i=0;i<s.length;i++)if(!R2.test(s[i]))return false;return true};
K.lantern=function(f,i){var o=f.onsets[i%f.onsets.length];return '<span class="lr-lt"><i class="lr-o">'+esc(o)+'</i><b>'+esc(f.rime)+'</b></span>'};
var CSS='.lr{font:1.25rem/1.9 Georgia,"Noto Serif",serif;padding:.6rem .8rem;border-radius:12px;background:var(--p);color:var(--t)}'+
'.lr-day{--p:'+K.tokens.day.p+';--t:'+K.tokens.day.t+';--d:'+K.tokens.day.d+';--o:'+K.tokens.day.o+';--b:'+K.tokens.day.b+';--e:'+K.tokens.day.e+'}'+
'.lr-night{--p:'+K.tokens.night.p+';--t:'+K.tokens.night.t+';--d:'+K.tokens.night.d+';--o:'+K.tokens.night.o+';--b:'+K.tokens.night.b+';--e:'+K.tokens.night.e+'}'+
'.lr i{font-style:normal}.lr-ln{display:block;padding:.1rem .6rem;border-left:4px solid transparent;border-radius:6px}.lr-gap{display:block;height:.7rem}'+
'.lr-rl .lr-ln{color:var(--d)}.lr-rl .lr-on{color:var(--t);background:var(--b);border-left-color:var(--e)}'+
'.lr-o{color:var(--o)}.lr-d{color:var(--o);padding:0 .08em;opacity:.9}.lr-lt{font-size:2.2rem;letter-spacing:.04em}.lr-lt b{font-weight:600}'+
'@media (prefers-reduced-motion:no-preference){.lr-ln{transition:background-color .4s,color .4s}}';
K.css=CSS;
K.inject=function(d){d=d||root.document;if(!d||d.getElementById('lr-css'))return;var s=d.createElement('style');s.id='lr-css';s.appendChild(d.createTextNode(CSS));d.head.appendChild(s)};
root.LLRead=K;if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:this);

/* Embedded Curator data (English only, CC0): pd-micro-stories.json + word-families.json, inlined so the pack works offline with no fetch. */
window.PD227_DATA={"_meta":{"pack":"Lamplight reading-library-upgrades, 2026-12-21","kind":"pd-micro-stories (English)","license":"CC0 1.0 for our retellings and original text. Each story names its public-domain source.","format":"Same fields as stories.js (id, lvl, g, t, focus, tags, text, hook, takeaway, coach, talk, words, q) plus tier, heart, source, art. text uses \\n between lines. Spanish is NOT here (LESSONS: shipped Spanish is frozen); see es-drafts/.","tiers":{"1":"Short-vowel CVC (plus a few sight words)","2":"Blends, digraphs and two-syllable closed words","3":"Gentle bedtime read-aloud (not decodable on purpose)"},"notes":"No timers, scores, streaks, voices or outside requests. Endings are warm and quiet."},"stories":[{"id":"pd1","tier":1,"lvl":"K · Decodable (short vowels) · Aesop retold","g":0.5,"t":"Big Cat and Rat","focus":"short vowels, CVC words","tags":["animals","fable","calm"],"text":"Big Cat had a nap.\nA rat ran up his back. Tap, tap, tap!\nBig Cat sat up. \"Get off!\" he said.\n\"I am Rat,\" said the rat. \"Let me go. I can be a pal.\"\nBig Cat let the rat go.\nRat ran off.\nBig Cat got in a net.\nBig Cat is in a jam.\nBig Cat is sad.\nRat ran to the net.\nNip, nip, nip!\nThe net fell off Big Cat.\n\"Rat is a pal,\" said Big Cat.\nBig Cat and Rat sat in the sun.\nHug, hug, hug!","hook":"A small friend helped a big friend.","takeaway":"Short vowels say their short sounds (cat, net, hug). A small kindness can come back to you. Retold gently from Aesop's The Lion and the Mouse.","coach":["Warm-up: stretch each sound and slide a finger under it: c-a-t, r-a-t, n-e-t.","Read once together, then let your child read \"Nip, nip, nip!\" alone.","Praise effort, not speed: \"You sounded that out yourself.\""],"talk":["How did Rat help Big Cat?","Who could you help today, even a little?"],"words":["cat","rat","nap","net","nip","hug"],"heart":[],"q":[["Who helped Big Cat?",["Rat","Pup","Hen"],0],["What did Rat nip?",["net","sun","cat"],0]],"source":{"work":"The Aesop for Children - \"The Lion and the Mouse\" (p. 23), Rand McNally 1919, Project Gutenberg #19994","author":"Aesop (ancient fable); illustrator Milo Winter","year":1919,"url":"https://www.gutenberg.org/ebooks/19994","source_license":"Fable: ancient, US public domain. 1919 book: US public domain (published before 1931).","our_license":"CC0 1.0 (our retelling)","adaptation":"Lion became Big Cat and Mouse became Rat. The hunter, the roaring and the anger are gone; the ending is a quiet hug in the sun."},"art":null},{"id":"pd2","tier":1,"lvl":"K · Decodable (short vowels) · Aesop retold","g":0.55,"t":"Pup and the Jug","focus":"short vowels, CVC words, one heart word (water)","tags":["animals","fable","calm"],"text":"Pup is hot.\nPup got to a jug.\nIn the jug is a bit of water.\nPup can not get it. The jug is big. Pup is not.\nPup sat. Pup is sad.\nPup got a rock.\nPup put the rock in the jug. Pop!\nPup got a rock, a rock, a rock.\nUp, up, up. The water is up, up, up.\nPup got a sip. Yum, yum, yum!\nPup is not hot. Pup is not sad.\nPup did it!","hook":"One rock at a time, the water comes up.","takeaway":"CVC words (pup, jug, rock) and the tricky word water. Small steady tries can solve a big problem. Retold gently from Aesop's The Crow and the Pitcher.","coach":["Heart word first: water. Say it, tap it, say it again. It is a tricky one.","Count the rocks together on your fingers as you read.","Ask: what would YOU have tried?"],"talk":["What did Pup do to make the water rise?","What is something you solved one small step at a time?"],"words":["pup","jug","rock","sip","yum","water"],"heart":["water"],"q":[["What did Pup put in the jug?",["rock","hen","bug"],0],["What went up, up, up?",["water","pup","rock"],0]],"source":{"work":"The Aesop for Children - \"The Crow and the Pitcher\" (p. 34), Rand McNally 1919, Project Gutenberg #19994","author":"Aesop (ancient fable); illustrator Milo Winter","year":1919,"url":"https://www.gutenberg.org/ebooks/19994","source_license":"Fable: ancient, US public domain. 1919 book: US public domain (published before 1931).","our_license":"CC0 1.0 (our retelling)","adaptation":"Crow became Pup (a CVC name) and the pitcher became a jug. Same idea: stones raise the water. Nothing sad happens."},"art":null},{"id":"pd3","tier":2,"lvl":"Grade 1 · Blends & digraphs · Aesop retold","g":1,"t":"The Wind and the Sun","focus":"blends (st, gr, sl, fl) and digraphs (th, ff), one heart word (cloak)","tags":["weather","fable","calm"],"text":"The wind and the sun had a bet.\nWho can get the cloak off that man?\nThe wind had a go. Huff, huff, huff!\nThe man had a grip on his cloak.\nHuff, huff, huff! The man held on.\nThe sun had a go.\nNot a huff, not a puff, not a gust.\nJust a soft, hot sun.\nThe man felt hot. He did not grip.\nHe slid the cloak off.\n\"Yes!\" said the sun.\n\"You win,\" said the wind.\nSoft is best.\nThe wind and the sun had a rest.","hook":"Who can get the cloak off the man? Gentle wins.","takeaway":"Blends (grip, gust, soft, slid) and digraphs (that, huff, puff). Warmth and gentleness can do what force cannot. Retold from Aesop's The North Wind and the Sun; nobody is hurt or shamed.","coach":["Heart word first: cloak (the oa says its name).","Tap the blends: g-r-ip, s-l-id. Blend the first two sounds, then the rest.","Make the wind's huffs big and the sun's lines soft and slow."],"talk":["Why did the man hold on tighter when the wind blew?","What is something gentle that works better than pushing?"],"words":["wind","sun","grip","gust","soft","best","cloak"],"heart":["cloak"],"q":[["Who got the cloak off the man?",["the sun","the wind","the man"],0],["How did the sun feel?",["hot and soft","fast","sad"],0]],"source":{"work":"The Aesop for Children - \"The North Wind and the Sun\" (p. 109), Rand McNally 1919, Project Gutenberg #19994","author":"Aesop (ancient fable); illustrator Milo Winter","year":1919,"url":"https://www.gutenberg.org/ebooks/19994","source_license":"Fable: ancient, US public domain. 1919 book: US public domain (published before 1931).","our_license":"CC0 1.0 (our retelling)","adaptation":"The contest is kept; the traveler is just a man, the wind never hurts anyone, and both end the day resting side by side."},"art":"refs/plate2-winter-wind-and-sun-1919.jpg"},{"id":"pd4","tier":2,"lvl":"Grade 1 · Blends & digraphs · Aesop retold","g":1.1,"t":"Rabbit and Crab","focus":"blends, digraphs (qu, ch, sh, ng) and two-syllable words (rabbit, picnic)","tags":["animals","fable","calm"],"text":"Rabbit is quick. Crab is not.\n\"Let us run to the red flag,\" said Crab.\nRabbit sped off. Zip, zip, zip!\nCrab went step, step, step.\nRabbit felt hot. He sat in the grass.\nHe had a long nap.\nCrab went step, step, step. Crab did not stop.\nCrab got to the flag.\nRabbit sat up. \"Well, Crab, you did it!\"\nCrab and Rabbit sat on the hill.\nThey had a picnic lunch.\nCrab had a fish. Rabbit had fresh grass.\nYum!","hook":"Step, step, step: slow and steady got there.","takeaway":"Blends (crab, flag, step, grass), digraphs (quick, lunch, fish, fresh) and two-syllable words (rab-bit, pic-nic). Steady steps get you there, and nobody is laughed at. Retold gently from Aesop's The Hare and the Tortoise.","coach":["Clap the two-part words: rab-bit, pic-nic. Tap one finger per part.","Stretch the blends: c-r-ab, fl-ag. Say the first two sounds quickly together.","Ask your child to do Crab's \"step, step, step\" with a soft rhythm."],"talk":["Why did Crab get to the flag?","What do you do slowly and steadily?"],"words":["rabbit","crab","quick","flag","picnic","lunch"],"heart":[],"q":[["Who got to the flag?",["Crab","Rabbit","Pup"],0],["Where did Rabbit nap?",["in the grass","on a rock","in a jug"],0]],"source":{"work":"The Aesop for Children - \"The Hare and the Tortoise\" (p. 96), Rand McNally 1919, Project Gutenberg #19994","author":"Aesop (ancient fable); illustrator Milo Winter","year":1919,"url":"https://www.gutenberg.org/ebooks/19994","source_license":"Fable: ancient, US public domain. 1919 book: US public domain (published before 1931).","our_license":"CC0 1.0 (our retelling)","adaptation":"Hare became Rabbit and Tortoise became Crab. No bragging or mocking; the story ends with a shared picnic."},"art":null},{"id":"pd5","tier":3,"lvl":"Grade 1-2 · Bedtime read-aloud · Aesop retold","g":1.6,"t":"The Country Mouse's Quiet Night","focus":"read-aloud, vocabulary (plain, grand, whispered), calm pacing","tags":["animals","fable","bedtime","calm"],"text":"One evening, a Town Mouse came to visit her cousin in the country.\nThe Country Mouse set out a little supper: acorns, warm crumbs, and a sip of cold water.\n\"This is very plain,\" said the Town Mouse. \"Come home with me. We have cake and jam and shiny plates.\"\nSo off they went to the big city house.\nThe supper was grand, but the house was loud.\nDoors banged. Feet thumped. A clock went bong, bong, bong.\nThe Country Mouse could not hear her own thoughts.\n\"Thank you for the cake,\" she whispered. \"But I would like to go home.\"\nShe walked all the way back to the quiet field.\nThe crickets were singing. The moon was rising over the grass.\nThe Country Mouse curled up in her little nest.\n\"Plain is plenty,\" she said softly.\nAnd she fell fast asleep.","hook":"Plain and quiet can be the best supper.","takeaway":"Read aloud slowly, with a hush on the last lines. Different homes suit different mice, and loving your own quiet place is fine. Retold gently from Aesop's The Town Mouse and the Country Mouse (the frightening part is replaced by loud noises only).","coach":["Read in a low, slow voice. Pause after \"bong, bong, bong.\"","Point out two new words: plain (simple) and whispered (spoken very softly).","Let your child finish the last line with you."],"talk":["What was loud at the city house?","What makes your own bed feel cozy?"],"words":["acorns","supper","plain","whispered","crickets","nest"],"heart":[],"q":[["Where did the Country Mouse go to sleep?",["in her little nest","in the city house","on a clock"],0],["What made the city house hard to enjoy?",["it was loud","it was cold","it was empty"],0]],"source":{"work":"The Aesop for Children - \"The Town Mouse and the Country Mouse\" (p. 18), Rand McNally 1919, Project Gutenberg #19994","author":"Aesop (ancient fable); illustrator Milo Winter","year":1919,"url":"https://www.gutenberg.org/ebooks/19994","source_license":"Fable: ancient, US public domain. 1919 book: US public domain (published before 1931).","our_license":"CC0 1.0 (our retelling)","adaptation":"The cat that frightens both mice is removed; the city house is only loud, and the Country Mouse chooses to go home to sleep."},"art":null},{"id":"pd6","tier":3,"lvl":"Grade 2 · Bedtime read-aloud · nature lore","g":2,"t":"The Pond Looking-Glass","focus":"read-aloud, nature words (still, ripples, reflection), calm pacing","tags":["nature","animals","bedtime","calm","science"],"text":"When the wind goes to sleep, the pond goes still.\nA still pond is like a looking-glass.\nIt holds the sky. It holds the trees. It holds the first star of the evening.\nA small green frog sits on a lily pad and looks down.\nAnother small green frog looks up from the water.\n\"Hello,\" whispers the frog on the lily pad.\nThe frog in the water whispers hello too, without making a sound.\nA leaf drifts down. Ripples spread in soft rings, and the sky wobbles.\nThen the water settles. The sky comes back, bright and still.\nThe frog yawns. The other frog yawns too.\nGood night, pond. Good night, sky. Good night, frog in the water.","hook":"When the water is still, the sky comes to visit.","takeaway":"Still water bounces light back to our eyes like a mirror, so we see a reflection. Ripples break it up, and when the water settles the picture returns. Original text inspired by the art plate and by the idea in R. L. Stevenson's 1885 poem Looking-Glass River; no lines are copied.","coach":["Read slowly. Let the ripples line sound wobbly, then slow down for the water settling.","Look at the Looking-Glass River plate together: what is in the water?","Try it: a dark tray of water shows the ceiling light when it is still."],"talk":["What do you see in still water?","What happens to the picture when the water ripples?"],"words":["still","pond","ripples","whispers","reflection"],"heart":[],"q":[["What does a still pond hold?",["the sky and trees","a boat","a fish only"],0],["What makes the sky wobble?",["ripples","a clock","the frog's hat"],0]],"source":{"work":"Original nature scene by Curator (CC0); inspired by the plate 'Looking-Glass River' (Jessie Willcox Smith, 1905) and the poem idea (R. L. Stevenson, 1885, public domain)","author":"Curator (text); Jessie Willcox Smith (plate)","year":2026,"url":"https://archive.org/details/cu31924013554195","source_license":"Plate and poem: US public domain (published before 1931). No lines of the poem used.","our_license":"CC0 1.0","adaptation":"Original wording; reflection science is general knowledge."},"art":"refs/plate6-jws-looking-glass-river-1905.jpg"}]};
window.FAM227_DATA={"_meta":{"license":"CC0 1.0 (our own curation and rhyme lines; word lists are common English words)","kind":"word-family / rhyming-lantern data (English)","use":"LLRead.lantern(fam,i): the rime stays lit in the lantern, the onset slides in. Nothing is scored or timed. Every word is real; every rhyme line passes LLRead.decodable at its tier.","excluded_on_purpose":{"gun":"weapon","nun":"avoid religion-specific","rot":"gross","sin":"avoid","hit":"violent","fat":"body shaming","kick":"violent","bat":"ok but baseball/animal confusion, left out of -at lantern","sting":"hurts","kill":"violent","crash":"destructive"}},"families":[{"id":"at","tier":1,"vowel":"a","rime":"at","onsets":["b","c","h","m","p","r","s"],"words":["bat","cat","hat","mat","pat","rat","sat"],"rhyme":"A cat sat on a mat."},{"id":"an","tier":1,"vowel":"a","rime":"an","onsets":["c","f","m","p","r","t","v"],"words":["can","fan","man","pan","ran","tan","van"],"rhyme":"A man ran with a pan."},{"id":"ap","tier":1,"vowel":"a","rime":"ap","onsets":["c","g","l","m","n","t","z"],"words":["cap","gap","lap","map","nap","tap","zap"],"rhyme":"Tap, tap, a nap on a lap."},{"id":"ad","tier":1,"vowel":"a","rime":"ad","onsets":["d","h","m","p","s"],"words":["dad","had","mad","pad","sad"],"rhyme":"Dad had a pad."},{"id":"ag","tier":1,"vowel":"a","rime":"ag","onsets":["b","r","t","w"],"words":["bag","rag","tag","wag"],"rhyme":"A rag, a bag, a wag."},{"id":"am","tier":1,"vowel":"a","rime":"am","onsets":["h","j","r","y"],"words":["ham","jam","ram","yam"],"rhyme":"A ram had jam."},{"id":"en","tier":1,"vowel":"e","rime":"en","onsets":["d","h","m","p","t"],"words":["den","hen","men","pen","ten"],"rhyme":"A hen in a den, ten men."},{"id":"et","tier":1,"vowel":"e","rime":"et","onsets":["b","g","j","l","m","n","p","s","w"],"words":["bet","get","jet","let","met","net","pet","set","wet"],"rhyme":"Get a net. Let the pet sit."},{"id":"ed","tier":1,"vowel":"e","rime":"ed","onsets":["b","f","l","r"],"words":["bed","fed","led","red"],"rhyme":"A red bed for a hen."},{"id":"ig","tier":1,"vowel":"i","rime":"ig","onsets":["b","d","f","j","p","w"],"words":["big","dig","fig","jig","pig","wig"],"rhyme":"A big pig did a jig."},{"id":"in","tier":1,"vowel":"i","rime":"in","onsets":["b","f","p","t","w"],"words":["bin","fin","pin","tin","win"],"rhyme":"A pin in a tin bin."},{"id":"ip","tier":1,"vowel":"i","rime":"ip","onsets":["d","h","l","n","r","s","t","z"],"words":["dip","hip","lip","nip","rip","sip","tip","zip"],"rhyme":"A sip, a dip, a zip, a tip."},{"id":"it","tier":1,"vowel":"i","rime":"it","onsets":["b","f","k","p","s"],"words":["bit","fit","kit","pit","sit"],"rhyme":"Sit, sit, sit in a bit of sun."},{"id":"op","tier":1,"vowel":"o","rime":"op","onsets":["h","m","p","t"],"words":["hop","mop","pop","top"],"rhyme":"Hop, hop, hop on top."},{"id":"ot","tier":1,"vowel":"o","rime":"ot","onsets":["c","d","h","l","n","p"],"words":["cot","dot","hot","lot","not","pot"],"rhyme":"A hot pot, not a lot."},{"id":"og","tier":1,"vowel":"o","rime":"og","onsets":["d","f","h","j","l"],"words":["dog","fog","hog","jog","log"],"rhyme":"A dog on a log in the fog."},{"id":"ug","tier":1,"vowel":"u","rime":"ug","onsets":["b","d","h","j","m","r","t"],"words":["bug","dug","hug","jug","mug","rug","tug"],"rhyme":"A bug, a rug, a hug, a jug."},{"id":"un","tier":1,"vowel":"u","rime":"un","onsets":["b","f","r","s"],"words":["bun","fun","run","sun"],"rhyme":"Run, run, run in the sun for fun."},{"id":"ut","tier":1,"vowel":"u","rime":"ut","onsets":["b","c","h","n"],"words":["but","cut","hut","nut"],"rhyme":"A nut in a hut."},{"id":"ub","tier":1,"vowel":"u","rime":"ub","onsets":["c","r","t"],"words":["cub","rub","tub"],"rhyme":"A cub in a tub."},{"id":"ack","tier":2,"vowel":"a","rime":"ack","onsets":["b","p","s","bl","tr","sn"],"words":["back","pack","sack","black","track","snack"],"rhyme":"Back, back, pack the black sack."},{"id":"ash","tier":2,"vowel":"a","rime":"ash","onsets":["c","d","fl","spl"],"words":["cash","dash","flash","splash"],"rhyme":"Dash, splash, flash!"},{"id":"ell","tier":2,"vowel":"e","rime":"ell","onsets":["b","f","t","w","sh","sm","sp"],"words":["bell","fell","tell","well","shell","smell","spell"],"rhyme":"A bell fell in a well."},{"id":"ing","tier":2,"vowel":"i","rime":"ing","onsets":["k","r","s","w","br","sw"],"words":["king","ring","sing","wing","bring","swing"],"rhyme":"Sing and swing, ring the bell."},{"id":"ink","tier":2,"vowel":"i","rime":"ink","onsets":["p","s","w","dr","bl","th"],"words":["pink","sink","wink","drink","blink","think"],"rhyme":"A pink sink, a wink."},{"id":"ock","tier":2,"vowel":"o","rime":"ock","onsets":["d","l","r","s","bl","cl"],"words":["dock","lock","rock","sock","block","clock"],"rhyme":"A rock, a sock, a clock."},{"id":"ump","tier":2,"vowel":"u","rime":"ump","onsets":["b","j","l","p"],"words":["bump","jump","lump","pump"],"rhyme":"Jump, jump, bump, bump."},{"id":"est","tier":2,"vowel":"e","rime":"est","onsets":["b","n","r","v","w","ch"],"words":["best","nest","rest","vest","west","chest"],"rhyme":"The best rest is in a nest."},{"id":"and","tier":2,"vowel":"a","rime":"and","onsets":["h","l","s","b","st"],"words":["hand","land","sand","band","stand"],"rhyme":"Sand in my hand."},{"id":"ush","tier":2,"vowel":"u","rime":"ush","onsets":["h","r","br","bl","pl"],"words":["hush","rush","brush","blush","plush"],"rhyme":"Hush, hush, brush, brush."},{"id":"ill","tier":2,"vowel":"i","rime":"ill","onsets":["b","f","h","m","p","w","st"],"words":["bill","fill","hill","mill","pill","will","still"],"rhyme":"Fill the bill on the hill."},{"id":"ick","tier":2,"vowel":"i","rime":"ick","onsets":["p","s","t","qu","st","ch","br"],"words":["pick","sick","tick","quick","stick","chick","brick"],"rhyme":"Pick, pick, a quick chick on a brick."}]};

/* reading-craft-v227.js - Lamplight Reading & Library upgrades r108 (Curator pack reading-library-upgrades-2026-12-21, CC0).
   The Curator kit above is embedded byte-for-byte; the English pd-micro-stories.json and word-families.json data follow inline
   (no fetch, no network, works offline and on file://). ES5. No timers that advance anything, no scores, nothing saved.
   1 pd1-pd6 appended to the English core list S (Spanish mode replaces S with ES_STORIES and is left untouched).
   2 Word-Family Lantern card in the Library (English only while Spanish is frozen).
   3 Calm reading helpers on the session (#st) and solo (#sst) story screens, all OFF by default:
     Line ruler, Beginning sound, Syllable dots. Word taps keep their own handlers (mark / speak). */
(function (root) {
'use strict';
var doc = root.document;
if (!doc) return;
var PD227 = window.PD227_DATA, FAM227 = window.FAM227_DATA;
var S227 = {
  lantern: "Word-Family Lantern",
  lanternSub: "Pick a word family. Tap the lantern to slide in the next beginning sound. The ending stays lit.",
  enOnly: "English",
  shortVowels: "Short vowels",
  blends: "Blends and endings",
  tapLantern: "Tap the lantern for the next sound",
  prevFamily: "Previous family",
  nextFamily: "Next family",
  helpers: "Reading helpers",
  ruler: "Line ruler",
  onset: "Beginning sound",
  syl: "Syllable dots",
  rulerHint: "Tap a line to light it. Tap it again to turn the ruler off."
};
function $(id) { return doc.getElementById(id); }
function lang() { try { return typeof LANG === "string" ? LANG : "en"; } catch (e) { return "en"; } }
function isEN() { return lang() === "en"; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function darkNow() {
  try {
    var t = doc.documentElement.dataset.lookTheme;
    if (t === "dark" || t === "contrast") return true;
    var bg = (root.getComputedStyle(doc.body).backgroundColor || "").match(/\d+/g);
    if (bg && bg.length >= 3) return (+bg[0] + +bg[1] + +bg[2]) < 384;
  } catch (e) {}
  return false;
}
function themeClass() { return darkNow() ? "lr-night" : "lr-day"; }

/* ---------- 1. micro-stories ---------- */
var KEEP = ["id", "lvl", "g", "t", "focus", "tags", "text", "hook", "takeaway", "coach", "talk", "words", "q"];
function addStories() {
  try {
    if (typeof S === "undefined" || !S || typeof S.push !== "function") return;
    if (!isEN()) return;
    var have = {}, i, k, src, o;
    for (i = 0; i < S.length; i++) have[S[i].id] = 1;
    for (i = 0; i < PD227.stories.length; i++) {
      src = PD227.stories[i];
      if (have[src.id]) continue;
      o = {};
      for (k = 0; k < KEEP.length; k++) if (src[KEEP[k]] !== undefined) o[KEEP[k]] = src[KEEP[k]];
      o.pd227 = 1;
      S.push(o); have[o.id] = 1;
    }
  } catch (e) {}
}

/* ---------- styles ---------- */
function css() {
  if ($("rc227css")) return;
  var s = doc.createElement("style"); s.id = "rc227css";
  s.textContent =
    /* helper colours per look: onset/dot tint and ruler band, all >= 4.5:1 against their backgrounds */
    ":root{--rc-o:#9C3B1B;--rc-band:rgba(133,90,0,.16);--rc-edge:#855A00;--rc-dimc:#5f5343}" +
    "html[data-look-theme=dark]{--rc-o:#F4A98A;--rc-band:rgba(232,168,64,.18);--rc-edge:#E8A840;--rc-dimc:#a9a294}" +
    "html[data-look-theme=contrast]{--rc-o:#FFD400;--rc-band:rgba(255,212,0,.22);--rc-edge:#FFD400;--rc-dimc:#bdbdbd}" +
    ".rc227-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:.2rem 0 .5rem;font-size:.95rem}" +
    ".rc227-bar .rc227-lab{opacity:.85;margin-right:2px}" +
    ".rc227-bar button{min-height:44px;min-width:44px;padding:.3rem .8rem;border-radius:999px;font-size:.95rem}" +
    ".rc227-bar button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--rc-edge)}" +
    ".rc227-hint{flex-basis:100%;font-size:.85rem;opacity:.85;margin:0}" +
    ".story .lr-ln{display:block;border-left:4px solid transparent;border-radius:6px;padding:0 .3rem;margin-left:-.3rem}" +
    ".story.lr-rl .lr-ln,.story.lr-rl .lr-ln .w{color:var(--rc-dimc)}" +
    ".story.lr-rl .lr-ln.lr-on,.story.lr-rl .lr-ln.lr-on .w{color:var(--ink)}.story.lr-rl .lr-ln.lr-on{background:var(--rc-band);border-left-color:var(--rc-edge)}" +
    ".story .lr-o{font-style:normal;color:var(--rc-o);font-weight:600}" +
    ".story .lr-d{font-style:normal;color:var(--rc-o);padding:0 .04em}.story .lr-d::before{content:\"\\00b7\"}" +
    ".story.lr-rl:focus{outline:2px solid var(--rc-edge);outline-offset:2px}" +
    "@media (prefers-reduced-motion:no-preference){.story .lr-ln{transition:opacity .35s,background-color .35s}}" +
    "@media print{.rc227-bar{display:none!important}.story .lr-ln{opacity:1!important;background:none!important;border-left-color:transparent!important}.story .lr-o,.story .lr-d{color:inherit!important}}" +
    /* lantern */
    "#rc227card{text-align:center}" +
    ".rc227-fams{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}" +
    ".rc227-fams button{min-width:56px;min-height:44px;border-radius:12px;font-size:1.05rem}" +
    ".rc227-gl{font-size:.9rem;opacity:.85;flex-basis:100%;margin:4px 0 0}" +
    ".rc227-stage{display:flex;align-items:center;justify-content:center;gap:8px;margin:8px 0}" +
    ".rc227-lantern{position:relative;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:200px;min-height:170px;padding:34px 26px 26px;border:0;background:none;cursor:pointer;color:inherit}" +
    ".rc227-lantern svg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}" +
    ".rc227-word{position:relative;font:600 3rem/1.1 Georgia,'Noto Serif',serif;letter-spacing:.03em;white-space:nowrap}" +
    ".rc227-word .rc227-on{color:var(--rc-o)}" +
    ".rc227-word .rc227-rime{color:inherit;border-bottom:4px solid var(--rc-edge);text-shadow:0 0 14px rgba(232,168,64,.75)}" +
    ".rc227-rhyme{font:italic 1.25rem/1.5 Georgia,serif;margin:.4rem 0}" +
    ".rc227-nav{min-width:48px;min-height:48px;border-radius:50%}" +
    "@media (prefers-reduced-motion:no-preference){.rc227-word .rc227-on{display:inline-block;animation:rc227slide .35s ease-out}}@keyframes rc227slide{from{transform:translateX(-.35em);opacity:.2}to{transform:none;opacity:1}}";
  doc.head.appendChild(s);
}

/* ---------- 2. Word-Family Lantern ---------- */
var fams = FAM227.families, fi = 0, oi = 0, libOpenedAt = 0;
function famWord(f, i) { return f.onsets[i % f.onsets.length] + f.rime; }
function lanternSVG() {
  return '<svg viewBox="0 0 200 170" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="rc227glow" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="100" cy="95" rx="92" ry="72" fill="url(#rc227glow)"/>' +
    '<path d="M100 4 v12" stroke="#8a6a3b" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M70 20 Q100 8 130 20 L124 30 H76 Z" fill="#a8835a" stroke="#6e5230" stroke-width="2"/>' +
    '<path d="M62 32 H138 L150 120 Q100 136 50 120 Z" fill="#ffe9b0" fill-opacity=".28" stroke="#8a6a3b" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M56 124 H144 L138 140 H62 Z" fill="#a8835a" stroke="#6e5230" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M84 140 h32 v8 h-32 z" fill="#8a6a3b"/>' +
    '</svg>';
}
function lanternHTML() {
  var f = fams[fi], o = f.onsets[oi % f.onsets.length], h = "", i, t1 = [], t2 = [];
  for (i = 0; i < fams.length; i++) (fams[i].tier === 1 ? t1 : t2).push(i);
  function chips(list) { var r = ""; for (var k = 0; k < list.length; k++) { var j = list[k]; r += '<button type="button" data-rc227fam="' + j + '" aria-pressed="' + (j === fi ? "true" : "false") + '"' + (j === fi ? ' class="p"' : "") + '>-' + esc(fams[j].rime) + "</button>"; } return r; }
  h += '<div class="card" id="rc227card" data-rc227="lantern"><h3 style="margin:.2em 0">' + lanternIcon() + " " + esc(S227.lantern) + ' <small class="soft">(' + esc(S227.enOnly) + ")</small></h3>";
  h += '<p class="soft">' + esc(S227.lanternSub) + "</p>";
  h += '<div class="rc227-fams" role="group" aria-label="' + esc(S227.lantern) + '"><span class="rc227-gl">' + esc(S227.shortVowels) + "</span>" + chips(t1) + '<span class="rc227-gl">' + esc(S227.blends) + "</span>" + chips(t2) + "</div>";
  h += '<div class="rc227-stage"><button type="button" class="rc227-nav" data-rc227nav="-1" aria-label="' + esc(S227.prevFamily) + '">&#9664;</button>';
  h += '<button type="button" class="rc227-lantern" id="rc227lantern" aria-label="' + esc(famWord(f, oi)) + ". " + esc(S227.tapLantern) + '">' + lanternSVG() +
    '<span class="rc227-word"><span class="rc227-on">' + esc(o) + '</span><span class="rc227-rime">' + esc(f.rime) + "</span></span></button>";
  h += '<button type="button" class="rc227-nav" data-rc227nav="1" aria-label="' + esc(S227.nextFamily) + '">&#9654;</button></div>';
  h += '<p class="soft" style="margin:0">' + esc(S227.tapLantern) + "</p>";
  h += '<p class="rc227-rhyme" id="rc227rhyme">' + esc(f.rhyme) + "</p></div>";
  return h;
}
function lanternIcon() {
  return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="vertical-align:-4px"><path d="M12 1v3M8 4h8l-1 2H9z" stroke="#a8835a" stroke-width="1.6" fill="#a8835a"/><path d="M6 6h12l2 12q-8 3-16 0z" fill="#ffd98a" fill-opacity=".6" stroke="#8a6a3b" stroke-width="1.6"/><path d="M7 19h10l-1 3H8z" fill="#8a6a3b"/></svg>';
}
function drawLantern(keepFocus) {
  var lib = $("lib"), old = $("rc227card"), fresh;
  if (!lib || lib.classList.contains("hidden")) return;
  if (!isEN()) { if (old) old.parentNode.removeChild(old); return; }
  var holder = doc.createElement("div"); holder.innerHTML = lanternHTML(); fresh = holder.firstChild;
  if (old) old.parentNode.replaceChild(fresh, old);
  else { var list = $("liblist"); if (list && list.parentNode === lib) lib.insertBefore(fresh, list); else lib.appendChild(fresh); }
  bindLantern(fresh);
  if (keepFocus) { var b = $("rc227lantern"); if (b && b.focus) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
}
function guarded() { return Date.now() - libOpenedAt < 450; }
function bindLantern(card) {
  var btns = card.querySelectorAll("[data-rc227fam]"), i;
  for (i = 0; i < btns.length; i++) btns[i].onclick = function () { if (guarded()) return; fi = +this.getAttribute("data-rc227fam"); oi = 0; drawLantern(false); };
  var nav = card.querySelectorAll("[data-rc227nav]");
  for (i = 0; i < nav.length; i++) nav[i].onclick = function () { if (guarded()) return; fi = (fi + (+this.getAttribute("data-rc227nav")) + fams.length) % fams.length; oi = 0; drawLantern(false); };
  var L = card.querySelector("#rc227lantern");
  if (L) L.onclick = function () { if (guarded()) return; oi = (oi + 1) % fams[fi].onsets.length; drawLantern(true); };
}

/* ---------- 3. calm reading helpers ---------- */
var H = { st: null, sst: null };
function hstate(id) { if (!H[id]) H[id] = { ruler: false, or: false, syl: false, rl: null, orig: null }; return H[id]; }
function resetState(id) { var s = H[id]; if (s && s.rl) try { s.rl.destroy(); } catch (e) {} H[id] = null; }
function isWord(n) { return n.nodeType === 1 && n.classList && n.classList.contains("w"); }
/* split the story's children into lines at <br> and wrap each line in span.lr-ln (word spans untouched) */
function wrapLines(p) {
  if (p.querySelector(".lr-ln")) return;
  var kids = Array.prototype.slice.call(p.childNodes), line = doc.createElement("span"), i, n;
  line.className = "lr-ln";
  for (i = 0; i < kids.length; i++) {
    n = kids[i];
    if (n.nodeType === 1 && n.tagName === "BR") { p.insertBefore(line, n); p.removeChild(n); line = doc.createElement("span"); line.className = "lr-ln"; }
    else line.appendChild(n);
  }
  p.appendChild(line);
}
function unwrapLines(p) {
  var ls = p.querySelectorAll(".lr-ln"), i, l, br;
  for (i = 0; i < ls.length; i++) {
    l = ls[i];
    while (l.firstChild) p.insertBefore(l.firstChild, l);
    if (i < ls.length - 1) { br = doc.createElement("br"); p.insertBefore(br, l); }
    p.removeChild(l);
  }
}
var CORE = /^([^A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF']*)([A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF']+)([^A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF']*)$/;
/* Word decoration works on text nodes only, so art inside a word (the drop-cap tile and its layers) is never touched. */
function wordTextNodes(w) {
  var out = [], walk = doc.createTreeWalker(w, 4, null, false), n;
  while ((n = walk.nextNode())) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest("svg") || n.parentNode.closest(".lt-sr")) continue; out.push(n); }
  return out;
}
function clearWordMarks(w) {
  var ds = w.querySelectorAll(".lr-d"), os = w.querySelectorAll(".lr-o"), i, o, par;
  for (i = 0; i < ds.length; i++) ds[i].parentNode.removeChild(ds[i]);
  for (i = 0; i < os.length; i++) { o = os[i]; par = o.parentNode; while (o.firstChild) par.insertBefore(o.firstChild, o); par.removeChild(o); }
  w.normalize();
}
function decorateWord(w, st) {
  clearWordMarks(w);
  if (!st.or && !st.syl) return;
  var nodes = wordTextNodes(w), full = "", i, m, start, core, parts, syl, onr, marks = [], k, off;
  for (i = 0; i < nodes.length; i++) full += nodes[i].nodeValue;
  m = CORE.exec(full);
  if (!m) return;
  start = m[1].length; core = m[2];
  parts = st.syl ? root.LLRead.syllables(core, "en") : [core];
  off = start;
  for (i = 0; i < parts.length; i++) {
    syl = parts[i];
    if (i) marks.push({ at: off, kind: "d" });
    onr = st.or ? root.LLRead.onsetRime(syl) : ["", syl];
    if (onr[0]) marks.push({ at: off, len: onr[0].length, kind: "o" });
    off += syl.length;
  }
  if (!marks.length) return;
  var spans = [], acc = 0;
  function respan() { nodes = wordTextNodes(w); spans = []; acc = 0; for (var q = 0; q < nodes.length; q++) { spans.push([acc, acc + nodes[q].nodeValue.length, nodes[q]]); acc += nodes[q].nodeValue.length; } }
  function locate(at) { for (var q = 0; q < spans.length; q++) if (at >= spans[q][0] && at < spans[q][1]) return spans[q]; for (q = 0; q < spans.length; q++) if (at === spans[q][1]) return spans[q]; return null; }
  respan();
  marks.sort(function (a, b) { return b.at - a.at || (a.kind === "o" ? -1 : 1); });
  for (k = 0; k < marks.length; k++) {
    var mk = marks[k], Ln = locate(mk.at), node, local, el, txt, stop, after;
    if (!Ln) continue;
    node = Ln[2]; local = mk.at - Ln[0]; txt = node.nodeValue;
    if (mk.kind === "d") {
      el = doc.createElement("i"); el.className = "lr-d"; el.setAttribute("aria-hidden", "true");
      node.nodeValue = txt.slice(0, local);
      after = doc.createTextNode(txt.slice(local));
      node.parentNode.insertBefore(el, node.nextSibling); node.parentNode.insertBefore(after, el.nextSibling);
    } else {
      var e2 = locate(Math.max(mk.at, mk.at + mk.len - 1));
      stop = (e2 && e2[2] === node) ? local + mk.len : txt.length;
      el = doc.createElement("i"); el.className = "lr-o"; el.appendChild(doc.createTextNode(txt.slice(local, stop)));
      node.nodeValue = txt.slice(0, local);
      after = doc.createTextNode(txt.slice(stop));
      node.parentNode.insertBefore(el, node.nextSibling); node.parentNode.insertBefore(after, el.nextSibling);
    }
    respan();
  }
}
var applying = 0;
function applyHelpers(id) {
  applying++;
  try { applyHelpersIn(id); } finally { applying--; }
}
function applyHelpersIn(id) {
  var p = $(id), st = hstate(id), ws, i, any;
  if (!p) return;
  any = st.ruler || st.or || st.syl;
  if (st.rl) { try { st.rl.destroy(); } catch (e) {} st.rl = null; }
  
  ws = p.querySelectorAll(".w");
  for (i = 0; i < ws.length; i++) decorateWord(ws[i], st);
  if (any) wrapLines(p); else unwrapLines(p);
  if (st.ruler) {
    st.rl = root.LLRead.ruler(p, { scroll: false, onChange: function (i) {
      /* tapping the lit line (or Esc) turns the ruler off: keep the toggle in step */
      if (i < 0 && st.ruler && st.rl && !applying) { st.ruler = false; st.rl = null; p.removeAttribute("tabindex"); p.removeAttribute("aria-label"); if (!st.or && !st.syl) unwrapLines(p); syncBar(id); }
    } });
    st.rl.go(0);
    p.setAttribute("aria-label", S227.rulerHint);
  } else { p.removeAttribute("tabindex"); p.removeAttribute("aria-label"); }
  syncBar(id);
  try { if (typeof root.syncHighlight184 === "function") root.syncHighlight184(p); } catch (e) {}
  mergePlates(p);
}
function barHTML(id) {
  var st = hstate(id);
  function b(k, label) { return '<button type="button" data-rc227h="' + k + '" data-rc227for="' + id + '" aria-pressed="' + (st[k] ? "true" : "false") + '">' + esc(label) + "</button>"; }
  return '<div class="rc227-bar noprint" data-rc227bar="' + id + '" role="group" aria-label="' + esc(S227.helpers) + '"><span class="rc227-lab">' + esc(S227.helpers) + ":</span>" +
    b("ruler", S227.ruler) + b("or", S227.onset) + b("syl", S227.syl) +
    (st.ruler ? '<p class="rc227-hint">' + esc(S227.rulerHint) + "</p>" : "") + "</div>";
}
function syncBar(id) {
  var p = $(id), bar, holder;
  if (!p) return;
  bar = doc.querySelector('[data-rc227bar="' + id + '"]');
  if (!isEN()) { if (bar) bar.parentNode.removeChild(bar); return; }
  holder = doc.createElement("div"); holder.innerHTML = barHTML(id);
  if (bar) bar.parentNode.replaceChild(holder.firstChild, bar);
  else p.parentNode.insertBefore(holder.firstChild, p);
  bar = doc.querySelector('[data-rc227bar="' + id + '"]');
  var bs = bar.querySelectorAll("[data-rc227h]"), i;
  for (i = 0; i < bs.length; i++) bs[i].onclick = function () {
    var k = this.getAttribute("data-rc227h"), s = hstate(id);
    s[k] = !s[k]; applyHelpers(id);
    var nb = doc.querySelector('[data-rc227bar="' + id + '"] [data-rc227h="' + k + '"]'); if (nb && nb.focus) try { nb.focus({ preventScroll: true }); } catch (e) { nb.focus(); }
  };
}
function storyReady(id) {
  var p = $(id);
  if (!p) return;
  resetState(id);
  var old = doc.querySelector('[data-rc227bar="' + id + '"]'); if (old) old.parentNode.removeChild(old);
  if (!isEN()) return;
  syncBar(id);
}


/* The drop-cap current-word highlight (v184) draws one plate per text node; helper marks split text nodes,
   so merge touching plates on the same line back into one calm highlight. */
function mergePlates(p) {
  if (!p) return;
  var ps = Array.prototype.slice.call(p.querySelectorAll(":scope > .lt-hi-plate")), boxes = [], i, j, b;
  if (ps.length < 3) return;
  for (i = 0; i < ps.length; i++) boxes.push({ el: ps[i], l: parseFloat(ps[i].style.left), t: parseFloat(ps[i].style.top), w: parseFloat(ps[i].style.width), h: parseFloat(ps[i].style.height) });
  for (i = 0; i < boxes.length; i++) for (j = i + 1; j < boxes.length; j++) {
    var a = boxes[i]; b = boxes[j];
    if (!a.el || !b.el) continue;
    if (Math.abs(a.t - b.t) < 2 && Math.abs(a.h - b.h) < 2 && (b.l - (a.l + a.w)) < 14 && (a.l - (b.l + b.w)) < 14) {
      var l = Math.min(a.l, b.l), r = Math.max(a.l + a.w, b.l + b.w);
      a.l = l; a.w = r - l; a.el.style.left = l + "px"; a.el.style.width = (r - l) + "px";
      b.el.parentNode.removeChild(b.el); b.el = null;
    }
  }
}
function mergeAllPlates() { mergePlates($("st")); mergePlates($("sst")); }
function hookHighlight() {
  var prev = root.syncHighlight184;
  if (typeof prev !== "function" || prev._rc227hl) return;
  var f = function (p) { var r = prev.apply(this, arguments); try { mergePlates(p); } catch (e) {} return r; };
  f._rc227hl = 1; f._lpPrev = prev;
  root.syncHighlight184 = f;
}
function watchPlates() {
  if (typeof MutationObserver !== "function" || watchPlates._on) return;
  watchPlates._on = 1;
  var busy = 0;
  var obs = new MutationObserver(function () {
    if (busy) return; busy = 1;
    var run = function () { busy = 0; try { mergeAllPlates(); } catch (e) {} };
    if (root.requestAnimationFrame) root.requestAnimationFrame(run); else root.setTimeout(run, 16);
  });
  ["session", "solo"].forEach(function (id) { var el = $(id); if (el) obs.observe(el, { childList: true, subtree: true }); });
}
/* Arrow keys / Esc work while the ruler is on, even when focus stayed on the helper button (keys reach the story only when it has focus). */
function rulerKeys(e) {
  var ids = ["st", "sst"], i, st, t = e.target, k = e.key;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
  if (!/^(ArrowDown|ArrowUp|ArrowLeft|ArrowRight|PageDown|PageUp|Home|End|Escape)$/.test(k)) return;
  for (i = 0; i < ids.length; i++) {
    st = H[ids[i]];
    if (!st || !st.ruler || !st.rl) continue;
    var p = $(ids[i]); if (!p || !p.getClientRects().length) continue;
    if (t === p || (p.contains && p.contains(t))) return; /* the story's own handler runs */
    if (k === "ArrowDown" || k === "ArrowRight" || k === "PageDown") st.rl.next();
    else if (k === "ArrowUp" || k === "ArrowLeft" || k === "PageUp") st.rl.prev();
    else if (k === "Home") st.rl.go(0);
    else if (k === "End") st.rl.go(9999);
    else if (k === "Escape") st.rl.clear();
    e.preventDefault();
    return;
  }
}
doc.addEventListener("keydown", rulerKeys);
/* ---------- hooks ---------- */
function wrapFn(name, mark, before, after) {
  var prev = root[name];
  if (typeof prev !== "function" || prev[mark]) return;
  var f = function () { var a = arguments, r; if (before) try { before(a); } catch (e) {} r = prev.apply(this, a); if (after) try { after(a, r); } catch (e2) {} return r; };
  f[mark] = 1; f._lpPrev = prev;
  for (var k in prev) { try { if (!(k in f)) f[k] = prev[k]; } catch (e3) {} }
  root[name] = f;
}
function hooks() {
  wrapFn("renderLib", "_rc227lib", null, function () { drawLantern(false); });
  wrapFn("show", "_rc227show", null, function (a) { if (a[0] === "lib") { libOpenedAt = Date.now(); drawLantern(false); } });
  wrapFn("start", "_rc227start", null, function () { storyReady("st"); });
  wrapFn("soloStart", "_rc227solo", null, function () { storyReady("sst"); });
  }
function install() {
  css();
  hookHighlight();
  watchPlates();
  try { root.LLRead.inject(doc); } catch (e) {}
  addStories();
  hooks();
  [400, 1200, 3000].forEach(function (ms) { root.setTimeout(function () { hooks(); addStories(); var lib = $("lib"); if (lib && !lib.classList.contains("hidden") && !$("rc227card")) drawLantern(false); }, ms); });
  var lib = $("lib"); if (lib && !lib.classList.contains("hidden")) drawLantern(false);
}
root.RC227 = { S: S227, families: fams, stories: PD227.stories, state: H, drawLantern: drawLantern, version: 227, fam: function () { return { fi: fi, oi: oi }; } };
addStories();
if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", install); else install();
root.addEventListener("load", function () { hooks(); addStories(); });
})(typeof window !== "undefined" ? window : this);
