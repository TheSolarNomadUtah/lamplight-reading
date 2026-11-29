# Lamplight handover

This note is for the next person who has to change, test, or roll back the app. It describes the tree as of v192 (cleanup part 4) on top of live v191 (`5f97aae`).

## What the app is

A static site: HTML, JavaScript, CSS, images, and audio. No server-side code. GitHub Pages serves https://lamplightlearn.org from `main` of `TheSolarNomadUtah/lamplight-reading`. Kids use it offline after a first visit. There is no account and no analytics.

## Architecture: stacked IIFEs and bundle segments

For a long time every release added a new `vNN.js` at the end of `index.html`. Later files wrap or override earlier functions. That stack is the source of truth: the last script to define or wrap a function wins.

Cleanup part 3 (v191) concatenated **IIFE-only** override segments so the load list is shorter, without using `eval`:

- `v119-129.js`, `v131-132.js`, `v133-135.js`, `v137-145.js`, `v147-164.js`, `v165-174.js`, `v175-183.js`, `v184-185.js`

The original files are in `_archive/v191/` (and earlier `_archive/` folders). They are not served. Jekyll / GitHub Pages does not publish `_` directories.

Some files are **not** in those bundles and must stay their own tags:

- Non-IIFE files in the v76–v111 range that share lexical bindings (for example anything that would trip a TDZ if it were concatenated the same way — historically `ghTrim92` / `ghTrim100`).
- `companions-v167.js` is still its own script.
- Frozen later files such as `v186.js` … `v191.js`, then `v192.js`, then `v193.js` last.
- Named modules (`pack.js`, `math.js`, Music Box, looks, and so on) stay separate.

**LESSON 12:** an IIFE’s private `onclick` can skip a later hook. Kid-path tests must click the real control and check pixels. Do not put new behavior only behind a test hook.

**LESSON 19:** if you wrap `renderHub`, also assign `RENDER.hub` to the same wrap, and re-attach after `load` / boot reveal.

v192 itself is a small last file: it calls `navigator.storage.persist()` quietly, and it points the Grown-ups license links at the two remaining license files. It does not change the visible credit wording.

## Service worker cache rules

File: `sw.js`.

- The cache name is `const C='lamplight-vNN'` (v193: `lamplight-v193`). A new release must bump this, `APP_VERSION`, and `version.json` together.
- `F` is the precache list. Audio in `F` is split by format: the worker stores one of Opus or MP3 in `lamplight-fmt` and remembers the choice (`__afmt189`).
- **LESSON 23:** never delete a *newer* `lamplight-vNN` cache. An older worker can activate late; wiping a newer cache leaves the device offline-broken. `coreOk` / `coreFill` make sure `./` and `index.html` are in the main cache at install, at activate, and on online navigations. The offline fallback searches every cache, not only `C`.
- Extra downloaded media lives in `lamplight-extra` (“Save everything”). Language packs would use `lamplight-pack-*`.
- `offline.json` and `offline-opus.json` are the per-format “Save everything” manifests, built by `tools/gen_offline.py`. `_archive/`, `tools/`, `gates/`, dotfiles, and most `.md` files are left out (the content license file is included as `LICENSE-CONTENT.txt` and the GPL text as `LICENSE.txt`; the extensionless `LICENSE` stays in the repo for GitHub but is not in the manifests).

## Where the gates live

There is no single in-repo test runner that is the whole ship set. Use the audit runner for the version you are shipping.

- This release: `/workspace/audit-v192/` (copied and ported from `/workspace/audit-v191/`). Ports start at **8880**.
- Shared / older gates still used as-is: `/workspace/audit-v187/` (hub-icons, idle-no-navigate, visual-center ancestry), `/workspace/audit-bugs189/` (C9, footer-clear, credit-repeat).
- Golden capture and compare: `/workspace/golden-v187/tools/capture.js` and `compare.py`. Baseline for v192 is a same-day same-box capture of live v191, kept under `/workspace/audit-v192/golden-v191today`.
- Permanent checks added in v191 and still required: Language card on a first cold Home load with the service worker allowed (`hub-lang-first.js`); Share nowrap; Paint Tools must not erase ink (`paint-tools-ink.js`, LESSON 25); Paint crash-loop breaker (`paint-boot-loop.js`, LESSON 26, `localStorage` only, count `#paint` boots).
- Permanent checks added in v192 (LESSON 27): Paint must restore the session bitmap after Home and back (`paint-home-back.js`, 0 ink lost at 320, 390, 1280); a 390 landscape/back rotate in `paint-tools-ink.js` must not thin the ink (full-resolution master, never shrink); Grow chrome must not leak onto other Patterns units (`grow-chrome-leftover.js`); golden classify may call a bottom-of-page diff a footer shift only if both sides still show the app footer (Online pill), and may allow the v192 license href remaps (`LICENSE.txt` → `LICENSE`, etc.) as `license_hrefs`. A Lamp-glow flake is a rerun, not a blanket allow.

- Permanent checks added in v193 (LESSON 28 and 29): Grow "How many?" must show a number that matches the expected copies for each seed after a few Grow steps at 320, 390 and 1280, and the off-screen line only when parts really leave the canvas. The jar text is C9-sampled at 4.5:1 in every look (`grow-count.js`). Every shipped href/src/fetch/precache entry must point at a path that exists in the tree; `LICENSES.md`, `LICENSE.txt`, and `LICENSE-CONTENT.txt` must not be referenced as paths (the Seed card "Read the licenses" / "Leer las licencias" points at `LICENSE-CONTENT`; visible text unchanged). `scan-shipped-refs.py` fails on a missing path or a removed name. `scan-404.py` fails on any request to a removed or archived file (no soft CHECK exit 0). persist-and-licenses must see the Seed card href as `LICENSE-CONTENT`.
- License links (v196): GitHub Pages serves a file with no extension as `application/octet-stream`, so `LICENSE` and `LICENSE-CONTENT` downloaded when tapped (found by QA on live v195). The texts now ship as `LICENSE.txt` and `LICENSE-CONTENT.txt` (`git mv` of `LICENSE-CONTENT`; `LICENSE` stays for GitHub, copied to `LICENSE.txt`). `v196.js` rewrites any license href (including the ones frozen v119/v137/v192/v193 still build) to the `.txt` names after every page change and at the tap. Removed names: `LICENSE-CONTENT` (extensionless) and `LICENSES.md` must never be requested or linked; the extensionless `LICENSE` must not be requested by the app either (server-404 gate). New permanent gate `gates/license-link-viewable.js` (copy kept in `audit-v196/gates-base/`): real tap on each license link, no download event, a `text/*` response, the license text visible, also offline through the service worker.
- Grow a Fractal (v198): `v198.js` owns the Grow canvas. The old drawer chain (v106-v193) still runs, but at depth 0 and on a context that ignores drawing (pixel reads still see the real picture), so its picture code is dead weight, not a second painter. Every seed grows until its newest pieces are about 1 device pixel ("Deer scale"), with a piece cap (70,000 on phone, 300,000 on desktop) and a CPU-time guard; Pythagoras and Apollonian stop when a Grow adds almost nothing visible. The 'How many?' level tower counts the pieces the drawing actually drew (`IL198.last().tally`); tap a level to light it. 15 seed tiles and one Colors bar replace the old buttons, friends and second colour row; old ids still open (antler -> tree, ripples -> pythagoras, hexrings -> hexflake). Gates: grow-count-v2, grow-ui-v198, grow-perf-v198 (4x CPU), c9-grow-v198 in /workspace/audit-v198/gates. New Spanish text waits in es-drafts-v198.json (until then those strings show in English on the Spanish page).
- Music Box without the sand plate (v198, Ignacio: "lets still remove the sand on the right"): the v197 drum stays and fills a one-column stage (up to 760 px); Full screen now shows the drum (`IL198mb.fs('none')` would drop Full screen instead). v194 no longer makes the plate canvas (its `#mb194wrap` stays as the Full screen frame and v198.js moves the drum into it), and one-line guards marked `v198` in v194.js/v197.js stop the plate's AnalyserNode tap, shape-change timers and frames, and stop the drum's frames at once when it is off screen (their state is closed over, so it cannot be done from a new file). Gates: mbox-quiet-v198 (rAF/timer callbacks by requester after Stop/Home/Back), mbox-noplate-v198, mbox-probe-v198 (was plate-probe), mbox-perf (drum only). plate-distinct and plate-songs are retired. LESSON 32.
- Grow chrome stays on Grow (LESSON 30): `v193.js` puts an `inGrow` check outermost on `patGrowDraw106` (re-asserted after `load`) and watches `#patterns` with a `MutationObserver` that removes `[data-gaf3ctrl]`, `[data-gaf3hold]`, `[data-gaf3more]`, `[data-gaf3friends]` and `[data-gaf3jar]` whenever Grow isn't the open unit. Why: a resize (rotation, URL bar, full-page screenshot) runs the v170/v171 `onResize`, then `patGrowDraw106`, then the v154 hook, which calls its IIFE-local `extraUI()` after the draw. The v187 guard sits under those wrappers. `grow-chrome-leftover.js` checks the list and every non-Grow unit, before and after a real Grow draw, each with a resize and a full-page screenshot, at 390 and 1280.
- Paint toolbar state follows every tap (LESSON 31): v192's `renderPaintBar` intercept (refit and return) stopped the `.on` highlight, the Singing On/Off label, the stamp row and Hide tools from updating, and never set `--pbar0h` on a fresh open. `v193.js` replaces it: while Paint is open `renderPaintBar` rebuilds through `renderPaint` (no `toDataURL`; v192's in-memory master restores the picture 1:1), then sets `--pbar0h`, makes sure Hide / Tools / Leave exist (`IL181.paintHideUI`, exported from `v175-183.js`), and keeps `--pbar0h` in step with the first bar (ResizeObserver). `paintBar101` keeps the Hide button across its `innerHTML` rewrite. If the wrapped bars would leave less than ~320 px of paper (320x568, a phone turned sideways), `#pstudio.v193-compact` turns them into two one-line strips that scroll sideways (~125 px total) and pins Hide bottom-right; the canvas is never resized, so nothing is erased. If a cold boot finishes without `.pbar101` (about 1 in 25 under load, also on v192), `v193.js` builds it and keeps Hide on it. The Clear confirm in `v10.js` goes through `gT()` with English as the fallback (the Spanish string is only a draft: `audit-v193/es-drafts-v193.json`, not in `lang/es.json`). After a rotate the 1.5x backing ratio is put back. Gate: `gates/paint-toolbar.js` (real taps at 320/390/1280; fails on v192, passes on v193). Don't turn `renderPaintBar` back into a no-op.
- Music Box plate follows the sound (v194): `v194.js` is last-wins over `v186.js` (frozen). It owns an AnalyserNode on the player's `dest` (`MusicBox.play(id,{dest})`), one persistent batch of sand that walks down |z| to the nodal lines and hops where the plate moves most, and picks a square-plate Chladni mode (both families, single notes included) from the bass note of each beat, held at least 1.5 s and blended over about 1 s. Loop uses `loop:true` already in `repeatsOf()`; Wind down and Bedtime still win. Full screen uses the Fullscreen API, else a fixed overlay (iPhone/iPod), with Wake Lock only while a song plays in full screen. Pauses when hidden; FPS and grain caps on small screens (iPod touch, iOS 15). No outside requests, no voice or song changes, drawn icons only. The new Spanish is NOT in `lang/es.json` (frozen): drafts in `audit-v194/es-drafts-v194.json`. Gate: `gates/plate-probe.js`.
- Music Box songs (v195): `music-box-data-v6.js` adds eight songs after `music-box-data-v5.js` (frozen), same format, pushed onto `MusicBoxData.pieces` (no code change; v186 builds the tiles, credits and plate from the data). English titles only, with `t.es` omitted so Spanish falls back to English until the reviewer OKs drafts (`audit-v195/es-drafts-v195.json`). Sources, what was checked and what was not: `docs/NOTES_music21.md`. Level: each `g` was set so the piece's RMS in the offline render matches the median of the 21 older pieces.
- Music Box visuals (v197): `v197.js` (loaded after `v194.js`; `v186.js` and `v194.js` stay frozen) replaces the left drum and the right sand plate. It renames the canvases (`#mb186drum` to `#mb197drum`, `#mb194plate` to `#mb197plate`) so the old draw loops find nothing and stop. Drum: a pinned cylinder with one comb tooth per pitch in the song; pins come from the song data and turn on the audio clock (t0 is read after `MusicBox.play` returns, repeats follow the same bedtime/wind-down tempo plan), so a tooth lights within ±50 ms of its note (`audit-v197/gates-base/drum-sync.js`); back pins hidden, no low/high labels. Plate: 2500 grains (small screens) or 4000, a fixed map from the bass note's degree above the home note to 7 Chladni shapes, each held at least 4 s, 35% re-sown on each change, rim bounce; at least 70% of grain spots stay distinct after 2 min on Loop (`plate-distinct.js`). Frame caps 30/60 fps, both loops pause when hidden or idle; reduced motion lets the sand settle and rest. Debug: `IL197.state()`, `IL197.drumLog()`.
- Pre-ship: `bash tools/preship.sh` (JSON-parse `lang/*.json`, `node --check` on the versioned scripts, manifest shape checks).
- Lessons that explain why those gates exist: `/workspace/team/LESSONS.md`. Rollback: `/workspace/team/RUNBOOK.md`.

Run at most two Playwright workers. Write down every browser profile you create, and delete only those (LESSON 21 / C11 — the second rule 21). Kill only processes you started.

## Release process (short)

See the README. In one line: bump `vNN.js` + `sw.js` `C` + `F` + `APP_VERSION` + `version.json`, run `gen_offline.py`, run preship, run the full gate set and the golden compare (0 unexpected diffs), measure real precache and “Save everything” bytes (LESSON 21), commit, and **wait for Ignacio before you push**.

## Known open items

- **AI audio and traditional-song relicensing.** Ignacio has not decided whether Kokoro / SoulX / Luna mixes should be CC BY-SA 4.0 (“Im not sure,” 13 Nov 2026). Until he does, those recordings keep their model terms. That is already written in `LICENSE-CONTENT.txt` and in `credits.json`.
- **`sky/cities.min.json`.** No existing credit file names this path, so `credits.json` lists it as `unknown`. Do not invent a source.
- **Seed publishing is on hold.** The offline zip is built and tested locally under `/workspace/audit-v193/release/ (and the v192 private zip under audit-v192).`. Do not publish a GitHub release or upload the zip unless Ignacio asks. Where the public Seed copy should live (site, GitHub, Internet Archive) is still his call.
- **Spanish review, and any voice change,** still wait on him.
- **Part 3 leftovers.** `companions-v167.js` remains a separate tag on purpose. Do not fold non-IIFE files into a bundle just to shorten the list.
- **Golden flakes.** Pixel compares can flake on Lamp glow and tight 390 layout. If a Grow or Kids screen diffs, recapture that screen before treating it as a product bug. Grow must match the previous live version at 0 px when the layout is unchanged.
- **`gates/calm-meter`** in a worktree is a local tool. Recent releases left it out of the ship commit.
- The long historical README was replaced in v192 with a maintainer guide. The old changelog is in `_archive/v192/README-v191-changelog.md`.

If something here is wrong, fix the note in the same change that fixes the code, and add a lesson if a kid was hurt.
