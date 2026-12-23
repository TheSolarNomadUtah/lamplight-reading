#!/usr/bin/env python3
"""Build luminous-companions-v225.js = Art Director's locked luminous sources (verbatim, run inside one
isolated hidden frame) + the Lamplight integration template (tools/luminous_v225_integration.js).
Usage: python3 tools/build_luminous_v225.py <luminous_locked_v1 dir> [out.js]"""
import sys, os, json
pkg = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, '..', 'luminous-companions-v225.js')
src = os.path.join(pkg, 'src')
ORDER = ['domain_looks_natural.js', 'canon.js', 'lg_engine.js', 'lg_pal.js', 'pair.js', 'arms.js',
         'flow.js', 'vor.js', 'faces.js', 'faces3_ad.js', 'polish.js']
parts = []
for f in ORDER:
    s = open(os.path.join(src, f), encoding='utf-8').read()
    if f == 'canon.js':
        i = s.rindex('";')
        s = s[:i + 2] + '\n'   # drop the demo-only URLSearchParams tail
    parts.append('/* ==== src/%s ==== */\n' % f + s.rstrip('\n') + '\n')
lk = open(os.path.join(pkg, 'locked.js'), encoding='utf-8').read()
parts.append('/* ==== locked.js ==== */\n' + lk.rstrip('\n') + '\n')
engine = ''.join(parts)
assert '</script' not in engine.lower()
tpl = open(os.path.join(here, 'luminous_v225_integration.js'), encoding='utf-8').read()
assert '/*__ENGINE_SRC__*/' in tpl
js = tpl.replace('/*__ENGINE_SRC__*/', json.dumps(engine))
open(out, 'w', encoding='utf-8').write(js)
print('wrote', out, len(js.encode('utf-8')), 'bytes')
