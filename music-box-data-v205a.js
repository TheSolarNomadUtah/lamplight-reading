/* Lamplight Music Box note data v205a (test copy, 2026-12-10).
   Three more songs, bringing the Music Box to 43. Every song is a public-domain tune whose notes come from a CC0 or public-domain MIDI file
   (Wikimedia Commons CC0 settings by Rabanus Flavus / Peter Gerloff and others, and Mutopia Project public-domain editions); what each one is and how it was
   read is in its arr text and in LICENSE-CONTENT.txt. No recording is shipped and no voice is added: the pieces play through the existing frozenglock5 voice,
   as v5, v6 and v204 do. Same data format as music-box-v2.js (beats: 1 = quarter note; times snapped to a sixteenth-note grid).
   cr = the credit line shown under the song (music-songs-v205a.js). Spanish titles and credits are NOT here; they are drafts in es-drafts-v205a.json.
   This file runs after music-box-data-v204.js and adds its ids to MusicBoxData.groups, so the v204 song-list code groups them. */
(function(){var D=window.MusicBoxData=window.MusicBoxData||{pieces:[]};D.pieces=D.pieces||[];D.pieces.push(
{id:'minuetg',g:0.97,t:{en:'Minuet in G'},by:'Christian Pezold',yr:'c. 1725',bpm:120,
 cr:'Christian Pezold, about 1725, long credited to J. S. Bach (public domain). Notes: public-domain MIDI by the Mutopia Project, via Wikimedia Commons.',
 arr:'Minuet in G major (BWV Anh. 114), both parts once through, no repeats; long credited to J. S. Bach (Notebook for Anna Magdalena Bach) but by Christian Pezold. Melody is the right hand of the public-domain MIDI made by the Mutopia Project (source MIDI 140 beats a minute). Bass: the lowest left-hand note at the start of each bar, held for the bar. Times snapped to a sixteenth-note grid.',
 src:'https://commons.wikimedia.org/wiki/File:Bach_-_Minuet_in_G_Major.mid',
 m:'D5:1 G4:0.5 A4 B4 C5 D5:1 G4 G4 E5 C5:0.5 D5 E5 F#5 G5:1 G4 G4 C5 D5:0.5 C5 B4 A4 B4:1 C5:0.5 B4 A4 G4 F#4:1 G4:0.5 A4 B4 G4 B4:1.5 A4 D5:1 G4:0.5 A4 B4 C5 D5:1 G4 G4 E5 C5:0.5 D5 E5 F#5 G5:1 G4 G4 C5 D5:0.5 C5 B4 A4 B4:1 C5:0.5 B4 A4 G4 A4:1 B4:0.5 A4 G4 F#4 G4:3 B5:1 G5:0.5 A5 B5 G5 A5:1 D5:0.5 E5 F#5 D5 G5:1 E5:0.5 F#5 G5 D5 C#5:1 B4:0.5 C#5 A4:1 A4:0.5 B4 C#5 D5 E5 F#5 G5:1 F#5 E5 F#5 A4 C#5 D5:3 D5:1 G4:0.5 F#4 G4:1 E5 G4:0.5 F#4 G4:1 D5 C5 B4 A4:0.5 G4 F#4 G4 A4:1 D4:0.5 E4 F#4 G4 A4 B4 C5:1 B4 A4 B4:0.5 D5 G4:1 F#4 G4:3',
 parts:[{s:'G3:3 B3 C4 B3 A3 G3 D4 D4 B3 G3 C4 B3 A3 G3 C4 G3 G3 F#3 E3 A3 A3 B3 D4 D4 B3 C4 B3 D4 D3 E3 G3 G3',v:0.6}]},
{id:'edolullaby',g:1.08,t:{en:'Edo Lullaby'},by:'Traditional Japanese',yr:'traditional',bpm:72,
 cr:'Traditional Japanese lullaby (public domain). Notes: CC0 setting by Rabanus Flavus (Peter Gerloff), Wikimedia Commons.',
 arr:'Japanese lullaby (Edo no komoriuta), tune twice through. Melody is the top voice and the bass is the bass voice of the CC0 setting by Rabanus Flavus (Peter Gerloff) on Wikimedia Commons; source MIDI 78 beats a minute. Bass notes below E2 are raised an octave. Times snapped to a sixteenth-note grid.',
 src:'https://commons.wikimedia.org/wiki/File:Wiegenlied_aus_Edo.mid',
 m:'F4:2 F4:1 E4:1.25 r:0.25 F4:0.5 A4:1 F4 E4 r:0.5 C4 E4 F4 A4:1 F4:0.5 A4 E4:2 r:0.5 A3:2 B3:1 A3:0.5 B3:0.75 r:0.25 C4:0.5 E4:1 F4 E4 r:0.5 A3 B3:1 C4 A3 B3:2 r:1 F4:2 F4:1 E4:1.25 r:0.25 F4:0.5 A4:1 F4 E4 r:0.5 C4 E4 F4 A4:1 F4:0.5 A4 E4:2 r:0.5 A3:2 B3:1 A3:0.5 B3:0.75 r:0.25 C4:0.5 E4:1 F4 E4 r:0.5 A3 B3:1 C4 A3 B3:2',
 parts:[{s:'F2:0.5 G2 A2 C3 D3:2.25 r:0.25 C3:0.5 F2 G2 A2 D3 G3:1 r:0.5 A3 G3:1 F3 D3 A3:2 r:0.5 D3:2 G2:1 D3:0.5 G3:0.75 r:0.25 A3:0.5 C4 A3:1 F3:0.5 G3:1 r:0.5 A3 A3:1 G3 F3:0.5 A2 E3:2 r:1 F2:0.5 G2 A2 C3 D3:2.25 r:0.25 C3:0.5 F2 G2 A2 D3 G3:1 r:0.5 A3 G3:1 F3 D3 A3:2 r:0.5 D3:2 G2:1 D3:0.5 G3:0.75 r:0.25 A3:0.5 C4 A3:1 F3:0.5 G3:1 r:0.5 A3 A3:1 G3 F3:0.5 A2 E3:2',v:0.6}]},
{id:'riuriu',g:0.94,t:{en:'Ríu, Ríu, Chíu'},by:'Traditional Spanish',yr:'16th century',bpm:100,
 cr:'Traditional Spanish tune, 16th century (public domain). Notes: CC0 setting by Rabanus Flavus (Peter Gerloff), Wikimedia Commons. Tune only.',
 arr:'Spanish villancico tune from the 16th century (tune only, no words), the refrain melody played twice. Melody is the top voice and the bass is the bass voice of the CC0 setting by Rabanus Flavus (Peter Gerloff) on Wikimedia Commons; source MIDI 115 beats a minute. Bass notes below E2 are raised an octave. Times snapped to a sixteenth-note grid.',
 src:'https://commons.wikimedia.org/wiki/File:R%C3%ADu_R%C3%ADu_Ch%C3%ADu.mid',
 m:'A4:0.5 A4 G4 A4 F4:1 E4:0.5 D4:1 E4:0.5 F4 G4 A4:1 A4 r:2 A4:0.5 A4 G4 A4 F4:1 E4:0.5 F4:1 F4:0.5 E4 E4 D4:1 D4 r:2 A4:0.5 A4 G4 A4 F4:1 E4:0.5 D4:1 D4:0.5 C4 C4 D4:1 D4 r:2 A4:0.5 A4 G4 A4 F4:1 E4:0.5 D4:1 E4:0.5 F4 G4 A4:1 A4 r:2 A4:0.5 A4 G4 A4 F4:1 E4:0.5 F4:1 F4:0.5 E4 E4 D4:1 D4 r:2 A4:0.5 A4 G4 A4 F4:1 E4:0.5 D4:1 D4:0.5 C4 C4 D4:1 D4',
 parts:[{s:'D3:0.5 r D4 r D3 r:1.5 D3:0.5 r A2 r D3 r:1.5 F2:0.5 r A2 r D3 r D4 r D3 r:1.5 D3:0.5 r A2 r D3 r:1.5 D3:0.5 r A2 r D3 r D4 r D3 r:1.5 D3:0.5 r A2 r D3 r:1.5 D3:0.5 r D3 r D3 r D4 r D3 r:1.5 D3:0.5 r A2 r D3 r:1.5 F2:0.5 r A2 r D3 r D4 r D3 r:1.5 D3:0.5 r A2 r D3 r:1.5 D3:0.5 r A2 r D3 r D4 r D3 r:1.5 D3:0.5 r A2 r D3',v:0.6}]});
var G=D.groups=D.groups||{lullabies:[],dances:[],folk:[]};
var ADD={"lullabies": ["edolullaby"], "dances": ["minuetg"], "folk": ["riuriu"]};
Object.keys(ADD).forEach(function(k){G[k]=G[k]||[];ADD[k].forEach(function(id){if(G[k].indexOf(id)<0)G[k].push(id)})});
})();
