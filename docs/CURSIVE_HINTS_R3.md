# Cursive stroke hints, round 3 (test copy, NOT for ship)

Owner feedback (pt623u): "The small e needs to be redone. And N since it looks like a M.
Double check each letter again since im also not %100 sure what each letter should look like."

## Model
One standard model: **Zaner-Bloser cursive** (US school cursive). Public references, used only to see
what each letter looks like, where the pen starts and in which order the strokes go. No font and no
image was copied; every path in `cursive-hints.js` is redrawn by hand as our own centreline.

- Zaner-Bloser "Detailed Cursive Stroke Descriptions" (3 pages):
  https://www.scholastic.com/zanerbloser/pdfs/Stroke%20Descriptions/Cursive_Stroke_Des.pdf
- Zaner-Bloser cursive manuscript cards:
  https://www.scholastic.com/zanerbloser/pdfs/MC%20Cards/HW_Man_Curs_CardSet.pdf
- Zaner-Bloser Handwriting Grade 2 sample:
  https://www.zaner-bloser.com/sites/default/files/2025-03/Zaner-Bloser-Handwriting-G2C-Student-Edition-Sample.pdf
- Cross-checks (shape only): https://makecursive.com/cursive-letters/n/ , https://justcursive.com/letters/n ,
  https://printablecursive.com/cursive-n/ , https://edulist.com/worksheets/handwriting/cursive-alphabet

Grid: headline 0, midline (x-height) 6, baseline 12, descender line 18.

## Letter by letter (match = same as the model, fixed = redrawn this round)
Lowercase
- a match: oval from the midline, down-stroke, exit up to the midline.
- b match: baseline, up to the headline, loop back, down, checkstroke.
- c match: starts just below the midline, open c.
- d match: oval from the midline, tall stem up to the headline and back down.
- e FIXED: before, the loop was tall and reached the baseline, like a scribble / hollow l. Now a short clean loop: baseline, up to the midline, small loop back at mid-height, slant down to the baseline, exit up.
- f FIXED: before, it had a separate crossbar stroke (2 strokes). Zaner-Bloser f is one stroke: ascender loop, down to the descender line, loop forward to the baseline, exit.
- g match: oval, descender loop.
- h match: ascender loop, then one arch.
- i match: baseline start, pointed top, down, dot last.
- j match: baseline start, pointed top, descender loop, dot last.
- k match: ascender loop, small loop, slant to baseline.
- l match: ascender loop.
- m match: three arches, baseline start.
- n match: two arches, baseline start.
- o match: oval from the midline with a small checkstroke.
- p match: baseline start, down to the descender line and back, bowl.
- q match: oval, descender.
- r match: baseline start, up to the midline, small shoulder, down.
- s FIXED: before, it was weak/rounded. Now the Zaner-Bloser s: baseline, up to a pointed top at the midline, curve down to the baseline and back, undercurve exit.
- t match: ascender, crossbar second.
- u match: two pointed tops, cups at the baseline.
- v FIXED: before, stroke 1 started at the midline. Now it starts at the baseline (Zaner-Bloser: "Touch the baseline").
- w FIXED: same as v, start moved to the baseline; two pointed arches.
- x FIXED: before, it started at the midline. Now stroke 1 starts at the baseline, overcurve to the midline, slant to the baseline, undercurve; lift; stroke 2 slants from the midline to the baseline.
- y match: u shape, descender loop.
- z FIXED: before, it was print-like and stayed above the baseline. Now overcurve to the midline, slant to the baseline, down to the descender line, loop to the baseline, exit.

Capitals
- A match: oval, tall right stem.
- B FIXED: before, 2 strokes starting at the headline. Now one stroke starting at the midline: up to the headline, down, retrace up, two bowls.
- C FIXED: before, it started in the upper zone. Now it starts at the headline.
- D FIXED: before, 2 strokes. Now one stroke starting at the headline.
- E match: script E, headline start.
- F FIXED: before, 2 strokes. Now 3 strokes: top wave along the headline, stem with a hook to the left at the bottom, crossbar.
- G FIXED: before, it started in the upper zone in 2 strokes. Now one stroke from the baseline: undercurve to the headline, loop to the midline, script G.
- H FIXED: before, 3 strokes. Now 2 strokes: left stem; right stem down, retrace, loop across as the crossbar.
- I FIXED: before, it started at the headline. Now it starts just below the baseline, loops up to the headline and down to the baseline.
- J FIXED: same as I, then continues to the descender loop.
- K FIXED: top hooks added on both strokes (2 strokes).
- L FIXED: before, it started at the headline. Now it starts at the midline.
- M FIXED: before, it started at the baseline and had only 2 arches at the top. Now headline start, three downstrokes, two arches (M = 3 humps).
- N FIXED: before, it started at the baseline and had an extra hump, so it read as M. Now headline start with a small forward hook, two downstrokes and one arch (N = 2 humps).
- O match: oval from the headline.
- P FIXED: before, 2 strokes from the headline. Now one stroke from the midline.
- Q FIXED: before, 2 strokes from the headline with no tail below the baseline. Now one stroke from the baseline, oval, tail curving under below the baseline.
- R FIXED: before, 2 strokes from the headline. Now one stroke from the midline.
- S FIXED: before, it started at the headline. Now it starts at the baseline and goes up (script S with a top loop).
- T FIXED: before, the stem was stroke 1. Now stroke 1 is the top bar (wave along the headline), stroke 2 is the stem with a bottom hook to the left.
- U match: headline start, cup.
- V match: headline start, pointed bottom.
- W match: headline start.
- X FIXED: top hooks added; order kept (stroke 1 top-left to bottom-right, stroke 2 top-right down).
- Y match: headline start, descender loop.
- Z FIXED: before, no descender. Now top hook, diagonal down, descender loop.

Changed this round (26): e f s v w x z, B C D F G H I J K L M N P Q R S T X Z.

Start dots, arrows and stroke numbers: each start dot sits at the model's start point, the arrows follow the
pen direction, and numerals appear only on multi-stroke letters in stroke order (checked on the sheets).

## Gate: gates/cursive-model/cursive-model.js
Per letter it checks (a) height zone, (b) start-point zone of stroke 1, (c) stroke count, (d) hump count,
against a per-letter table taken from the Zaner-Bloser descriptions; plus (e) for small e, one small loop at
mid-height. 52 x 4 + 1 = 209 checks. CM_MIN makes it fail if fewer checks ran.

## Round 4 (7 Dec 2026): e redone, look gate added

- **Small e** redrawn as a real cursive e: undercurve start on the baseline, upstroke to about 2/3 of the x-height, one open rounded loop over the top (top at the midline, never above it), crosses the upstroke, round bottom on the baseline, exits up and to the right. Round 3's e was a tiny hook above the midline plus a separate wiggle.
- **Capital S** redrawn (flagged by the new look gate: it was a narrow ribbon). Now a diagonal upstroke, a loop at the headline, a right-hand belly, a curl on the baseline.
- **f** stays the Zaner-Bloser one-stroke f. cursive-trace now uses t and x for the two-stroke and "cross comes last" cases.
- **New gate** `gates/cursive-model/cursive-look.js`: compares every letter to an OFL reference font (vendored, gate-only). See `gates/cursive-model/GATE_NOTES.md` for the thresholds, the flagged letters and why each remaining one is only a Zaner-Bloser-vs-font difference.
- The model gate's e check now rejects a loop that pokes above the midline.

## Round 5 (7 Dec 2026)
- **e** (open loop at the midline) and **S** (diagonal upstroke, top point, right belly, closed curl at the bottom left) redrawn from the reference font's skeleton; **G** redrawn (S-like top, bowl, bar); **I, J** top loops widened; the shared ascender loop (b, h, k, l) widened.
- cursive-look (122 checks) holds e and S to IoU >= 0.6 and adds structural checks (e loop width ratio, S bottom curl). Notes in `gates/cursive-model/GATE_NOTES.md`.
