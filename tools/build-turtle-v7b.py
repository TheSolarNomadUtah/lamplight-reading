#!/usr/bin/env python3
# Builds turtle-v7b-v210.js from Art Director's handoff-v7b (art embedded exactly; nothing redrawn).
import json,re,sys,os
H='/workspace/art/turtle-model-v1/handoff-v7b/'
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(H+p,encoding='utf-8').read()
A={}
A['tuck']=rd('turtle-tuck.svg').strip()
A['swim']=rd('turtle-swim.svg').strip()
A['lookup']=rd('turtle-lookup.svg').strip()
A['hill']=rd('recipes/hillTurtle-inner.svg.txt').strip()
A['sc']=rd('recipes/SCART101.turtle-inner.svg.txt').strip()
ops=json.load(open(H+'recipes/waves-turtle-ops.json'))
body=open(os.path.join(R,'tools','turtle-v7b-template.js'),encoding='utf-8').read()
art='var A={\n'+',\n'.join(' %s:%s'%(k,json.dumps(v)) for k,v in A.items())+',\n waves:'+json.dumps(ops,separators=(',',':'))+'\n};'
md5=__import__('hashlib').md5(b''.join(rd(f).encode() for f in ['turtle-tuck.svg','turtle-swim.svg','turtle-lookup.svg','recipes/hillTurtle-inner.svg.txt','recipes/SCART101.turtle-inner.svg.txt','recipes/waves-turtle-ops.json'])).hexdigest()
out=body.replace('/*ART*/',art).replace('/*MD5*/',md5)
open(os.path.join(R,'turtle-v7b-v210.js'),'w',encoding='utf-8').write(out)
print('wrote turtle-v7b-v210.js',len(out),'bytes art md5',md5)
