import json, runpy, sys, re
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))      # run it from anywhere
sys.dont_write_bytecode = True
sys.path.insert(0, '.')
from anim import ANIM
SHORT = {'water':'Water', 'neck':'Neck', 'cell':'Cell', 'solar':'Planets', 'volcano':'Volcano', 'hole':'Black hole'}
def shrink(a):
    # attributes that say what SVG already assumes; they were a third of the file
    a = re.sub(r' transform="rotate\(0 [^)]*\)"', '', a)
    a = re.sub(r' stroke="none" stroke-width="[\d.]+"(?: stroke-linejoin="round")?', '', a)
    a = a.replace(' opacity="1"', '')
    return re.sub(r' +(/?>)', r'\1', re.sub(r'  +', ' ', a))
pics = []
for n in ('water', 'neck', 'cell', 'solar', 'volcano', 'hole'):
    P = runpy.run_path('pic_%s.py' % n)['PIC']
    have = set(re.findall(r'data-part="(\w+)"', P['art'])); want = {a[0] for a in P['parts']}
    assert have == want, (n, have ^ want)
    assert set(P['ask']) <= want
    P['short'] = SHORT[n]
    P['steps'] = ANIM[n]
    for st in P['steps']:
        refs = [st['tag']] if st['tag'] else []
        refs += [c['part'] for c in st.get('clone', [])] + [c['part'] for c in st.get('turn', [])] + st.get('hide', [])
        assert set(refs) <= want, (n, st['name'], set(refs) - want)
    for k, v in (('at', {}), ('noclone', []), ('multi', []), ('dark', False)):
        P.setdefault(k, v)
    P['art'] = shrink(P['art'])
    pics.append(P)
data = json.dumps(pics, separators=(',', ':')).replace('</', '<\\/')
html = open('page.tpl').read().replace('__PICS__', data)
open('picture-find-it.html', 'w').write(html)
open('full.html', 'w').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">\n<style>body{margin:0}</style>\n' + html)
print(len(html), 'bytes', sum(len(p['parts']) for p in pics), 'parts')
# the same pictures for the app: one file each, fetched only by a lesson that needs it (sf-explore.js)
import os
os.makedirs('../../pictures', exist_ok=True)
for P in pics:
    open('../../pictures/%s.json' % P['id'], 'w').write(json.dumps(P, separators=(',', ':')))
