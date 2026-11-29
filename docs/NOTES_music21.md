# Music Box songs added in v195: sources and what was checked

Maintainer notes for `music-box-data-v6.js`. Written by the release builder; the full working files (page crops, tools, MIDI dumps) are in the build box under audit-v195 and are not shipped. Nothing here is audio: no recording and no MIDI file ships.

# v195 note-check record (what was actually checked, and against what)

Method, stated honestly. I cannot read a score the way a human editor does. For every song I (1) rendered the
public-domain page scan to a PNG, (2) cropped the first phrases and looked at them directly, with my own helper
`tools/staffguide.py` (draws pitch names beside a detected staff) and `tools/headguide.py` (finds filled noteheads and
prints a letter name for each: a reading aid, no key signature or rhythm, hollow notes missed), and (3) where a
CC0 or public-domain MIDI exists, compared it note by note with `tools/midi2tok.py`. Nothing here is OMR output
that I trust unchecked. IMSLP file downloads sit behind a captcha bot check, so IMSLP was NOT used for any file
(no workaround attempted); scans come from archive.org and Wikimedia Commons, which are public-domain editions.
No recording ships and no audio was copied. MIDI files were read only to cross-check and are not in the tree.

## 1. Child Falling Asleep (Schumann, Op. 15 No. 12)
Score: archive.org `scenesfromchildh00schu`, T. Presser, Philadelphia 1907, pp. 18-19 (public-domain edition of
Kinderszenen; the notes are Schumann's 1838 text, this edition adds fingering and dynamics only).
Checked: melody of bars 1-8 (E minor, 2/4, Lento non troppo). Each of the 8 "snap" notes and every beat-2 figure was
located by notehead position, the three doubtful ones (bar 4 E5, bar 5 B5, bar 2 F#5) with 3.5x zooms and ledger-line
counting. Bars 9+ switch to 4 sharps (E major) with chordal RH; NOT transcribed, so the piece is labelled "(opening)".
Bass: simplified. I read the LH chord stacks of bars 1-4 only (bar 1 E3-G3-B3 = Em; beat-2 chord B2-D#3-F#3; bar 4 C3-E3
under a B3-C4-B3 figure). Bars 5-8 bass copies bars 1-4 by the same fingering pattern (not separately verified).
No MIDI exists for this piece in the CC0/PD sources, so there was no second source for bars 1-8.
Tempo: bpm 60 in the data (the printed marking is Lento non troppo; slowed for a music box).

## 2. A la nanita nana (J. R. Gomis, 1904)
Score: Wikimedia Commons `La Nana. Balada al Niño Jesús (1904) 1.pdf` (Biblioteca Nacional de España scan, PD).
Checked against the printed voice line: bars of the refrain "A la nanita nana, nanita ea, mi Jesús tiene sueño,
bendito sea" (3/8, key of D minor). Rhythm read as one eighth + four sixteenths per bar (verified by flag counting at
400 dpi), bar 5 G-A-Bb-A-G, bar 6 A-F-G-A-E, bar 7 F-G-F (32nd triplet) D D.
Cross-check: CC0 MIDI `A la nanita nana.mid` (Commons). Its first two bars and its cadence note agree with the 1904 print
(D D E F G / A A A Bb G ... D), but its 2nd half is a later, more ornamented popular setting (scalar runs), so I followed the
PRINT, and say so on the card. Refrain only, per the candidates doc.
Bass: Dm D3 / Gm G2 / A7 A2 / Dm D3 read from the chord blocks in the print.

## 3. The Snow Is Dancing (Debussy, Children's Corner No. 4), bars 1-9
Score: archive.org `childrenscorner00debugoog` (Durand, Paris 1908), p. 16. Cross-check: CC0 MIDI `snow.mid` (Commons).
Checked on the page image: key (F major, one flat), 4/4, the pickup bar of eight eighth notes E-F-G-A-E-F-G-A (right hand
alone, left hand a rest), bar 1 with the left hand an octave below doing the same figure, the hollow whole notes (accented)
that carry the tune in bars 2-5 (B-flat, C, B-flat, C-sharp), then the change in bars 6-9 to sixteenth notes with the hands
trading notes. I counted noteheads per bar (8 per hand in bars 1-5) and compared with the MIDI note by note:
every note of bars 1-9 agrees (the MIDI is a loosely timed performance, so I used it for pitch order only and the printed
page for rhythm). The hand-over in bars 6-8 is written here as one line in the order played (D E C F B-flat G A A / C D B-flat E A F G G,
twice, then A E C F B-flat D G E / A C F D G B-flat E C), with a held D below. Not checked: bar 10 onward (not used).
Not verified at a second source: whether the pickup notes are eighths or sixteenths. The page shows 8 notes in a 4/4 bar, so eighths.

## 4. Reverie (Debussy), bars 1-8
Score: archive.org `rverie00debu` (Boston Music Co., c. 1909, B. M. Co. 2095). THIS SCAN IS TOO FAINT TO READ PITCHES FROM:
only some features could be checked on it.
Note data source: a public-domain-marked transcription (MuseScore, "Public Domain Mark 1.0", from pianomi.app/sheet-music/debussy-reverie/,
file `debussy-reverie.mid`, read with tools/midi2tok.py). That site says it compared every note with other transcriptions and early editions;
I have NOT confirmed that. Also seen (not used as a source): the Clefsight page for the same piece lists the right hand of bars 3-4 as G5 D5 E5 F5 G5 E5 D5 E5
and the left hand of bars 1-2 as B-flat3 C4 D4 G4 D4 C4 B-flat3, which agrees with the MIDI.
Checked on my own scan: bar 3 begins with a half note high on the staff (G5) followed by a half note (D5); the D5 is tied into bar 4; bar 5 has a triplet group
(marked 3) of three notes followed by a half note. These match the MIDI's rhythm (G5 2 beats, D5 3 beats tied, E5 F5 G5 E5 D5, a triplet E5 C5 E5, then D5 held).
Not checked on the scan: every other pitch in bars 4-8 and all of the left hand. Pitch-tracking the PD recording (`Reverie.ogg`, librosa pyin) was tried: the piece
is polyphonic, the tracker follows the bass, so it was NOT usable and is not counted as a check.
Decision for Ignacio: this is the one song whose notes rest on a modern PD-marked transcription rather than my own reading of the 1909 print.
Bars 9+ not used.

## 5. Moonlight Sonata, 1st movement (Beethoven, Op. 27 No. 2), bars 1-9
Score: Wikimedia Commons `Sonata quasi una fantasia.pdf` (Cappi, Vienna 1802 first edition scan). Cross-check: the PD MIDI `moonlight_pd.mid`.
Checked on the page image: bars 1-5 (key of C-sharp minor, four sharps, cut time, triplets over octave basses, the melody entering on beat 4 of bar 5).
Every triplet group of bars 1-5 was compared with the MIDI: G#3-C#4-E4 in bars 1-2, A3-C#4-E4 then A3-D4-F#4 in bar 3,
G#3-C4-F#4 / G#3-C#4-E4 / G#3-C#4-D#4 / F#3-C4-D#4 in bar 4 (the C naturals checked by ledger/accidental), E3-G#3-C#4 + G#3-C#4-E4 x3 in bar 5.
Bars 6-9 (G#3-D#4-F#4 x4; the A-major turn; G#3-B3-E4) and the melody (G#4 held, A4, F#4, B4, E4) were compared against the MIDI only; I did not read
them off the 1802 scan. The bass is written in the score as octave pairs; only the upper note of each pair is kept.

## 6-9 status
### 6. Sonata facile, K. 545, bars 1-4 (Mozart)
Score: archive.org `imslp-sonata-no16-in-c-major-k545-mozart-wolfgang-amadeus` (an analytical piano edition, p. 1). Melody of bars 1-4 read off the page with zooms (C5 half, E5, G5 / B4 dotted quarter, C5 D5 sixteenths, C5, rest / A5 half, G5, C6 / G5, F5, E5 F5 sixteenths, E5, rest);
bars 3 checked again at 130 dpi (A5 half note on its ledger line, G5, C6 on its ledger line). Left hand bars 1-2 (Alberti C-G-E-G, D-G-F-G) compared with a PD MIDI of the opening (`k545_open.mid`). Left hand of bars 3-4 and bars 5-8: NOT read, not used.
### 7. Anitra's Dance (Grieg)
Source: Mutopia Project piece 281 (Grieg, Peer Gynt Suite No. 1, orchestral score typeset from a public-domain edition) and the MIDI files Mutopia publishes for each part; the violin I part gives the tune,
the cello/double bass parts the bass, violin II/viola the off-beat chords. Pickup + 13 bars (MIDI beats 17-57). I did not read this one off a page scan; the Mutopia typeset PDF was only used to confirm the tune's first bar (A4 G#4 A4 B4 C5 D5) and the key (A minor).
### 8. Andaluza (Granados): NOT INCLUDED
Tried: the Commons BY-NLB scan of the 1900s UME reprint (vol. 2). At 300 dpi the first bars of the tune read cleanly (pickup E-F#-G sixteenths in bar 3 as the fingering "1 2 3" shows; bar 4 B4 8th, B4 dotted 8th, A4 16th, B4 8th, A4 quarter; bar 5 B4 8th, E4 quarter, E4 dotted)
and agree with the PTNA description of the motif (stepwise rise, jump of a third to B, then B-A-B-A) and with the guitar tab on classtab.org (Llobet arrangement: E F# G, then B, A on the B string). But the texture (offbeat chord stabs in a second voice, 16th rests, a 6/8-3/8-2/2 change at bar 11-13) is not something I can read to the standard "do not guess a note";
I stopped at the first 2 bars. Other sources looked at: archive.org items `imslp-danzas-espaolas-granados-enrique` (a Finale typeset by S. Apke, (c) 1999, not PD) and `imslp-danzas-espaolas-op37-granados-enrique` ('2 Danzas Españolas, Op.37': two dances, file not opened), Mutopia (only No. 2, CC BY-SA), IMSLP files (captcha, not attempted). Nothing reliable enough to ship; dropped.
### 9. Korobeiniki
Folk melody, lines 1-4 (E B C D C B A A C E D C / B C D E C A A / D F A G F E C E D C / B B C D E C A A) cross-checked against the letter-note listings on pianumero.com and epiano.org (they agree with each other and with my memory of the tune). No PD printed folk score found (Commons "Korobeiniki.svg/jpg" is captioned for the Tetris Type A arrangement and was not used).
Rhythm: the sung rhythm of the words (quarter/eighth). This is the least verified rhythm of the set. Bass is my own. Words (Nekrasov's poem) date from 1861; the tune is older folk material first printed later, The credit reads "Russian folk song, 1861" as Ignacio asked; that year is the poem, and the earliest printed date of the tune itself was NOT verified (flag). It is also not from a printed public-domain score, so the card's usual line "From a public-domain score." is approximate for this one.

## Level and tempo (data values)
bpm: Child Falling Asleep 60, A la nanita nana 76, The Snow Is Dancing 100, Reverie 72, Moonlight 54, Sonata facile 100, Anitra 132, Korobeiniki 84.
Gain `g` per piece was set so each piece's RMS in the offline render (frozenglock5 voice) is about 0.0116, the median of the 21 older pieces.
