# Reference font (gate use only, never shipped)
Playwrite US Trad (variable, wght axis), by the Playwrite Project Authors, licensed under the SIL Open Font License 1.1
(see OFL.txt). Source: https://github.com/google/fonts/tree/main/ofl/playwriteustrad
It is used only by gates/cursive-model/cursive-look.js to compare the SHAPE of our own hand-drawn hint paths with a
school-cursive letterform. It is not loaded by the app, is not in the service worker precache or offline.json, and the
gate reads it from this folder (no network at run time). All app art is our own centrelines in cursive-hints.js.
