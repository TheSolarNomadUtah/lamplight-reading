/* U14 — Notes that got us here. LOCAL PREVIEW only, loaded after v198.js.
   14 public-domain or CC0 hand-made note pages from Curator NOTES.md (2026-11-15).
   Facts and credits come only from that source. No outside requests, no voice or
   audio changes, lang/es.json is not touched. The preview shows English.
   window.ILU14 = { version, CARDS, PRECACHE, open, openCard, draw, tile } */
(function(root){
'use strict';
var VERSION='u14-preview';
var DIR='u14-notes/';
var PRECACHE=[
  'u14-notes.js',
  'u14-notes/LICENSE.txt',
  'u14-notes/01-leonardo-codex-flight-of-birds.webp',
  'u14-notes/02-galileo-moon-phases-1610.webp',
  'u14-notes/03-copernicus-heliocentric-autograph.webp',
  'u14-notes/04-lovelace-note-g-bernoulli.webp',
  'u14-notes/05-hooke-micrographia-cork.webp',
  'u14-notes/06-cajal-hippocampus-1911.webp',
  'u14-notes/07-aljazari-elephant-clock.webp',
  'u14-notes/08-wright-telegram-1903.webp',
  'u14-notes/09-dunhuang-star-chart.webp',
  'u14-notes/10-lilavati-bhaskara-manuscript.webp',
  'u14-notes/11-newton-principia-manuscript-p341.webp',
  'u14-notes/12-atkins-dictyota-dichotoma.webp',
  'u14-notes/13-chopin-berceuse-autograph.webp',
  'u14-notes/14-mozart-k467-andante-autograph.webp'
];
/* All EN strings below are taken from NOTES.md / LICENSE.txt, or are short UI
   chrome (Home, Previous, Next, section title, intro). Spanish for chrome and
   the official "Por qué importa" lines lives in /workspace/audit-u14/es-drafts-u14.json
   and is not loaded in this preview. */
var CARDS=[
  {id:'leonardo', file:'01-leonardo-codex-flight-of-birds.webp', w:569, h:800,
   title:'Leonardo da Vinci — Codex on the Flight of Birds',
   creator:'Leonardo da Vinci (1452–1519)', shortCreator:'Leonardo da Vinci (1452–1519)',
   what:'A full notebook page (folio 8, number visible at the upper right) from the Codex on the Flight of Birds, Biblioteca Reale, Turin, about 1505. Mirror writing and a column of bird-flight sketches.',
   why:'He watched birds and wrote down how wings work, so people could dream of flying.',
   credit:'Leonardo da Vinci, Codex on the Flight of Birds, about 1505, Biblioteca Reale, Turin. Work: public domain (Leonardo d. 1519). Scan: Wikimedia Commons, public domain (PD-Art / PD-old-100), from the Web Gallery of Art.',
   alt:'A notebook page from Leonardo da Vinci’s Codex on the Flight of Birds, about 1505, with mirror writing and a column of bird-flight sketches. Folio 8, with the number visible at the upper right.'},
  {id:'galileo', file:'02-galileo-moon-phases-1610.webp', w:572, h:800,
   title:'Galileo Galilei — Moon phases, Sidereus Nuncius (1610)',
   creator:'Galileo Galilei (1564–1642)', shortCreator:'Galileo Galilei (1564–1642)',
   what:'Six wash drawings of the Moon’s changing face, as printed in Sidereus Nuncius (The Starry Messenger), 1610.',
   why:'He looked at the Moon through a telescope and drew its mountains and shadows, showing that it is a real world, not a smooth lamp.',
   credit:'Galileo Galilei, Moon drawings in Sidereus Nuncius, 1610. Work: public domain (published 1610; Galileo d. 1642). Scan: Wikimedia Commons, public domain.',
   alt:'Six wash drawings of the Moon’s changing face, as printed in Galileo Galilei’s Sidereus Nuncius (The Starry Messenger), 1610.'},
  {id:'copernicus', file:'03-copernicus-heliocentric-autograph.webp', w:548, h:800,
   title:'Nicolaus Copernicus — heliocentric diagram, De revolutionibus autograph',
   creator:'Nicolaus Copernicus (1473–1543)', shortCreator:'Nicolaus Copernicus (1473–1543)',
   what:'His own handwritten diagram of the Sun in the center, with Earth and the other planets on circles around it, from the autograph of De revolutionibus orbium coelestium (Jagiellonian Library, Kraków, BJ 10 000).',
   why:'He drew the Sun in the middle and the Earth moving around it, and that new picture of the sky changed how we see our place in the world.',
   credit:'Nicolaus Copernicus, heliocentric diagram in the De revolutionibus autograph, Jagiellonian Library, Kraków, BJ 10 000. Work: public domain (Copernicus d. 1543; autograph c. 1520–1541). Scan: Wikimedia Commons, public domain (PD-Art / PD-old-100); photograph from the Jagiellonian Library (www.bj.uj.edu.pl).',
   alt:'Nicolaus Copernicus’s own handwritten diagram of the Sun in the center, with Earth and the other planets on circles around it, from the autograph of De revolutionibus orbium coelestium.'},
  {id:'lovelace', file:'04-lovelace-note-g-bernoulli.webp', w:800, h:560,
   title:'Ada Lovelace — Note G, diagram for the Bernoulli numbers (1843)',
   creator:'Ada Lovelace (Augusta Ada King, Countess of Lovelace, 1815–1852)', shortCreator:'Ada Lovelace (1815–1852)',
   what:'The table and diagram from her Note G to the 1843 Sketch of the Analytical Engine invented by Charles Babbage, showing the steps to compute Bernoulli numbers.',
   why:'She wrote a careful list of steps for a machine that did not even exist yet — one of the first computer programs.',
   credit:'Ada Lovelace, diagram for the computation of Bernoulli numbers, Note G, 1843. Work: public domain (published 1843; Lovelace d. 1852). Scan: Wikimedia Commons, public domain.',
   alt:'Ada Lovelace’s table and diagram from Note G (1843) to the Sketch of the Analytical Engine invented by Charles Babbage, showing the steps to compute Bernoulli numbers.'},
  {id:'hooke', file:'05-hooke-micrographia-cork.webp', w:549, h:800,
   title:'Robert Hooke — cork cells, Micrographia Scheme XI (1665)',
   creator:'Robert Hooke (1635–1703)', shortCreator:'Robert Hooke (1635–1703)',
   what:'Scheme XI from Micrographia (London, 1665): a thin slice of cork, drawn as seen through his microscope. This is the picture that gave us the word “cell.”',
   why:'Looking at a piece of cork through a microscope, he saw tiny rooms and named them “cells,” a word we still use for the building blocks of life.',
   credit:'Robert Hooke, Micrographia, Scheme XI (cork), 1665. Work: public domain (published 1665; Hooke d. 1703). Scan: Wikimedia Commons, public domain. Credit: National Library of Wales.',
   alt:'Scheme XI from Robert Hooke’s Micrographia (London, 1665): a thin slice of cork, drawn as seen through his microscope, the picture that gave us the word “cell.”'},
  {id:'cajal', file:'06-cajal-hippocampus-1911.webp', w:429, h:800,
   title:'Santiago Ramón y Cajal — hippocampus neurons (1911)',
   creator:'Santiago Ramón y Cajal (1852–1934)', shortCreator:'Santiago Ramón y Cajal (1852–1934)',
   what:'Ink drawing of the neural circuitry of the rodent hippocampus, published in Histologie du Système Nerveux de l’Homme et des Vertébrés, vols. 1–2, A. Maloine, Paris, 1911.',
   why:'He drew brain cells as branching trees, and helped us see that thoughts travel along a living forest inside our heads.',
   credit:'Santiago Ramón y Cajal, drawing of hippocampal neurons, Histologie du Système Nerveux de l’Homme et des Vertébrés, Paris: A. Maloine, 1911. Work: public domain in life+70 countries since 2005 (Cajal d. 1934) and in the US (published 1911, before 1930). Scan: Wikimedia Commons, public domain (PD-old). The 1911 book is the source of the drawing.',
   alt:'Ink drawing by Santiago Ramón y Cajal of the neural circuitry of the rodent hippocampus, published in 1911.'},
  {id:'aljazari', file:'07-aljazari-elephant-clock.webp', w:561, h:800,
   title:'al-Jazari — The Elephant Clock (1315 copy)',
   creator:'Badīʿ al-Zamān ibn al-Razzāz al-Jazarī (c. 1136–1206); this folio copied and painted by Farrukh ibn ʿAbd al-Laṭīf, dated 715 AH / 1315 CE', shortCreator:'al-Jazari (c. 1136–1206)',
   what:'“The Elephant Clock,” a folio from The Book of Knowledge of Ingenious Mechanical Devices. Metropolitan Museum of Art, 57.51.23.',
   why:'He designed a clock as a friendly elephant, with moving figures that told the time — a machine that is also a story.',
   credit:'al-Jazari, The Elephant Clock; this folio copied and painted by Farrukh ibn ʿAbd al-Laṭīf, 715 AH / 1315 CE. Metropolitan Museum of Art, 57.51.23 (object 451402). Work: public domain (13th–14th century). Scan: Met Open Access / CC0 (isPublicDomain=true). Credit: Bequest of Cora Timken Burnett, 1956.',
   alt:'A painted folio of al-Jazari’s Elephant Clock, copied and painted by Farrukh ibn ʿAbd al-Laṭīf in 1315, from The Book of Knowledge of Ingenious Mechanical Devices. Metropolitan Museum of Art, 57.51.23.'},
  {id:'wright', file:'08-wright-telegram-1903.webp', w:800, h:539,
   title:'Orville Wright — telegram of 17 December 1903',
   creator:'Orville Wright (1871–1948), sent to Bishop Milton Wright', shortCreator:'Orville Wright (1871–1948)',
   what:'The telegram from Kitty Hawk announcing four successful powered flights: “Success four flights Thursday morning…”',
   why:'After the first airplane flights, he sent a short message home: it worked, and they would be home for Christmas.',
   credit:'Orville Wright, telegram to Bishop Milton Wright, 17 December 1903. Library of Congress, Wright Brothers Papers (mcc.061). Work: public domain (1903; the text was also published by 16 December 1928 in The New York Times, before 1930). Scan: Library of Congress, “No known restrictions on use or reproduction.” Wikimedia Commons, public domain.',
   alt:'Orville Wright’s telegram from Kitty Hawk, 17 December 1903, sent to Bishop Milton Wright, announcing four successful powered flights, beginning “Success four flights Thursday morning…”'},
  {id:'dunhuang', file:'09-dunhuang-star-chart.webp', w:714, h:800,
   title:'Dunhuang star chart (British Library Or.8210/S.3326)',
   creator:'Unknown Chinese astronomer-scribe, Tang dynasty (this section of the scroll, about the 7th–10th century)', shortCreator:'Unknown Chinese astronomer-scribe, Tang dynasty',
   what:'One section of the Dunhuang star atlas, with named Chinese constellations drawn as linked star-dots. British Library Or.8210/S.3326.',
   why:'Long ago, people in China drew the night sky as groups of dots and lines, and many of those star pictures still help us find our way.',
   credit:'Dunhuang star atlas, one section, British Library Or.8210/S.3326. Work: public domain (medieval). Scan: Wikimedia Commons, CC0, provided by the International Dunhuang Project (original file BLX273_OR8210S3326R2_8). Credit: International Dunhuang Project / British Library; this credit does not imply BL or IDP endorsement.',
   alt:'One section of the Dunhuang star atlas (British Library Or.8210/S.3326), with named Chinese constellations drawn as linked star-dots, from about the 7th–10th century.'},
  {id:'lilavati', file:'10-lilavati-bhaskara-manuscript.webp', w:800, h:223,
   title:'Līlāvatī of Bhāskara II — geometry leaf (16th-century copy)',
   creator:'Bhāskara II (Bhāskarācārya, 1114–1185) wrote the book; this leaf is from a 16th-century manuscript copy in Sanskrit, written in Newar script, unknown scribe.', shortCreator:'Bhāskara II (1114–1185)',
   what:'One leaf from a manuscript of the Līlāvatī, a famous mathematics book, with a geometry diagram (lines and a triangle) and worked numbers.',
   why:'This math book taught numbers and shapes through puzzles and stories, and this page still shows a teacher working out a geometry problem by hand.',
   credit:'Bhāskara II, Līlāvatī; this 16th-century Sanskrit / Newar-script copy, unknown scribe. Cropped to one geometry leaf. Work: public domain (12th-century text; 16th-century copy; Commons template PD-old-70). Scan: Wikimedia Commons, public domain, credited “Asa Archive” (Kathmandu). Caveat: unlike the Met or Rijksmuseum items, the archive has not published a separate open-access statement on this page, so the scan’s own rights are less fully documented.',
   note:'The scan is credited only as “Asa Archive” (Kathmandu). Commons marks the file public domain; the archive has not published a separate open-access statement on this page, so the scan’s own rights are less fully documented.',
   alt:'One leaf from a 16th-century manuscript copy of Bhāskara II’s Līlāvatī, in Sanskrit written in Newar script, with a geometry diagram (lines and a triangle) and worked numbers.'},
  {id:'newton', file:'11-newton-principia-manuscript-p341.webp', w:526, h:800,
   title:'Isaac Newton — Principia manuscript, p. 341',
   creator:'Isaac Newton (1642–1727). This volume is the manuscript from which the first edition of Philosophiæ Naturalis Principia Mathematica was printed, written in the hand of Humphrey Newton, Isaac Newton’s assistant. Royal Society, MS/69, p. 341, with a small Fig. 38.', shortCreator:'Isaac Newton (1642–1727)',
   what:'A page of the printer’s manuscript of the Principia (first published 1687), photographed in 2014. The picture is cropped to the written page.',
   why:'These are the working pages of the book in which Newton explained how the same gravity that pulls an apple also steers the Moon and the planets.',
   credit:'Printer’s manuscript of Newton’s Principia, p. 341, in the hand of Humphrey Newton (Isaac Newton’s assistant). Royal Society, MS/69. Work: public domain (published 1687; Isaac Newton d. 1727). Scan: photograph by Mike Peel, 19 June 2014, at the Royal Society Library, with the Library’s permission, released as CC0 (file permission: PD-old, CC-0). Credit: Royal Society Library; photograph Mike Peel (CC0).',
   note:'This page is written in the hand of Humphrey Newton, Isaac Newton’s assistant, not in Isaac Newton’s own handwriting.',
   alt:'A page (p. 341) of the printer’s manuscript of Newton’s Principia, written in the hand of Humphrey Newton, Isaac Newton’s assistant, with a small Fig. 38. Royal Society, MS/69.'},
  {id:'atkins', file:'12-atkins-dictyota-dichotoma.webp', w:710, h:800,
   title:'Anna Atkins — Dictyota dichotoma cyanotype (1843–53)',
   creator:'Anna Atkins (1799–1871)', shortCreator:'Anna Atkins (1799–1871)',
   what:'A cyanotype photogram of the branching seaweed Dictyota dichotoma, “in the young state, & in fruit,” from her book Photographs of British Algae: Cyanotype Impressions, the first book made entirely of photographs. Rijksmuseum RP-F-2016-133-144.',
   why:'She made pictures of sea plants with sunlight and blue salts, and those branching pages are among the first photographs in any book.',
   credit:'Anna Atkins, Dictyota dichotoma cyanotype, from Photographs of British Algae: Cyanotype Impressions (1843–53). Rijksmuseum RP-F-2016-133-144. Work: public domain (published 1843–53; Atkins d. 1871). Scan: Wikimedia Commons, CC0, Rijksmuseum.',
   alt:'A cyanotype photogram by Anna Atkins of the branching seaweed Dictyota dichotoma, “in the young state, & in fruit,” from Photographs of British Algae: Cyanotype Impressions (1843–53).'},
  {id:'chopin', file:'13-chopin-berceuse-autograph.webp', w:800, h:611,
   title:'Frédéric Chopin — autograph of the Berceuse, Op. 57 (first music page)',
   creator:'Frédéric Chopin (1810–1849)', shortCreator:'Frédéric Chopin (1810–1849)',
   what:'The first page of music from Chopin’s own manuscript of the Berceuse, Op. 57 (the rocking lullaby for piano). This is leaf 2 of 4 in the Bibliothèque nationale de France / Gallica manuscript; leaf 1 has no music.',
   why:'This is Chopin’s own handwriting for a piano lullaby — you can see the gentle rocking bass and the tune, just as he wrote them.',
   credit:'Frédéric Chopin, autograph manuscript of the Berceuse, Op. 57, first page of music. Bibliothèque nationale de France, Gallica ark:/12148/btv1b55002551s. Work: public domain (Chopin d. 1849; composed 1843–44, published 1845). Scan: Wikimedia Commons, public domain (PD-France, PD-old-auto-expired, PD-US-expired). Credit: Bibliothèque nationale de France / Gallica.',
   alt:'The first page of music from Frédéric Chopin’s own manuscript of the Berceuse, Op. 57, the rocking lullaby for piano, in his handwriting.'},
  {id:'mozart', file:'14-mozart-k467-andante-autograph.webp', w:800, h:565,
   title:'Wolfgang Amadeus Mozart — Piano Concerto No. 21, K. 467, Andante, autograph',
   creator:'Wolfgang Amadeus Mozart (1756–1791)', shortCreator:'Wolfgang Amadeus Mozart (1756–1791)',
   what:'The opening of the slow movement (Andante) of Piano Concerto No. 21 in C major, K. 467, in Mozart’s handwriting. The Morgan Library & Museum.',
   why:'This is Mozart’s own handwriting for a quiet, singing slow movement — you can see the tune starting at the top of the page.',
   credit:'Wolfgang Amadeus Mozart, autograph of the opening of the Andante of Piano Concerto No. 21 in C major, K. 467. The Morgan Library & Museum. Work: public domain (Mozart d. 1791; the concerto is from 1785). Scan: Wikimedia Commons, public domain (PD-Art / PD-old-auto-expired). Credit: The Morgan Library & Museum.',
   note:'This is not the “Twinkle” variations (Ah vous dirai-je, Maman, K. 265). It is still Mozart’s own hand, on a calm slow movement, and is the clean public-domain autograph found for him.',
   alt:'The opening of the slow movement (Andante) of Mozart’s Piano Concerto No. 21 in C major, K. 467, in Mozart’s handwriting. This is not the Twinkle variations.'}
];

var U14={view:null, guard:0, ready:false};

function t(s,o){
  var r=(typeof gT==='function')?gT(s,o):s;
  if(o)for(var k in o)r=String(r).split('{'+k+'}').join(o[k]);
  return r;
}
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function ink(){
  try{
    var cs=getComputedStyle(document.body);
    return (cs.getPropertyValue('--ink')||'').trim()||'#3a2a1a';
  }catch(e){return '#3a2a1a'}
}
function $(id){return (typeof root.$==='function')?root.$(id):document.getElementById(id)}
function cardById(id){
  for(var i=0;i<CARDS.length;i++)if(CARDS[i].id===id)return CARDS[i];
  return null;
}
function idxOf(id){
  for(var i=0;i<CARDS.length;i++)if(CARDS[i].id===id)return i;
  return -1;
}
function srcOf(c){return DIR+c.file}
function armed(){return Date.now()<U14.guard}
function arm(ms){
  U14.guard=Date.now()+(ms||450);
  var el=$('u14notes');
  if(el){
    el.classList.add('u14-armed');
    clearTimeout(arm._t);
    arm._t=setTimeout(function(){
      U14.guard=0;
      var n=$('u14notes');
      if(n)n.classList.remove('u14-armed');
    }, ms||450);
  }
}

function css(){
  if(document.getElementById('u14css'))return;
  var s=document.createElement('style');
  s.id='u14css';
  s.textContent=
    '#u14notes{color:var(--ink);background:transparent}'+
    '#u14notes .u14-wrap{max-width:820px;margin:0 auto}'+
    '#u14notes .u14-nav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}'+
    '#u14notes .u14-nav button,#u14notes .u14-row button{min-height:48px;min-width:48px;color:var(--ink);background:var(--card,#fffdf8);border:2px solid var(--soft,#e4dccb);border-radius:14px;padding:8px 14px;font:inherit;cursor:pointer}'+
    '#u14notes .u14-nav button:focus-visible,#u14notes .u14-row button:focus-visible,#u14notes .u14-card:focus-visible{outline:3px solid var(--acc,#4e6b5c);outline-offset:2px}'+
    '#u14notes h2{color:var(--ink);margin:.2em 0 .4em}'+
    '#u14notes .soft,#u14notes .kline,#u14notes .u14-credit,#u14notes .u14-note,#u14notes .u14-why,#u14notes .u14-what{color:var(--ink)}'+
    '#u14notes .u14-intro{margin:0 0 16px}'+
    '#u14notes .u14-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:8px 0 24px}'+
    '#u14notes .u14-card{display:grid;grid-template-columns:100px minmax(0,1fr);grid-template-rows:auto auto;column-gap:10px;row-gap:4px;align-items:center;text-align:left;min-height:48px;padding:8px;border-radius:16px;border:2px solid var(--soft,#e4dccb);background:var(--card,#fffdf8);color:var(--ink);font:inherit;cursor:pointer;overflow:hidden;box-sizing:border-box}'+
    '#u14notes .u14-card:hover,#u14notes .u14-card:focus{border-color:var(--acc,#4e6b5c)}'+
    '#u14notes .u14-card .u14-mat{margin:0;grid-row:1 / span 2;width:100px;min-height:72px;display:flex;align-items:center;justify-content:center}'+
    '#u14notes .u14-card .u14-mat img{max-height:88px;max-width:84px;width:auto;height:auto}'+
    '#u14notes .u14-card b{grid-column:2;margin:0;min-width:0;overflow-wrap:anywhere;hyphens:manual}'+
    '#u14notes .u14-card small{grid-column:2;min-width:0;overflow-wrap:anywhere}'+
    '#u14notes .u14-card b{display:block;font-size:1.02rem;line-height:1.25;color:var(--ink)}'+
    '#u14notes .u14-card small{display:block;margin-top:4px;font-size:.85rem;line-height:1.3;color:var(--ink)}'+
    '#u14notes .u14-mat{background:#4a3f36;padding:8px;border-radius:14px;border:2px solid var(--ink,#3a2a1a);box-sizing:border-box}'+
    '#u14notes .u14-mat img{display:block;width:100%;height:auto;max-height:70vh;object-fit:contain;margin:0 auto;background:#6b5e52}'+
    '#u14notes .u14-stage .u14-mat{padding:12px;margin:12px 0}'+
    '#u14notes .u14-stage .u14-mat img{max-height:min(70vh,720px)}'+
    'html[data-look-theme="dark"] #u14notes .u14-mat,html[data-look-theme="contrast"] #u14notes .u14-mat,body.night #u14notes .u14-mat,body.bedtime #u14notes .u14-mat{background:#0e1018;border-color:#E6B454}'+
    'html[data-look-theme="dark"] #u14notes .u14-mat img,html[data-look-theme="contrast"] #u14notes .u14-mat img,body.night #u14notes .u14-mat img,body.bedtime #u14notes .u14-mat img{background:#1a1d2b}'+
    '#u14notes .u14-why-h{margin:14px 0 4px}'+
    '#u14notes .u14-credit,#u14notes .u14-note{font-size:.92rem;margin:10px 0}'+
    '#u14notes .u14-note{padding:10px 12px;border-radius:12px;border:1px solid var(--soft,#e4dccb);background:var(--card,#fffdf8)}'+
    '#u14notes .u14-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0 20px}'+
    '#u14notes.u14-armed .u14-grid,#u14notes.u14-armed .u14-row{pointer-events:none}'+
    '#hub .hubtile[data-u14tile] .lamp-art63{width:44px;height:44px;display:block;border-radius:50%;background:#fff2d8;box-sizing:content-box}'+'html[data-look-theme="dark"] #hub .hubtile[data-u14tile] .lamp-art63,html[data-look-theme="contrast"] #hub .hubtile[data-u14tile] .lamp-art63,body.night #hub .hubtile[data-u14tile] .lamp-art63,body.bedtime #hub .hubtile[data-u14tile] .lamp-art63{background:#fff2d8;box-shadow:0 0 0 2px #E6B454,0 0 0 4px #120E18}';
  document.head.appendChild(s);
}

function tileArt(){
  /* Fixed dark-brown ink on a cream plate so the glyph stays readable in every look, including hub night (ink() would be cream-on-cream). */
  var i='#72583f';
  return '<svg class="lamp-art63" data-original-art="u14-notes" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false">'+
    '<circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="'+i+'" stroke-width="2"/>'+
    '<rect x="28" y="24" width="40" height="50" rx="3" fill="#f4e7cf" stroke="'+i+'" stroke-width="1.6"/>'+
    '<path d="M32 34 H64 M32 42 H58 M32 50 H61 M32 58 H52" fill="none" stroke="'+i+'" stroke-width="1.5" stroke-linecap="round"/>'+
    '<path d="M66 62 Q74 50 78 70" fill="none" stroke="'+i+'" stroke-width="1.8" stroke-linecap="round"/>'+
    '<circle cx="78" cy="72" r="2.2" fill="#c45a3a" stroke="'+i+'" stroke-width="0.8"/>'+
    '</svg>';
}

function ensureSection(){
  if($('u14notes'))return;
  var main=document.querySelector('main');
  if(!main)return;
  main.insertAdjacentHTML('beforeend','<section id="u14notes" class="hidden" data-u14root="1"></section>');
  if(typeof SECTIONS!=='undefined'&&SECTIONS.indexOf('u14notes')<0)SECTIONS.push('u14notes');
  if(typeof LIVE99!=='undefined'&&LIVE99.indexOf('u14notes')<0)LIVE99.push('u14notes');
  if(typeof TURTLE_SECTIONS105!=='undefined'&&TURTLE_SECTIONS105.indexOf('u14notes')<0)TURTLE_SECTIONS105.push('u14notes');
}

function tile(){
  var h=$('hub');
  if(!h)return;
  var existing=h.querySelector('[data-u14tile]');
  if(existing)return;
  var btn=document.createElement('button');
  btn.className='hubtile';
  btn.dataset.u14tile='1';
  btn.setAttribute('type','button');
  btn.setAttribute('onclick','ILU14.open()');
  btn.innerHTML=tileArt()+esc(t('Notes that got us here'))+'<small>'+esc(t('Handwritten pages from history, with their credits.'))+'</small>';
  var grid=h.querySelector('.explore71 .hubgrid')||h.querySelector('.explore71 .hubgrid, .hubgrid')||h.querySelector('.hubgrid');
  var pat=[].slice.call(h.querySelectorAll('.explore71 .hubtile, .hubtile')).find(function(b){
    var oc=b.getAttribute('onclick')||'';
    var tx=b.textContent||'';
    return oc.indexOf("show('patterns')")>=0 || /Patterns Everywhere|Patrones por todas partes/.test(tx);
  });
  if(pat&&pat.parentNode)pat.after(btn);
  else if(grid)grid.appendChild(btn);
  else h.appendChild(btn);
  if(typeof artRefresh63==='function')artRefresh63(h);
}

function hookHub(){
  var rh=typeof renderHub==='function'?renderHub:(typeof RENDER==='object'&&RENDER.hub);
  if(typeof rh==='function'&&!rh._u14){
    renderHub=function(){var r=rh.apply(this,arguments);try{tile()}catch(e){}return r};
    renderHub._u14=1;
    if(typeof RENDER==='object')RENDER.hub=renderHub;
  }else if(typeof RENDER==='object'&&typeof RENDER.hub==='function'&&!RENDER.hub._u14){
    var prev=RENDER.hub;
    RENDER.hub=function(){var r=prev.apply(this,arguments);try{tile()}catch(e){}return r};
    RENDER.hub._u14=1;
    if(typeof renderHub==='function')renderHub=RENDER.hub;
  }
}

function hookAfter(){
  if(typeof afterShow95==='function'&&!afterShow95._u14){
    var prev=afterShow95;
    afterShow95=function(id){
      var r=prev.apply(this,arguments);
      try{
        if(id==='hub')tile();
        if(id!=='u14notes'){
          var el=$('u14notes');
          if(el){
            el.classList.add('hidden');
            el.classList.remove('u14-armed');
          }
          U14.guard=0;
        }
      }catch(e){}
      return r;
    };
    afterShow95._u14=1;
  }
}

function drawIndex(){
  U14.view=null;
  var el=$('u14notes');if(!el)return;
  var cards=CARDS.map(function(c){
    return '<button type="button" class="u14-card" data-u14card="'+esc(c.id)+'" onclick="ILU14.openCard(\''+esc(c.id)+'\')">'+
      '<div class="u14-mat"><img src="'+esc(srcOf(c))+'" alt="'+esc(c.alt)+'" width="'+c.w+'" height="'+c.h+'" loading="eager" decoding="sync"></div>'+
      '<b>'+esc(c.title)+'</b><small>'+esc(c.shortCreator||c.creator)+'</small></button>';
  }).join('');
  el.innerHTML='<div class="card u14-wrap">'+
    '<div class="u14-nav"><button type="button" data-u14="home" onclick="ILU14.home()">'+esc(t('Home'))+'</button></div>'+
    '<h2>'+esc(t('Notes that got us here'))+'</h2>'+
    '<p class="soft u14-intro">'+esc(t('Real handwritten notes, sketches, letters, and early science pages. Each one is a public copy, shown with its credit.'))+'</p>'+
    '<div class="u14-grid" data-u14grid="1">'+cards+'</div>'+
    '</div>';
  arm(450);
  try{window.scrollTo(0,0)}catch(e){}
}

function drawCard(id){
  var c=cardById(id);if(!c)return drawIndex();
  U14.view=c.id;
  var el=$('u14notes');if(!el)return;
  var i=idxOf(c.id);
  var prev=CARDS[(i-1+CARDS.length)%CARDS.length];
  var next=CARDS[(i+1)%CARDS.length];
  var note=c.note?'<p class="u14-note" data-u14note="1">'+esc(c.note)+'</p>':'';
  el.innerHTML='<div class="card u14-wrap u14-stage" data-u14page="'+esc(c.id)+'">'+
    '<div class="u14-nav">'+
      '<button type="button" data-u14="back" onclick="ILU14.open()">'+esc(t('Notes that got us here'))+'</button>'+
      '<button type="button" data-u14="home" onclick="ILU14.home()">'+esc(t('Home'))+'</button>'+
    '</div>'+
    '<h2>'+esc(c.title)+'</h2>'+
    '<p class="kline">'+esc(c.creator)+'</p>'+
    '<div class="u14-mat"><img src="'+esc(srcOf(c))+'" alt="'+esc(c.alt)+'" width="'+c.w+'" height="'+c.h+'" loading="eager" decoding="sync"></div>'+
    '<p class="kline u14-what">'+esc(c.what)+'</p>'+
    '<p class="kline u14-why-h"><b>'+esc(t('Why it matters'))+'</b></p>'+
    '<p class="u14-why">'+esc(c.why)+'</p>'+
    note+
    '<p class="soft u14-credit" data-u14credit="1">'+esc(c.credit)+'</p>'+
    '<div class="u14-row">'+
      '<button type="button" data-u14="prev" onclick="ILU14.openCard(\''+esc(prev.id)+'\')">'+esc(t('Previous note'))+'</button>'+
      '<button type="button" data-u14="next" onclick="ILU14.openCard(\''+esc(next.id)+'\')">'+esc(t('Next note'))+'</button>'+
    '</div>'+
    '</div>';
  arm(450);
  try{window.scrollTo(0,0)}catch(e){}
}

function draw(){
  css();
  ensureSection();
  if(U14.view)drawCard(U14.view);
  else drawIndex();
}

function open(){
  U14.view=null;
  ensureSection();
  if(typeof show==='function')show('u14notes');
  else draw();
}
function openCard(id){
  if(armed())return;
  var c=cardById(id);if(!c)return;
  U14.view=c.id;
  ensureSection();
  var el=$('u14notes');
  if(el&&!el.classList.contains('hidden')&&typeof show==='function'){
    /* Already on this screen: redraw only. Do not call show() again (it scroll-jumps and can eat the next tap). */
    draw();
    return;
  }
  if(typeof show==='function')show('u14notes');
  else draw();
}
function home(){
  U14.view=null;
  if(typeof show==='function')show('hub');
}

function onReady(fn){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);
  else fn();
}

function install(){
  if(U14.ready)return;
  css();
  ensureSection();
  hookHub();
  hookAfter();
  if(typeof RENDER==='object')RENDER.u14notes=draw;
  try{tile()}catch(e){}
  U14.ready=true;
}

root.ILU14={
  version:VERSION,
  CARDS:CARDS,
  PRECACHE:PRECACHE,
  open:open,
  openCard:openCard,
  home:home,
  draw:draw,
  tile:tile,
  state:U14
};

onReady(function(){try{install();if($('hub')&&!$('hub').classList.contains('hidden'))tile()}catch(e){}});
if(document.readyState==='complete'){try{install();tile()}catch(e){}}
else window.addEventListener('load',function(){try{install();tile()}catch(e){}});
/* Boot reveal can repaint Home after load (LESSON 19). */
setTimeout(function(){try{install();tile()}catch(e){}},800);
setTimeout(function(){try{tile()}catch(e){}},1800);
})(typeof window!=='undefined'?window:this);
